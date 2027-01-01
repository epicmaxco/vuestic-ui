type Rule<V = any> = (value: V) => true | string

const isEmpty = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === '' ||
  Number.isNaN(value) ||
  (Array.isArray(value) && value.length === 0)

/** All rules except `required` skip empty values, so they can be used with optional fields. */
const createRule = <V>(isValid: (value: V) => boolean, message: string): Rule<V | null | undefined> =>
  (value) => isEmpty(value) || isValid(value as V) || message

/** Value must be filled. `false` is not valid too, so the rule can be used with checkboxes. */
export const required = (message = 'This field is required'): Rule =>
  (value) => (!isEmpty(value) && value !== false && !(typeof value === 'string' && !value.trim())) || message

/** Value must be a number greater than or equal to `limit`. */
export const min = (limit: number, message = `Must be at least ${limit}`) =>
  createRule<number | string>((value) => Number(value) >= limit, message)

/** Value must be a number less than or equal to `limit`. */
export const max = (limit: number, message = `Must be at most ${limit}`) =>
  createRule<number | string>((value) => Number(value) <= limit, message)

/** String or array must have at least `length` characters or items. */
export const minLength = (length: number, message = `Length must be at least ${length}`) =>
  createRule<string | unknown[]>((value) => value.length >= length, message)

/** String or array must have at most `length` characters or items. */
export const maxLength = (length: number, message = `Length must be at most ${length}`) =>
  createRule<string | unknown[]>((value) => value.length <= length, message)

/** String must match `regExp`. */
export const pattern = (regExp: RegExp, message = 'Invalid format') =>
  createRule<string>((value) => value.search(regExp) !== -1, message)

/** String must look like an email address. */
export const email = (message = 'Must be a valid email') =>
  pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, message)
