import { describe, it, expect } from 'vitest'

import { required, min, max, minLength, maxLength, pattern, email } from '../index'

describe('validation-rules', () => {
  it.each([
    ['required', required(), ['a', 0, [1], true], ['', '  ', null, undefined, [], false, NaN]],
    ['min', min(3), [3, 4, '3'], [2, '2', 'abc']],
    ['max', max(3), [3, -1, '3'], [4, '10', 'abc']],
    ['minLength', minLength(2), ['ab', [1, 2]], ['a', [1]]],
    ['maxLength', maxLength(2), ['ab', [1, 2]], ['abc', [1, 2, 3]]],
    ['pattern', pattern(/^\d+$/g), ['12', '12'], ['a1']],
    ['email', email(), ['a@b.co', 'a.b+c@d.e.org'], ['a', 'a@b', 'a b@c.d', '@b.co']],
  ] as [string, (v: any) => true | string, any[], any[]][])('%s', (_, rule, valid, invalid) => {
    valid.forEach((value) => expect(rule(value)).toBe(true))
    invalid.forEach((value) => expect(rule(value)).toBeTypeOf('string'))
  })

  it('should skip empty values in optional fields', () => {
    [min(3), max(-1), minLength(2), pattern(/a/), email()].forEach((rule) => {
      ['', null, undefined].forEach((value) => expect(rule(value as any)).toBe(true))
    })
  })

  it('should use the custom message', () => {
    expect(required('Fill me')('')).toBe('Fill me')
    expect(max(6, 'Too much')(7)).toBe('Too much')
  })
})
