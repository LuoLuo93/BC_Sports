// 驾驶舱演示数据（前端写死，未接后端）。
// 所有派生数值（本月销售额、目标达成）都由同一份月度序列计算，保证各卡片口径一致。
// 接入真实接口时，只需替换 getDashboardMock() 的实现，页面无需改动。

const salesByMonth = [286, 312, 345, 398, 420, 468, 512, 488, 536, 502, 548, 568] // 万
const ordersByMonth = [1820, 2100, 2350, 2680, 2810, 3120, 3480, 3260, 3580, 3320, 3680, 3850]
const membersByMonth = [820, 932, 901, 1034, 1290, 1330, 1520, 1450, 1680, 1590, 1820, 1950]
const MONTH_TARGET = 728 // 万

/** 以当前月份为终点，生成最近 12 个月的标签 */
function recentMonthLabels(now = new Date()) {
  return Array.from({ length: 12 }, (_, i) => `${((now.getMonth() - 11 + i + 12) % 12) + 1}月`)
}

export function getDashboardMock(now = new Date()) {
  const monthSales = salesByMonth[11]
  const lastMonthSales = salesByMonth[10]
  const percent = Math.round((monthSales / MONTH_TARGET) * 100)

  return {
    months: recentMonthLabels(now),
    currentMonthLabel: `${now.getMonth() + 1}月`,

    kpis: [
      { key: 'todaySales', spark: [9.2, 11.4, 10.1, 12.8, 13.5, 12.2, 14.6, 15.3, 14.1, 16.8, 17.4, 18.65], label: '今日销售额', value: 186500, prefix: '¥', format: 'comma', unit: '', trend: 12.4, trendLabel: '同比昨日' },
      {
        key: 'monthSales', spark: salesByMonth, label: '本月销售额', value: monthSales * 10000, prefix: '¥', format: 'wan', unit: '万',
        trend: +(((monthSales - lastMonthSales) / lastMonthSales) * 100).toFixed(1), trendLabel: '环比上月',
      },
      { key: 'todayOrders', spark: ordersByMonth, label: '今日订单', value: 862, prefix: '', format: 'comma', unit: '单', trend: 6.7, trendLabel: '同比昨日' },
      { key: 'activeMembers', spark: membersByMonth, label: '活跃会员', value: 23456, prefix: '', format: 'comma', unit: '人', trend: -1.2, trendLabel: '环比昨日' },
    ],

    goal: { current: monthSales, target: MONTH_TARGET, percent, remaining: Math.max(0, MONTH_TARGET - monthSales) },

    sales: salesByMonth,
    orders: ordersByMonth,
    members: membersByMonth,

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
    shops: [
      { name: '杭州旗舰', value: 86 },
      { name: '成都太古里', value: 72 },
      { name: '北京三里屯', value: 65 },
      { name: '长春万达', value: 52 },
      { name: '哈尔滨中央大街', value: 46 },
    ],
  }
}
