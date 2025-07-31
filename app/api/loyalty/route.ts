import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

// Get loyalty transactions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get("customer_id")

    let queryText = `
      SELECT lt.*, c.name as customer_name, o.id as order_number
      FROM loyalty_transactions lt
      JOIN customers c ON lt.customer_id = c.id
      LEFT JOIN orders o ON lt.order_id = o.id
    `

    const queryParams = []
    if (customerId) {
      queryText += ` WHERE lt.customer_id = $1`
      queryParams.push(customerId)
    }

    queryText += ` ORDER BY lt.created_at DESC LIMIT 100`

    const transactions = await sql.unsafe(queryText, queryParams)

    return NextResponse.json({ transactions })
  } catch (error) {
    console.error("Error fetching loyalty transactions:", error)
    return NextResponse.json({ error: "Failed to fetch loyalty transactions" }, { status: 500 })
  }
}

// Add loyalty points
export async function POST(request: NextRequest) {
  try {
    const { customer_id, order_id, points_earned, points_redeemed, transaction_type, description } =
      await request.json()

    // Start transaction
    await sql`BEGIN`

    // Add loyalty transaction
    const transactionResult = await sql`INSERT INTO loyalty_transactions (customer_id, order_id, points_earned, points_redeemed, transaction_type, description)
       VALUES (${customer_id}, ${order_id}, ${points_earned || 0}, ${points_redeemed || 0}, ${transaction_type}, ${description})
       RETURNING *`

    // Update customer loyalty points
    const pointsChange = (points_earned || 0) - (points_redeemed || 0)
    await sql`UPDATE customers 
       SET loyalty_points = loyalty_points + ${pointsChange}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ${customer_id}`

    // Commit transaction
    await sql`COMMIT`

    return NextResponse.json({
      message: "Loyalty transaction recorded successfully",
      transaction: transactionResult[0],
    })
  } catch (error) {
    await query("ROLLBACK")
    console.error("Error recording loyalty transaction:", error)
    return NextResponse.json({ error: "Failed to record loyalty transaction" }, { status: 500 })
  }
}
