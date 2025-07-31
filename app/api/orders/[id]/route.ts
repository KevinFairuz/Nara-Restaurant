import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { sendNotification } from "../../notifications/route"

// P-03: Update order status (Cook manages orders)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status } = await request.json()
    const orderId = Number.parseInt(params.id)

    const result = await sql`UPDATE orders 
       SET status = ${status}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ${orderId} 
       RETURNING *`

    if (result.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // If status is 'ready', update all order items to 'ready'
    if (status === "ready") {
      await sql`UPDATE order_items SET status = 'ready' WHERE order_id = ${orderId}`
    }

    // If status is 'processing', update all order items to 'processing'
    if (status === "processing") {
      await sql`UPDATE order_items SET status = 'processing' WHERE order_id = ${orderId}`
    }

    // Send notifications based on status change
    if (status === "ready") {
      sendNotification("order_ready", `Order #${orderId} is ready for serving`, {
        order_id: orderId,
        status: "ready",
      })
    } else if (status === "processing") {
      sendNotification("order_processing", `Order #${orderId} is being prepared`, {
        order_id: orderId,
        status: "processing",
      })
    }

    return NextResponse.json({
      message: "Order status updated",
      order: result[0],
    })
  } catch (error) {
    console.error("Error updating order:", error)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}
