import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// Get loyalty transactions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get("customer_id")

    const whereClause: any = {}
    if (customerId) {
      whereClause.customer_id = Number(customerId)
    }

    const transactions = await db.loyalty_transaction.findMany({
      where: whereClause,
      include: {
        customer: { select: { name: true } },
        order: { select: { id: true } },
      },
      orderBy: { created_at: "desc" },
      take: 100,
    })

    const formattedTransactions = transactions.map((lt) => ({
      ...lt,
      customer_name: lt.customer.name,
      order_number: lt.order?.id || null,
    }))

    return NextResponse.json({ transactions: formattedTransactions })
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

    const newTransaction = await db.$transaction(async (prisma) => {
      // Add loyalty transaction
      const transaction = await prisma.loyalty_transaction.create({
        data: {
          customer_id: Number(customer_id),
          order_id: order_id ? Number(order_id) : null,
          points_earned: points_earned || 0,
          points_redeemed: points_redeemed || 0,
          transaction_type,
          description,
        },
      })

      // Update customer loyalty points
      const pointsChange = (points_earned || 0) - (points_redeemed || 0)
      await prisma.customer.update({
        where: { id: Number(customer_id) },
        data: { loyalty_points: { increment: pointsChange }, updated_at: new Date() },
      })

      return transaction
    })

    return NextResponse.json({
      message: "Loyalty transaction recorded successfully",
      transaction: newTransaction,
    })
  } catch (error) {
    console.error("Error recording loyalty transaction:", error)
    return NextResponse.json({ error: "Failed to record loyalty transaction" }, { status: 500 })
  }
}