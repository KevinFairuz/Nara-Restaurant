import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// Get inventory items
export async function GET() {
  try {
    const inventory = await db.menu_item.findMany({
      orderBy: [{ category: "asc" }, { name: "asc" }],
    })

    const formattedInventory = inventory.map((item) => {
      let stock_status = "normal"
      if (item.stock <= 5) {
        stock_status = "critical"
      } else if (item.stock <= 10) {
        stock_status = "low"
      }
      return { ...item, stock_status }
    })

    return NextResponse.json({ inventory: formattedInventory })
  } catch (error) {
    console.error("Error fetching inventory:", error)
    return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 })
  }
}

// Update inventory stock
export async function PUT(request: NextRequest) {
  try {
    const { id, stock, action } = await request.json()

    let updatedItem

    if (action === "set") {
      updatedItem = await db.menu_item.update({
        where: { id: Number(id) },
        data: { stock: Number(stock), updated_at: new Date() },
      })
    } else if (action === "add") {
      updatedItem = await db.menu_item.update({
        where: { id: Number(id) },
        data: { stock: { increment: Number(stock) }, updated_at: new Date() },
      })
    } else if (action === "subtract") {
      // Ensure stock doesn't go below zero
      const currentItem = await db.menu_item.findUnique({ where: { id: Number(id) } })
      if (!currentItem) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 })
      }
      const newStock = Math.max(0, currentItem.stock - Number(stock))
      updatedItem = await db.menu_item.update({
        where: { id: Number(id) },
        data: { stock: newStock, updated_at: new Date() },
      })
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    return NextResponse.json({
      message: "Inventory updated successfully",
      item: updatedItem,
    })
  } catch (error) {
    console.error("Error updating inventory:", error)
    return NextResponse.json({ error: "Failed to update inventory" }, { status: 500 })
  }
}