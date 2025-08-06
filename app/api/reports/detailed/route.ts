import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "daily"
    const startDateParam = searchParams.get("start_date") || new Date().toISOString().split("T")[0]
    const endDateParam = searchParams.get("end_date") || new Date().toISOString().split("T")[0]

    let queryStartDate: Date
    let queryEndDate: Date

    if (period === "custom") {
      queryStartDate = startOfDay(new Date(startDateParam))
      queryEndDate = endOfDay(new Date(endDateParam))
    } else {
      const date = new Date(startDateParam)
      switch (period) {
        case "daily":
          queryStartDate = startOfDay(date)
          queryEndDate = endOfDay(date)
          break
        case "weekly":
          queryStartDate = startOfWeek(date, { weekStartsOn: 1 })
          queryEndDate = endOfWeek(date, { weekStartsOn: 1 })
          break
        case "monthly":
          queryStartDate = startOfMonth(date)
          queryEndDate = endOfMonth(date)
          break
        default:
          queryStartDate = startOfDay(date)
          queryEndDate = endOfDay(date)
      }
    }

    // Get revenue summary from transactions
    const revenueSummary = await db.transactions.aggregate({
      _sum: { amount: true },
      _count: { id: true },
      where: {
        transaction_date: {
          gte: queryStartDate,
          lte: queryEndDate,
        },
      },
    })

    // Get order count for the period
    const orderCount = await db.orders.count({
      where: {
        created_at: {
          gte: queryStartDate,
          lte: queryEndDate,
        },
      },
    })

    // Get top selling items
    const topSellingItemsRaw = await db.order_items.groupBy({
      by: ["menu_item_id"],
      _sum: { quantity: true },
      _count: { order_id: true },
      where: {
        orders: {
          created_at: {
            gte: queryStartDate,
            lte: queryEndDate,
          },
        },
      },
      orderBy: {
        _sum: { quantity: "desc" },
      },
      take: 10,
    })

    const topSellingItems = await Promise.all(
      topSellingItemsRaw.map(async (item) => {
        const menuItem = await db.menu_items.findUnique({
          where: { id: item.menu_item_id || 0 },
          select: { name: true, category: true, price: true },
        })
        return {
          name: menuItem?.name || "Unknown",
          category: menuItem?.category || "Unknown",
          total_quantity: item._sum.quantity || 0,
          total_revenue: Number((menuItem?.price || 0)) * (item._sum.quantity || 0),
          order_count: item._count.order_id || 0,
        }
      }),
    )

    // Get sales by category
    const salesByCategoryRaw = await db.order_items.groupBy({
      by: ["menu_item_id"],
      _sum: { quantity: true },
      where: {
        orders: {
          created_at: {
            gte: queryStartDate,
            lte: queryEndDate,
          },
        },
      },
    })

    const salesByCategoryMap = new Map<string, { total_quantity: number; total_revenue: number }>()

    for (const item of salesByCategoryRaw) {
      const menuItem = await db.menu_items.findUnique({
        where: { id: item.menu_item_id || 0 },
        select: { category: true, price: true },
      })
      if (menuItem && menuItem.category) {
        const current = salesByCategoryMap.get(menuItem.category) || { total_quantity: 0, total_revenue: 0 }
        salesByCategoryMap.set(menuItem.category, {
          total_quantity: current.total_quantity + (item._sum.quantity || 0),
          total_revenue: current.total_revenue + (Number(menuItem.price) * (item._sum.quantity || 0)),
        })
      }
    }

    const salesByCategory = Array.from(salesByCategoryMap.entries()).map(([category, data]) => ({
      category,
      total_quantity: data.total_quantity,
      total_revenue: data.total_revenue,
    })).sort((a, b) => b.total_revenue - a.total_revenue)

    // Get hourly sales pattern from transactions
    const hourlySalesRaw = await db.transactions.findMany({
      where: {
        transaction_date: {
          gte: queryStartDate,
          lte: queryEndDate,
        },
      },
      select: {
        transaction_date: true,
        amount: true,
      },
    })

    const hourlySalesMap = new Map<number, { transaction_count: number; revenue: number }>()

    hourlySalesRaw.forEach((transaction) => {
      if (transaction.transaction_date) {
        const hour = transaction.transaction_date.getHours()
        const current = hourlySalesMap.get(hour) || { transaction_count: 0, revenue: 0 }
        hourlySalesMap.set(hour, {
          transaction_count: current.transaction_count + 1,
          revenue: current.revenue + Number(transaction.amount),
        })
      }
    })

    const hourlySales = Array.from(hourlySalesMap.entries())
      .sort(([hourA], [hourB]) => hourA - hourB)
      .map(([hour, data]) => ({
        hour,
        transaction_count: data.transaction_count,
        revenue: data.revenue,
      }))

    // Get table utilization
    const tableUtilizationRaw = await db.orders.groupBy({
      by: ["table_id"],
      _count: { id: true },
      _sum: { total_amount: true },
      where: {
        created_at: {
          gte: queryStartDate,
          lte: queryEndDate,
        },
      },
    })

    const tableUtilization = await Promise.all(
      tableUtilizationRaw.map(async (item) => {
        const table = await db.tables.findUnique({
          where: { id: item.table_id || 0 },
          select: { table_number: true },
        })
        return {
          table_number: table?.table_number || "Unknown",
          order_count: item._count.id || 0,
          total_revenue: Number(item._sum.total_amount) || 0,
        }
      }),
    )

    // Get payment method breakdown
    const paymentMethods = await db.transactions.groupBy({
      by: ["payment_method"],
      _count: { id: true },
      _sum: { amount: true },
      where: {
        transaction_date: {
          gte: queryStartDate,
          lte: queryEndDate,
        },
      },
      orderBy: {
        _sum: { amount: "desc" },
      },
    })

    const report = {
      period,
      start_date: startDateParam,
      end_date: endDateParam,
      summary: {
        total_transactions: revenueSummary._count.id || 0,
        total_orders: orderCount || 0,
        total_revenue: Number(revenueSummary._sum.amount) || 0,
        average_order_value: revenueSummary._sum.amount && revenueSummary._count.id 
          ? Number(revenueSummary._sum.amount) / revenueSummary._count.id : 0,
        min_order_value: null,
        max_order_value: null,
      },
      total_expenses: 0, // No expense table in current schema
      top_selling_items: topSellingItems,
      sales_by_category: salesByCategory,
      hourly_sales: hourlySales,
      table_utilization: tableUtilization,
      payment_methods: paymentMethods.map(pm => ({
        payment_method: pm.payment_method || "Unknown",
        transaction_count: pm._count.id,
        total_amount: Number(pm._sum.amount) || 0,
      })),
    }

    return NextResponse.json({ report })
  } catch (error) {
    console.error("Error generating detailed report:", error)
    return NextResponse.json({ error: "Failed to generate report", details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}
