import type z from 'zod'

export function zodResolver(
  schema: z.ZodSchema,
): (values: any) => Promise<{ errors: Record<string, string>; values: any }> {
  return async (values: any) => {
    const result = await schema.safeParseAsync(values)

    if (result.success) {
      return { errors: {}, values: result.data }
    }

    const errors = result.error.issues.reduce(
      (acc, issue) => {
        acc[String(issue.path?.[0])] = issue.message
        return acc
      },
      {} as Record<string, string>,
    )

    return { errors, values: {} }
  }
}
