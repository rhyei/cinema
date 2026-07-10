import type { InferMessages } from '@kanjou/react'

import type en from './assets/locales/en'

declare module '@kanjou/react' {
  export interface Register {
    locale: 'en' | 'uk'
    messages: InferMessages<typeof en>
  }
}
