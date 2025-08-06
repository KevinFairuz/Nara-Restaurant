import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// Get reservations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0]

    const reservations = await db.reservation.findMany({
      where: {
        reservation_date: new Date(date),
      },
      include: {
        table: true,
      },
      orderBy: {
        reservation_time: "asc",
      },
    })

    const formattedReservations = reservations.map((r) => ({
      ...r,
      table_number: r.table.table_number,
      capacity: r.table.capacity,
    }))

    return NextResponse.json({ reservations: formattedReservations })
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
    const conflictCheck = await db.reservation.count({
      where: {
        table_id: Number(table_id),
        reservation_date: new Date(reservation_date),
        reservation_time,
        status: { not: "cancelled" },
      },
    })

    if (conflictCheck > 0) {
      return NextResponse.json(
        {
          error: "Table is already reserved at that time",
        },
        { status: 400 },
      )
    }

    const newReservation = await db.reservation.create({
      data: {
        table_id: Number(table_id),
        customer_name,
        customer_phone,
        reservation_date: new Date(reservation_date),
        reservation_time,
        party_size: Number(party_size),
        notes,
        status: "confirmed",
      },
    })

    return NextResponse.json({
      message: "Reservation created successfully",
      reservation: newReservation,
    })
  } catch (error) {
    console.error("Error creating reservation:", error)
    return NextResponse.json({ error: "Failed to create reservation" }, { status: 500 })
  }
}