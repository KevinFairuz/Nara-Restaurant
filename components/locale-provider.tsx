// components/locale-provider.tsx (Server Component)
import { cookies } from "next/headers"
import { I18nProvider } from "./i18n-provider"

export default async function LocaleProvider({ children }: { children: React.ReactNode }) {
  const lang = cookies().get("locale")?.value || "en"

  return <I18nProvider locale={lang}>{children}</I18nProvider>
}
