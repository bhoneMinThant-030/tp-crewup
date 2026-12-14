import { request } from './client.js'

export function getJoinRequests(filters = {}) {
  const query = new URLSearchParams(filters).toString()
  return request(`/joinRequests${query ? `?${query}` : ''}`)
}

export function createJoinRequest(joinRequest) {
  return request('/joinRequests', { method: 'POST', body: JSON.stringify(joinRequest) })
}

export function updateJoinRequest(id, changes) {
  return request(`/joinRequests/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
}
