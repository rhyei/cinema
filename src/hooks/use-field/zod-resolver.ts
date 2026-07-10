import type z from 'zod'

import type { UseFieldResolverResult } from './use-field'

export function zodResolver<Value>(
  schema: z.ZodSchema<Value>,
): (value: Value) => Promise<UseFieldResolverResult<Value>> {
  return async (value: Value) => {
    const result = await schema.safeParseAsync(value)

    if (result.success) {
      return { value: result.data }
    }

    const error = result.error.issues[0]?.message

    return { error }
  }
}
