import type { NextRequest } from 'next/server'

import { NextResponse } from 'next/server'

import { usersControllerSession } from '#/api'

export async function proxy(request: NextRequest) {
  const cookieString = request.headers.get('cookie') || ''

  const response = await usersControllerSession({
    headers: {
      cookie: cookieString,
    },
  }).catch(() => null)

  if (response?.data?.user) return NextResponse.next()

  const redirectUrl = new URL('/auth', request.url)
  redirectUrl.searchParams.set('redirect', request.nextUrl.pathname)

  return NextResponse.redirect(redirectUrl)
}

export const config = {
  matcher: ['/profile', '/tickets'],
}
