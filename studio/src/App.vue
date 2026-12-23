<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  Cable, ChevronRight, CircleCheck, CircleHelp, ClipboardList, Cpu, FlaskConical,
  Info, Laptop, Moon, Plug, Power, Radio, RefreshCw, Send, Settings2, SquareTerminal,
  Sun, Unplug, Usb, X, Zap,
} from '@lucide/vue'
import DeviceArt from './DeviceArt.vue'
import { clientVersion, command, scenarios, useSimulation, type Task } from './simulation'
import './style.css'

const s = useSimulation()
const pages = [
  { title: '设备管理', icon: Cpu },
  { title: '终端', icon: SquareTerminal },
  { title: '任务中心', icon: ClipboardList },
  { title: '设置', icon: Settings2 },
]
const page = ref(0)
const themes = { jade: '松石绿', iris: '鸢尾紫', blue: '湖水蓝' }
const theme = ref<keyof typeof themes>('jade')
const dark = ref(false)
const solid = ref(false)
const dialog = ref<HTMLDialogElement>()
const selected = ref<number>()
const current = computed(() => s.tasks.find(t => t.id === selected.value) ?? s.tasks[0])
const status = computed(() => ({ offline: '未连接', connecting: '连接中', online: '已连接' })[s.state])
const input = ref(command)
const error = ref('')
const screen = ref<HTMLElement>()
const offline = computed(() => s.state === 'offline')
const latest = computed(() => s.tasks[0])
watch(() => latest.value?.id, id => { selected.value = id })
const hasLost = computed(() => offline.value && latest.value?.status === '未知')
const time = (t: Task) => new Date(t.started).toLocaleTimeString('zh-CN', { hour12: false })
const number = (t: Task) => '#' + String(t.id).padStart(3, '0')
function openTask(t: Task) {
  selected.value = t.id
  page.value = 2
}
function send(source: '设备管理' | '终端') {
  const id = s.submit(source, source === '终端' ? input.value : command)
  if (id === undefined) {
    error.value = '模拟环境仅支持单条 hw version，请检查输入。'
    return
  }
  selected.value = id
  error.value = ''
  if (source === '终端') input.value = ''
}
function stop() {
  if (s.busy) dialog.value?.showModal()
  else s.disconnect()
}
function interrupt() {
  dialog.value?.close()
  if (s.active) {
    openTask(s.active)
    s.disconnect()
  }
}
watch(() => s.busy, busy => { if (!busy) dialog.value?.close() })
watch([page, () => latest.value?.status], async () => {
  await nextTick()
  if (screen.value) screen.value.scrollTop = screen.value.scrollHeight
})
</script>

<template>
  <div class="workspace" :data-theme="theme" :class="{ dark, solid }">
    <aside>
      <div class="brand"><img src="/mark.svg" alt="" /><span>PM3 Studio</span></div>
      <nav aria-label="工作区">
        <button v-for="(item,i) in pages" :key="item.title" :aria-label="item.title" :title="item.title" :class="{ chosen: page===i }"
          :aria-current="page===i?'page':undefined" @click="page=i">
          <component :is="item.icon" /><span>{{ item.title }}</span>
          <i v-if="i===2 && s.busy" class="dot" />
        </button>
      </nav>
      <div class="side-foot">
        <button class="env" aria-label="模拟环境" @click="page=3"><FlaskConical /><span>模拟环境</span><ChevronRight /></button>
        <small>PM3 Studio　2.0 Alpha</small>
      </div>
    </aside>

    <main>
      <header>
        <h1>{{ pages[page].title }}</h1>
        <div class="flex">
          <span class="status" :class="{ on: s.online }" aria-live="polite"><i class="dot" />{{ status }}</span>
          <button class="round" :aria-label="dark?'切换浅色模式':'切换深色模式'" @click="dark=!dark"><Sun v-if="dark"/><Moon v-else/></button>
        </div>
      </header>

      <template v-if="page===0">
        <section class="hero">
          <div class="hero-copy">
            <small class="eyebrow"><Radio /> 模拟设备</small>
            <h2>Proxmark3 Easy</h2>
            <p>PM3 GENERIC　/　512 KB　/　USB-CDC</p>
            <div class="flex">
              <button v-if="offline" class="primary" @click="s.connect()"><Plug/>连接设备</button>
              <button v-else class="primary" @click="stop"><Power/>{{ s.busy?'中断并断开':'断开连接' }}</button>
              <button v-if="s.active" class="soft" @click="openTask(s.active)">查看进度<ChevronRight/></button>
              <button v-else-if="s.online" class="soft" @click="send('设备管理')"><RefreshCw/>再次诊断</button>
            </div>
          </div>
          <DeviceArt :online="s.online"/>
        </section>
        <p v-if="hasLost" class="notice" role="alert"><Unplug/>{{ latest.reason }}</p>
        <div class="grid">
          <section>
            <h3><Cable/>连接配置</h3>
            <label>模拟串口
              <select v-model="s.port" :disabled="!offline">
                <option v-for="port in ['COM3','COM5','/dev/ttyACM0']" :key="port" :value="port">{{ port }}　·　USB Serial Device</option>
              </select>
            </label>
            <label>测试场景
              <select v-model="s.scenario" :disabled="!offline">
                <option v-for="(label,key) in scenarios" :key="key" :value="key">{{ label }}</option>
              </select>
            </label>
          </section>
          <section>
            <h3><Cpu/>设备信息</h3>
            <dl>
              <div><dt>客户端版本</dt><dd>{{ s.online?clientVersion:'—' }}</dd></div>
              <div><dt>设备 OS</dt><dd>{{ s.online?s.firmware || '未获取':'—' }}</dd></div>
              <div><dt>微控制器</dt><dd>{{ s.online?'AT91SAM7S512':'—' }}</dd></div>
              <div><dt>兼容性</dt><dd :class="{ warn: s.online }">{{ s.compatibility }}</dd></div>
            </dl>
            <p class="hint"><Info/>{{ !s.online?'连接后自动读取模拟版本信息':s.compatibility==='不兼容'?'客户端报告固件不匹配':!s.firmware?'设备响应缺少 OS 字段':'版本号一致，尚未经过实机验证' }}</p>
          </section>
        </div>
        <section class="recent">
          <div class="bar"><h3><ClipboardList/>最近任务</h3><button class="link" @click="page=2">查看全部<ChevronRight/></button></div>
          <div v-if="!latest" class="empty"><Zap/>连接设备后，诊断记录会显示在这里</div>
          <button v-for="t in s.tasks.slice(0,3)" :key="t.id" class="row" @click="openTask(t)">
            <small>{{ number(t) }}</small><b>{{ t.source==='连接检查'?'连接检查':'读取版本' }}</b>
            <small>{{ time(t) }}</small><span class="badge" :class="{warn:t.status==='未知'}">{{ t.status }}</span><ChevronRight/>
          </button>
        </section>
      </template>

      <template v-if="page===1">
        <section class="console">
          <div class="bar">
            <h3><SquareTerminal/>模拟终端</h3>
            <button v-if="s.busy" class="soft" @click="stop">中断并断开</button>
            <button v-else-if="offline" class="soft" @click="page=0">前往连接<ChevronRight/></button>
            <button v-else class="soft" @click="openTask(latest)">查看任务<ChevronRight/></button>
          </div>
          <div ref="screen" class="output" role="log">
            <p>PM3 Studio / SIMULATION &nbsp; 仅模拟 hw version</p>
            <p v-if="!s.tasks.length">尚无会话，请先连接模拟设备。</p>
            <article v-for="t in [...s.tasks].reverse()" :key="t.id">
              <strong>{{ time(t) }}　{{ number(t) }}　[{{ t.port }}] &gt; {{ command }}</strong>
              <pre>{{ t.output.join('\n') }}</pre>
              <span>{{ t.reason }}</span>
            </article>
          </div>
          <form class="flex" @submit.prevent="send('终端')">
            <input v-model="input" aria-label="模拟命令" :disabled="!s.online || s.busy" autocomplete="off"
              placeholder="hw version" @input="error=''" @keydown.up.prevent="input=command;error=''"/>
            <button class="primary" :disabled="!s.online || s.busy || !input"><Send/>执行</button>
          </form>
          <p v-if="error" role="alert" class="warn">{{ error }}</p>
          <p v-else class="hint">{{ s.busy?'任务执行中，可以切换工作区。':'按 ↑ 填入版本诊断命令，按 Enter 提交。' }}</p>
        </section>
      </template>

      <template v-if="page===2">
        <div v-if="current" class="grid tasks">
          <section>
            <h3><ClipboardList/>任务记录</h3>
            <div class="history">
              <button v-for="t in s.tasks" :key="t.id" class="row" :class="{ chosen:current.id===t.id }" @click="openTask(t)">
                <b>{{ number(t) }}　{{ t.source==='连接检查'?'连接检查':'读取版本' }}</b>
                <span class="badge" :class="{warn:t.status==='未知'}">{{ t.status }}</span>
              </button>
            </div>
          </section>
          <section>
            <h3><CircleHelp v-if="current.status==='未知'"/><RefreshCw v-else-if="!current.finished"/><CircleCheck v-else/>
              {{ number(current) }}　{{ current.status }}</h3>
            <dl>
              <div><dt>会话与端口</dt><dd>S-{{ current.session }}　{{ current.port }}</dd></div>
              <div><dt>来源</dt><dd>{{ current.source }}</dd></div>
              <div><dt>开始时间</dt><dd>{{ time(current) }}</dd></div>
              <div><dt>耗时</dt><dd>{{ current.finished ? ((current.finished-current.started)/1000).toFixed(1)+' 秒' : '进行中' }}</dd></div>
            </dl>
            <p aria-live="polite">{{ current.reason }}</p>
            <pre class="output">&gt; {{ command }}{{ '\n'+current.output.join('\n') }}</pre>
            <button v-if="!current.finished" class="soft" @click="stop">中断并断开</button>
            <button v-else class="soft" @click="page=0">返回设备管理<ChevronRight/></button>
          </section>
        </div>
        <section v-else class="blank"><ClipboardList/><h3>暂无任务记录</h3><p>连接模拟设备后可查看任务详情。</p><button class="primary" @click="page=0">前往设备管理</button></section>
      </template>

      <template v-if="page===3">
        <section>
          <h3><Settings2/>外观</h3>
          <p>主题色</p>
          <div class="flex swatches">
            <button v-for="(label,key) in themes" :key="key" :data-theme="key" :aria-pressed="theme===key" @click="theme=key"><i class="dot"/>{{ label }}</button>
          </div>
          <label class="option">深色模式<input type="checkbox" v-model="dark"></label>
          <label class="option">减少透明效果<input type="checkbox" v-model="solid"></label>
        </section>
        <section>
          <h3><Laptop/>模拟环境</h3>
          <p>当前版本仅在内存中模拟连接和只读诊断，不会访问串口、启动外部客户端或发送数据。</p>
          <p>断开连接后可在设备管理切换场景。选择“诊断时掉线”后先连接，再执行一次诊断。</p>
          <p>最多保留 100 条任务记录。刷新页面或退出应用即清除记录并恢复默认偏好。</p>
          <button class="soft" @click="page=0"><Usb/>设备管理</button>
        </section>
      </template>
    </main>
    <dialog ref="dialog" aria-labelledby="confirm">
      <h3 id="confirm">中断任务并断开设备？</h3>
      <p>当前任务的结果将标为未知。重新连接后可以再次诊断。</p>
      <div class="flex">
        <button class="soft" autofocus @click="dialog?.close()">继续等待</button>
        <button class="danger" @click="interrupt"><X/>中断并断开</button>
      </div>
    </dialog>
  </div>
</template>
