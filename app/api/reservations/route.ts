import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

// Get reservations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0]

    const reservations = await sql`
      SELECT r.*, t.table_number, t.capacity
      FROM reservations r
      JOIN tables t ON r.table_id = t.id
      WHERE DATE(r.reservation_date) = DATE(${date})
      ORDER BY r.reservation_time
    `

    return NextResponse.json({ reservations })
  } catch (error) {
    console.error("Error fetching reservations:", error)
    return NextResponse.json({ error: "Failed to fetch reservations" }, { status: 500 })
  }
}

// Create reservation
export async function POST(request: NextRequest) {
  try {
    const { table_id, customer_name, customer_phone, reservation_date, reservation_time, party_size, notes } =
      await request.json()

    // Check if table is available at that time
    const conflictCheck = await sql`
      SELECT COUNT(*) as count FROM reservations 
      WHERE table_id = ${table_id} 
      AND reservation_date = ${reservation_date} 
      AND reservation_time = ${reservation_time}
      AND status != 'cancelled'
    `

    if (conflictCheck[0].count > 0) {
      return NextResponse.json(
        {
          error: "Table is already reserved at that time",
        },
        { status: 400 },
      )
    }

    const result = await sql`
      INSERT INTO reservations (table_id, customer_name, customer_phone, reservation_date, reservation_time, party_size, notes, status)
      VALUES (${table_id}, ${customer_name}, ${customer_phone}, ${reservation_date}, ${reservation_time}, ${party_size}, ${notes}, 'confirmed')
      RETURNING *
    `

    return NextResponse.json({
      message: "Reservation created successfully",
      reservation: result[0],
    })
  } catch (error) {
    console.error("Error creating reservation:", error)
    return NextResponse.json({ error: "Failed to create reservation" }, { status: 500 })
  }
}
