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

// Get all orders
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    const orders = await db.orders.findMany({
      where: status ? { status } : {},
      include: {
        tables: true,
        order_items: {
          include: {
            menu_items: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json({ error: "Failed to fetch orders", details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}

// Create a new order
export async function POST(request: NextRequest) {
  try {
    const { table_id, customer_name, items } = await request.json()

    // Validate required fields
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Order items are required" }, { status: 400 })
    }

    // Calculate total amount
    let totalAmount = 0
    for (const item of items) {
      const menuItem = await db.menu_items.findUnique({
        where: { id: item.menu_item_id },
        select: { price: true, stock: true, is_available: true },
      })

      if (!menuItem) {
        return NextResponse.json({ error: `Menu item with ID ${item.menu_item_id} not found` }, { status: 404 })
      }

      if (!menuItem.is_available) {
        return NextResponse.json({ error: `Menu item with ID ${item.menu_item_id} is not available` }, { status: 400 })
      }

      if (menuItem.stock !== null && menuItem.stock < item.quantity) {
        return NextResponse.json({ error: `Insufficient stock for menu item with ID ${item.menu_item_id}` }, { status: 400 })
      }

      totalAmount += Number(menuItem.price) * item.quantity
    }

    // Create the order
    const order = await db.orders.create({
      data: {
        table_id: table_id || null,
        customer_name: customer_name || null,
        total_amount: totalAmount,
        status: "pending",
        payment_status: "unpaid",
      },
    })

    // Create order items
    for (const item of items) {
      const menuItem = await db.menu_items.findUnique({
        where: { id: item.menu_item_id },
        select: { price: true },
      })

      if (menuItem) {
        await db.order_items.create({
          data: {
            order_id: order.id,
            menu_item_id: item.menu_item_id,
            quantity: item.quantity,
            price: Number(menuItem.price),
            notes: item.notes || null,
            status: "pending",
          },
        })

        // Update stock if tracked
        if (menuItem.stock !== null) {
          await db.menu_items.update({
            where: { id: item.menu_item_id },
            data: {
              stock: { decrement: item.quantity },
            },
          })
        }
      }
    }

    // Send notification
    await sendNotification("new_order", `New order #${order.id} received`, { orderId: order.id })

    // Fetch the complete order with relations
    const completeOrder = await db.orders.findUnique({
      where: { id: order.id },
      include: {
        tables: true,
        order_items: {
          include: {
            menu_items: true,
          },
        },
      },
    })

    return NextResponse.json({
      message: "Order created successfully",
      order: completeOrder,
    })
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json({ error: "Failed to create order", details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}

// Update order status
export async function PUT(request: NextRequest) {
  try {
    const { id, status, payment_status } = await request.json()

    if (!id) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 })
    }

    const updatedOrder = await db.orders.update({
      where: { id: Number(id) },
      data: {
        ...(status && { status }),
        ...(payment_status && { payment_status }),
        updated_at: new Date(),
      },
      include: {
        tables: true,
        order_items: {
          include: {
            menu_items: true,
          },
        },
      },
    })

    // Send notification for status changes
    if (status) {
      await sendNotification("order_status_updated", `Order #${id} status updated to ${status}`, { orderId: id, status })
    }

    return NextResponse.json({
      message: "Order updated successfully",
      order: updatedOrder,
    })
  } catch (error) {
    console.error("Error updating order:", error)
    return NextResponse.json({ error: "Failed to update order", details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}
