import request from './request'

export function getSalesToday() {
  return request.get('/api/big-screen/sales-overview/today')
}
