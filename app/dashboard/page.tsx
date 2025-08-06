"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChefHat, Users, CreditCard, BarChart3, Clock, CheckCircle, Plus, Eye, X, Search, Filter } from "lucide-react"
import DashboardLayout from "@/components/DashboardLayout"
import { useAuth } from "@/components/AuthContext"
import { normalizeCategory, getCategoriesArray, type MenuItem } from "@/lib/constants"
import { formatIDR } from "@/lib/currency"
import { useTranslation } from "react-i18next"
import { Receipt } from "@/components/receipt"


export default function Dashboard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [tables, setTables] = useState([])
  const [orders, setOrders] = useState([])
  const [menu, setMenu] = useState([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("tables")
  const [user, setUser] = useState<any>(null)
  const [todayRevenue, setTodayRevenue] = useState(0)
  const [loading, setLoading] = useState(false)
  const { t } = useTranslation()

  useEffect(() => {
    const userInfo = sessionStorage.getItem("user")
    if (userInfo) {
      setUser(JSON.parse(userInfo))
      fetchTables()
      fetchOrders()
      fetchMenu()
      fetchTodayRevenue()

      const tabFromUrl = searchParams.get("tab")
      if (tabFromUrl) {
        setActiveTab(tabFromUrl)
      } else {
        const role = JSON.parse(userInfo).role
        switch (role) {
          case "waiter":
            setActiveTab("tables")
            break
          case "cook":
            setActiveTab("kitchen")
            break
          case "cashier":
            setActiveTab("payments")
            break
          default:
            setActiveTab("tables")
        }
      }
    }
  }, [searchParams])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchMenu()
    }, 300) // Debounce search by 300ms

    return () => clearTimeout(timeoutId)
  }, [selectedCategory, searchQuery])

  const fetchTodayRevenue = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const response = await fetch(`/api/reports/detailed?period=daily&start_date=${today}&end_date=${today}`)
      const data = await response.json()
      if (response.ok && data.report && data.report.summary) {
        setTodayRevenue(data.report.summary.total_revenue || 0)
      }
    } catch (error) {
      console.error("Error fetching today's revenue:", error)
    }
  }

  const fetchTables = async () => {
    try {
      const response = await fetch("/api/tables")
      const data = await response.json()
      setTables(data.tables || [])
    } catch (error) {
      console.error("Error fetching tables:", error)
    }
  }

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/orders")
      const data = await response.json()
      setOrders(data.orders || [])
    } catch (error) {
      console.error("Error fetching orders:", error)
    }
  }

  const fetchMenu = async () => {
    setLoading(true)
    try {
      let url = "/api/menu"
      const params = new URLSearchParams()

      if (selectedCategory !== "all") {
        params.append("category", selectedCategory)
      }
      if (searchQuery) {
        params.append("search", searchQuery)
      }

      if (params.toString()) {
        url = `${url}?${params.toString()}`
      }
      const response = await fetch(url)
      const data = await response.json()
      setMenu(data.menu || [])
    } catch (error) {
      console.error("Error fetching menu:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateTableStatus = async (tableId: number, status: string) => {
    try {
      await fetch("/api/tables", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableId, status }),
      })
      fetchTables()
    } catch (error) {
      console.error("Error updating table:", error)
    }
  }

  const updateOrderStatus = async (orderId: number, status: string) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      fetchOrders()
    } catch (error) {
      console.error("Error updating order:", error)
    }
  }

  const processPayment = async (orderId: number) => {
    router.push(`/dashboard/payment?orderId=${orderId}`)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-500"
      case "occupied":
        return "bg-red-500"
      case "reserved":
        return "bg-yellow-500"
      case "pending":
        return "bg-gray-500"
      case "processing":
        return "bg-blue-500"
      case "ready":
        return "bg-green-500"
      case "served":
        return "bg-purple-500"
      default:
        return "bg-gray-500"
    }
  }

  const canEditMenu = user?.role === "cook" || user?.role === "admin"

  return (
    <DashboardLayout title={t("dashboard.title")}>
      <div className="p-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("dashboard.available_tables")}</p>
                <p className="text-xl font-bold">{tables.filter((t: any) => t.status === "available").length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("dashboard.active_orders")}</p>
                <p className="text-xl font-bold">
                  {orders.filter((o: any) => !["paid", "cancelled"].includes(o.status)).length}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <ChefHat className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("dashboard.available_menu")}</p>
                <p className="text-xl font-bold">{menu.filter((m: any) => m.is_available).length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <CreditCard className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("dashboard.today_revenue")}</p>
                <p className="text-xl font-bold">Rp {todayRevenue.toLocaleString()}</p>
              </div>
            </div>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger
              value="tables"
              className="flex items-center gap-2"
              disabled={user?.role !== "waiter" && user?.role !== "admin"}
            >
              <Users className="h-4 w-4" />
              {t("dashboard.tables")}
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="flex items-center gap-2"
              disabled={user?.role !== "waiter" && user?.role !== "admin"}
            >
              <Clock className="h-4 w-4" />
              {t("dashboard.orders")}
            </TabsTrigger>
            <TabsTrigger
              value="kitchen"
              className="flex items-center gap-2"
              disabled={user?.role !== "cook" && user?.role !== "admin"}
            >
              <ChefHat className="h-4 w-4" />
              {t("dashboard.kitchen")}
            </TabsTrigger>
            <TabsTrigger value="menu" className="flex items-center gap-2">
              {canEditMenu ? <BarChart3 className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {t("dashboard.menu")}
            </TabsTrigger>
            <TabsTrigger
              value="payments"
              className="flex items-center gap-2"
              disabled={user?.role !== "cashier" && user?.role !== "admin"}
            >
              <CreditCard className="h-4 w-4" />
              {t("dashboard.payments")}
            </TabsTrigger>
          </TabsList>

          {/* Table Management */}
          <TabsContent value="tables">
            <Card>
              <CardHeader>
                <CardTitle>{t("dashboard.table_management")}</CardTitle>
                <CardDescription>{t("dashboard.monitor_table_availability")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {tables.map((table: any) => (
                    <Card key={table.id} className="p-4 text-center">
                      <div className="space-y-3">
                        <div className="text-lg font-semibold">{table.table_number}</div>
                        <div className="text-sm text-gray-600">
                          {t("dashboard.capacity")}: {table.capacity} {t("dashboard.people")}
                        </div>
                        <Badge className={`${getStatusColor(table.status)} text-white`}>
                          {table.status === "available"
                            ? t("dashboard.available")
                            : table.status === "occupied"
                              ? t("dashboard.occupied")
                              : t("dashboard.reserved")}
                        </Badge>
                        <div className="space-y-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateTableStatus(table.id, "occupied")}
                            disabled={table.status === "occupied"}
                            className="w-full"
                          >
                            {t("dashboard.fill_table")}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateTableStatus(table.id, "available")}
                            disabled={table.status === "available"}
                            className="w-full"
                          >
                            {t("dashboard.empty_table")}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Order Management */}
          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>{t("dashboard.order_management")}</CardTitle>
                    <CardDescription>{t("dashboard.view_manage_customer_orders")}</CardDescription>
                  </div>
                  <Button onClick={() => router.push("/dashboard/new-order")} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    {t("dashboard.new_order")}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("dashboard.order_id")}</TableHead>
                      <TableHead>{t("dashboard.table")}</TableHead>
                      <TableHead>{t("dashboard.customer")}</TableHead>
                      <TableHead>{t("dashboard.total")}</TableHead>
                      <TableHead>{t("dashboard.status")}</TableHead>
                      <TableHead>{t("dashboard.action")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order: any) => (
                      <TableRow key={order.id}>
                        <TableCell>#{order.id}</TableCell>
                        <TableCell>{order.table_number}</TableCell>
                        <TableCell>{order.customer_name}</TableCell>
                        <TableCell>{formatIDR(order.total_amount || 0)}</TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(order.status)} text-white`}>
                            {order.status === "pending"
                              ? t("dashboard.pending")
                              : order.status === "processing"
                                ? t("dashboard.processing")
                                : order.status === "ready"
                                  ? t("dashboard.ready")
                                  : order.status === "served"
                                    ? t("dashboard.served")
                                    : order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateOrderStatus(order.id, "served")}
                            disabled={order.status !== "ready"}
                          >
                            {t("dashboard.serve")}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Kitchen Management */}
          <TabsContent value="kitchen">
            <Card>
              <CardHeader>
                <CardTitle>{t("dashboard.kitchen_orders")}</CardTitle>
                <CardDescription>{t("dashboard.manage_order_preparation")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders
                    .filter((order: any) => ["pending", "processing"].includes(order.status))
                    .map((order: any) => (
                      <Card key={order.id} className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <h3 className="font-semibold text-lg">{t("dashboard.order_id")} #{order.id}</h3>
                            <p className="text-sm text-gray-600">
                              {t("dashboard.table")}: {order.table_number}
                            </p>
                            <p className="text-sm text-gray-600">
                              {t("dashboard.customer")}: {order.customer_name}
                            </p>
                            <div className="mt-3">
                              <h4 className="text-sm font-medium mb-2">{t("dashboard.order_items")}:</h4>
                              <ul className="space-y-1">
                                {order.items?.map((item: any) => (
                                  <li key={item.id} className="text-sm bg-gray-50 p-2 rounded">
                                    <span className="font-medium">{item.quantity}x</span> {item.menu_name}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Button
                              size="sm"
                              onClick={() => updateOrderStatus(order.id, "processing")}
                              disabled={order.status === "processing"}
                              className="w-full"
                            >
                              {order.status === "processing"
                                ? t("dashboard.cooking")
                                : t("dashboard.start_cooking")}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => updateOrderStatus(order.id, "cancelled")}
                              className="w-full"
                            >
                              {t("dashboard.cancel_order")}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => updateOrderStatus(order.id, "ready")}
                              disabled={order.status !== "processing"}
                              className="w-full"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              {t("dashboard.ready_to_serve")}
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  {orders.filter((order: any) => ["pending", "processing"].includes(order.status)).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <ChefHat className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>{t("dashboard.no_orders_to_process")}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Menu Management */}
          <TabsContent value="menu">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>{t("dashboard.menu_management")}</CardTitle>
                    <CardDescription>
                      {canEditMenu ? t("dashboard.update_menu_items") : t("dashboard.view_menu_items")}
                    </CardDescription>
                  </div>
                  {canEditMenu && (
                    <Button onClick={() => router.push("/dashboard/menu/add")} className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      {t("dashboard.add_menu")}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <Label htmlFor="search" className="flex items-center gap-2">
                      <Search className="h-4 w-4" />
                      {t("dashboard.search_menu")}
                    </Label>
                    <Input
                      id="search"
                      type="text"
                      placeholder={t("dashboard.search_by_name")}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex-1">
                    <Label htmlFor="category" className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      {t("dashboard.filter_by_category")}
                    </Label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder={t("dashboard.select_category")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("dashboard.all_categories")}</SelectItem>
                        {getCategoriesArray().map((category) => (
                          <SelectItem key={category} value={category}>
                            {t(`dashboard.${category.toLowerCase().replace(' ', '_')}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Search Results Summary */}
                {(searchQuery || selectedCategory !== "all") && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <p className="text-sm text-blue-700">
                      {loading ? (
                        t("dashboard.loading")
                      ) : (
                        <>
                          Found {menu.length} item{menu.length !== 1 ? 's' : ''}
                          {searchQuery && ` matching "${searchQuery}"`}
                          {selectedCategory !== "all" && ` in ${selectedCategory}`}
                        </>
                      )}
                    </p>
                    {(searchQuery || selectedCategory !== "all") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSearchQuery("")
                          setSelectedCategory("all")
                        }}
                        className="mt-1 h-6 px-2 text-xs"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Clear filters
                      </Button>
                    )}
                  </div>
                )}

                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-gray-600">{t("dashboard.loading")}</p>
                  </div>
                ) : menu.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <ChefHat className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium mb-2">
                      {searchQuery || selectedCategory !== "all"
                        ? t("dashboard.no_menu_items")
                        : "No menu items available"
                      }
                    </p>
                    {searchQuery || selectedCategory !== "all" ? (
                      <p className="text-sm text-gray-400 mb-4">
                        Try adjusting your search or filter criteria
                      </p>
                    ) : null}
                    {canEditMenu && (
                      <Button onClick={() => router.push("/dashboard/menu/add")} className="mt-2">
                        <Plus className="h-4 w-4 mr-2" />
                        Add First Menu Item
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {menu.map((item: MenuItem) => (
                      <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                        {item.photo_url && (
                          <div className="h-48 overflow-hidden">
                            <img
                              src={item.photo_url}
                              alt={item.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                            />
                          </div>
                        )}
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            <div className="flex justify-between items-start">
                              <h3 className="font-semibold text-lg">{item.name}</h3>
                              <Badge
                                variant={item.is_available ? "default" : "secondary"}
                                className={item.is_available ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}
                              >
                                {item.is_available ? t("dashboard.available") : t("dashboard.unavailable")}
                              </Badge>
                            </div>
                            
                            {item.description && (
                              <p className="text-sm text-gray-600">{item.description}</p>
                            )}
                            
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-bold text-green-600">
                                {formatIDR(item.price || 0)}
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {t(`dashboard.${item.category.toLowerCase().replace(' ', '_')}`)}
                              </Badge>
                            </div>
                            
                            <div className="flex justify-between items-center text-sm text-gray-500">
                              <span>Stock: {item.stock}</span>
                              {item.stock <= 5 && item.stock > 0 && (
                                <Badge variant="outline" className="text-orange-600 border-orange-200">
                                  Low Stock
                                </Badge>
                              )}
                              {item.stock === 0 && (
                                <Badge variant="outline" className="text-red-600 border-red-200">
                                  Out of Stock
                                </Badge>
                              )}
                            </div>
                            
                            {canEditMenu && (
                              <div className="flex gap-2 pt-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => router.push(`/dashboard/menu/edit/${item.id}`)}
                                  className="flex-1"
                                >
                                  {t("dashboard.edit")}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={async () => {
                                    try {
                                      const response = await fetch("/api/menu", {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                          id: item.id,
                                          is_available: !item.is_available,
                                        }),
                                      })
                                      
                                      if (response.ok) {
                                        fetchMenu()
                                      } else {
                                        console.error("Failed to update menu item")
                                      }
                                    } catch (error) {
                                      console.error("Error updating menu item:", error)
                                    }
                                  }}
                                  className={`flex-1 ${
                                    item.is_available
                                      ? "text-red-600 hover:text-red-700"
                                      : "text-green-600 hover:text-green-700"
                                  }`}
                                >
                                  {item.is_available ? t("dashboard.disable") : t("dashboard.enable")}
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Management */}
          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle>{t("dashboard.payment_management")}</CardTitle>
                <CardDescription>{t("dashboard.process_customer_payments")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders
                    .filter((order: any) => order.status === "served")
                    .map((order: any) => (
                      <Card key={order.id} className="p-4">
                        <div className="flex justify-between items-center">
                          <div className="space-y-1">
                            <h3 className="font-semibold">{t("dashboard.order_id")} #{order.id}</h3>
                            <p className="text-sm text-gray-600">
                              {t("dashboard.table")}: {order.table_number} | {t("dashboard.customer")}: {order.customer_name}
                            </p>
                            <p className="text-lg font-bold text-green-600">
                              {t("dashboard.total")}: Rp {order.total_amount?.toLocaleString()}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => processPayment(order.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {t("dashboard.process_payment")}
                            </Button>
                            <Receipt orderId={order.id} />
                          </div>
                        </div>
                      </Card>
                    ))}
                  {orders.filter((order: any) => order.status === "served").length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>{t("dashboard.no_payments_pending")}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}