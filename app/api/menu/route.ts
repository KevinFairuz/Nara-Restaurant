import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { normalizeCategory, type MenuItem, type MenuApiResponse, type ApiError } from "@/lib/constants"

// Get menu items with search and category filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")?.trim()
    const categoryParam = searchParams.get("category")
    const availableOnly = searchParams.get("available_only") === "true"

    // Normalize category parameter
    const normalizedCategory = categoryParam && categoryParam !== "all"
      ? normalizeCategory(categoryParam)
      : null

    let menu: any[]

    // Handle different filtering scenarios with proper Neon SQL syntax
    if (normalizedCategory && search) {
      // Both category and search filters
      const searchPattern = `%${search.toLowerCase()}%`
      menu = await sql`
        SELECT * FROM menu_items
        WHERE category = ${normalizedCategory}
        AND (LOWER(name) LIKE ${searchPattern}
             OR LOWER(description) LIKE ${searchPattern}
             OR LOWER(ingredients) LIKE ${searchPattern})
        ${availableOnly ? sql`AND is_available = true AND stock > 0` : sql``}
        ORDER BY
          CASE category
            WHEN 'Appetizer' THEN 1
            WHEN 'Main Course' THEN 2
            WHEN 'Dessert' THEN 3
            WHEN 'Beverage' THEN 4
            WHEN 'Snack' THEN 5
            ELSE 6
          END,
          name ASC
      `
    } else if (normalizedCategory) {
      // Only category filter
      menu = await sql`
        SELECT * FROM menu_items
        WHERE category = ${normalizedCategory}
        ${availableOnly ? sql`AND is_available = true AND stock > 0` : sql``}
        ORDER BY
          CASE category
            WHEN 'Appetizer' THEN 1
            WHEN 'Main Course' THEN 2
            WHEN 'Dessert' THEN 3
            WHEN 'Beverage' THEN 4
            WHEN 'Snack' THEN 5
            ELSE 6
          END,
          name ASC
      `
    } else if (search) {
      // Only search filter
      const searchPattern = `%${search.toLowerCase()}%`
      menu = await sql`
        SELECT * FROM menu_items
        WHERE (LOWER(name) LIKE ${searchPattern}
               OR LOWER(description) LIKE ${searchPattern}
               OR LOWER(ingredients) LIKE ${searchPattern})
        ${availableOnly ? sql`AND is_available = true AND stock > 0` : sql``}
        ORDER BY
          CASE category
            WHEN 'Appetizer' THEN 1
            WHEN 'Main Course' THEN 2
            WHEN 'Dessert' THEN 3
            WHEN 'Beverage' THEN 4
            WHEN 'Snack' THEN 5
            ELSE 6
          END,
          name ASC
      `
    } else {
      // No filters
      menu = await sql`
        SELECT * FROM menu_items
        ${availableOnly ? sql`WHERE is_available = true AND stock > 0` : sql``}
        ORDER BY
          CASE category
            WHEN 'Appetizer' THEN 1
            WHEN 'Main Course' THEN 2
            WHEN 'Dessert' THEN 3
            WHEN 'Beverage' THEN 4
            WHEN 'Snack' THEN 5
            ELSE 6
          END,
          name ASC
      `
    }

    const response: MenuApiResponse = {
      menu: menu as MenuItem[]
    }
    
    return NextResponse.json(response)
  } catch (error) {
    console.error("Error fetching menu:", error)
    const errorResponse: ApiError = {
      error: "Failed to fetch menu items",
      details: error instanceof Error ? error.message : "Unknown error"
    }
    return NextResponse.json(errorResponse, { status: 500 })
  }
}

// P-07: Update menu (Cook manages menu)
export async function PUT(request: NextRequest) {
  try {
    const { id, name, description, price, stock, is_available, category, ingredients, photo_url } = await request.json()

    // Validate required fields
    if (!id) {
      const errorResponse: ApiError = { error: "Menu item ID is required" }
      return NextResponse.json(errorResponse, { status: 400 })
    }

    // Normalize category if provided
    const normalizedCategory = category ? normalizeCategory(category) : null
    if (category && !normalizedCategory) {
      const errorResponse: ApiError = {
        error: "Invalid category",
        details: `Category must be one of: Appetizer, Main Course, Dessert, Beverage, Snack`
      }
      return NextResponse.json(errorResponse, { status: 400 })
    }

    const result = await sql`UPDATE menu_items
       SET name = ${name}, description = ${description}, price = ${price}, stock = ${stock},
           is_available = ${is_available}, category = ${normalizedCategory || category},
           ingredients = ${ingredients}, photo_url = ${photo_url}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ${id}
       RETURNING *`

    if (result.length === 0) {
      const errorResponse: ApiError = { error: "Menu item not found" }
      return NextResponse.json(errorResponse, { status: 404 })
    }

    return NextResponse.json({
      message: "Menu updated successfully",
      item: result[0],
    })
  } catch (error) {
    console.error("Error updating menu:", error)
    const errorResponse: ApiError = {
      error: "Failed to update menu item",
      details: error instanceof Error ? error.message : "Unknown error"
    }
    return NextResponse.json(errorResponse, { status: 500 })
  }
}

// Add new menu item
export async function POST(request: NextRequest) {
  try {
    const { name, description, price, stock, category, ingredients, photo_url } = await request.json()

    // Validate required fields
    if (!name || !price || !category) {
      const errorResponse: ApiError = {
        error: "Missing required fields",
        details: "Name, price, and category are required"
      }
      return NextResponse.json(errorResponse, { status: 400 })
    }

    // Normalize and validate category
    const normalizedCategory = normalizeCategory(category)
    if (!normalizedCategory) {
      const errorResponse: ApiError = {
        error: "Invalid category",
        details: `Category must be one of: Appetizer, Main Course, Dessert, Beverage, Snack`
      }
      return NextResponse.json(errorResponse, { status: 400 })
    }

    // Validate price and stock
    if (typeof price !== 'number' || price <= 0) {
      const errorResponse: ApiError = { error: "Price must be a positive number" }
      return NextResponse.json(errorResponse, { status: 400 })
    }

    if (stock !== undefined && (typeof stock !== 'number' || stock < 0)) {
      const errorResponse: ApiError = { error: "Stock must be a non-negative number" }
      return NextResponse.json(errorResponse, { status: 400 })
    }

    const result = await sql`INSERT INTO menu_items (name, description, price, stock, category, ingredients, photo_url, is_available)
       VALUES (${name}, ${description || null}, ${price}, ${stock || 0}, ${normalizedCategory}, ${ingredients || null}, ${photo_url || null}, true)
       RETURNING *`

    return NextResponse.json({
      message: "Menu item added successfully",
      item: result[0],
    })
  } catch (error) {
    console.error("Error adding menu item:", error)
    
    // Handle unique constraint violations
    if (error instanceof Error && error.message.includes('unique constraint')) {
      const errorResponse: ApiError = {
        error: "Menu item with this name already exists",
        details: "Please choose a different name"
      }
      return NextResponse.json(errorResponse, { status: 409 })
    }

    const errorResponse: ApiError = {
      error: "Failed to add menu item",
      details: error instanceof Error ? error.message : "Unknown error"
    }
    return NextResponse.json(errorResponse, { status: 500 })
  }
}

// Delete menu item
export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json()

    // Check if menu item is used in any pending orders
    const orderCheck = await sql`SELECT COUNT(*) as count FROM order_items oi 
       JOIN orders o ON oi.order_id = o.id 
       WHERE oi.menu_item_id = ${id} AND o.status IN ('pending', 'processing')`

    if (orderCheck[0].count > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete menu item that is in pending orders",
        },
        { status: 400 },
      )
    }

    const result = await sql`DELETE FROM menu_items WHERE id = ${id} RETURNING *`

    if (result.length === 0) {
      return NextResponse.json({ error: "Menu item not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Menu item deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting menu item:", error)
    return NextResponse.json({ error: "Failed to delete menu item" }, { status: 500 })
  }
}
