import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

// P-06: Generate revenue reports (Cashier creates reports)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "daily"
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0]

    let dateFilter
    switch (period) {
      case "daily":
        dateFilter = `DATE(transaction_date) = DATE($1)`
        break
      case "weekly":
        dateFilter = `DATE_PART('week', transaction_date) = DATE_PART('week', DATE($1)) 
                     AND DATE_PART('year', transaction_date) = DATE_PART('year', DATE($1))`
        break
      case "monthly":
        dateFilter = `DATE_PART('month', transaction_date) = DATE_PART('month', DATE($1)) 
                     AND DATE_PART('year', transaction_date) = DATE_PART('year', DATE($1))`
        break
      default:
        dateFilter = `DATE(transaction_date) = DATE($1)`
    }

    // Get total revenue
    const revenueResult = await sql.unsafe<any[]>(`SELECT COALESCE(SUM(amount), 0) as total_revenue, COUNT(*) as total_orders
       FROM transactions
       WHERE ${dateFilter}`, [date])

    const totalRevenue = revenueResult[0].total_revenue
    const totalOrders = revenueResult[0].total_orders
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Get top selling items
    const topSellingItems = await sql.unsafe<any[]>(`SELECT mi.name, SUM(oi.quantity) as quantity, SUM(oi.price * oi.quantity) as revenue
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       JOIN orders o ON oi.order_id = o.id
       JOIN transactions t ON o.id = t.order_id
       WHERE ${dateFilter}
       GROUP BY mi.name
       ORDER BY quantity DESC
       LIMIT 5`, [date])

    // Get hourly sales
    const hourlySales = await sql.unsafe<any[]>(`SELECT 
         TO_CHAR(t.transaction_date, 'HH24:00') as hour,
         COUNT(DISTINCT t.id) as orders,
         SUM(t.amount) as revenue
       FROM transactions t
       WHERE ${dateFilter}
       GROUP BY TO_CHAR(t.transaction_date, 'HH24:00')
       ORDER BY hour`, [date])

    const reportData = {
      period,
      date,
      total_revenue: totalRevenue,
      total_orders: totalOrders,
      average_order_value: averageOrderValue,
      top_selling_items: topSellingItems,
      hourly_sales: hourlySales,
    }

    return NextResponse.json({ report: reportData })
  } catch (error) {
    console.error("Error generating report:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}
