import { useRouter } from 'next/navigation'
import { parseAsFloat, parseAsJson, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs'

import { cinemaControllerGetFilmSchedule } from '#/api'
import { BuyFlowUrlParams, BuyFlowStep } from '#/app/buy/_constants'
import { useQuery } from '#/hooks'

export function usePickSeats() {
  const router = useRouter()

  const [query, setQuery] = useQueryStates({
    [BuyFlowUrlParams.SELECTED_SEATS]: parseAsJson(
      (value) => value as { row: number; column: number }[],
    ).withDefault([]),
    [BuyFlowUrlParams.FILM_ID]: parseAsString,
    [BuyFlowUrlParams.DATE]: parseAsString,
    [BuyFlowUrlParams.TIME]: parseAsString,
    [BuyFlowUrlParams.HALL_NAME]: parseAsString,
    [BuyFlowUrlParams.FULL_PRICE]: parseAsFloat.withDefault(0),
    [BuyFlowUrlParams.STEP]: parseAsStringEnum<BuyFlowStep>(Object.values(BuyFlowStep)),
  })

  const scheduleQuery = useQuery(async () => {
    const response = await cinemaControllerGetFilmSchedule({
      path: { filmId: query[BuyFlowUrlParams.FILM_ID]! },
    })

    if (!response.data?.schedules.length) return undefined
    const schedule = response.data.schedules.find(
      (schedule) => schedule.date === query[BuyFlowUrlParams.DATE],
    )

    const seance = schedule?.seances.find(
      (seance) =>
        seance.time === query[BuyFlowUrlParams.TIME] &&
        seance.hall.name === query[BuyFlowUrlParams.HALL_NAME],
    )

    return seance?.hall.places
  })

  const handleSeatClick = (row: number, column: number) => {
    const seat = scheduleQuery.data?.[row]?.[column]
    if (!seat || seat.type === 'blocked') return

    const isSelected = query[BuyFlowUrlParams.SELECTED_SEATS].some(
      (seat) => seat.row === row && seat.column === column,
    )

    if (isSelected) {
      void setQuery({
        [BuyFlowUrlParams.SELECTED_SEATS]: query[BuyFlowUrlParams.SELECTED_SEATS].filter(
          (s) => !(s.row === row && s.column === column),
        ),
        [BuyFlowUrlParams.FULL_PRICE]: query[BuyFlowUrlParams.FULL_PRICE] - seat.price,
      })
    } else {
      void setQuery({
        [BuyFlowUrlParams.SELECTED_SEATS]: [
          ...query[BuyFlowUrlParams.SELECTED_SEATS],
          { row, column },
        ],
        [BuyFlowUrlParams.FULL_PRICE]: query[BuyFlowUrlParams.FULL_PRICE] + seat.price,
      })
    }
  }

  const handleNext = async () => {
    await setQuery({ [BuyFlowUrlParams.STEP]: BuyFlowStep.REVIEW_TICKETS })
  }

  const handleBack = () => {
    router.push(`/film/${query[BuyFlowUrlParams.FILM_ID]}`)
  }

  return {
    state: {
      selectedSeats: query[BuyFlowUrlParams.SELECTED_SEATS],
    },
    queries: {
      schedule: scheduleQuery,
    },
    functions: {
      handleSeatClick,
      handleNext,
      handleBack,
    },
  }
}
