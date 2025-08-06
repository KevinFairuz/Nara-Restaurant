import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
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
      : undefined

    const whereClause: any = {}

    if (normalizedCategory) {
      whereClause.category = normalizedCategory
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { ingredients: { contains: search, mode: "insensitive" } },
      ]
    }

    if (availableOnly) {
      whereClause.is_available = true
      whereClause.stock = { gt: 0 }
    }

    const menu = await db.menu_items.findMany({
      where: whereClause,
      orderBy: {
        name: "asc",
      },
    })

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
    const normalizedCategory = category ? normalizeCategory(category) : undefined
    if (category && !normalizedCategory) {
      const errorResponse: ApiError = {
        error: "Invalid category",
        details: `Category must be one of: Appetizer, Main Course, Dessert, Beverage, Snack`
      }
      return NextResponse.json(errorResponse, { status: 400 })
    }

    const updatedItem = await db.menu_items.update({
      where: { id: Number(id) },
      data: {
        name,
        description,
        price,
        stock,
        is_available,
        category: normalizedCategory || category,
        ingredients,
        photo_url,
        updated_at: new Date(),
      },
    })

    return NextResponse.json({
      message: "Menu updated successfully",
      item: updatedItem,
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

    const newItem = await db.menu_items.create({
      data: {
        name,
        description,
        price,
        stock: stock || 0,
        category: normalizedCategory,
        ingredients,
        photo_url,
        is_available: true,
      },
    })

    return NextResponse.json({
      message: "Menu item added successfully",
      item: newItem,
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
    const orderCheck = await db.order_items.count({
      where: {
        menu_item_id: Number(id),
        orders: {
          status: { in: ["pending", "processing"] },
        },
      },
    })

    if (orderCheck > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete menu item that is in pending orders",
        },
        { status: 400 },
      )
    }

    const deletedItem = await db.menu_items.delete({
      where: { id: Number(id) },
    })

    return NextResponse.json({
      message: "Menu item deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting menu item:", error)
    return NextResponse.json({ error: "Failed to delete menu item" }, { status: 500 })
  }
}