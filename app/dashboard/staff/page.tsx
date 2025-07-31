"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Users, Calendar, Clock, DollarSign } from "lucide-react"
import { useTranslation } from "react-i18next"

export default function StaffPage() {
  const router = useRouter()
  const [staff, setStaff] = useState([])
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("staff")
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    employee_id: "",
    name: "",
    role: "",
    phone: "",
    email: "",
    hire_date: "",
    salary: "",
  })

  const { t } = useTranslation()

  const roles = ["waiter", "cook", "cashier", "manager", "cleaner"]

  useEffect(() => {
    // Check if user is logged in and has permission
    const userInfo = sessionStorage.getItem("user")
    if (!userInfo) {
      router.push("/login")
      return
    }

    const user = JSON.parse(userInfo)
    if (user.role !== "admin" && user.role !== "manager") {
      router.push("/dashboard")
      return
    }

    fetchStaff()
    fetchSchedules()
  }, [router])

  const fetchStaff = async () => {
    try {
      // Mock data for now - in real app, create API endpoint
      const mockStaff = [
        {
          id: 1,
          employee_id: "EMP001",
          name: "Ahmad Waiter",
          role: "waiter",
          phone: "+6281111111111",
          email: "ahmad@restaurant.com",
          hire_date: "2024-01-01",
          salary: 3500000,
          status: "active",
        },
        {
          id: 2,
          employee_id: "EMP002",
          name: "Siti Cook",
          role: "cook",
          phone: "+6281111111112",
          email: "siti@restaurant.com",
          hire_date: "2024-01-01",
          salary: 4000000,
          status: "active",
        },
        {
          id: 3,
          employee_id: "EMP003",
          name: "Budi Cashier",
          role: "cashier",
          phone: "+6281111111113",
          email: "budi@restaurant.com",
          hire_date: "2024-01-01",
          salary: 3500000,
          status: "active",
        },
      ]
      setStaff(mockStaff)
    } catch (error) {
      console.error("Error fetching staff:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSchedules = async () => {
    try {
      // Mock data for schedules
      const mockSchedules = [
        {
          id: 1,
          staff_name: "Ahmad Waiter",
          work_date: new Date().toISOString().split("T")[0],
          shift_start: "09:00",
          shift_end: "17:00",
          status: "scheduled",
        },
        {
          id: 2,
          staff_name: "Siti Cook",
          work_date: new Date().toISOString().split("T")[0],
          shift_start: "08:00",
          shift_end: "16:00",
          status: "present",
        },
        {
          id: 3,
          staff_name: "Budi Cashier",
          work_date: new Date().toISOString().split("T")[0],
          shift_start: "14:00",
          shift_end: "22:00",
          status: "scheduled",
        },
      ]
      setSchedules(mockSchedules)
    } catch (error) {
      console.error("Error fetching schedules:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Mock submission - in real app, call API
    console.log("Adding staff:", formData)
    setShowAddForm(false)
    setFormData({
      employee_id: "",
      name: "",
      role: "",
      phone: "",
      email: "",
      hire_date: "",
      salary: "",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500 text-white"
      case "inactive":
        return "bg-yellow-500 text-white"
      case "terminated":
        return "bg-red-500 text-white"
      case "present":
        return "bg-green-500 text-white"
      case "absent":
        return "bg-red-500 text-white"
      case "late":
        return "bg-yellow-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const formatCurrency = (amount: number) => {
    return `Rp ${amount.toLocaleString("id-ID")}`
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
            {t("staff.add_staff")}
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t("staff.add_new_staff_member")}</CardTitle>
              <CardDescription>{t("staff.create_staff_profile")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="employee_id">{t("staff.employee_id")} *</Label>
                    <Input
                      id="employee_id"
                      value={formData.employee_id}
                      onChange={(e) => setFormData((prev) => ({ ...prev, employee_id: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="name">{t("staff.name")} *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="role">{t("staff.role")} *</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, role: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("staff.select_role")} />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">{t("staff.phone")}</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">{t("staff.email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="hire_date">{t("staff.hire_date")}</Label>
                    <Input
                      id="hire_date"
                      type="date"
                      value={formData.hire_date}
                      onChange={(e) => setFormData((prev) => ({ ...prev, hire_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="salary">{t("staff.salary")} (Rp)</Label>
                    <Input
                      id="salary"
                      type="number"
                      value={formData.salary}
                      onChange={(e) => setFormData((prev) => ({ ...prev, salary: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={loading}>
                    {loading ? t("staff.creating") : t("staff.create_staff")}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                    {t("add_menu_item.cancel")}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Staff Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                {t("staff.staff_management")}
              </CardTitle>
              <CardDescription>{t("staff.manage_staff_members")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("staff.employee")}</TableHead>
                    <TableHead>{t("staff.role")}</TableHead>
                    <TableHead>{t("staff.salary")}</TableHead>
                    <TableHead>{t("staff.status")}</TableHead>
                    <TableHead>{t("staff.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staff.map((member: any) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{member.name}</div>
                          <div className="text-sm text-gray-500">{member.employee_id}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{member.role}</Badge>
                      </TableCell>
                      <TableCell className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {formatCurrency(member.salary)}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(member.status)}>{t(`staff.${member.status}`)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline">
                            {t("staff.edit")}
                          </Button>
                          <Button size="sm" variant="outline">
                            {t("staff.schedule")}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Today's Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {t("staff.today_schedule")}
              </CardTitle>
              <CardDescription>{t("staff.schedules_for_today")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("staff.staff")}</TableHead>
                    <TableHead>{t("staff.shift")}</TableHead>
                    <TableHead>{t("staff.status")}</TableHead>
                    <TableHead>{t("staff.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedules.map((schedule: any) => (
                    <TableRow key={schedule.id}>
                      <TableCell>
                        <div className="font-medium">{schedule.staff_name}</div>
                      </TableCell>
                      <TableCell className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {schedule.shift_start} - {schedule.shift_end}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(schedule.status)}>{t(`staff.${schedule.status}`)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {schedule.status === "scheduled" && (
                            <Button size="sm" variant="outline">
                              {t("staff.check_in")}
                            </Button>
                          )}
                          {schedule.status === "present" && (
                            <Button size="sm" variant="outline">
                              {t("staff.check_out")}
                            </Button>
                          )}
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
    </div>
  )
}
