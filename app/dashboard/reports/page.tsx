"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Download, TrendingUp, DollarSign, ShoppingCart, Users } from "lucide-react"
import { useTranslation } from "react-i18next"

export default function ReportsPage() {
  const router = useRouter()
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [period, setPeriod] = useState("daily")
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0])
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0])
  const { t } = useTranslation()

  useEffect(() => {
    // Check if user is logged in and has permission
    const userInfo = sessionStorage.getItem("user")
    if (!userInfo) {
      router.push("/login")
      return
    }

    const user = JSON.parse(userInfo)
    if (user.role !== "cashier" && user.role !== "admin") {
      router.push("/dashboard")
      return
    }

    fetchReport()
  }, [router])

  const fetchReport = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        period,
        start_date: startDate,
        end_date: endDate,
      })

      const response = await fetch(`/api/reports/detailed?${params}`)
      const data = await response.json()
      setReport({
        ...data.report,
        top_selling_items: Array.isArray(data.report?.top_selling_items) ? data.report.top_selling_items : [],
        sales_by_category: Array.isArray(data.report?.sales_by_category) ? data.report.sales_by_category : [],
        table_utilization: Array.isArray(data.report?.table_utilization) ? data.report.table_utilization : [],
      })
    } catch (error) {
      console.error("Error fetching report:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return `Rp ${(amount || 0).toLocaleString("id-ID")}`
  }

  const formatNumber = (num: number) => {
    return (num || 0).toLocaleString("id-ID")
  }

  const exportReport = () => {
    if (!report) return

    const csvContent = [
      t("reports.restaurant_sales_report"),
      `${t("reports.period")}: ${report.period}`,
      `${t("reports.date_range")}: ${report.start_date} ${t("reports.to")} ${report.end_date}`,
      "",
      t("reports.summary"),
      `${t("reports.total_revenue_label")},${report.summary.total_revenue || 0}`,
      `${t("reports.total_orders_label")},${report.summary.total_orders || 0}`,
      `${t("reports.average_order_value_label")},${report.summary.average_order_value || 0}`,
      `${t("reports.total_expenses_label")},${report.total_expenses || 0}`,
      "",
      t("reports.top_selling_items_label"),
      `${t("reports.item_label")},${t("reports.category_label")},${t("reports.quantity_label")},${t("reports.revenue_label")}`,
      ...(report.top_selling_items || []).map(
        (item: any) => `${item.name},${item.category},${item.total_quantity},${item.total_revenue}`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `restaurant-report-${report.start_date}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <Button variant="outline" onClick={() => router.push("/dashboard")} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("add_menu_item.back_to_dashboard")}
          </Button>
          {report && (
            <Button onClick={exportReport} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              {t("reports.export_csv")}
            </Button>
          )}
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t("reports.sales_reports")}</CardTitle>
            <CardDescription>{t("reports.detailed_analysis")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <Label htmlFor="period">{t("reports.period")}</Label>
                <Select value={period} onValueChange={setPeriod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">{t("reports.daily")}</SelectItem>
                    <SelectItem value="weekly">{t("reports.weekly")}</SelectItem>
                    <SelectItem value="monthly">{t("reports.monthly")}</SelectItem>
                    <SelectItem value="custom">{t("reports.custom_range")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="startDate">{t("reports.start_date")}</Label>
                <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              {period === "custom" && (
                <div>
                  <Label htmlFor="endDate">{t("reports.end_date")}</Label>
                  <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              )}
              <div className="flex items-end">
                <Button onClick={fetchReport} disabled={loading}>
                  {loading ? t("reports.loading") : t("reports.generate_report")}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {report && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <DollarSign className="h-8 w-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t("reports.total_revenue")}</p>
                      <p className="text-2xl font-bold">{formatCurrency(report.summary.total_revenue)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <ShoppingCart className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t("reports.total_orders")}</p>
                      <p className="text-2xl font-bold">{formatNumber(report.summary.total_orders)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t("reports.avg_order_value")}</p>
                      <p className="text-2xl font-bold">{formatCurrency(report.summary.average_order_value)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Users className="h-8 w-8 text-orange-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t("reports.transactions")}</p>
                      <p className="text-2xl font-bold">{formatNumber(report.summary.total_transactions)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <DollarSign className="h-8 w-8 text-red-600" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{t("reports.total_expenses")}</p>
                      <p className="text-2xl font-bold">{formatCurrency(report.total_expenses)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Selling Items */}
            <Card>
              <CardHeader>
                <CardTitle>{t("reports.top_selling_items")}</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("reports.item")}</TableHead>
                      <TableHead>{t("reports.category")}</TableHead>
                      <TableHead>{t("reports.quantity_sold")}</TableHead>
                      <TableHead>{t("reports.revenue")}</TableHead>
                      <TableHead>{t("reports.orders")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(report.top_selling_items || []).map((item: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>{formatNumber(item.total_quantity)}</TableCell>
                        <TableCell>{formatCurrency(item.total_revenue)}</TableCell>
                        <TableCell>{formatNumber(item.order_count)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Sales by Category */}
            <Card>
              <CardHeader>
                <CardTitle>{t("reports.sales_by_category")}</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("reports.category")}</TableHead>
                      <TableHead>{t("reports.items_sold")}</TableHead>
                      <TableHead>{t("reports.revenue")}</TableHead>
                      <TableHead>{t("reports.percentage_of_total")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.sales_by_category.map((category: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{category.category}</TableCell>
                        <TableCell>{formatNumber(category.total_quantity)}</TableCell>
                        <TableCell>{formatCurrency(category.total_revenue)}</TableCell>
                        <TableCell>
                          {((category.total_revenue / report.summary.total_revenue) * 100).toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Table Utilization */}
            <Card>
              <CardHeader>
                <CardTitle>{t("reports.table_utilization")}</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("reports.table")}</TableHead>
                      <TableHead>{t("reports.orders")}</TableHead>
                      <TableHead>{t("reports.revenue")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.table_utilization.map((table: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{table.table_number}</TableCell>
                        <TableCell>{formatNumber(table.order_count)}</TableCell>
                        <TableCell>{formatCurrency(table.total_revenue)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
