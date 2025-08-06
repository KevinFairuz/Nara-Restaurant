"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ArrowLeft, Loader2 } from "lucide-react"
import DashboardLayout from "@/components/DashboardLayout"
import { useTranslation } from "react-i18next"
import PaymentModal from "@/components/payment-modal"

export default function PaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { t } = useTranslation()

  useEffect(() => {
    const orderId = searchParams.get("orderId")
    if (orderId) {
      fetchOrder(orderId)
    } else {
      setLoading(false)
      setError("No order ID provided")
    }
  }, [searchParams])

  const fetchOrder = async (orderId: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/orders/${orderId}`)
      if (!response.ok) {
        throw new Error("Failed to fetch order details")
      }
      const data = await response.json()
      setSelectedOrder(data.order)
    } catch (error) {
      console.error("Error fetching order:", error)
      setError("Gagal memuat detail pesanan")
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async (paymentDetails: {
    amount: number
    payment_method: string
  }) => {
    if (!selectedOrder) return

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: selectedOrder.id,
          amount: paymentDetails.amount,
          payment_method: paymentDetails.payment_method,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setIsModalOpen(false)
        router.push(`/dashboard/receipt/${selectedOrder.id}`)
      } else {
        setError(data.error || "Gagal memproses pembayaran")
      }
    } catch (error) {
      console.error("Error processing payment:", error)
      setError("Gagal memproses pembayaran")
    } finally {
      setLoading(false)
    }
  }

  const calculateTotal = () => {
    if (!selectedOrder || !selectedOrder.order_items) return 0
    return selectedOrder.order_items.reduce(
      (total: number, item: any) => total + Number(item.menu_items.price) * item.quantity,
      0,
    )
  }

  return (
    <DashboardLayout title={t("payment.title")}>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard?tab=payments")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("add_menu_item.back_to_dashboard")}
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t("payment.title")}</CardTitle>
              <CardDescription>
                {t("payment.select_order_to_pay")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="flex justify-center items-center py-10">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
                  <p className="ml-2">{t("dashboard.loading")}</p>
                </div>
              )}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md mt-4">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
              {selectedOrder && (
                <div className="mt-6">
                  <div className="mb-4">
                    <h3 className="font-medium text-lg">{t("payment.order_details")}</h3>
                    <p className="text-gray-600">
                      {t("payment.order")} #{selectedOrder.id} - {selectedOrder.customer_name} (
                      {new Date(selectedOrder.order_time).toLocaleString()})
                    </p>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("payment.menu_item")}</TableHead>
                        <TableHead>{t("payment.quantity")}</TableHead>
                        <TableHead>{t("payment.price")}</TableHead>
                        <TableHead>{t("payment.subtotal")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.order_items.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.menu_items.name}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>
                            Rp {Number(item.menu_items.price).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            Rp {(Number(item.menu_items.price) * item.quantity).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <div className="text-lg font-semibold">
                {t("payment.total")}: Rp {calculateTotal().toLocaleString()}
              </div>
              <Button
                onClick={() => setIsModalOpen(true)}
                disabled={!selectedOrder || loading}
              >
                {t("payment.proceed_to_payment")}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      {selectedOrder && (
        <PaymentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          order={selectedOrder}
          onPaymentSubmit={handlePayment}
          loading={loading}
        />
      )}
    </DashboardLayout>
  )
}