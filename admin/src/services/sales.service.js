import { request, requestBlob } from './api'

export function getSales(params = {}, options = {}) {
  const query = new URLSearchParams(params)
  return request(`/admin/orders?${query.toString()}`, options)
}

export function createInPersonSale(sale) {
  return request('/admin/orders', {
    method: 'POST',
    body: JSON.stringify(sale),
  })
}

export function getCustomerByRut(rut) {
  const query = new URLSearchParams({ rut })
  return request(`/admin/orders/customer?${query.toString()}`)
}

export function updateInPersonSale(id, sale) {
  return request(`/admin/orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(sale),
  })
}

export async function getMonthlySalesReport(month) {
  const query = new URLSearchParams({ month })
  return requestBlob(`/admin/orders/monthly-report?${query.toString()}`)
}
