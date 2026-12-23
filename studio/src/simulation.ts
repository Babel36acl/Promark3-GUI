import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const scenarios = {
  normal: '正常连接',
  mismatch: '固件不匹配',
  unknown: '版本字段缺失',
  lost: '诊断时掉线',
}
export type Scenario = keyof typeof scenarios
export interface Task {
  id: number
  session: number
  port: string
  source: '连接检查' | '设备管理' | '终端'
  started: number
  finished?: number
  status: '执行中' | '成功' | '未知'
  output: string[]
  reason: string
}

export const clientVersion = 'v4.23346'
export const command = 'hw version'

// Browser and desktop share this in-memory fixture. No user input reaches a shell.
export const useSimulation = defineStore('simulation', () => {
  const scenario = ref<Scenario>('normal')
  const port = ref('COM3')
  const session = ref(0)
  const state = ref<'offline' | 'connecting' | 'online'>('offline')
  const firmware = ref('')
  const tasks = ref<Task[]>([])
  const active = computed(() => tasks.value.find(t => t.status === '执行中'))
  const online = computed(() => state.value === 'online')
  const busy = computed(() => !!active.value)
  const compatibility = computed(() => !online.value ? '待检查' :
    scenario.value === 'mismatch' ? '不兼容' : '未验证')
  let timer: ReturnType<typeof setTimeout> | undefined
  let sequence = 0

  function finish(task: Task, status: '成功' | '未知', reason: string) {
    task.reason = reason
    task.finished = Date.now()
    task.status = status
  }
  function disconnect(reason = '已中断会话，未取得完整结果。') {
    clearTimeout(timer)
    if (active.value) finish(active.value, '未知', reason)
    firmware.value = ''
    state.value = 'offline'
  }

  function submit(source: Task['source'], input: string) {
    if (busy.value || input !== command) return
    if (source === '连接检查') {
      if (state.value !== 'offline') return
      state.value = 'connecting'
      session.value++
    } else if (!online.value) return

    const id = ++sequence
    const mode = scenario.value
    tasks.value.unshift({
      id, source, session: session.value, port: port.value, started: Date.now(),
      output: ['[Client] Iceman / ' + clientVersion], status: '执行中', reason: '等待模拟设备响应…',
    })
    tasks.value.splice(100)
    timer = setTimeout(() => {
      const task = active.value
      if (!task || task.id !== id) return
      if (mode === 'lost' && source !== '连接检查') {
        disconnect('模拟设备掉线，任务未自动重发。')
        return
      }
      task.output.push('[Model] PM3 GENERIC / AT91SAM7S512 / 512 KB')
      state.value = 'online'
      if (mode === 'unknown') {
        task.output.push('BuildInfo ... <unrecognized>')
        finish(task, '未知', '设备已响应，但未识别到 OS 版本。')
        return
      }
      firmware.value = mode === 'mismatch' ? 'v4.21611' : clientVersion
      task.output.push('OS ... Iceman / ' + firmware.value)
      if (mode === 'mismatch') task.output.push('[!] ARM firmware does not match')
      finish(task, '成功', mode === 'mismatch' ? '已读取版本，客户端报告固件不匹配。' : '已读取客户端和设备 OS 版本。')
    }, source === '连接检查' ? 1100 : 3000)
    return id
  }
  function connect() { return submit('连接检查', command) }
  return { scenario, port, state, session, firmware, tasks, active, busy, online,
    compatibility, connect, disconnect, submit }
})
