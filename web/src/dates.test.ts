import { expect, test } from 'vitest'
import { addDays } from './dates.ts'

test('addDays rolls over the end of a month', () => {
  expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
})
