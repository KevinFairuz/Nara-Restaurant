"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChefHat, User, Lock, UserCheck } from "lucide-react"
import { useTranslation } from "react-i18next"

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("waiter")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { t } = useTranslation()

  const demoCredentials = [
    { username: "admin", password: "admin123", role: "admin", name: t("login.administrator") },
    { username: "waiter1", password: "waiter123", role: "waiter", name: t("login.waiter_name") },
    { username: "cook1", password: "cook123", role: "cook", name: t("login.cook_name") },
    { username: "cashier1", password: "cashier123", role: "cashier", name: t("login.cashier_name") },
  ]

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      // Simulasi validasi login
      const credential = demoCredentials.find(
        (cred) => cred.username === username && cred.password === password && cred.role === role,
      )

      if (credential) {
        // Store user info in session storage
        sessionStorage.setItem(
          "user",
          JSON.stringify({
            username: credential.username,
            role: credential.role,
            name: credential.name,
          }),
        )
        router.push("/dashboard")
      } else {
        setError(t("login.invalid_credentials"))
      }
    } catch (error) {
      setError(t("login.login_failed"))
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = (credential: any) => {
    setUsername(credential.username)
    setPassword(credential.password)
    setRole(credential.role)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 p-4">
      <div className="w-full max-w-md">
        {/* Logo dan Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-orange-500 p-3 rounded-full">
              <ChefHat className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Nara Restaurant</h1>
          <p className="text-gray-600">Sistem Manajemen Restoran</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">{t("login.title")}</CardTitle>
            <CardDescription>{t("login.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {t("login.username")}
                </Label>
                <Input
                  id="username"
                  placeholder={t("login.username_placeholder")}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  {t("login.password")}
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={t("login.password_placeholder")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role" className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4" />
                  {t("login.position")}
                </Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder={t("login.select_position")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">{t("login.administrator")}</SelectItem>
                    <SelectItem value="waiter">{t("login.waiter")}</SelectItem>
                    <SelectItem value="cook">{t("login.cook")}</SelectItem>
                    <SelectItem value="cashier">{t("login.cashier")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600 text-center">{error}</p>
                </div>
              )}

              <Button type="submit" className="w-full h-11 bg-orange-500 hover:bg-orange-600" disabled={loading}>
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {t("login.logging_in")}
                  </div>
                ) : (
                  t("login.login_button")
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">© 2025 Nara Restaurant.</p>
        </div>
      </div>
    </div>
  )
}
