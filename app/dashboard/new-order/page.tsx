"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Plus, ArrowLeft } from "lucide-react"
import DashboardLayout from "@/components/DashboardLayout"
import { useTranslation } from "react-i18next"

export default function NewOrderPage() {
  const router = useRouter()
  const [tables, setTables] = useState([])
  const [menu, setMenu] = useState([])
  const [selectedTable, setSelectedTable] = useState("")
  const [customerName, setCustomerName] = useState("")
  const [orderItems, setOrderItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { t } = useTranslation()

  useEffect(() => {
    fetchTables()
    fetchMenu()
  }, [])

  const fetchTables = async () => {
    try {
      const response = await fetch("/api/tables")
      const data = await response.json()
      setTables(data.tables?.filter((table: any) => table.status === "available") || [])
    } catch (error) {
      console.error("Error fetching tables:", error)
    }
  }

  const fetchMenu = async () => {
    try {
      const response = await fetch("/api/menu")
      const data = await response.json()
      setMenu(data.menu?.filter((item: any) => item.is_available) || [])
    } catch (error) {
      console.error("Error fetching menu:", error)
    }
  }

  const addOrderItem = () => {
    setOrderItems([...orderItems, { menu_item_id: "", quantity: 1 }])
  }

  const removeOrderItem = (index: number) => {
    const newItems = [...orderItems]
    newItems.splice(index, 1)
    setOrderItems(newItems)
  }

  const updateOrderItem = (index: number, field: string, value: any) => {
    const newItems = [...orderItems]
    newItems[index][field] = value
    setOrderItems(newItems)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!selectedTable) {
      setError("Silakan pilih meja")
      setLoading(false)
      return
    }

    if (!customerName) {
      setError("Silakan masukkan nama pelanggan")
      setLoading(false)
      return
    }

    if (orderItems.length === 0) {
      setError("Silakan tambahkan minimal satu item pesanan")
      setLoading(false)
      return
    }

    const invalidItems = orderItems.filter((item) => !item.menu_item_id || !item.quantity)
    if (invalidItems.length > 0) {
      setError("Silakan pilih menu dan jumlah untuk semua item")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table_id: Number.parseInt(selectedTable),
          customer_name: customerName,
          items: orderItems.map((item) => ({
            menu_item_id: Number.parseInt(item.menu_item_id),
            quantity: Number.parseInt(item.quantity),
          })),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        router.push("/dashboard")
      } else {
        setError(data.error || "Gagal membuat pesanan")
      }
    } catch (error) {
      console.error("Error creating order:", error)
      setError("Gagal membuat pesanan")
    } finally {
      setLoading(false)
    }
  }

  const getMenuItemPrice = (menuItemId: string) => {
    const item = menu.find((item: any) => item.id.toString() === menuItemId)
    return item ? item.price : 0
  }

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      const price = getMenuItemPrice(item.menu_item_id)
      return total + price * (Number.parseInt(item.quantity) || 0)
    }, 0)
  }

  return (
    <DashboardLayout title={t("new_order.title")}>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button variant="outline" onClick={() => router.push("/dashboard")} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              {t("add_menu_item.back_to_dashboard")}
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t("new_order.create_new_order")}</CardTitle>
              <CardDescription>{t("new_order.enter_order_details")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="table">{t("new_order.table")}</Label>
                    <Select value={selectedTable} onValueChange={setSelectedTable}>
                      <SelectTrigger>
                        <SelectValue placeholder={t("new_order.select_table")} />
                      </SelectTrigger>
                      <SelectContent>
                        {tables.map((table: any) => (
                          <SelectItem key={table.id} value={table.id.toString()}>
                            {table.table_number} ({t("new_order.capacity")}: {table.capacity})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customerName">{t("new_order.customer_name")}</Label>
                    <Input
                      id="customerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t("new_order.enter_customer_name")}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">{t("new_order.order_items")}</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addOrderItem}
                      className="flex items-center gap-1 bg-transparent"
                    >
                      <Plus className="h-4 w-4" />
                      {t("new_order.add_item")}
                    </Button>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("new_order.menu_item")}</TableHead>
                        <TableHead>{t("new_order.quantity")}</TableHead>
                        <TableHead>{t("new_order.price")}</TableHead>
                        <TableHead>{t("new_order.subtotal")}</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orderItems.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Select
                              value={item.menu_item_id.toString()}
                              onValueChange={(value) => updateOrderItem(index, "menu_item_id", value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("new_order.select_menu")} />
                              </SelectTrigger>
                              <SelectContent>
                                {menu.map((menuItem: any) => (
                                  <SelectItem key={menuItem.id} value={menuItem.id.toString()}>
                                    {menuItem.name} - Rp {menuItem.price.toLocaleString()}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => updateOrderItem(index, "quantity", e.target.value)}
                              className="w-20"
                            />
                          </TableCell>
                          <TableCell>Rp {getMenuItemPrice(item.menu_item_id).toLocaleString()}</TableCell>
                          <TableCell>
                            Rp{" "}
                            {(
                              getMenuItemPrice(item.menu_item_id) * (Number.parseInt(item.quantity) || 0)
                            ).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Button type="button" variant="ghost" size="sm" onClick={() => removeOrderItem(index)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {orderItems.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-4 text-gray-500">
                            {t("new_order.no_items_yet")}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}
              </form>
            </CardContent>
            <CardFooter className="flex justify-between">
              <div className="text-lg font-semibold">Total: Rp {calculateTotal().toLocaleString()}</div>
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? t("new_order.creating_order") : t("new_order.create_order")}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
