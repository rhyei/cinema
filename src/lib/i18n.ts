import type { Locale, Messages } from '@kanjou/react'

import { createI18n } from '@kanjou/react/server'
import { cookies } from 'next/headers'

const locales = {
  en: () => import('../assets/locales/en'),
  uk: () => import('../assets/locales/uk'),
}

export async function loadLocale(locale: Locale): Promise<Messages> {
  const loader = locales[locale]
  const messages = await loader()
  return messages.default as unknown as Messages
}

export async function getI18n() {
  const cookieStore = await cookies()
  const locale = (cookieStore.get('locale')?.value as Locale) || 'en'
  const messages = await loadLocale(locale)
  return createI18n({ locale, messages })
}
