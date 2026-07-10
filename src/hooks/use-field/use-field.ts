import type { ChangeEventHandler, FocusEventHandler, RefObject } from 'react'

import { useRef, useState } from 'react'

import { useRerender } from '#/hooks/use-rerender/use-rerender'

/** The use field element type */
type UseFieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/** The use field register params type */
export interface UseFieldRegisterParams {
  /** The min value validation */
  max?: {
    value: number
    message: string
  }
  /** The max length validation */
  maxLength?: {
    value: number
    message: string
  }
  /** The min value validation */
  min?: {
    value: number
    message: string
  }
  /** The min length validation */
  minLength?: {
    value: number
    message: string
  }
  /** The blur event handler */
  onBlur?: FocusEventHandler<UseFieldElement>
  /** The change event handler */
  onChange?: ChangeEventHandler<UseFieldElement>
  /** The pattern validation */
  pattern?: {
    value: RegExp
    message: string
  }
  /** The required validation */
  required?: string
  /** The custom validation */
  validate?: (value: string) => string | true | Promise<string | true>
}

/** The use field resolver result type */
export interface UseFieldResolverResult<Value> {
  /** The error message */
  error?: string
  /** The parsed/validated value */
  value?: Value
}

/** The use field resolver type */
export type UseFieldResolver<Value> = (
  value: Value,
) => Promise<UseFieldResolverResult<Value>> | UseFieldResolverResult<Value>

/** The use field options type */
export interface UseFieldOptions<Value> extends UseFieldRegisterParams {
  /** The auto focus */
  autoFocus?: boolean
  /** The initial touched */
  initialTouched?: boolean
  /** The initial value of the field */
  initialValue?: Value
  /** The schema resolver */
  resolver?: UseFieldResolver<Value>
  /** The validate on blur */
  validateOnBlur?: boolean
  /** The validate on change */
  validateOnChange?: boolean
  /** The validate on mount */
  validateOnMount?: boolean
}

/** The use field return type */
export interface UseFieldReturn<Value> {
  /** The dirty state */
  dirty: boolean
  /** The error state */
  error?: string
  /** The input ref */
  ref: RefObject<UseFieldElement | null>
  /** The touched state */
  touched: boolean
  /** The clear error function */
  clearError: () => void
  /** The clear errors function (alias for useForm parity) */
  clearErrors: () => void
  /** The focus function */
  focus: () => void
  /** The get value function */
  getValue: () => Value
  /** The register function */
  register: (params?: UseFieldRegisterParams) => {
    onBlur: FocusEventHandler<UseFieldElement>
    onChange: ChangeEventHandler<UseFieldElement>
    ref: (node: UseFieldElement | null | undefined) => void
  }
  /** The reset function */
  reset: () => void
  /** The set error function */
  setError: (error: string) => void
  /** The set value function */
  setValue: (value: Value) => void
  /** The watch function */
  watch: () => Value
  /** The trigger function */
  trigger: () => Promise<boolean>
  /** The form state (for useForm parity) */
  formState: {
    error?: { message: string }
    dirty: boolean
    touched: boolean
    isValid: boolean
  }
}

/**
 * @name useField
 * @description - Hook to manage a form field
 * @category State
 * @usage medium
 */
export function useField<
  Value extends boolean | number | string | unknown = string,
  Type = Value extends string ? string : Value extends boolean ? boolean : number,
>(options: UseFieldOptions<Type>): UseFieldReturn<Type>

export function useField<
  Value extends boolean | number | string | unknown = string,
  Type = Value extends string ? string : Value extends boolean ? boolean : number,
>(initialValue: Value, options?: UseFieldOptions<Type>): UseFieldReturn<Type>

export function useField<
  Value extends boolean | number | string | unknown = string,
  Type = Value extends string ? string : Value extends boolean ? boolean : number,
>(
  initialValueOrOptions?: Value | UseFieldOptions<Type>,
  options?: UseFieldOptions<Type>,
): UseFieldReturn<Type> {
  let initialValue: Type
  let finalOptions: UseFieldOptions<Type> | undefined

  if (
    initialValueOrOptions &&
    typeof initialValueOrOptions === 'object' &&
    'initialValue' in initialValueOrOptions &&
    options === undefined
  ) {
    initialValue = (initialValueOrOptions as UseFieldOptions<Type>).initialValue as Type
    finalOptions = initialValueOrOptions as UseFieldOptions<Type>
  } else {
    initialValue = (initialValueOrOptions ?? ('' as Value)) as unknown as Type
    finalOptions = options
  }

  const inputRef = useRef<UseFieldElement | null>(null)
  const initializedRef = useRef<UseFieldElement | null>(null)
  const watchingRef = useRef(false)
  const rerender = useRerender()

  const [dirty, setDirty] = useState(false)
  const [touched, setTouched] = useState(finalOptions?.initialTouched ?? false)
  const [error, setError] = useState<string | undefined>(undefined)

  const optionsRef = useRef(finalOptions)
  optionsRef.current = finalOptions

  const getValue = () => {
    if (
      inputRef.current &&
      'checked' in inputRef.current &&
      (inputRef.current.type === 'radio' || inputRef.current.type === 'checkbox')
    )
      return inputRef.current.checked as Type
    return (inputRef.current?.value ?? initialValue) as Type
  }

  const setValue = (value: Type) => {
    if (
      inputRef.current &&
      'checked' in inputRef.current &&
      (inputRef.current.type === 'radio' || inputRef.current.type === 'checkbox')
    ) {
      inputRef.current.checked = value as boolean
      if (watchingRef.current) return rerender()
      return
    }

    inputRef.current!.value = value as string
    if (watchingRef.current) return rerender()
  }

  const reset = () => {
    setValue(initialValue)
    setDirty(false)
    setTouched(false)
    setError(undefined)
  }

  const focus = () => inputRef.current!.focus()

  const runValidation = async (params?: UseFieldRegisterParams) => {
    if (optionsRef.current?.resolver) {
      const value = getValue()
      const result = await optionsRef.current.resolver(value)
      if (result.error) {
        setError(result.error)
        return result.error
      }
      setError(undefined)
      return undefined
    }

    const mergedParams = { ...optionsRef.current, ...params }
    const hasRules =
      mergedParams.required ||
      mergedParams.min ||
      mergedParams.max ||
      mergedParams.minLength ||
      mergedParams.maxLength ||
      mergedParams.pattern ||
      mergedParams.validate

    if (!hasRules) return undefined

    const value = inputRef.current ? inputRef.current.value : String(initialValue ?? '')

    if (mergedParams.required && !value) {
      setError(mergedParams.required)
      return mergedParams.required
    }
    if (mergedParams.min && Number(value) < mergedParams.min.value) {
      setError(mergedParams.min.message)
      return mergedParams.min.message
    }
    if (mergedParams.max && Number(value) > mergedParams.max.value) {
      setError(mergedParams.max.message)
      return mergedParams.max.message
    }
    if (mergedParams.minLength && value.length < mergedParams.minLength.value) {
      setError(mergedParams.minLength.message)
      return mergedParams.minLength.message
    }
    if (mergedParams.maxLength && value.length > mergedParams.maxLength.value) {
      setError(mergedParams.maxLength.message)
      return mergedParams.maxLength.message
    }
    if (mergedParams.pattern && !mergedParams.pattern.value.test(value)) {
      setError(mergedParams.pattern.message)
      return mergedParams.pattern.message
    }

    if (mergedParams.validate) {
      const result = await mergedParams.validate(value)
      if (typeof result === 'string') {
        setError(result)
        return result
      }
    }

    setError(undefined)
    return undefined
  }

  const trigger = async (): Promise<boolean> => {
    const validationError = await runValidation()
    return !validationError
  }

  const register = (params?: UseFieldRegisterParams) => ({
    ref: (node: UseFieldElement | null | undefined) => {
      const registerParams = { ...optionsRef.current, ...params }

      if (!node) {
        inputRef.current = null
        return
      }

      inputRef.current = node

      if (initializedRef.current === node) return
      initializedRef.current = node

      if (registerParams.autoFocus) node.focus()
      if (registerParams.validateOnMount) void runValidation(registerParams)

      if (node instanceof HTMLInputElement) {
        if (node.type === 'radio') {
          node.defaultChecked = initialValue === node.value
          return
        }
        if (node.type === 'checkbox') {
          node.defaultChecked = Boolean(initialValue)
          return
        }
        node.defaultValue = String(initialValue ?? '')
        return
      }

      node.value = String(initialValue ?? '')
    },
    onChange: (async (event) => {
      const registerParams = { ...optionsRef.current, ...params }

      if (watchingRef.current) rerender()
      setDirty(getValue() !== initialValue)

      if (registerParams.validateOnChange) await runValidation(registerParams)
      else if (registerParams.validateOnBlur) setError(undefined)

      registerParams.onChange?.(event)
    }) as ChangeEventHandler<UseFieldElement>,
    onBlur: (async (event) => {
      const registerParams = { ...optionsRef.current, ...params }

      if (registerParams.validateOnBlur) await runValidation(registerParams)
      setTouched(true)

      registerParams.onBlur?.(event)
    }) as FocusEventHandler<UseFieldElement>,
  })

  const watch = () => {
    watchingRef.current = true
    return getValue()
  }

  const clearError = () => setError(undefined)
  const clearErrors = () => setError(undefined)

  const formState = {
    error: error ? { message: error } : undefined,
    dirty,
    touched,
    isValid: !error,
  }

  return {
    register,
    dirty,
    touched,
    error,
    setError,
    clearError,
    clearErrors,
    getValue,
    setValue,
    reset,
    watch,
    focus,
    trigger,
    formState,
    ref: inputRef,
  }
}
