import { request } from './client.js'

export function getProjects() {
  return request('/projects')
}

export function getProject(id) {
  return request(`/projects/${id}`)
}

export function createProject(project) {
  return request('/projects', { method: 'POST', body: JSON.stringify(project) })
}

export function updateProject(id, changes) {
  return request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
}

export function deleteProject(id) {
  return request(`/projects/${id}`, { method: 'DELETE' })
}
