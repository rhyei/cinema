'use client'

import type { JSX } from 'react'

import { parseAsStringEnum, useQueryState } from 'nuqs'

import { Contacts } from '#/app/buy/_components/contacts'
import { Pay } from '#/app/buy/_components/pay'
import { Payed } from '#/app/buy/_components/payed'
import { PickSeats } from '#/app/buy/_components/pick-seats'
import { ReviewTickets } from '#/app/buy/_components/review-tickets'

import { BuyFlowUrlParams, BuyFlowStep } from './_constants'

const STEPS: Record<BuyFlowStep, () => JSX.Element> = {
  'pick-seats': PickSeats,
  'review-tickets': ReviewTickets,
  contacts: Contacts,
  pay: Pay,
  payed: Payed,
}

export default function BuyTicketPage() {
  const [step] = useQueryState(
    BuyFlowUrlParams.STEP,
    parseAsStringEnum<BuyFlowStep>(Object.values(BuyFlowStep)).withDefault(BuyFlowStep.PICK_SEATS),
  )

  const Component = STEPS[step]

  return <Component />
}
