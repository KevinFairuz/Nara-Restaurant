import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

// Get customers
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const limit = searchParams.get("limit") || "50"

    let queryText = `
      SELECT c.*, 
             COUNT(o.id) as total_orders,
             MAX(o.created_at) as last_order_date
      FROM customers c
      LEFT JOIN orders o ON c.id = o.customer_id
    `

    const queryParams = []
    if (search) {
      queryText += ` WHERE c.name ILIKE $1 OR c.phone ILIKE $1 OR c.email ILIKE $1`
      queryParams.push(`%${search}%`)
    }

    queryText += ` GROUP BY c.id ORDER BY c.total_spent DESC LIMIT ${queryParams.length + 1}`
    queryParams.push(limit)

    const customers = await sql.unsafe(queryText, queryParams)

    return NextResponse.json({ customers })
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
      const existingCustomer = await sql`SELECT id FROM customers WHERE phone = ${phone}`
      if (existingCustomer.length > 0) {
        return NextResponse.json({ error: "Phone number already exists" }, { status: 400 })
      }
    }

    const result = await sql`INSERT INTO customers (name, phone, email, address, date_of_birth)
       VALUES (${name}, ${phone}, ${email}, ${address}, ${date_of_birth})
       RETURNING *`

    return NextResponse.json({
      message: "Customer created successfully",
      customer: result[0],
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

    const result = await sql`UPDATE customers 
       SET name = ${name}, phone = ${phone}, email = ${email}, address = ${address}, date_of_birth = ${date_of_birth}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ${id}
       RETURNING *`

    if (result.length === 0) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Customer updated successfully",
      customer: result[0],
    })
  } catch (error) {
    console.error("Error updating customer:", error)
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 })
  }
}
