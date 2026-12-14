import { request } from './client.js'

export function getSkills() {
  return request('/skills')
}
