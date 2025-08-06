import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: { orderId: string } }) {
  try {
    const orderId = Number.parseInt(params.orderId)

    // Get order details
    const order = await db.orders.findUnique({
      where: { id: orderId },
      include: {
        tables: true,
        transactions: true,
        order_items: {
          include: {
            menu_items: true,
          },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const latestTransaction = order.transactions[order.transactions.length - 1]

    const receipt = {
      order_id: order.id,
      receipt_number: latestTransaction?.receipt_number || "N/A",
      table_number: order.tables?.table_number,
      customer_name: order.customer_name,
      transaction_date: latestTransaction?.transaction_date || order.created_at,
      payment_method: latestTransaction?.payment_method || "N/A",
      items: order.order_items.map((item) => ({
        id: item.id,
        menu_name: item.menu_items.name,
        quantity: item.quantity,
        price: Number(item.menu_items.price),
        subtotal: Number(item.menu_items.price) * item.quantity,
        notes: item.notes,
      })),
      subtotal: Number(order.total_amount),
      tax: Math.round(Number(order.total_amount) * 0.1), // 10% tax
      total: Math.round(Number(order.total_amount) * 1.1),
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