import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

// P-05: Process payment (Cashier handles payment)
export async function POST(request: NextRequest) {
  try {
    const { order_id, amount, payment_method } = await request.json()

    // Start transaction
    await sql`BEGIN`

    // Check if order exists and is not paid
    const orderCheck = await sql`SELECT * FROM orders WHERE id = ${order_id} AND payment_status = 'unpaid'`

    if (orderCheck.length === 0) {
      await sql`ROLLBACK`
      return NextResponse.json({ error: "Order not found or already paid" }, { status: 404 })
    }

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}`

    // Create transaction record
    const transactionResult = await sql`INSERT INTO transactions (order_id, amount, payment_method, receipt_number)
       VALUES (${order_id}, ${amount}, ${payment_method}, ${receiptNumber})
       RETURNING *`

    // Update order payment status
    await sql`UPDATE orders SET payment_status = 'paid', status = 'paid' WHERE id = ${order_id}`

    // Free up the table
    await sql`UPDATE tables SET status = 'available' 
       WHERE id = (SELECT table_id FROM orders WHERE id = ${order_id})`

    // Commit transaction
    await sql`COMMIT`

    return NextResponse.json({
      message: "Payment processed successfully",
      transaction: transactionResult[0],
      receipt_number: receiptNumber,
    })
  } catch (error) {
    await sql`ROLLBACK`
    console.error("Error processing payment:", error)
    return NextResponse.json({ error: "Failed to process payment" }, { status: 500 })
  }
}
