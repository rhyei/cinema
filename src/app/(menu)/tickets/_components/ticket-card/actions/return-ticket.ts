'use server'

import { revalidatePath } from 'next/cache'

import { cinemaControllerCancelCinemaOrder } from '#/api'

export async function returnTicketAction(orderId: string) {
  await cinemaControllerCancelCinemaOrder({
    body: { orderId },
  })
  revalidatePath('/tickets')
}
