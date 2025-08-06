"use client"

import type React from "react"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useTranslation } from "react-i18next"

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  order: any
  onPaymentSubmit: (paymentDetails: {
    amount: number
    payment_method: string
  }) => void
  loading: boolean
}

export default function PaymentModal({
  isOpen,
  onClose,
  order,
  onPaymentSubmit,
  loading,
}: PaymentModalProps) {
  const [amount, setAmount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const { t } = useTranslation()

  const total = order.order_items.reduce(
    (acc: number, item: any) => acc + Number(item.menu_items.price) * item.quantity,
    0,
  )

  const handleSubmit = () => {
    onPaymentSubmit({ amount: Number(amount), payment_method: paymentMethod })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("payment.process_payment")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-lg font-semibold">
            {t("payment.total_amount")}: Rp {total.toLocaleString()}
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">{t("payment.payment_amount")}</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number.parseInt(e.target.value))}
              placeholder={t("payment.enter_payment_amount")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="payment-method">{t("payment.payment_method")}</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue placeholder={t("payment.select_payment_method")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">{t("payment.cash")}</SelectItem>
                <SelectItem value="credit_card">
                  {t("payment.credit_card")}
                </SelectItem>
                <SelectItem value="debit_card">
                  {t("payment.debit_card")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("payment.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={loading || amount < total}>
            {loading ? t("payment.processing") : t("payment.pay")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
