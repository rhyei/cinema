import type { CinemaTicket } from '#/api'

import { returnTicketAction } from '#/app/(menu)/tickets/_components/ticket-card/actions/return-ticket'
import { parseDDMMYY } from '#/app/_utils/parse-date-string'
import { useDisclosure } from '#/hooks'

interface TicketCardProps {
  ticket: CinemaTicket
}

export function useTicketCard({ ticket }: TicketCardProps) {
  const date = parseDDMMYY(ticket.seance.date)

  const drawer = useDisclosure()

  const handleReturnTicket = async () => {
    drawer.close()
    await returnTicketAction(ticket.orderId)
  }

  return {
    state: { date },
    functions: { handleReturnTicket },
    features: { drawer },
  }
}
