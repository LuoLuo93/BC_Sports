<template>
  <div class="screen-root" ref="rootRef">
    <div class="stage" :style="stageStyle">
      <div class="bg-grid"></div>
      <div class="bg-glow glow-a"></div>
      <div class="bg-glow glow-b"></div>
      <div class="scan-line"></div>

      <!-- ============ 顶部标题 ============ -->
      <header class="s-header">
        <div class="hd-left">
          <div class="hd-date">{{ dateText }}</div>
          <div class="hd-time">{{ timeText }}</div>
        </div>
        <div class="hd-center">
          <h1 class="hd-title">销售总览</h1>
          <div class="hd-sub">B.C.SPORTS · SALES OVERVIEW</div>
          <svg class="hd-deco" viewBox="0 0 900 24" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="decoGrad" x1="0" x2="1">
                <stop offset="0" stop-color="#22d3ee" stop-opacity="0" />
                <stop offset="0.5" stop-color="#22d3ee" />
                <stop offset="1" stop-color="#22d3ee" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 4 H300 L330 20 H570 L600 4 H900" fill="none" stroke="url(#decoGrad)" stroke-width="2" />
          </svg>
        </div>
        <div class="hd-right">
          <span class="demo-tag" :class="{ error: loadError }">{{ statusText }}</span>
          <button type="button" class="fs-btn" @click="toggleFullscreen" :aria-label="isFullscreen ? '退出全屏' : '全屏'">
            {{ isFullscreen ? '退出全屏' : '全屏展示' }}
          </button>
        </div>
      </header>

      <!-- ============ 主体三栏 ============ -->
      <main class="s-body">
        <!-- 左栏 -->
        <section class="col col-side">
          <div class="panel tiles-panel">
            <div class="panel-title">核心指标<em>本月</em></div>
            <div class="tiles">
              <div v-for="t in tiles" :key="t.label" class="tile">
                <div class="tile-label">{{ t.label }}</div>
                <div class="tile-value">{{ fmt(tween[t.label]) }}<small>{{ t.unit }}</small></div>
                <div v-if="t.trend !== null" class="tile-trend" :class="t.trend >= 0 ? 'up' : 'down'">
                  {{ t.trend >= 0 ? '▲' : '▼' }} {{ Math.abs(t.trend) }}%
                </div>
              </div>
            </div>
          </div>

          <div class="panel flex-1">
            <div class="panel-title">渠道分布<em>占比</em></div>
            <div class="panel-body"><v-chart :option="channelOpt" autoresize /></div>
          </div>

          <div class="panel flex-1">
            <div class="panel-title">品类销售排行<em>TOP 5</em></div>
            <div class="panel-body"><v-chart :option="categoryOpt" autoresize /></div>
          </div>
        </section>

        <!-- 中栏 -->
        <section class="col col-center">
          <div class="hero">
            <div class="hero-main">
              <div class="hero-label">今日实时销售额</div>
              <div class="hero-value">
                <span class="hero-prefix">¥</span>
                <span v-if="!today" class="digit">—</span>
                <span v-for="(ch, i) in today ? heroDigits : []" :key="i" :class="ch === ',' ? 'sep' : 'digit'">{{ ch }}</span>
              </div>
            </div>
            <div class="hero-side">
              <div class="mini">
                <span>今日订单</span>
                <b>{{ today ? fmt(tween.orders) : '—' }}<small>单</small></b>
              </div>
              <div class="mini">
                <span>平均客单价</span>
                <b>{{ today ? '¥' + fmt(tween.avg) : '—' }}</b>
              </div>
            </div>
          </div>

          <div class="panel trend-panel">
            <div class="panel-title">近30日销售趋势<em>万元 / 单</em></div>
            <div class="panel-body"><v-chart :option="trendOpt" autoresize /></div>
          </div>

          <div class="center-bottom">
            <div class="panel">
              <div class="panel-title">今日分时销售<em>万元</em></div>
              <div class="panel-body"><v-chart :option="hourlyOpt" autoresize /></div>
            </div>
            <div class="panel">
              <div class="panel-title">实时订单<i class="live-dot"></i></div>
              <div class="ticker">
                <div class="ticker-head"><span>时间</span><span>门店</span><span>商品</span><span>金额</span></div>
                <transition-group name="tk" tag="div" class="ticker-list">
                  <div v-for="o in latest" :key="o.id" class="ticker-row">
                    <span class="t-time">{{ o.time }}</span>
                    <span class="t-shop">{{ o.shop }}</span>
                    <span class="t-prod">{{ o.product }}</span>
                    <span class="t-amt">{{ o.amount }}</span>
                  </div>
                </transition-group>
              </div>
            </div>
          </div>
        </section>

        <!-- 右栏 -->
        <section class="col col-side">
          <div class="panel goal-panel">
            <div class="panel-title">本月目标达成<em>{{ monthLabel }}</em></div>
            <div class="goal-wrap">
              <v-chart :option="goalOpt" autoresize class="goal-chart" />
                            <div class="goal-nums">
                <div><span>已完成</span><b>{{ goalNums.cur }}<small>万</small></b></div>
                <div><span>目标</span><b>{{ goalNums.tgt }}<small>万</small></b></div>
                <div><span>差额</span><b class="hl">{{ goalNums.gap }}<small>万</small></b></div>
              </div>
            </div>
          </div>

          <div class="panel flex-1">
            <div class="panel-title">今日门店排行<em>TOP 8 · 万元</em></div>
            <ol class="rank-list">
              <li v-for="(s, i) in shops" :key="s.code" class="rank-item">
                <span class="rank-no" :class="'r' + Math.min(i + 1, 4)">{{ i + 1 }}</span>
                <span class="rank-name">{{ s.name }}</span>
                <span class="rank-bar"><i :style="{ width: Math.max(0, (s.value / shopMax) * 100) + '%' }"></i></span>
                <span class="rank-val">{{ s.value.toFixed(2) }}</span>
              </li>
            </ol>
          </div>

          <div class="panel member-panel">
            <div class="panel-title">会员增长<em>近12月</em></div>
            <div class="panel-body"><v-chart :option="memberOpt" autoresize /></div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: 'SalesOverview' })
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import '@/utils/echarts'
import VChart from 'vue-echarts'
import { getOverviewMock } from './salesOverviewMock'
import { getSalesToday, getSalesTrend, getSalesMonth, getSalesGoal, getSalesMembers } from '@/api/bigscreen'
import { trendOption, hourlyOption, channelOption, categoryOption, goalGaugeOption, memberOption } from './salesOverviewOptions'

const DESIGN_W = 1920
const DESIGN_H = 1080

const data = reactive(getOverviewMock())

// ============ 画布等比缩放（按 1920×1080 设计稿适配容器）============
const rootRef = ref(null)
const scale = ref(1)
const offset = reactive({ x: 0, y: 0 })
let ro = null
function fit() {
  const el = rootRef.value
  if (!el) return
  const w = el.clientWidth
  const h = el.clientHeight
  const s = Math.min(w / DESIGN_W, h / DESIGN_H)
  scale.value = s
  offset.x = (w - DESIGN_W * s) / 2
  offset.y = (h - DESIGN_H * s) / 2
}
const stageStyle = computed(() => ({
  width: DESIGN_W + 'px',
  height: DESIGN_H + 'px',
  transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale.value})`,
}))

// ============ 时钟 ============
const dateText = ref('')
const timeText = ref('')
const monthLabel = ref('')
const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
function updateClock() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  dateText.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${WEEK[d.getDay()]}`
  timeText.value = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  monthLabel.value = `${d.getMonth() + 1}月`
}

// ============ 全屏 ============
const isFullscreen = ref(false)
function toggleFullscreen() {
  if (!document.fullscreenElement) rootRef.value?.requestFullscreen?.()
  else document.exitFullscreen?.()
}
function onFsChange() {
  isFullscreen.value = !!document.fullscreenElement
  setTimeout(fit, 80)
}

// ============ 数字缓动 ============
const tween = reactive({ sales: 0, orders: 0, avg: 0 })
data.tiles.forEach((t) => { tween[t.label] = 0 })
;['本月销售额', '本月订单数', '本月客单价', '本月日均'].forEach((l) => { tween[l] = 0 })
const rafs = {}
function tweenTo(key, to, duration = 1200) {
  cancelAnimationFrame(rafs[key])
  const from = tween[key] ?? 0
  const t0 = performance.now()
  const step = (now) => {
    const k = Math.min(1, (now - t0) / duration)
    tween[key] = from + (to - from) * (1 - Math.pow(1 - k, 3))
    if (k < 1) rafs[key] = requestAnimationFrame(step)
  }
  rafs[key] = requestAnimationFrame(step)
}
const fmt = (v) => Math.round(v ?? 0).toLocaleString('en-US')
const heroDigits = computed(() => Math.round(tween.sales).toLocaleString('en-US').split(''))

// ============ 图表 ============
const trend = ref(null)
const trendOpt = computed(() => {
  if (trend.value) {
    return trendOption({ days: trend.value.days, sales: trend.value.sales, orders: trend.value.orders })
  }
  return trendOption({ days: data.days, sales: data.trendSales, orders: data.trendOrders })
})
// 金额接口单位为元，图表与排行按万元展示；当前小时之后不画点
const hourlyOpt = computed(() => {
  const nowHour = new Date().getHours()
  const values = today.value ? today.value.hourly.map((v, h) => (h <= nowHour ? +(v / 10000).toFixed(2) : null)) : []
  return hourlyOption({ hours: data.hours, today: values })
})
const channelOpt = computed(() => channelOption(data.channels))
const categoryOpt = computed(() => categoryOption(data.categories))
const goalOpt = computed(() => goalGaugeOption(goal.value ? Number(goal.value.percent) : data.goal.percent))
// 目标达成三数字:真实优先,失败回退mock(万元)
const goalNums = computed(() => {
  if (!goal.value) return { cur: data.goal.current, tgt: data.goal.target, gap: data.goal.target - data.goal.current }
  const wan = (v) => Math.round(Number(v) / 10000)
  return {
    cur: wan(goal.value.currentAmount),
    tgt: wan(goal.value.targetAmount),
    gap: wan(Number(goal.value.targetAmount) - Number(goal.value.currentAmount)),
  }
})
const memberOpt = computed(() => {
  if (members.value) {
    return memberOption({ months: members.value.months.map((m) => parseInt(m.slice(5), 10) + '月'), members: members.value.counts })
  }
  return memberOption({ months: data.memberMonths, members: data.members })
})
const shops = computed(() => (today.value?.stores ?? []).map((s) => ({ code: s.code, name: s.name, value: s.amount / 10000 })))
// 左侧核心指标:真实优先,接口失败回退mock
const tiles = computed(() => {
  if (!month.value) return data.tiles
  const m = month.value
  const wan = (v) => Math.round(Number(v) / 10000)
  return [
    { label: '本月销售额', value: wan(m.monthSalesAmount), unit: '万', trend: m.salesMom },
    { label: '本月订单数', value: m.monthOrderCount, unit: '单', trend: m.ordersMom },
    { label: '本月客单价', value: Math.round(Number(m.monthAvgOrderAmount)), unit: '元', trend: m.avgMom },
    { label: '本月日均', value: wan(m.monthAvgPerDayAmount), unit: '万', trend: null },
  ]
})
const shopMax = computed(() => Math.max(1e-9, ...shops.value.map((s) => s.value)))
const latest = computed(() => (today.value?.latest ?? []).map((b) => ({
  id: `${b.src}-${b.billId}`,
  time: new Date(b.billTime).toLocaleTimeString('zh-CN', { hour12: false }),
  shop: b.storeName,
  product: (b.src === 'RETURN' ? '[退] ' : '') + (b.productName ?? '') + (b.itemCount > 1 ? ` 等${b.itemCount}项` : ''),
  amount: (b.amount < 0 ? '-¥' : '¥') + Math.abs(b.amount).toLocaleString('en-US'),
})))

// ============ 今日数据：每分钟拉取一次（后端缓存60秒）============
const today = ref(null)
const month = ref(null)
const goal = ref(null)
const members = ref(null)
const loadError = ref(false)
const statusText = computed(() => {
  if (loadError.value) return today.value ? `刷新失败 · 数据停留在 ${today.value.queriedAt}` : '今日数据加载失败'
  return today.value ? `实时数据 ${today.value.queriedAt} · 渠道/品类为演示` : '加载中…'
})
async function loadToday() {
  try {
    const res = await getSalesToday()
    if (res.code !== 200) throw new Error(res.message)
    today.value = res.data
    loadError.value = false
    tweenTo('sales', res.data.salesAmount, 900)
    tweenTo('orders', res.data.orderCount, 900)
    tweenTo('avg', res.data.avgOrderAmount, 900)
    getSalesTrend().then((r) => {
      if (r.code === 200 && r.data) trend.value = r.data
    }).catch(() => {})
    getSalesMonth().then((r) => {
      if (r.code === 200 && r.data) {
        month.value = r.data
        tweenTo('本月销售额', tiles.value[0].value, 900)
        tweenTo('本月订单数', tiles.value[1].value, 900)
        tweenTo('本月客单价', tiles.value[2].value, 900)
        tweenTo('本月日均', tiles.value[3].value, 900)
      }
    }).catch(() => {})
    getSalesGoal().then((r) => {
      if (r.code === 200 && r.data) goal.value = r.data
    }).catch(() => {})
    getSalesMembers().then((r) => {
      if (r.code === 200 && r.data) members.value = r.data
    }).catch(() => {})
  } catch {
    loadError.value = true
  }
}

let liveTimer = null
let clockTimer = null

onMounted(() => {
  updateClock()
  clockTimer = setInterval(updateClock, 1000)
  fit()
  ro = new ResizeObserver(fit)
  ro.observe(rootRef.value)
  document.addEventListener('fullscreenchange', onFsChange)

  data.tiles.forEach((t) => tweenTo(t.label, t.value, 1600))
  loadToday()
  liveTimer = setInterval(loadToday, 60000)
})

onUnmounted(() => {
  clearInterval(clockTimer)
  clearInterval(liveTimer)
  ro?.disconnect()
  Object.values(rafs).forEach(cancelAnimationFrame)
  document.removeEventListener('fullscreenchange', onFsChange)
})
</script>

<style scoped>
.screen-root {
  --cyan: #22d3ee;
  --blue: #3b82f6;
  --violet: #8b5cf6;
  --green: #34d399;
  --amber: #fbbf24;
  --text: #e6f1ff;
  --text-2: #9fb6d9;
  --text-3: #5f7aa6;
  --line: rgba(56, 189, 248, 0.28);

  position: relative;
  width: 100%;
  height: calc(100vh - var(--layout-header-h) - var(--layout-tab-h) - var(--layout-footer-h) - var(--layout-pad-y) * 2);
  min-height: 520px;
  margin: calc(-1 * var(--layout-pad-y)) calc(-1 * var(--layout-pad-x));
  overflow: hidden;
  background: #030a1c;
  color: var(--text);
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.screen-root:fullscreen {
  height: 100vh;
  margin: 0;
}

.stage {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  display: flex;
  flex-direction: column;
  padding: 18px 28px 24px;
  background: linear-gradient(180deg, #050f2b 0%, #061638 55%, #040d26 100%);
  overflow: hidden;
}

/* ============ 背景氛围 ============ */
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(56, 189, 248, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(56, 189, 248, 0.05) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at 50% 40%, #000 30%, transparent 85%);
  pointer-events: none;
}

.bg-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  pointer-events: none;
}
.glow-a { width: 700px; height: 500px; left: -150px; top: 80px; background: rgba(37, 99, 235, 0.28); }
.glow-b { width: 700px; height: 500px; right: -150px; bottom: 0; background: rgba(139, 92, 246, 0.22); }

.scan-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 160px;
  background: linear-gradient(180deg, transparent, rgba(34, 211, 238, 0.05), transparent);
  animation: scan 9s linear infinite;
  pointer-events: none;
}
@keyframes scan { from { top: -160px; } to { top: 1080px; } }

/* ============ 标题栏 ============ */
.s-header {
  position: relative;
  z-index: 2;
  height: 84px;
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 1fr 900px 1fr;
  align-items: start;
}

.hd-left { padding-top: 10px; }
.hd-date { font-size: 18px; color: var(--text-2); letter-spacing: 0.06em; }
.hd-time { font-size: 34px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--cyan); text-shadow: 0 0 18px rgba(34, 211, 238, 0.6); }

.hd-center { position: relative; text-align: center; }
.hd-title {
  margin: 0;
  font-size: 46px;
  font-weight: 800;
  letter-spacing: 0.5em;
  text-indent: 0.5em;
  background: linear-gradient(180deg, #ffffff 20%, #7dd3fc 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 16px rgba(56, 189, 248, 0.5));
}
.hd-sub { margin-top: 2px; font-size: 13px; letter-spacing: 0.4em; color: var(--text-3); }
.hd-deco { position: absolute; left: 0; bottom: -4px; width: 100%; height: 24px; }

.hd-right { display: flex; justify-content: flex-end; align-items: center; gap: 12px; padding-top: 14px; }

.demo-tag {
  padding: 4px 14px;
  font-size: 14px;
  color: var(--amber);
  border: 1px solid rgba(251, 191, 36, 0.45);
  background: rgba(251, 191, 36, 0.1);
  border-radius: 999px;
}
.demo-tag.error { color: #fb7185; border-color: rgba(251, 113, 133, 0.5); background: rgba(251, 113, 133, 0.1); }
.fs-btn {
  padding: 6px 18px;
  font-size: 14px;
  color: var(--text);
  background: rgba(34, 211, 238, 0.1);
  border: 1px solid var(--line);
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s, box-shadow 0.2s;
}
.fs-btn:hover { background: rgba(34, 211, 238, 0.2); box-shadow: 0 0 14px rgba(34, 211, 238, 0.35); }
.fs-btn:focus-visible { outline: 2px solid var(--cyan); outline-offset: 2px; }

/* ============ 主体栅格 ============ */
.s-body {
  position: relative;
  z-index: 2;
  flex: 1;
  min-height: 0;
  margin-top: 14px;
  display: grid;
  grid-template-columns: 500px 1fr 500px;
  gap: 20px;
}

.col { display: flex; flex-direction: column; gap: 18px; min-height: 0; min-width: 0; }
.flex-1 { flex: 1; min-height: 0; }

/* ============ 面板 ============ */
.panel {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 16px 18px 14px;
  background: linear-gradient(180deg, rgba(10, 30, 72, 0.62), rgba(6, 18, 48, 0.62));
  border: 1px solid rgba(56, 189, 248, 0.16);
  border-radius: 6px;
  box-shadow: inset 0 0 40px rgba(37, 99, 235, 0.06);
}

/* 四角装饰 */
.panel::before,
.panel::after {
  content: '';
  position: absolute;
  width: 14px;
  height: 14px;
  pointer-events: none;
  border: 2px solid var(--cyan);
  filter: drop-shadow(0 0 4px rgba(34, 211, 238, 0.8));
}
.panel::before { left: -1px; top: -1px; border-right: 0; border-bottom: 0; }
.panel::after { right: -1px; bottom: -1px; border-left: 0; border-top: 0; }

.panel-title {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--text);
}
.panel-title::before {
  content: '';
  width: 5px;
  height: 20px;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--cyan), var(--blue));
  box-shadow: 0 0 10px rgba(34, 211, 238, 0.7);
}
.panel-title em {
  margin-left: auto;
  font-style: normal;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--text-3);
}

.panel-body { flex: 1; min-height: 0; margin-top: 6px; }
.panel-body :deep(.echarts) { width: 100% !important; height: 100% !important; }

.live-dot {
  margin-left: auto;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7);
  animation: pulse 1.8s ease-out infinite;
}
@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); }
  100% { box-shadow: 0 0 0 12px rgba(52, 211, 153, 0); }
}

/* ============ 左栏：指标块 ============ */
.tiles-panel { flex: 0 0 auto; }
.tiles { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
.tile {
  padding: 8px 14px;
  line-height: 1.35;
  background: rgba(34, 211, 238, 0.05);
  border: 1px solid rgba(56, 189, 248, 0.14);
  border-radius: 4px;
}
.tile-label { font-size: 14px; color: var(--text-2); }
.tile-value { margin: 4px 0; font-size: 32px; font-weight: 700; font-variant-numeric: tabular-nums; color: #fff; text-shadow: 0 0 14px rgba(125, 211, 252, 0.45); }
.tile-value small { margin-left: 4px; font-size: 14px; font-weight: 500; color: var(--text-3); text-shadow: none; }
.tile-trend { font-size: 13px; font-weight: 600; }
.tile-trend.up { color: var(--green); }
.tile-trend.down { color: #fb7185; }

/* ============ 中栏：主数字 ============ */
.hero {
  flex: 0 0 170px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  background: linear-gradient(90deg, rgba(37, 99, 235, 0.22), rgba(34, 211, 238, 0.08) 60%, rgba(139, 92, 246, 0.18));
  border: 1px solid var(--line);
  border-radius: 6px;
  box-shadow: 0 0 40px rgba(37, 99, 235, 0.18), inset 0 0 50px rgba(34, 211, 238, 0.06);
}
.hero-label { font-size: 18px; letter-spacing: 0.2em; color: var(--text-2); }
.hero-value { display: flex; align-items: baseline; gap: 4px; margin: 4px 0 2px; }
.hero-prefix { margin-right: 6px; font-size: 40px; font-weight: 700; color: var(--cyan); }
.digit {
  display: inline-block;
  min-width: 46px;
  padding: 0 2px;
  text-align: center;
  font-size: 76px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  color: #fff;
  background: linear-gradient(180deg, rgba(34, 211, 238, 0.16), rgba(34, 211, 238, 0.02));
  border-radius: 6px;
  text-shadow: 0 0 22px rgba(34, 211, 238, 0.85);
}
.sep { font-size: 56px; font-weight: 700; color: var(--cyan); }
.hero-sub { font-size: 16px; color: var(--text-2); }
.hero-sub b { color: var(--amber); font-size: 20px; }

.hero-side { display: flex; flex-direction: column; gap: 14px; }
.mini {
  min-width: 190px;
  padding: 8px 18px;
  text-align: right;
  background: rgba(3, 10, 28, 0.45);
  border-right: 3px solid var(--cyan);
}
.mini span { display: block; font-size: 14px; color: var(--text-2); }
.mini b { font-size: 30px; font-variant-numeric: tabular-nums; color: #fff; }
.mini small { margin-left: 4px; font-size: 14px; font-weight: 500; color: var(--text-3); }

.trend-panel { flex: 1.25; min-height: 0; }
.center-bottom { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }

/* ============ 实时订单 ============ */
.ticker { flex: 1; min-height: 0; margin-top: 10px; display: flex; flex-direction: column; overflow: hidden; }
.ticker-head,
.ticker-row { display: grid; grid-template-columns: 82px 1.35fr 1.2fr 78px; gap: 8px; align-items: center; }
.ticker-head { padding: 0 8px 6px; font-size: 13px; color: var(--text-3); border-bottom: 1px solid rgba(56, 189, 248, 0.14); }
.ticker-list { position: relative; flex: 1; }
.ticker-row { padding: 6px 8px; font-size: 14px; color: var(--text-2); border-bottom: 1px dashed rgba(56, 189, 248, 0.08); }
.ticker-row span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.t-time { font-variant-numeric: tabular-nums; color: var(--text-3); }
.t-shop { color: var(--text); }
.t-amt { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--amber); }
.ticker-row:first-child { background: linear-gradient(90deg, rgba(34, 211, 238, 0.14), transparent); }

.tk-enter-active, .tk-leave-active, .tk-move { transition: all 0.5s ease; }
.tk-enter-from { opacity: 0; transform: translateY(-14px); }
.tk-leave-to { opacity: 0; }
.tk-leave-active { position: absolute; left: 0; right: 0; }

/* ============ 右栏 ============ */
.goal-panel { flex: 0 0 330px; }
.goal-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.goal-chart { flex: 1; min-height: 0; width: 100%; }
.goal-nums { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; text-align: center; }
.goal-nums span { display: block; font-size: 13px; color: var(--text-3); }
.goal-nums b { font-size: 22px; font-variant-numeric: tabular-nums; color: #fff; }
.goal-nums small { margin-left: 2px; font-size: 12px; font-weight: 500; color: var(--text-3); }
.goal-nums .hl { color: var(--cyan); text-shadow: 0 0 12px rgba(34, 211, 238, 0.6); }

.rank-list { flex: 1; min-height: 0; margin: 10px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; justify-content: space-between; }
.rank-item { display: grid; grid-template-columns: 30px 150px 1fr 56px; align-items: center; gap: 10px; font-size: 15px; }
.rank-no {
  width: 26px;
  height: 26px;
  line-height: 26px;
  text-align: center;
  font-size: 14px;
  font-weight: 700;
  border-radius: 6px;
  color: var(--text-2);
  background: rgba(148, 197, 255, 0.12);
}
.rank-no.r1 { color: #1a1200; background: linear-gradient(135deg, #fde68a, #f59e0b); }
.rank-no.r2 { color: #0b1220; background: linear-gradient(135deg, #e2e8f0, #94a3b8); }
.rank-no.r3 { color: #1a0d00; background: linear-gradient(135deg, #fdba74, #c2410c); }

.rank-name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: var(--text); }
.rank-bar { height: 8px; background: rgba(148, 197, 255, 0.1); border-radius: 4px; overflow: hidden; }
.rank-bar i { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, rgba(59, 130, 246, 0.4), var(--cyan)); box-shadow: 0 0 10px rgba(34, 211, 238, 0.6); }
.rank-val { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--cyan); }

.member-panel { flex: 0 0 250px; }

@media (prefers-reduced-motion: reduce) {
  .scan-line, .live-dot { animation: none; }
  .tk-enter-active, .tk-leave-active, .tk-move { transition: none; }
}
</style>
