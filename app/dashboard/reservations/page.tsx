"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Calendar, Clock, Users } from "lucide-react"
import { useTranslation } from "react-i18next"

export default function ReservationsPage() {
  const router = useRouter()
  const [reservations, setReservations] = useState([])
  const [tables, setTables] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    table_id: "",
    customer_name: "",
    customer_phone: "",
    reservation_date: new Date().toISOString().split("T")[0],
    reservation_time: "",
    party_size: "",
    notes: "",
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
    if (user.role !== "waiter" && user.role !== "admin") {
      router.push("/dashboard")
      return
    }

    fetchReservations()
    fetchTables()
  }, [router, selectedDate])

  const fetchReservations = async () => {
    try {
      const response = await fetch(`/api/reservations?date=${selectedDate}`)
      const data = await response.json()
      setReservations(data.reservations || [])
    } catch (error) {
      console.error("Error fetching reservations:", error)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          table_id: Number(formData.table_id),
          party_size: Number(formData.party_size),
        }),
      })

      if (response.ok) {
        setShowAddForm(false)
        setFormData({
          table_id: "",
          customer_name: "",
          customer_phone: "",
          reservation_date: new Date().toISOString().split("T")[0],
          reservation_time: "",
          party_size: "",
          notes: "",
        })
        fetchReservations()
      }
    } catch (error) {
      console.error("Error creating reservation:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-blue-500 text-white"
      case "seated":
        return "bg-green-500 text-white"
      case "completed":
        return "bg-gray-500 text-white"
      case "cancelled":
        return "bg-red-500 text-white"
      case "no_show":
        return "bg-orange-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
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
            {t("reservations.new_reservation")}
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t("reservations.new_reservation")}</CardTitle>
              <CardDescription>{t("reservations.create_table_reservation")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="customer_name">{t("reservations.customer_name")}</Label>
                    <Input
                      id="customer_name"
                      value={formData.customer_name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, customer_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="customer_phone">{t("reservations.phone_number")}</Label>
                    <Input
                      id="customer_phone"
                      value={formData.customer_phone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, customer_phone: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="party_size">{t("reservations.party_size")}</Label>
                    <Input
                      id="party_size"
                      type="number"
                      min="1"
                      value={formData.party_size}
                      onChange={(e) => setFormData((prev) => ({ ...prev, party_size: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="table_id">{t("reservations.table")}</Label>
                    <Select
                      value={formData.table_id}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, table_id: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("reservations.select_table")} />
                      </SelectTrigger>
                      <SelectContent>
                        {tables.map((table: any) => (
                          <SelectItem key={table.id} value={table.id.toString()}>
                            {table.table_number} ({t("reservations.capacity")}: {table.capacity})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="reservation_date">{t("reservations.date")}</Label>
                    <Input
                      id="reservation_date"
                      type="date"
                      value={formData.reservation_date}
                      onChange={(e) => setFormData((prev) => ({ ...prev, reservation_date: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="reservation_time">{t("reservations.time")}</Label>
                    <Input
                      id="reservation_time"
                      type="time"
                      value={formData.reservation_time}
                      onChange={(e) => setFormData((prev) => ({ ...prev, reservation_time: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">{t("reservations.notes")}</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder={t("reservations.special_requests_placeholder")}
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={loading}>
                    {loading ? t("reservations.creating") : t("reservations.create_reservation")}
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
                  <Calendar className="h-5 w-5" />
                  {t("reservations.reservations")}
                </CardTitle>
                <CardDescription>{t("reservations.manage_table_reservations")}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="date">{t("reservations.date")}:</Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-auto"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("reservations.time")}</TableHead>
                  <TableHead>{t("reservations.customer")}</TableHead>
                  <TableHead>{t("reservations.phone")}</TableHead>
                  <TableHead>{t("reservations.table")}</TableHead>
                  <TableHead>{t("reservations.party_size")}</TableHead>
                  <TableHead>{t("reservations.status")}</TableHead>
                  <TableHead>{t("reservations.notes")}</TableHead>
                  <TableHead>{t("reservations.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservations.map((reservation: any) => (
                  <TableRow key={reservation.id}>
                    <TableCell className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {reservation.reservation_time}
                    </TableCell>
                    <TableCell>{reservation.customer_name}</TableCell>
                    <TableCell>{reservation.customer_phone}</TableCell>
                    <TableCell>{reservation.table_number}</TableCell>
                    <TableCell className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {reservation.party_size}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(reservation.status)}>{t(`reservations.${reservation.status}`)}</Badge>
                    </TableCell>
                    <TableCell>{reservation.notes}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {reservation.status === "confirmed" && (
                          <Button size="sm" variant="outline">
                            {t("reservations.seat")}
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          {t("reservations.edit")}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {reservations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-4 text-gray-500">
                      {t("reservations.no_reservations_found")}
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
