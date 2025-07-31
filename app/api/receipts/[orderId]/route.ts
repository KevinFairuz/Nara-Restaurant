import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: { orderId: string } }) {
  try {
    const orderId = Number.parseInt(params.orderId)

    // Get order details
    const orderResult = await sql`
      SELECT o.*, t.table_number, tr.receipt_number, tr.transaction_date, tr.payment_method
      FROM orders o
      LEFT JOIN tables t ON o.table_id = t.id
      LEFT JOIN transactions tr ON o.id = tr.order_id
      WHERE o.id = ${orderId}
    `

    if (orderResult.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const order = orderResult[0]

    // Get order items
    const itemsResult = await sql`
      SELECT oi.*, mi.name as menu_name
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ${orderId}
    `

    const receipt = {
      order_id: order.id,
      receipt_number: order.receipt_number,
      table_number: order.table_number,
      customer_name: order.customer_name,
      transaction_date: order.transaction_date,
      payment_method: order.payment_method,
      items: itemsResult,
      subtotal: order.total_amount,
      tax: Math.round(order.total_amount * 0.1), // 10% tax
      total: Math.round(order.total_amount * 1.1),
      restaurant_info: {
        name: "Restaurant Management System",
        address: "Jl. Contoh No. 123, Jakarta",
        phone: "+62 21 1234567",
      },
    }

    return NextResponse.json({ receipt })
  } catch (error) {
    console.error("Error generating receipt:", error)
    return NextResponse.json({ error: "Failed to generate receipt" }, { status: 500 })
  }
}
