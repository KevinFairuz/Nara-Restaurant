import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// Get customers
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const limit = Number(searchParams.get("limit")) || 50

    const whereClause: any = {}
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ]
    }

    const customers = await db.customer.findMany({
      where: whereClause,
      include: {
        orders: {
          select: { id: true, created_at: true },
          orderBy: { created_at: "desc" },
        },
      },
      orderBy: { total_spent: "desc" },
      take: limit,
    })

    const formattedCustomers = customers.map((customer) => ({
      ...customer,
      total_orders: customer.orders.length,
      last_order_date: customer.orders.length > 0 ? customer.orders[0].created_at : null,
    }))

    return NextResponse.json({ customers: formattedCustomers })
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 })
  }
}

// Create customer
export async function POST(request: NextRequest) {
  try {
    const { name, phone, email, address, date_of_birth } = await request.json()

    // Check if phone already exists
    if (phone) {
      const existingCustomer = await db.customer.findUnique({
        where: { phone },
      })
      if (existingCustomer) {
        return NextResponse.json({ error: "Phone number already exists" }, { status: 400 })
      }
    }

    const newCustomer = await db.customer.create({
      data: {
        name,
        phone,
        email,
        address,
        date_of_birth: date_of_birth ? new Date(date_of_birth) : null,
      },
    })

    return NextResponse.json({
      message: "Customer created successfully",
      customer: newCustomer,
    })
  } catch (error) {
    console.error("Error creating customer:", error)
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
  }
}

// Update customer
export async function PUT(request: NextRequest) {
  try {
    const { id, name, phone, email, address, date_of_birth } = await request.json()

    const updatedCustomer = await db.customer.update({
      where: { id: Number(id) },
      data: {
        name,
        phone,
        email,
        address,
        date_of_birth: date_of_birth ? new Date(date_of_birth) : null,
        updated_at: new Date(),
      },
    })

    return NextResponse.json({
      message: "Customer updated successfully",
      customer: updatedCustomer,
    })
  } catch (error) {
    console.error("Error updating customer:", error)
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 })
  }
}