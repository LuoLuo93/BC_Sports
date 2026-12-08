import request from './request'

export function getSalesToday() {
  return request.get('/api/big-screen/sales-overview/today')
}

export function getSalesTrend() {
  return request.get('/api/big-screen/sales-overview/trend')
}

export function getSalesMonth() {
  return request.get('/api/big-screen/sales-overview/month')
}

export function getSalesGoal() {
  return request.get('/api/big-screen/sales-overview/goal')
}

export function getSalesMembers() {
  return request.get('/api/big-screen/sales-overview/members')
}
