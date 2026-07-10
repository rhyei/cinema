import type { Locale } from '@kanjou/react'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { I18nProvider } from '@kanjou/react'
import { Nunito } from 'next/font/google'
import { cookies } from 'next/headers'
import { NuqsAdapter } from 'nuqs/adapters/next/app'

import { usersControllerSession } from '#/api'
import { client } from '#/api/client'
import { UserProvider } from '#/app/_contexts/user'
import { loadLocale } from '#/lib/i18n'
import { cn } from '#/utils/cn'
import '#/assets/styles/globals.css'

client.setConfig({
  onRequest: async ({ options }) => {
    if (typeof window !== 'undefined') return
    const cookieStore = await import('next/headers').then(({ cookies }) => cookies())

    const cookieString = cookieStore
      .getAll()
      .map((cookie) => `${encodeURIComponent(cookie.name)}=${encodeURIComponent(cookie.value)}`)
      .join('; ')

    const headers = new Headers(options.headers)
    headers.set('cookie', cookieString)
    options.headers = headers
  },
})

const nunitoSans = Nunito({
  variable: '--font-nunito-sans',
  subsets: ['latin', 'cyrillic'],
})

export const metadata: Metadata = {
  title: 'Cinema',
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const cookieStore = await cookies()

  const sessionResult = await usersControllerSession().catch(() => null)
  const user = sessionResult?.data?.user ?? null

  const locale = (cookieStore.get('locale')?.value as Locale) || 'en'
  const messages = await loadLocale(locale)

  return (
    <html
      lang={locale}
      className={cn(
        'bg-background text-foreground font-nunito h-full antialiased overflow-x-hidden',
        nunitoSans.variable,
      )}
    >
      <body className="relative h-full p-[16px]! md:px-[120px] md:py-[64px] xl:max-w-[1440px] mx-auto my-0">
        <I18nProvider locale={locale} messages={messages}>
          <NuqsAdapter>
            <UserProvider defaultUser={user}>{children}</UserProvider>
          </NuqsAdapter>
        </I18nProvider>
      </body>
    </html>
  )
}
