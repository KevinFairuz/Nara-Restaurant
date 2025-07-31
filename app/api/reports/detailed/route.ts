import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "daily"
    const startDate = searchParams.get("start_date") || new Date().toISOString().split("T")[0]
    const endDate = searchParams.get("end_date") || new Date().toISOString().split("T")[0]

    let dateFilter
    let expenseDateFilter
    const params = []

    if (period === "custom") {
      dateFilter = `DATE(t.transaction_date) BETWEEN DATE($1) AND DATE($2)`
      expenseDateFilter = `DATE(expense_date) BETWEEN DATE($1) AND DATE($2)`
      params.push(startDate, endDate)
    } else {
      switch (period) {
        case "daily":
          dateFilter = `DATE(t.transaction_date) = DATE($1)`
          expenseDateFilter = `DATE(expense_date) = DATE($1)`
          params.push(startDate)
          break
        case "weekly":
          dateFilter = `DATE_PART('week', t.transaction_date) = DATE_PART('week', DATE($1)) 
                       AND DATE_PART('year', t.transaction_date) = DATE_PART('year', DATE($1))`
          expenseDateFilter = `DATE_PART('week', expense_date) = DATE_PART('week', DATE($1)) 
                               AND DATE_PART('year', expense_date) = DATE_PART('year', DATE($1))`
          params.push(startDate)
          break
        case "monthly":
          dateFilter = `DATE_PART('month', t.transaction_date) = DATE_PART('month', DATE($1)) 
                       AND DATE_PART('year', t.transaction_date) = DATE_PART('year', DATE($1))`
          expenseDateFilter = `DATE_PART('month', expense_date) = DATE_PART('month', DATE($1)) 
                               AND DATE_PART('year', expense_date) = DATE_PART('year', DATE($1))`
          params.push(startDate)
          break
        default:
          dateFilter = `DATE(t.transaction_date) = DATE($1)`
          expenseDateFilter = `DATE(expense_date) = DATE($1)`
          params.push(startDate)
      }
    }

    // Get revenue summary
    const revenueSummary = await sql.unsafe<any[]>(`SELECT 
         COUNT(DISTINCT t.id) as total_transactions,
         COUNT(DISTINCT o.id) as total_orders,
         SUM(t.amount) as total_revenue,
         AVG(t.amount) as average_order_value,
         MIN(t.amount) as min_order_value,
         MAX(t.amount) as max_order_value
       FROM transactions t
       JOIN orders o ON t.order_id = o.id
       WHERE ${dateFilter}`, params)

    // Get top selling items
    const topSellingItems = await sql.unsafe<any[]>(`SELECT 
         mi.name,
         mi.category,
         SUM(oi.quantity) as total_quantity,
         SUM(oi.price * oi.quantity) as total_revenue,
         COUNT(DISTINCT oi.order_id) as order_count
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       JOIN orders o ON oi.order_id = o.id
       JOIN transactions t ON o.id = t.order_id
       WHERE ${dateFilter}
       GROUP BY mi.id, mi.name, mi.category
       ORDER BY total_quantity DESC
       LIMIT 10`, params)

    // Get sales by category
    const salesByCategory = await sql.unsafe<any[]>(`SELECT 
         mi.category,
         SUM(oi.quantity) as total_quantity,
         SUM(oi.price * oi.quantity) as total_revenue
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       JOIN orders o ON oi.order_id = o.id
       JOIN transactions t ON o.id = t.order_id
       WHERE ${dateFilter}
       GROUP BY mi.category
       ORDER BY total_revenue DESC`, params)

    // Get hourly sales pattern
    const hourlySales = await sql.unsafe<any[]>(`SELECT 
         EXTRACT(HOUR FROM t.transaction_date) as hour,
         COUNT(DISTINCT t.id) as transaction_count,
         SUM(t.amount) as revenue
       FROM transactions t
       WHERE ${dateFilter}
       GROUP BY EXTRACT(HOUR FROM t.transaction_date)
       ORDER BY hour`, params)

    // Get table utilization
    const tableUtilization = await sql.unsafe<any[]>(`SELECT 
         tb.table_number,
         COUNT(DISTINCT o.id) as order_count,
         SUM(t.amount) as total_revenue
       FROM tables tb
       LEFT JOIN orders o ON tb.id = o.table_id
       LEFT JOIN transactions t ON o.id = t.order_id
       WHERE t.id IS NULL OR ${dateFilter}
       GROUP BY tb.id, tb.table_number
       ORDER BY total_revenue DESC NULLS LAST`, params)

    // Get payment method breakdown
    const paymentMethods = await sql.unsafe<any[]>(`SELECT 
         t.payment_method,
         COUNT(*) as transaction_count,
         SUM(t.amount) as total_amount
       FROM transactions t
       WHERE ${dateFilter}
       GROUP BY t.payment_method
       ORDER BY total_amount DESC`, params)

    // Get total expenses
    const expenseSummary = await sql.unsafe<any[]>(`SELECT COALESCE(SUM(amount), 0) as total_expenses
       FROM expenses
       WHERE ${expenseDateFilter}`, params)

    const report = {
      period,
      start_date: startDate,
      end_date: endDate,
      summary: revenueSummary[0] || {},
      total_expenses: expenseSummary[0]?.total_expenses || 0,
      top_selling_items: topSellingItems,
      sales_by_category: salesByCategory,
      hourly_sales: hourlySales,
      table_utilization: tableUtilization,
      payment_methods: paymentMethods,
    }

    return NextResponse.json({ report })
  } catch (error) {
    console.error("Error generating detailed report:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}
