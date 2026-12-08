// 驾驶舱 ECharts 配置工厂：纯函数，入参为数据，返回 option。

export const colors = {
  blue: '#2563eb', green: '#10b981', orange: '#f59e0b', violet: '#6366f1',
  cyan: '#0ea5e9', slate: '#64748b', slateLight: '#94a3b8',
}

const tooltipStyle = {
  backgroundColor: '#fff',
  borderColor: '#e2e8f0',
  borderWidth: 1,
  padding: [10, 14],
  textStyle: { color: '#1e293b', fontSize: 12, fontFamily: 'Inter, sans-serif' },
  extraCssText: 'border-radius: 10px; box-shadow: 0 4px 16px rgba(0,0,0,0.08);',
}

const axisBase = {
  axisLine: { lineStyle: { color: '#e2e8f0' } },
  axisTick: { show: false },
}

const gradientV = (from, to) => ({
  type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }],
})
const gradientH = (from, to) => ({
  type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
  colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }],
})

export function salesTrendOption({ months, sales, orders }) {
  return {
    tooltip: { ...tooltipStyle, trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: 'rgba(37,99,235,0.2)', type: 'dashed' } } },
    legend: { show: false },
    grid: { left: 44, right: 48, top: 18, bottom: 28 },
    xAxis: { type: 'category', data: months, boundaryGap: false, ...axisBase, axisLabel: { color: colors.slate, fontSize: 11 } },
    yAxis: [
      { type: 'value', name: '万', nameTextStyle: { color: colors.slateLight, fontSize: 10 }, splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }, axisLabel: { color: colors.slate, fontSize: 11 } },
      { type: 'value', name: '单', nameTextStyle: { color: colors.slateLight, fontSize: 10 }, splitLine: { show: false }, axisLabel: { color: colors.slate, fontSize: 11 } },
    ],
    series: [
      {
        name: '销售额(万)', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, showSymbol: false,
        data: sales,
        lineStyle: { width: 2.5, color: colors.blue }, itemStyle: { color: colors.blue },
        areaStyle: { color: gradientV('rgba(37,99,235,0.15)', 'rgba(37,99,235,0)') },
      },
      {
        name: '订单量', type: 'line', yAxisIndex: 1, smooth: true, symbol: 'circle', symbolSize: 5, showSymbol: false,
        data: orders,
        lineStyle: { width: 2, color: colors.green }, itemStyle: { color: colors.green },
      },
    ],
  }
}

export function channelOption(data) {
  const palette = [colors.blue, colors.green, colors.orange, colors.cyan]
  return {
    tooltip: { ...tooltipStyle, trigger: 'item', formatter: '{b}: {c}%' },
    legend: { orient: 'vertical', right: 6, top: 'center', icon: 'circle', itemWidth: 8, itemHeight: 8, itemGap: 10, textStyle: { color: colors.slate, fontSize: 11 } },
    series: [{
      type: 'pie', radius: ['46%', '70%'], center: ['38%', '50%'], avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: false }, labelLine: { show: false },
      emphasis: { scale: true, scaleSize: 6, label: { show: true, position: 'center', formatter: '{b}\n{c}%', color: '#1e293b', fontSize: 13, fontWeight: 600 } },
      data: data.map((d, i) => ({ ...d, itemStyle: { color: palette[i % palette.length] } })),
    }],
  }
}

/** 横向排行条形图（品类 / 门店共用）。tone: 'blue' | 'green' */
export function rankBarOption(data, { unit, tone = 'blue', withBackground = false }) {
  const main = tone === 'green' ? colors.green : colors.blue
  const soft = tone === 'green' ? 'rgba(16,185,129,0.4)' : 'rgba(37,99,235,0.4)'
  const max = Math.max(...data.map((d) => d.value))
  return {
    tooltip: { ...tooltipStyle, trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: `{b}: {c}${unit}` },
    grid: { left: 8, right: 40, top: 10, bottom: 8, containLabel: true },
    xAxis: { type: 'value', max, show: false },
    yAxis: { type: 'category', data: data.map((d) => d.name), inverse: true, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: colors.slate, fontSize: 11.5, margin: 12 } },
    series: [{
      type: 'bar', barWidth: '54%',
      data: data.map((d) => ({ value: d.value, itemStyle: { borderRadius: [0, 7, 7, 0], color: gradientH(soft, main) } })),
      label: { show: true, position: 'right', formatter: `{c}${unit}`, color: main, fontSize: 11.5, fontWeight: 600 },
      ...(withBackground ? { showBackground: true, backgroundStyle: { color: '#f8fafc', borderRadius: [0, 7, 7, 0] } } : {}),
    }],
  }
}

export function memberOption({ months, members }) {
  return {
    tooltip: { ...tooltipStyle, trigger: 'axis', formatter: (p) => `${p[0].name}<br/>新增会员 <b>${p[0].value}</b> 人` },
    grid: { left: 8, right: 12, top: 18, bottom: 28, containLabel: true },
    xAxis: { type: 'category', data: months, ...axisBase, axisLabel: { color: colors.slate, fontSize: 10.5, interval: 1 } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } }, axisLabel: { color: colors.slate, fontSize: 11 } },
    series: [{
      type: 'bar', barWidth: '48%',
      data: members.map((v) => ({ value: v, itemStyle: { borderRadius: [6, 6, 0, 0], color: gradientV(colors.violet, 'rgba(99,102,241,0.3)') } })),
    }],
  }
}
