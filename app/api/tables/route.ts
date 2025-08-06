import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// P-02: Get table status
export async function GET() {
  try {
    const tables = await db.tables.findMany({ orderBy: { table_number: "asc" } })
    return NextResponse.json({ tables })
  } catch (error) {
    console.error("Error fetching tables:", error)
    return NextResponse.json({ error: "Failed to fetch tables" }, { status: 500 })
  }
}

// Update table status
export async function PUT(request: NextRequest) {
  try {
    const { tableId, status } = await request.json()

    const table = await db.tables.update({
      where: { id: tableId },
      data: { status, updated_at: new Date() },
    })

    return NextResponse.json({
      message: "Table status updated",
      table,
    })
  } catch (error) {
    console.error("Error updating table:", error)
    return NextResponse.json({ error: "Failed to update table" }, { status: 500 })
  }
}

// Set the number of tables
export async function POST(request: NextRequest) {
  try {
    const { count } = await request.json()

    if (typeof count !== "number" || count < 0) {
      return NextResponse.json({ error: "Invalid table count" }, { status: 400 })
    }

    const existingCount = await db.tables.count()

    if (count > existingCount) {
      // Add new tables
      const newTables = count - existingCount
      const promises = []
      for (let i = 0; i < newTables; i++) {
        const tableNumber = `T${String(existingCount + i + 1).padStart(3, "0")}`
        promises.push(db.tables.create({ data: { table_number: tableNumber, capacity: 4, status: "available" } }))
      }
      await Promise.all(promises)
    } else if (count < existingCount) {
      // Remove tables
      const tablesToRemove = existingCount - count
      const tables = await db.tables.findMany({ orderBy: { id: "desc" }, take: tablesToRemove })
      const idsToRemove = tables.map((table) => table.id)
      await db.tables.deleteMany({ where: { id: { in: idsToRemove } } })
    }

    return NextResponse.json({ message: "Tables updated successfully" })
  } catch (error) {
    console.error("Error setting tables:", error)
    return NextResponse.json({ error: "Failed to set tables" }, { status: 500 })
  }
}