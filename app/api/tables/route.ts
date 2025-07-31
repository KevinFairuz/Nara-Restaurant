import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

// P-02: Get table status
export async function GET() {
  try {
    const tables = await sql`SELECT * FROM tables ORDER BY table_number`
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

    const result = await sql`UPDATE tables SET status = ${status}, updated_at = CURRENT_TIMESTAMP WHERE id = ${tableId} RETURNING *`

    if (result.length === 0) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Table status updated",
      table: result[0],
    })
  } catch (error) {
    console.error("Error updating table:", error)
    return NextResponse.json({ error: "Failed to update table" }, { status: 500 })
  }
}

// Set the number of tables
export async function POST(request: NextRequest) {
  try {
    const { count } = await request.json();

    if (typeof count !== 'number' || count < 0) {
      return NextResponse.json({ error: 'Invalid table count' }, { status: 400 });
    }

    const existingTablesResult = await sql`SELECT COUNT(*) as count FROM tables`;
    const existingCount = parseInt(existingTablesResult[0].count, 10);

    if (count > existingCount) {
      // Add new tables
      const newTables = count - existingCount;
      const promises = [];
      for (let i = 0; i < newTables; i++) {
        const tableNumber = `T${String(existingCount + i + 1).padStart(3, '0')}`;
        promises.push(sql`INSERT INTO tables (table_number, capacity, status) VALUES (${tableNumber}, 4, 'available')`);
      }
      await Promise.all(promises);
    } else if (count < existingCount) {
      // Remove tables
      const tablesToRemove = existingCount - count;
      await sql`DELETE FROM tables WHERE id IN (SELECT id FROM tables ORDER BY id DESC LIMIT ${tablesToRemove})`;
    }

    return NextResponse.json({ message: 'Tables updated successfully' });

  } catch (error) {
    console.error("Error setting tables:", error);
    return NextResponse.json({ error: "Failed to set tables" }, { status: 500 });
  }
}
