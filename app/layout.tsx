import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { I18nProvider } from "@/components/i18n-provider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Sistem Manajemen Restoran",
  description: "Solusi lengkap manajemen restoran",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const lang = "id"

  return (
    <html lang={lang}>
      <body className={inter.className}>
        <I18nProvider locale={lang}>{children}</I18nProvider>
      </body>
    </html>
  )
}

