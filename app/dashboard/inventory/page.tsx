"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Plus, Minus, Package, AlertTriangle } from "lucide-react"
import { useTranslation } from "react-i18next"

export default function InventoryPage() {
  const router = useRouter()
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const { t } = useTranslation()

  useEffect(() => {
    // Check if user is logged in and has permission
    const userInfo = sessionStorage.getItem("user")
    if (!userInfo) {
      router.push("/login")
      return
    }

    const user = JSON.parse(userInfo)
    if (user.role !== "cook" && user.role !== "admin") {
      router.push("/dashboard")
      return
    }

    fetchInventory()
  }, [router])

  const fetchInventory = async () => {
    try {
      const response = await fetch("/api/inventory")
      const data = await response.json()
      setInventory(data.inventory || [])
    } catch (error) {
      console.error("Error fetching inventory:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateStock = async (id: number, stock: number, action: string) => {
    try {
      await fetch("/api/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, stock, action }),
      })
      fetchInventory()
    } catch (error) {
      console.error("Error updating stock:", error)
    }
  }

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "bg-red-500 text-white"
      case "low":
        return "bg-yellow-500 text-white"
      default:
        return "bg-green-500 text-white"
    }
  }

  const getStockStatusIcon = (status: string) => {
    switch (status) {
      case "critical":
      case "low":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push("/dashboard")} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("add_menu_item.back_to_dashboard")}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              {t("inventory.inventory_management")}
            </CardTitle>
            <CardDescription>{t("inventory.monitor_ingredient_stock")}</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Stock Status Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="p-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="font-medium">{t("inventory.critical_stock")}</span>
                </div>
                <div className="text-2xl font-bold mt-1">
                  {inventory.filter((item: any) => item.stock_status === "critical").length}
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="font-medium">{t("inventory.low_stock")}</span>
                </div>
                <div className="text-2xl font-bold mt-1">
                  {inventory.filter((item: any) => item.stock_status === "low").length}
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="font-medium">{t("inventory.normal_stock")}</span>
                </div>
                <div className="text-2xl font-bold mt-1">
                  {inventory.filter((item: any) => item.stock_status === "normal").length}
                </div>
              </Card>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("inventory.item")}</TableHead>
                  <TableHead>{t("inventory.category")}</TableHead>
                  <TableHead>{t("inventory.current_stock")}</TableHead>
                  <TableHead>{t("inventory.status")}</TableHead>
                  <TableHead>{t("inventory.price")}</TableHead>
                  <TableHead>{t("inventory.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventory.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-500">{item.description}</div>
                      </div>
                    </TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{item.stock}</span>
                        {(item.stock_status === "critical" || item.stock_status === "low") && (
                          <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStockStatusColor(item.stock_status)} flex items-center gap-1 w-fit`}>
                        {getStockStatusIcon(item.stock_status)}
                        {t(`inventory.${item.stock_status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>Rp {item.price?.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStock(item.id, 1, "subtract")}
                          disabled={item.stock <= 0}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => updateStock(item.id, 1, "add")}>
                          <Plus className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const newStock = prompt(t("inventory.enter_new_stock"), item.stock.toString())
                            if (newStock && !isNaN(Number(newStock))) {
                              updateStock(item.id, Number(newStock), "set")
                            }
                          }}
                        >
                          {t("inventory.set")}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
