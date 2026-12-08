<template>
  <div class="cockpit" ref="cockpitRef">
    <!-- ============ Header ============ -->
    <header class="cockpit-header">
      <div class="header-left">
        <div class="brand-icon">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <div class="header-titles">
          <h1 class="header-title">数据驾驶舱</h1>
          <span class="header-sub">B.C.SPORTS 经营总览</span>
        </div>
        <span class="demo-badge">演示数据</span>
      </div>
      <div class="header-right">
        <span class="header-time">
          <i class="live-dot"></i>{{ currentTime }}
        </span>
        <button type="button" class="icon-btn" @click="toggleFullscreen" :title="isFullscreen ? '退出全屏' : '全屏'" :aria-label="isFullscreen ? '退出全屏' : '全屏'">
          <svg v-if="!isFullscreen" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/>
            <path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/>
          </svg>
        </button>
      </div>
    </header>

    <!-- ============ 第一行：KPI 卡片 ============ -->
    <section class="kpi-row">
      <div
        v-for="(kpi, idx) in data.kpis"
        :key="kpi.key"
        class="kpi-card"
        :style="{ '--accent': kpiTheme[idx].color, '--accent-soft': kpiTheme[idx].soft, animationDelay: 0.06 * idx + 's' }"
      >
        <div class="kpi-top">
          <div class="kpi-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path :d="kpiTheme[idx].icon" />
            </svg>
          </div>
          <div class="kpi-trend" :class="kpi.trend >= 0 ? 'up' : 'down'">
            <span class="trend-arrow">{{ kpi.trend >= 0 ? '▲' : '▼' }}</span>
            <span>{{ Math.abs(kpi.trend) }}%</span>
          </div>
        </div>
        <div class="kpi-label">{{ kpi.label }}</div>
        <div class="kpi-value">
          <span class="kpi-prefix" v-if="kpi.prefix">{{ kpi.prefix }}</span>
          <span class="kpi-num">{{ formatKpi(kpi) }}</span>
          <span class="kpi-unit" v-if="kpi.unit">{{ kpi.unit }}</span>
        </div>
        <div class="kpi-foot">
          <span class="trend-label">{{ kpi.trendLabel }}</span>
          <svg class="kpi-spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
            <polygon :points="sparkArea(kpi.spark)" class="spark-area" />
            <polyline :points="sparkLine(kpi.spark)" class="spark-line" />
          </svg>
        </div>
      </div>
    </section>

    <!-- ============ 第二行：销售趋势 + 目标达成 ============ -->
    <section class="row-2">
      <div class="card trend-card">
        <div class="card-header">
          <span class="card-title">销售趋势</span>
          <span class="card-badge">近12个月</span>
          <div class="card-legend">
            <span class="legend-item"><i style="background:#2563eb"></i>销售额(万)</span>
            <span class="legend-item"><i style="background:#10b981"></i>订单量</span>
          </div>
        </div>
        <div class="card-body">
          <v-chart :option="salesTrend" autoresize />
        </div>
      </div>

      <div class="card goal-card">
        <div class="card-header">
          <span class="card-title">本月目标达成</span>
          <span class="card-badge">{{ data.currentMonthLabel }}</span>
        </div>
        <div class="goal-body">
          <div class="goal-ring-wrap">
            <svg viewBox="0 0 160 160" class="goal-ring" aria-hidden="true">
              <defs>
                <linearGradient id="goalGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#2563eb" />
                  <stop offset="100%" stop-color="#10b981" />
                </linearGradient>
              </defs>
              <circle cx="80" cy="80" r="66" fill="none" stroke="#eef2f8" stroke-width="12" />
              <circle
                cx="80" cy="80" r="66" fill="none"
                stroke="url(#goalGrad)" stroke-width="12"
                stroke-linecap="round"
                :stroke-dasharray="ringCircumference"
                :stroke-dashoffset="ringDashOffset"
                transform="rotate(-90 80 80)"
                class="ring-progress"
              />
            </svg>
            <div class="goal-center">
              <div class="goal-percent">{{ data.goal.percent }}<span>%</span></div>
              <div class="goal-label">达成率</div>
            </div>
          </div>
          <div class="goal-stats">
            <div class="goal-stat">
              <span class="gs-label">已完成</span>
              <span class="gs-value">{{ data.goal.current }}<small>万</small></span>
            </div>
            <div class="goal-stat">
              <span class="gs-label">目标</span>
              <span class="gs-value">{{ data.goal.target }}<small>万</small></span>
            </div>
            <div class="goal-stat">
              <span class="gs-label">差额</span>
              <span class="gs-value accent">{{ data.goal.remaining }}<small>万</small></span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ 第三行：分析面板 ============ -->
    <section class="row-3">
      <div v-for="panel in panels" :key="panel.title" class="card">
        <div class="card-header">
          <span class="card-title">{{ panel.title }}</span>
          <span class="card-badge">{{ panel.badge }}</span>
        </div>
        <div class="card-body">
          <v-chart :option="panel.option" autoresize />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
defineOptions({ name: 'Dashboard' })
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import '@/utils/echarts'
import VChart from 'vue-echarts'
import { getDashboardMock } from './mock'
import { salesTrendOption, channelOption, rankBarOption, memberOption } from './chartOptions'

// ============ 数据（演示数据，见 ./mock.js）============
const data = reactive(getDashboardMock())

// KPI 配色与图标（顺序与 mock.kpis 一致）
const kpiTheme = [
  { color: '#2563eb', soft: '#eaf1ff', icon: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' },
  { color: '#6366f1', soft: '#eef0ff', icon: 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18' },
  { color: '#10b981', soft: '#e6f8f1', icon: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0' },
  { color: '#f59e0b', soft: '#fff4de', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' },
]

// ============ 迷你折线 ============
function sparkPoints(values) {
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  return values.map((v, i) => [(i / (values.length - 1)) * 100, 24 - ((v - min) / range) * 20])
}
const sparkLine = (values) => sparkPoints(values).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
const sparkArea = (values) => `0,28 ${sparkLine(values)} 100,28`

// ============ 实时时钟 ============
const currentTime = ref('')
let clockTimer = null
function updateTime() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  currentTime.value =
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ` +
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

// ============ 全屏切换 ============
const cockpitRef = ref(null)
const isFullscreen = ref(false)
function toggleFullscreen() {
  if (!document.fullscreenElement) cockpitRef.value?.requestFullscreen?.()
  else document.exitFullscreen?.()
}
function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement
  setTimeout(() => window.dispatchEvent(new Event('resize')), 120)
}

// ============ KPI 数字滚动 ============
const animatedValues = reactive({})
function formatKpi(kpi) {
  const v = animatedValues[kpi.key]
  if (v === undefined) return '0'
  if (kpi.format === 'wan') return (v / 10000).toFixed(1)
  return Math.round(v).toLocaleString('en-US')
}

function animateValue(key, to, duration = 1200) {
  const from = animatedValues[key] ?? 0
  const start = performance.now()
  function step(now) {
    const t = Math.min(1, (now - start) / duration)
    animatedValues[key] = from + (to - from) * (1 - Math.pow(1 - t, 3))
    if (t < 1) requestAnimationFrame(step)
    else animatedValues[key] = to
  }
  requestAnimationFrame(step)
}

// ============ 目标达成环形进度（挂载后再赋值，触发描边动画）============
const ringCircumference = 2 * Math.PI * 66
const ringPercent = ref(0)
const ringDashOffset = computed(() => ringCircumference * (1 - Math.max(0, Math.min(100, ringPercent.value)) / 100))

// ============ 图表 ============
const salesTrend = computed(() => salesTrendOption({ months: data.months, sales: data.sales, orders: data.orders }))
const panels = computed(() => [
  { title: '渠道分布', badge: '占比', option: channelOption(data.channels) },
  { title: '品类销售排行', badge: 'TOP 5', option: rankBarOption(data.categories, { unit: '%', tone: 'blue' }) },
  { title: '门店销售排行', badge: 'TOP 5', option: rankBarOption(data.shops, { unit: '万', tone: 'green', withBackground: true }) },
  { title: '会员增长', badge: '近12月', option: memberOption({ months: data.months, members: data.members }) },
])

// ============ 生命周期 ============
onMounted(() => {
  updateTime()
  clockTimer = setInterval(updateTime, 1000)
  document.addEventListener('fullscreenchange', onFullscreenChange)
  nextTick(() => {
    data.kpis.forEach((kpi) => animateValue(kpi.key, kpi.value))
    ringPercent.value = data.goal.percent
    setTimeout(() => window.dispatchEvent(new Event('resize')), 120)
  })
})

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

<style scoped>
.cockpit {
  --c-bg: #f2f5fb;
  --c-card: #ffffff;
  --c-border: #e6eaf2;
  --c-text: #0f172a;
  --c-text-2: #475569;
  --c-text-3: #94a3b8;
  --c-primary: #2563eb;
  --c-success: #10b981;
  --c-warn: #f59e0b;
  --c-down: #e11d48;
  --shadow-card: 0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04);

  position: relative;
  width: 100%;
  height: calc(100vh - var(--layout-header-h) - var(--layout-tab-h) - var(--layout-footer-h) - var(--layout-pad-y) * 2);
  min-height: 680px;
  padding: 20px 24px 20px;
  margin: calc(-1 * var(--layout-pad-y)) calc(-1 * var(--layout-pad-x));
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
  background:
    radial-gradient(900px 320px at 0% -10%, rgba(37, 99, 235, 0.08), transparent 70%),
    radial-gradient(700px 300px at 100% 0%, rgba(99, 102, 241, 0.07), transparent 70%),
    var(--c-bg);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: var(--c-text);
}

.cockpit:fullscreen {
  height: 100vh;
  padding: 24px 28px 20px;
  margin: 0;
}

/* ============ Header ============ */
.cockpit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: linear-gradient(135deg, #1e40af, #4f46e5);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
}

.header-titles {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.header-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.header-sub {
  margin-top: 2px;
  font-size: 12px;
  color: var(--c-text-3);
  letter-spacing: 0.04em;
}

/* 本页数据均为前端写死的演示值，未接后端——徽标明示避免误读为真实经营数据 */
.demo-badge {
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 600;
  color: #b45309;
  background: #fff7e6;
  border: 1px solid #fcd9a0;
  border-radius: 999px;
  white-space: nowrap;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-time {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 500;
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 10px;
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--c-success);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.18);
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid var(--c-border);
  background: var(--c-card);
  color: var(--c-text-2);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s, border-color 0.2s, background 0.2s;
}

.icon-btn:hover {
  color: var(--c-primary);
  border-color: #bfd3fb;
  background: #f1f6ff;
}

.icon-btn:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}

/* ============ KPI 卡片 ============ */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  flex-shrink: 0;
}

.kpi-card {
  position: relative;
  padding: 16px 20px 14px;
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 16px;
  box-shadow: var(--shadow-card);
  overflow: hidden;
  animation: fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.kpi-icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: var(--accent-soft);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
}

.kpi-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--c-text-2);
  margin-bottom: 6px;
}

.kpi-value {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.kpi-prefix {
  font-size: 17px;
  font-weight: 600;
  color: var(--c-text-2);
}

.kpi-unit {
  font-size: 13px;
  font-weight: 500;
  color: var(--c-text-3);
  margin-left: 3px;
}

.kpi-trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.kpi-trend.up { color: #047857; background: #e6f8f1; }
.kpi-trend.down { color: var(--c-down); background: #ffeaf0; }

.trend-arrow { font-size: 8px; }

.kpi-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
}

.trend-label {
  font-size: 12px;
  color: var(--c-text-3);
  white-space: nowrap;
}

.kpi-spark {
  width: 96px;
  height: 28px;
  flex-shrink: 0;
}

.spark-line {
  fill: none;
  stroke: var(--accent);
  stroke-width: 1.8;
  stroke-linejoin: round;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}

.spark-area {
  fill: var(--accent-soft);
  opacity: 0.9;
}

/* ============ 通用卡片 ============ */
.card {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 16px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
  animation: fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 20px 0;
  flex-shrink: 0;
}

.card-title {
  position: relative;
  padding-left: 11px;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}

.card-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: linear-gradient(180deg, #2563eb, #6366f1);
  transform: translateY(-50%);
}

.card-badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--c-text-2);
  background: #f1f4fa;
  padding: 2px 8px;
  border-radius: 6px;
}

.card-legend {
  margin-left: auto;
  display: flex;
  gap: 14px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--c-text-2);
}

.legend-item i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.card-body {
  flex: 1;
  min-height: 0;
  padding: 8px 12px 12px;
}

.card-body :deep(.echarts) {
  width: 100% !important;
  height: 100% !important;
}

/* ============ 第二行 ============ */
.row-2 {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  flex: 1.15;
  min-height: 0;
}

.goal-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 20px 20px;
  gap: 18px;
}

.goal-ring-wrap {
  position: relative;
  width: 150px;
  height: 150px;
}

.goal-ring {
  width: 100%;
  height: 100%;
}

.ring-progress {
  transition: stroke-dashoffset 1.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.goal-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.goal-percent {
  font-size: 38px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
}

.goal-percent span {
  font-size: 18px;
  color: var(--c-text-3);
  margin-left: 1px;
}

.goal-label {
  font-size: 12px;
  color: var(--c-text-3);
  margin-top: 6px;
  letter-spacing: 0.06em;
}

.goal-stats {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.goal-stat {
  text-align: center;
  padding: 10px 4px;
  background: #f6f8fc;
  border-radius: 12px;
}

.gs-label {
  display: block;
  font-size: 12px;
  color: var(--c-text-3);
  margin-bottom: 4px;
}

.gs-value {
  font-size: 17px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.gs-value.accent { color: var(--c-primary); }

.gs-value small {
  font-size: 11px;
  font-weight: 500;
  color: var(--c-text-3);
  margin-left: 1px;
}

/* ============ 第三行 ============ */
.row-3 {
  display: grid;
  grid-template-columns: 1fr 1.1fr 1.1fr 1.2fr;
  gap: 16px;
  flex: 1;
  min-height: 0;
}

/* ============ 入场动画 ============ */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .cockpit *, .cockpit *::before, .cockpit *::after {
    animation: none !important;
    transition: none !important;
  }
}

/* ============ 响应式 ============ */
@media (max-width: 1400px) {
  .row-3 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
  .kpi-value { font-size: 26px; }
  .kpi-spark { width: 72px; }
}

@media (max-width: 1200px) {
  .cockpit { height: auto; min-height: 0; overflow-y: auto; }
  .kpi-row { grid-template-columns: repeat(2, 1fr); }
  .row-2 { grid-template-columns: 1fr; flex: none; }
  .trend-card { min-height: 320px; }
  .goal-card { min-height: 280px; }
  .row-3 { grid-template-columns: 1fr 1fr; flex: none; }
  .row-3 > .card { min-height: 280px; }
}

@media (max-width: 768px) {
  .cockpit { padding: 14px 12px; }
  .header-sub, .header-time { display: none; }
  .kpi-row { grid-template-columns: 1fr; }
  .row-3 { grid-template-columns: 1fr; }
  .header-title { font-size: 17px; }
  .kpi-value { font-size: 24px; }
}
</style>
