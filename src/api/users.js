import { request } from './client.js'

export function getUsers() {
  return request('/users')
}

export function getUser(id) {
  return request(`/users/${id}`)
}

export function findUserByEmail(email) {
  return request(`/users?email=${encodeURIComponent(email)}`)
}

export function createUser(user) {
  return request('/users', { method: 'POST', body: JSON.stringify(user) })
}

export function updateUser(id, changes) {
  return request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
}

export function deleteUser(id) {
  return request(`/users/${id}`, { method: 'DELETE' })
}
