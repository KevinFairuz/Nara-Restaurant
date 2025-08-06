import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(req: Request) {
  try {
    const { order_id, amount, payment_method } = await req.json()

    if (!order_id || !amount || !payment_method) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      )
    }

    const order = await db.orders.findUnique({
      where: { id: Number(order_id) },
      include: { order_items: { include: { menu_items: true } } },
    })

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const totalAmount = order.order_items.reduce(
      (sum, item) => sum + Number(item.menu_items.price) * item.quantity,
      0,
    )

    if (amount < totalAmount) {
      return NextResponse.json(
        { error: "Insufficient payment amount" },
        { status: 400 },
      )
    }

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${order_id}`

    const transaction = await db.transactions.create({
      data: {
        order_id: Number(order_id),
        amount: Number(amount),
        payment_method,
        receipt_number: receiptNumber,
      },
    })

    await db.orders.update({
      where: { id: Number(order_id) },
      data: { 
        status: "served",
        payment_status: "paid",
        updated_at: new Date()
      },
    })

    // Update table status to 'available'
    await db.tables.update({
      where: { id: order.table_id },
      data: { status: "available" },
    })

    return NextResponse.json({ 
      message: "Payment processed successfully",
      transaction,
      receipt_number: receiptNumber
    }, { status: 201 })
  } catch (error) {
    console.error("Error processing payment:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    )
  }
}
