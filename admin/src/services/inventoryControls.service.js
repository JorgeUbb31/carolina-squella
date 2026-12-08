import { request, requestBlob } from './api'

export function getInventoryControls(params = {}, options = {}) {
  const query = new URLSearchParams(params)
  return request(`/admin/inventory-controls?${query.toString()}`, options)
}

export function getInventoryControl(id, options = {}) {
  return request(`/admin/inventory-controls/${id}`, options)
}

export function createInventoryControl() {
  return request('/admin/inventory-controls', { method: 'POST' })
}

export function saveInventoryControlCount(controlId, itemId, data) {
  return request(`/admin/inventory-controls/${controlId}/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function completeInventoryControl(id) {
  return request(`/admin/inventory-controls/${id}/complete`, { method: 'POST' })
}

export async function getInventoryControlReport(id) {
  return requestBlob(`/admin/inventory-controls/${id}/report`)
}
