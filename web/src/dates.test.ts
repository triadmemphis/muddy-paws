import { expect, test } from 'vitest'
import { addDays, formatDay, formatSpan } from './dates.ts'

test('addDays rolls over the end of a month', () => {
  expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
})

test('formatSpan rounds to whole weeks', () => {
  expect(formatSpan(28)).toBe('4 weeks')
  expect(formatSpan(24)).toBe('3 weeks')
  expect(formatSpan(25.5)).toBe('4 weeks')
  expect(formatSpan(8)).toBe('1 week')
})

test('formatSpan keeps spans under a week in days', () => {
  expect(formatSpan(1)).toBe('1 day')
  expect(formatSpan(6)).toBe('6 days')
})

test('formatDay shows the year only when it is not this year', () => {
  expect(formatDay('2026-09-12', '2026')).toBe('Sep 12')
  expect(formatDay('2025-12-30', '2026')).toBe('Dec 30, 2025')
})
