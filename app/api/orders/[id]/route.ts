import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

async function sendNotification(type: string, message: string, data?: any) {
  try {
    await fetch(`${process.env.NEXT_PUBLIC_URL}/api/notifications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, message, data }),
    })
  } catch (error) {
    console.error("Failed to send notification:", error)
  }
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const orderId = Number.parseInt(params.id)
    const order = await db.orders.findUnique({
      where: { id: orderId },
      include: {
        tables: true,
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

    return NextResponse.json({ order })
  } catch (error) {
    console.error("Error fetching order:", error)
    return NextResponse.json({ error: "Failed to fetch order", details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}

// P-03: Update order status (Cook manages orders)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status } = await request.json()
    const orderId = Number.parseInt(params.id)

    const updatedOrder = await db.orders.update({
      where: { id: orderId },
      data: { status, updated_at: new Date() },
      include: {
        tables: true,
        order_items: {
          include: {
            menu_items: true,
          },
        },
      },
    })

    // If status is 'ready', update all order items to 'ready'
    if (status === "ready") {
      await db.order_items.updateMany({
        where: { order_id: orderId },
        data: { status: "ready" },
      })
    }

    // If status is 'processing', update all order items to 'processing'
    if (status === "processing") {
      await db.order_items.updateMany({
        where: { order_id: orderId },
        data: { status: "processing" },
      })
    }

    // Send notifications based on status change
    if (status === "ready") {
      await sendNotification("order_ready", `Order #${orderId} is ready for serving`, {
        order_id: orderId,
        status: "ready",
      })
    } else if (status === "processing") {
      await sendNotification("order_processing", `Order #${orderId} is being prepared`, {
        order_id: orderId,
        status: "processing",
      })
    }

    return NextResponse.json({
      message: "Order status updated",
      order: updatedOrder,
    })
  } catch (error) {
    console.error("Error updating order:", error)
    return NextResponse.json({ error: "Failed to update order", details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}
