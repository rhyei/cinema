import { parseAsFloat, useQueryState } from 'nuqs'

import type { CreateOtpDto } from '#/api'

import { otpsControllerCreateOtp } from '#/api'
import { AuthFlowUrlParams, AuthFlowStep } from '#/app/auth/_constants'
import { useField, useMutation } from '#/hooks'

export function usePhoneStep() {
  const [phone, setPhone] = useQueryState(AuthFlowUrlParams.PHONE)
  const [, setStep] = useQueryState(AuthFlowUrlParams.STEP)
  const [, setLastRetryAt] = useQueryState(AuthFlowUrlParams.LAST_RETRY_AT, parseAsFloat)
  const [, setRetryDelay] = useQueryState(AuthFlowUrlParams.RETRY_DELAY, parseAsFloat)

  const phoneField = useField(phone || '', { validateOnChange: true, validateOnBlur: true })

  const createOtpMutation = useMutation((body: CreateOtpDto) => otpsControllerCreateOtp({ body }))

  const handlePhoneSubmit = async () => {
    try {
      const createOtpResponse = await createOtpMutation.mutateAsync({
        phone: phoneField.getValue(),
      })

      if (!createOtpResponse.data) return
      await setLastRetryAt(Date.now())
      await setRetryDelay(createOtpResponse.data.retryDelay)

      await setPhone(phoneField.getValue())
      await setStep(AuthFlowStep.OTP)
    } catch {}
  }

  return {
    mutations: {
      createOtp: createOtpMutation,
    },
    functions: {
      handlePhoneSubmit,
    },
    features: {
      phoneField,
    },
  }
}
