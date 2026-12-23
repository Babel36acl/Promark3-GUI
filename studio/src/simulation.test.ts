import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { command, useSimulation } from './simulation'

beforeEach(() => {
  setActivePinia(createPinia())
  vi.useFakeTimers()
})
afterEach(() => { vi.useRealTimers() })

it('接收一个请求，拒绝重入和非诊断输入', () => {
  const s = useSimulation()
  expect(s.submit('终端', command)).toBeUndefined()
  s.connect()
  s.connect()
  vi.runAllTimers()
  expect(s.tasks).toHaveLength(1)
  expect(s.submit('终端', command + '\nhelp')).toBeUndefined()
  expect(s.submit('终端', command)).toBe(2)
  expect(s.submit('设备管理', command)).toBeUndefined()
  vi.runAllTimers()
  expect(s.compatibility).toBe('未验证')
})
it('中断后重连，旧任务不能写入新会话', () => {
  const s = useSimulation()
  s.connect()
  s.disconnect()
  s.connect()
  vi.runAllTimers()
  expect(s.tasks.map(t => [t.session, t.status])).toEqual([[2,'成功'], [1,'未知']])
})
it('设备在线与读取成功、版本兼容分别判定', () => {
  const s = useSimulation()
  s.scenario = 'mismatch'
  s.connect()
  vi.runAllTimers()
  expect(s.compatibility).toBe('不兼容')
  expect(s.tasks[0].status).toBe('成功')
  s.disconnect()
  s.scenario = 'unknown'
  s.connect()
  vi.runAllTimers()
  expect(s.online).toBe(true)
  expect(s.firmware).toBe('')
  expect(s.tasks[0].status).toBe('未知')
})
it('诊断掉线后不自动重试', () => {
  const s = useSimulation()
  s.scenario = 'lost'
  s.connect()
  vi.runAllTimers()
  s.submit('终端', command)
  vi.runAllTimers()
  expect(s.state).toBe('offline')
  expect(s.tasks).toHaveLength(2)
  expect(s.tasks[0].status).toBe('未知')
})
