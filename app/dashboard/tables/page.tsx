"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Save } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { useTranslation } from "react-i18next"

export default function ManageTablesPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [numberOfTables, setNumberOfTables] = useState(0)
  const [currentTables, setCurrentTables] = useState([])
  const { t } = useTranslation()

  useEffect(() => {
    const userInfo = sessionStorage.getItem("user")
    if (!userInfo) {
      router.push("/login")
      return
    }
    const user = JSON.parse(userInfo)
    if (user.role !== "admin") {
      router.push("/dashboard")
      return
    }
    fetchTables()
  }, [router])

  const fetchTables = async () => {
    try {
      const response = await fetch("/api/tables")
      const data = await response.json()
      if (response.ok) {
        setCurrentTables(data.tables)
        setNumberOfTables(data.tables.length)
      }
    } catch (error) {
      console.error("Error fetching tables:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (numberOfTables < 0) {
      setError("Number of tables cannot be negative")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: numberOfTables }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Success",
          description: "Number of tables updated successfully.",
        })
        fetchTables()
      } else {
        setError(data.error || "Failed to update tables")
      }
    } catch (error) {
      console.error("Error updating tables:", error)
      setError("Failed to update tables")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push("/dashboard")} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("manage_tables.back_to_dashboard")}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("manage_tables.title")}</CardTitle>
            <CardDescription>{t("manage_tables.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="numberOfTables">{t("manage_tables.number_of_tables")}</Label>
                <Input
                  id="numberOfTables"
                  type="number"
                  value={numberOfTables}
                  onChange={(e) => setNumberOfTables(Number(e.target.value))}
                  min="0"
                  required
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={loading} className="flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  {loading ? t("manage_tables.saving") : t("manage_tables.save_changes")}
                </Button>
              </div>
            </form>
            
            <div className="mt-8">
              <h3 className="text-lg font-medium">
                {t("manage_tables.current_tables")} ({currentTables.length})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-4">
                {currentTables.map((table: any) => (
                  <div key={table.id} className={`p-4 rounded-lg text-center ${
                    table.status === 'available' ? 'bg-green-100' :
                    table.status === 'occupied' ? 'bg-red-100' : 'bg-yellow-100'
                  }`}>
                    <p className="font-bold">{table.table_number}</p>
                    <p className="text-sm capitalize">{t(`manage_tables.${table.status}`)}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
