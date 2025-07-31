"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Printer } from "lucide-react"

interface ReceiptProps {
  orderId: number
}

export function Receipt({ orderId }: ReceiptProps) {
  const [receipt, setReceipt] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const fetchReceipt = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/receipts/${orderId}`)
      const data = await response.json()
      if (response.ok) {
        setReceipt(data.receipt)
      }
    } catch (error) {
      console.error("Error fetching receipt:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const formatCurrency = (amount: number) => {
    return `Rp ${amount.toLocaleString("id-ID")}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("id-ID")
  }

  if (!receipt) {
    return (
      <Button onClick={fetchReceipt} disabled={loading}>
        {loading ? "Loading..." : "Generate Receipt"}
      </Button>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 print:hidden">
        <Button onClick={handlePrint} size="sm">
          <Printer className="h-4 w-4 mr-1" />
          Print
        </Button>
        <Button onClick={() => setReceipt(null)} variant="outline" size="sm">
          Close
        </Button>
      </div>

      <Card className="max-w-md mx-auto print:shadow-none print:border-none">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-lg">{receipt.restaurant_info.name}</CardTitle>
          <div className="text-sm text-gray-600">
            <p>{receipt.restaurant_info.address}</p>
            <p>{receipt.restaurant_info.phone}</p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <Separator />

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Receipt No:</span>
              <span>{receipt.receipt_number}</span>
            </div>
            <div className="flex justify-between">
              <span>Order ID:</span>
              <span>#{receipt.order_id}</span>
            </div>
            <div className="flex justify-between">
              <span>Table:</span>
              <span>{receipt.table_number}</span>
            </div>
            <div className="flex justify-between">
              <span>Customer:</span>
              <span>{receipt.customer_name}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{formatDate(receipt.transaction_date)}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment:</span>
              <span className="capitalize">{receipt.payment_method}</span>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <h3 className="font-medium text-sm">Order Items:</h3>
            {receipt.items.map((item: any, index: number) => (
              <div key={index} className="flex justify-between text-sm">
                <div className="flex-1">
                  <div>{item.menu_name}</div>
                  <div className="text-gray-500">
                    {item.quantity} x {formatCurrency(item.price)}
                  </div>
                </div>
                <div>{formatCurrency(item.quantity * item.price)}</div>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(receipt.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (10%):</span>
              <span>{formatCurrency(receipt.tax)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total:</span>
              <span>{formatCurrency(receipt.total)}</span>
            </div>
          </div>

          <Separator />

          <div className="text-center text-sm text-gray-600">
            <p>Thank you for your visit!</p>
            <p>Please come again</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
