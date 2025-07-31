import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { sendNotification } from "../notifications/route"

// Get all orders
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    let orders;

    if (status) {
      orders = await sql`
        SELECT o.*, t.table_number 
        FROM orders o
        LEFT JOIN tables t ON o.table_id = t.id
        WHERE o.status = ${status}
        ORDER BY o.created_at DESC
      `
    } else {
      orders = await sql`
        SELECT o.*, t.table_number 
        FROM orders o
        LEFT JOIN tables t ON o.table_id = t.id
        ORDER BY o.created_at DESC
      `
    }

    // For each order, get its items
    for (const order of orders) {
      const items = await sql`
        SELECT oi.*, mi.name as menu_name
         FROM order_items oi
         JOIN menu_items mi ON oi.menu_item_id = mi.id
         WHERE oi.order_id = ${order.id}`
      order.items = items
    }

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
  }
}

// P-01: Create new order (Waiter takes order)
export async function POST(request: NextRequest) {
  try {
    const { table_id, customer_name, items } = await request.json()

    // Start a transaction
    await sql`BEGIN`

    // Create the order
    const orderResult = await sql`
      INSERT INTO orders (table_id, customer_name, status, payment_status)
       VALUES (${table_id}, ${customer_name}, 'pending', 'unpaid')
       RETURNING *`

    const order = orderResult[0]

    // Get table number
    const tableResult = await sql`SELECT table_number FROM tables WHERE id = ${table_id}`
    const table_number = tableResult[0].table_number

    let totalAmount = 0

    // Add order items
    for (const item of items) {
      // Check if menu item exists and is available
      const menuItem = await sql`SELECT * FROM menu_items WHERE id = ${item.menu_item_id} AND is_available = true`

      if (menuItem.length === 0) {
        await sql`ROLLBACK`
        return NextResponse.json({ error: `Menu item ${item.menu_item_id} not available` }, { status: 400 })
      }

      // Add order item
      await sql`
        INSERT INTO order_items (order_id, menu_item_id, quantity, price, status)
         VALUES (${order.id}, ${item.menu_item_id}, ${item.quantity}, ${menuItem[0].price}, 'pending')`

      // Update total amount
      totalAmount += menuItem[0].price * item.quantity

      // Update stock
      await sql`UPDATE menu_items SET stock = stock - ${item.quantity} WHERE id = ${item.menu_item_id}`
    }

    // Update order total
    await sql`UPDATE orders SET total_amount = ${totalAmount} WHERE id = ${order.id}`

    // Update table status
    await sql`UPDATE tables SET status = 'occupied' WHERE id = ${table_id}`

    // Commit transaction
    await sql`COMMIT`

    // Send notification to kitchen
    sendNotification("new_order", `New order #${order.id} from table ${table_number}`, {
      order_id: order.id,
      table_number,
      customer_name,
    })

    // Get the complete order with items
    const completeOrder = await sql`SELECT * FROM orders WHERE id = ${order.id}`
    const orderItems = await sql`
      SELECT oi.*, mi.name as menu_name
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id = ${order.id}`

    completeOrder[0].items = orderItems

    return NextResponse.json({
      message: "Order created successfully",
      order: completeOrder[0],
    })
  } catch (error) {
    await sql`ROLLBACK`
    console.error("Error creating order:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
