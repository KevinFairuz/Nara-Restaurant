"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Search, Users, Star, Calendar, Phone, Mail } from "lucide-react"
import { useTranslation } from "react-i18next"

export default function CustomersPage() {
  const router = useRouter()
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    date_of_birth: "",
  })
  const { t } = useTranslation()

  useEffect(() => {
    // Check if user is logged in and has permission
    const userInfo = sessionStorage.getItem("user")
    if (!userInfo) {
      router.push("/login")
      return
    }

    const user = JSON.parse(userInfo)
    if (user.role !== "waiter" && user.role !== "cashier" && user.role !== "admin") {
      router.push("/dashboard")
      return
    }

    fetchCustomers()
  }, [router, searchTerm])

  const fetchCustomers = async () => {
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)

      const response = await fetch(`/api/customers?${params}`)
      const data = await response.json()
      setCustomers(data.customers || [])
    } catch (error) {
      console.error("Error fetching customers:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setShowAddForm(false)
        setFormData({
          name: "",
          phone: "",
          email: "",
          address: "",
          date_of_birth: "",
        })
        fetchCustomers()
      }
    } catch (error) {
      console.error("Error creating customer:", error)
    } finally {
      setLoading(false)
    }
  }

  const getLoyaltyTier = (points: number) => {
    if (points >= 1000) return { tier: "Gold", color: "bg-yellow-500" }
    if (points >= 500) return { tier: "Silver", color: "bg-gray-400" }
    if (points >= 100) return { tier: "Bronze", color: "bg-orange-600" }
    return { tier: "Regular", color: "bg-blue-500" }
  }

  const formatCurrency = (amount: number) => {
    return `Rp ${(amount || 0).toLocaleString("id-ID")}`
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString("id-ID")
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <Button variant="outline" onClick={() => router.push("/dashboard")} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("add_menu_item.back_to_dashboard")}
          </Button>
          <Button onClick={() => setShowAddForm(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            {t("customers.add_customer")}
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t("customers.add_new_customer")}</CardTitle>
              <CardDescription>{t("customers.create_customer_profile")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">{t("customers.name")} *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">{t("customers.phone")}</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">{t("customers.email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="date_of_birth">{t("customers.date_of_birth")}</Label>
                    <Input
                      id="date_of_birth"
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(e) => setFormData((prev) => ({ ...prev, date_of_birth: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">{t("customers.address")}</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={loading}>
                    {loading ? t("customers.creating") : t("customers.create_customer")}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                    {t("add_menu_item.cancel")}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {t("customers.customer_management")}
                </CardTitle>
                <CardDescription>{t("customers.manage_customer_profiles")}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder={t("customers.search_customers_placeholder")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 w-64"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("customers.customer")}</TableHead>
                  <TableHead>{t("customers.contact")}</TableHead>
                  <TableHead>{t("customers.loyalty_tier")}</TableHead>
                  <TableHead>{t("customers.points")}</TableHead>
                  <TableHead>{t("customers.total_spent")}</TableHead>
                  <TableHead>{t("customers.visits")}</TableHead>
                  <TableHead>{t("customers.last_visit")}</TableHead>
                  <TableHead>{t("customers.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer: any) => {
                  const loyaltyTier = getLoyaltyTier(customer.loyalty_points)
                  return (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{customer.name}</div>
                          {customer.date_of_birth && (
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(customer.date_of_birth)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {customer.phone && (
                            <div className="text-sm flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {customer.phone}
                            </div>
                          )}
                          {customer.email && (
                            <div className="text-sm flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {customer.email}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${loyaltyTier.color} text-white flex items-center gap-1 w-fit`}>
                          <Star className="h-3 w-3" />
                          {loyaltyTier.tier}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-medium">{customer.loyalty_points}</span>
                      </TableCell>
                      <TableCell>{formatCurrency(customer.total_spent)}</TableCell>
                      <TableCell>
                        <span className="font-medium">{customer.visit_count}</span>
                      </TableCell>
                      <TableCell>{formatDate(customer.last_order_date)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline">
                            {t("customers.view")}
                          </Button>
                          <Button size="sm" variant="outline">
                            {t("customers.edit")}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
                {customers.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-4 text-gray-500">
                      {t("customers.no_customers_found")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
