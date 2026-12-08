// 销售总览大屏演示数据（前端写死，未接后端）。今日数据已走后端接口，这里只剩尚未接入的模块。

const rand = (a, b) => a + Math.random() * (b - a)
const pad = (n) => String(n).padStart(2, '0')

/** 最近 N 天日期标签 */
function recentDays(n, now) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (n - 1 - i))
    return `${d.getMonth() + 1}/${d.getDate()}`
  })
}

export function getOverviewMock(now = new Date()) {
  // 近 30 日销售额（万）：带周末波峰的缓增曲线
  const trendSales = Array.from({ length: 30 }, (_, i) => {
    const weekend = [0, 6].includes(new Date(now.getTime() - (29 - i) * 864e5).getDay())
    return +(120 + i * 2.2 + (weekend ? 38 : 0) + rand(-12, 12)).toFixed(1)
  })
  const trendOrders = trendSales.map((v) => Math.round(v * rand(42, 48)))

  const monthSales = 5680
  const monthTarget = 7280

  return {
    days: recentDays(30, now),
    trendSales,
    trendOrders,
    hours: Array.from({ length: 24 }, (_, h) => `${pad(h)}时`),

    totals: {
      yearSales: 386500, // 万
    },
    tiles: [
      { label: '本月销售额', value: monthSales, unit: '万', trend: 8.2 },
      { label: '本月订单', value: 38520, unit: '单', trend: 6.4 },
      { label: '动销门店', value: 482, unit: '家', trend: 2.1 },
      { label: '活跃会员', value: 23456, unit: '人', trend: -1.2 },
    ],
    goal: { current: monthSales, target: monthTarget, percent: Math.round((monthSales / monthTarget) * 100) },

    channels: [
      { name: '线上商城', value: 38 },
      { name: '线下门店', value: 32 },
      { name: '经销商', value: 18 },
      { name: '企业客户', value: 12 },
    ],
    categories: [
      { name: '跑步装备', value: 42 },
      { name: '篮球装备', value: 28 },
      { name: '户外服饰', value: 18 },
      { name: '运动鞋', value: 8 },
      { name: '健身器材', value: 4 },
    ],
    memberMonths: Array.from({ length: 12 }, (_, i) => `${((now.getMonth() - 11 + i + 12) % 12) + 1}月`),
    members: [820, 932, 901, 1034, 1290, 1330, 1520, 1450, 1680, 1590, 1820, 1950],
  }
}
