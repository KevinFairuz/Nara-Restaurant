"use client"

import React from "react"
import { I18nextProvider } from "react-i18next"
import i18n from "@/lib/i18n"

interface I18nProviderProps {
  children: React.ReactNode
  locale: string // locale is kept for potential future use, but i18n instance is now singleton
}

export function I18nProvider({ children, locale }: I18nProviderProps) {
  // The i18n instance is now managed globally in lib/i18n.ts
  // We just need to provide it to the context.
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}