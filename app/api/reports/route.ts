import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'

// P-06: Generate revenue reports (Cashier creates reports)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "daily"
    const dateParam = searchParams.get("date") || new Date().toISOString().split("T")[0]
    const queryDate = new Date(dateParam)

    let startDate: Date
    let endDate: Date

    switch (period) {
      case "daily":
        startDate = startOfDay(queryDate)
        endDate = endOfDay(queryDate)
        break
      case "weekly":
        startDate = startOfWeek(queryDate, { weekStartsOn: 1 }) // Monday
        endDate = endOfWeek(queryDate, { weekStartsOn: 1 })
        break
      case "monthly":
        startDate = startOfMonth(queryDate)
        endDate = endOfMonth(queryDate)
        break
      default:
        startDate = startOfDay(queryDate)
        endDate = endOfDay(queryDate)
    }

    // Get total revenue and total orders
    const revenueData = await db.payment.aggregate({
      _sum: { amount: true },
      _count: { id: true },
      where: {
        created_at: {
          gte: startDate,
          lte: endDate,
        },
      },
    })

    const totalRevenue = revenueData._sum.amount || 0
    const totalOrders = revenueData._count.id || 0
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Get top selling items
    const topSellingItems = await db.order_item.groupBy({
      by: ["menu_item_id"],
      _sum: { quantity: true },
      _count: { order_id: true },
      _avg: { price: true }, // To calculate revenue per item
      where: {
        order: {
          created_at: {
            gte: startDate,
            lte: endDate,
          },
        },
      },
      orderBy: {
        _sum: { quantity: "desc" },
      },
      take: 5,
    })

    const topSellingItemsWithNames = await Promise.all(
      topSellingItems.map(async (item) => {
        const menuItem = await db.menu_item.findUnique({
          where: { id: item.menu_item_id },
          select: { name: true, category: true },
        })
        return {
          name: menuItem?.name || "Unknown",
          category: menuItem?.category || "Unknown",
          quantity: item._sum.quantity || 0,
          revenue: (item._sum.quantity || 0) * (item._avg.price || 0),
        }
      }),
    )

    // Get hourly sales (fetch all payments for the period and group in memory)
    const paymentsForHourly = await db.payment.findMany({
      where: {
        created_at: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        created_at: true,
        amount: true,
      },
    })

    const hourlySalesMap = new Map<string, { orders: number; revenue: number }>()

    paymentsForHourly.forEach((payment) => {
      const hour = payment.created_at.getHours().toString().padStart(2, '0') + ':00'
      const current = hourlySalesMap.get(hour) || { orders: 0, revenue: 0 }
      hourlySalesMap.set(hour, { orders: current.orders + 1, revenue: current.revenue + payment.amount })
    })

    const hourlySales = Array.from(hourlySalesMap.entries())
      .sort(([hourA], [hourB]) => hourA.localeCompare(hourB))
      .map(([hour, data]) => ({ hour, orders: data.orders, revenue: data.revenue }))

    const reportData = {
      period,
      date: dateParam,
      total_revenue: totalRevenue,
      total_orders: totalOrders,
      average_order_value: averageOrderValue,
      top_selling_items: topSellingItemsWithNames,
      hourly_sales: hourlySales,
    }

    return NextResponse.json({ report: reportData })
  } catch (error) {
    console.error("Error generating report:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}