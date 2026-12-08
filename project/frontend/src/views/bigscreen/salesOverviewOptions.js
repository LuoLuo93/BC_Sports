// 销售总览大屏 ECharts 配置（深色科技风）。纯函数，入参为数据。

export const C = {
  cyan: '#22d3ee', blue: '#3b82f6', violet: '#8b5cf6', green: '#34d399', amber: '#fbbf24', pink: '#f472b6',
  text: '#9fb6d9', textDim: '#5f7aa6', grid: 'rgba(148,197,255,0.12)',
}

const tooltip = {
  backgroundColor: 'rgba(6,20,52,0.92)',
  borderColor: 'rgba(34,211,238,0.4)',
  borderWidth: 1,
  padding: [8, 12],
  textStyle: { color: '#e6f1ff', fontSize: 13 },
}

const axisText = { color: C.text, fontSize: 13 }
const vGrad = (from, to) => ({ type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }] })
const hGrad = (from, to) => ({ type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }] })

/** 近30日：销售额面积线 + 订单量柱 */
export function trendOption({ days, sales, orders }) {
  return {
    tooltip: { ...tooltip, trigger: 'axis', axisPointer: { type: 'cross', lineStyle: { color: 'rgba(34,211,238,0.4)' }, crossStyle: { color: 'rgba(34,211,238,0.4)' } } },
    legend: { top: 0, right: 8, icon: 'roundRect', itemWidth: 14, itemHeight: 4, textStyle: axisText, data: ['销售额(万)', '订单量'] },
    grid: { left: 52, right: 56, top: 40, bottom: 30 },
    xAxis: { type: 'category', data: days, axisLine: { lineStyle: { color: C.grid } }, axisTick: { show: false }, axisLabel: { ...axisText, interval: 2 } },
    yAxis: [
      { type: 'value', splitLine: { lineStyle: { color: C.grid, type: 'dashed' } }, axisLabel: axisText },
      { type: 'value', splitLine: { show: false }, axisLabel: axisText },
    ],
    series: [
      { name: '订单量', type: 'bar', yAxisIndex: 1, barWidth: 10, data: orders, itemStyle: { borderRadius: [3, 3, 0, 0], color: vGrad('rgba(139,92,246,0.85)', 'rgba(139,92,246,0.08)') } },
      {
        name: '销售额(万)', type: 'line', smooth: true, symbol: 'circle', symbolSize: 7, showSymbol: false, data: sales,
        lineStyle: { width: 3, color: C.cyan, shadowColor: 'rgba(34,211,238,0.7)', shadowBlur: 12 },
        itemStyle: { color: C.cyan, borderColor: '#fff', borderWidth: 1.5 },
        areaStyle: { color: vGrad('rgba(34,211,238,0.35)', 'rgba(34,211,238,0)') },
      },
    ],
  }
}

/** 今日分时 */
export function hourlyOption({ hours, today }) {
  return {
    tooltip: { ...tooltip, trigger: 'axis' },
    legend: { top: 0, right: 4, icon: 'roundRect', itemWidth: 14, itemHeight: 4, textStyle: axisText, data: ['今日'] },
    grid: { left: 44, right: 14, top: 38, bottom: 26 },
    xAxis: { type: 'category', data: hours, boundaryGap: false, axisLine: { lineStyle: { color: C.grid } }, axisTick: { show: false }, axisLabel: { ...axisText, interval: 3 } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: C.grid, type: 'dashed' } }, axisLabel: axisText },
    series: [
      {
        name: '今日', type: 'line', smooth: true, showSymbol: false, data: today,
        lineStyle: { width: 3, color: C.green, shadowColor: 'rgba(52,211,153,0.6)', shadowBlur: 10 },
        areaStyle: { color: vGrad('rgba(52,211,153,0.3)', 'rgba(52,211,153,0)') },
      },
    ],
  }
}

/** 渠道环图 */
export function channelOption(data) {
  const palette = [C.cyan, C.blue, C.violet, C.amber]
  return {
    tooltip: { ...tooltip, trigger: 'item', formatter: '{b}: {c}%' },
    legend: { orient: 'vertical', right: 10, top: 'center', icon: 'circle', itemWidth: 10, itemHeight: 10, itemGap: 16, textStyle: { color: C.text, fontSize: 14 } },
    series: [{
      type: 'pie', radius: ['52%', '74%'], center: ['36%', '52%'], avoidLabelOverlap: true,
      itemStyle: { borderColor: '#07163a', borderWidth: 3, borderRadius: 5 },
      label: { show: false },
      emphasis: { scale: true, scaleSize: 6, label: { show: true, position: 'center', formatter: '{b}\n{c}%', color: '#fff', fontSize: 16, fontWeight: 700 } },
      data: data.map((d, i) => ({ ...d, itemStyle: { color: palette[i % palette.length], shadowColor: palette[i % palette.length], shadowBlur: 14 } })),
    }],
  }
}

/** 品类横向条 */
export function categoryOption(data) {
  return {
    tooltip: { ...tooltip, trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: '{b}: {c}%' },
    grid: { left: 6, right: 44, top: 8, bottom: 6, containLabel: true },
    xAxis: { type: 'value', show: false, max: Math.max(...data.map((d) => d.value)) * 1.05 },
    yAxis: { type: 'category', inverse: true, data: data.map((d) => d.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { ...axisText, fontSize: 14, margin: 12 } },
    series: [{
      type: 'bar', barWidth: 14, showBackground: true, backgroundStyle: { color: 'rgba(148,197,255,0.08)', borderRadius: 7 },
      data: data.map((d) => ({ value: d.value, itemStyle: { borderRadius: 7, color: hGrad('rgba(59,130,246,0.25)', C.cyan), shadowColor: 'rgba(34,211,238,0.5)', shadowBlur: 8 } })),
      label: { show: true, position: 'right', formatter: '{c}%', color: C.cyan, fontSize: 14, fontWeight: 600 },
    }],
  }
}

/** 目标仪表盘 */
export function goalGaugeOption(percent) {
  return {
    series: [
      {
        type: 'gauge', startAngle: 210, endAngle: -30, min: 0, max: 100, radius: '92%', center: ['50%', '58%'],
        progress: { show: true, width: 16, roundCap: true, itemStyle: { color: hGrad(C.blue, C.cyan), shadowColor: 'rgba(34,211,238,0.7)', shadowBlur: 14 } },
        axisLine: { lineStyle: { width: 16, color: [[1, 'rgba(148,197,255,0.12)']] }, roundCap: true },
        axisTick: { distance: -26, length: 5, lineStyle: { color: 'rgba(148,197,255,0.35)', width: 1 } },
        splitLine: { distance: -28, length: 10, lineStyle: { color: 'rgba(148,197,255,0.5)', width: 2 } },
        axisLabel: { distance: -14, color: C.textDim, fontSize: 12, formatter: (v) => (v % 20 === 0 ? v : '') },
        pointer: { show: false },
        anchor: { show: false },
        title: { show: true, offsetCenter: [0, '38%'], color: C.text, fontSize: 14 },
        detail: { valueAnimation: true, offsetCenter: [0, '-4%'], formatter: '{value}%', color: '#fff', fontSize: 42, fontWeight: 700, fontFamily: 'Inter, sans-serif' },
        data: [{ value: percent, name: '本月达成率' }],
      },
    ],
  }
}

/** 会员增长 */
export function memberOption({ months, members }) {
  return {
    tooltip: { ...tooltip, trigger: 'axis', formatter: (p) => `${p[0].name}<br/>新增会员 <b>${p[0].value}</b> 人` },
    grid: { left: 44, right: 12, top: 16, bottom: 26 },
    xAxis: { type: 'category', data: months, axisLine: { lineStyle: { color: C.grid } }, axisTick: { show: false }, axisLabel: { ...axisText, fontSize: 12, interval: 1 } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: C.grid, type: 'dashed' } }, axisLabel: axisText },
    series: [{
      type: 'bar', barWidth: 14,
      data: members.map((v) => ({ value: v, itemStyle: { borderRadius: [4, 4, 0, 0], color: vGrad(C.violet, 'rgba(139,92,246,0.1)'), shadowColor: 'rgba(139,92,246,0.5)', shadowBlur: 8 } })),
    }],
  }
}
