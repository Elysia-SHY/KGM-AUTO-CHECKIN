/**
 * 北京日期与 token 年龄计算的单元测试（node:test，无第三方依赖）。
 * 运行：node --test test/
 */

import test from 'node:test'
import assert from 'node:assert/strict'

import { beijingDateAgeDays, beijingDateStr } from '../utils/date.js'

test('beijingDateStr 固定按北京时间输出 YYYY-MM-DD', () => {
  // UTC 2026-12-02 17:00 = 北京时间 2026-12-03 01:00
  assert.equal(beijingDateStr(new Date('2026-12-02T17:00:00Z')), '2026-12-03')
})

test('beijingDateAgeDays 计算两个北京日期之间的天数', () => {
  const now = new Date('2026-12-03T12:00:00+08:00')
  assert.equal(beijingDateAgeDays('2026-12-03', now), 0)
  assert.equal(beijingDateAgeDays('2026-12-01', now), 2)
  assert.equal(beijingDateAgeDays('2026-11-26', now), 7)
})

test('beijingDateAgeDays 对缺失/非法日期返回 Infinity（视为需要刷新）', () => {
  const now = new Date('2026-12-03T12:00:00+08:00')
  assert.equal(beijingDateAgeDays(undefined, now), Infinity)
  assert.equal(beijingDateAgeDays('', now), Infinity)
  assert.equal(beijingDateAgeDays('not-a-date', now), Infinity)
})

test('beijingDateAgeDays 跨 UTC 日期边界时仍按北京日期计算', () => {
  // 2026-12-03 00:30 北京时间 = 2026-12-02 16:30 UTC
  const now = new Date('2026-12-02T16:30:00Z')
  assert.equal(beijingDateAgeDays('2026-12-02', now), 1)
  assert.equal(beijingDateAgeDays('2026-12-03', now), 0)
})
