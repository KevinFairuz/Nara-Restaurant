import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

// Get inventory items
export async function GET() {
  try {
    const inventory = await sql`
      SELECT 
        mi.*,
        CASE 
          WHEN mi.stock <= 10 THEN 'low'
          WHEN mi.stock <= 5 THEN 'critical'
          ELSE 'normal'
        END as stock_status
      FROM menu_items mi
      ORDER BY mi.category, mi.name
    `

    return NextResponse.json({ inventory })
  } catch (error) {
    console.error("Error fetching inventory:", error)
    return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 })
  }
}

// Update inventory stock
export async function PUT(request: NextRequest) {
  try {
    const { id, stock, action } = await request.json()

    let result

    if (action === "set") {
      result = await sql`UPDATE menu_items SET stock = ${stock}, updated_at = CURRENT_TIMESTAMP WHERE id = ${id} RETURNING *`
    } else if (action === "add") {
      result = await sql`UPDATE menu_items SET stock = stock + ${stock}, updated_at = CURRENT_TIMESTAMP WHERE id = ${id} RETURNING *`
    } else if (action === "subtract") {
      result = await sql`UPDATE menu_items SET stock = GREATEST(0, stock - ${stock}), updated_at = CURRENT_TIMESTAMP WHERE id = ${id} RETURNING *`
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    if (result.length === 0) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Inventory updated successfully",
      item: result[0],
    })
  } catch (error) {
    console.error("Error updating inventory:", error)
    return NextResponse.json({ error: "Failed to update inventory" }, { status: 500 })
  }
}
