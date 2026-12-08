import { useState } from 'react'
import { getToken } from '../services/api'
import { getCustomerByRut } from '../services/sales.service'
import { formatChileanRut, isValidChileanRut, normalizeChileanRut } from '../utils/chileanRut'

const emptyForm = () => ({
  customer_name: '',
  customer_rut: '',
  customer_email: '',
  customer_phone: '',
  payment_method: 'cash',
  items: [{ product_id: '', quantity: 1, unit_price: null }],
})

export default function useInPersonSaleForm(products, setError, onSessionExpired) {
  const [form, setForm] = useState(emptyForm)
  const [editingSale, setEditingSale] = useState(null)
  const [lookupStatus, setLookupStatus] = useState('')

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function resetSaleForm() {
    setForm(emptyForm())
    setEditingSale(null)
    setLookupStatus('')
    setError('')
  }

  function startNewSale() {
    resetSaleForm()
  }

  function editSale(sale) {
    setEditingSale(sale)
    setLookupStatus('')
    setError('')
    setForm({
      customer_name: sale.customer_name || '',
      customer_rut: sale.customer_rut ? formatChileanRut(sale.customer_rut) : '',
      customer_email: sale.customer_email || '',
      customer_phone: sale.customer_phone || '',
      payment_method: sale.payment_method || 'cash',
      items: sale.items.map((item) => ({
        product_id: item.product_id ? String(item.product_id) : '',
        product_name: item.product_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    })
  }

  async function handleRutBlur() {
    const rut = normalizeChileanRut(form.customer_rut)
    if (!rut) {
      setLookupStatus('')
      return
    }
    if (!isValidChileanRut(rut)) {
      setLookupStatus('RUT no válido. Revisa el número y dígito verificador.')
      return
    }

    setForm((current) => ({ ...current, customer_rut: formatChileanRut(rut) }))
    setLookupStatus('Buscando cliente…')
    try {
      const { customer } = await getCustomerByRut(rut)
      if (!customer) {
        setLookupStatus('RUT válido. No hay ventas anteriores de este cliente.')
        return
      }
      setForm((current) => ({
        ...current,
        customer_name: customer.customer_name || current.customer_name,
        customer_email: customer.customer_email || '',
        customer_phone: customer.customer_phone || '',
      }))
      setLookupStatus('Cliente encontrado; completamos sus datos anteriores.')
    } catch (lookupError) {
      setLookupStatus(lookupError.message)
      if (!getToken()) onSessionExpired()
    }
  }

  function updateItem(index, field, value) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => itemIndex === index
        ? { ...item, [field]: value, ...(field === 'product_id' ? { unit_price: Number(products.find((product) => Number(product.id) === Number(value))?.price || 0) } : {}) }
        : item),
    }))
  }

  function addItem() {
    setForm((current) => ({ ...current, items: [...current.items, { product_id: '', quantity: 1, unit_price: null }] }))
  }

  function removeItem(index) {
    setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))
  }

  function buildPayload() {
    return {
      ...form,
      customer_rut: normalizeChileanRut(form.customer_rut),
      items: form.items.map((item) => ({ product_id: Number(item.product_id), quantity: Number(item.quantity) })),
    }
  }

  return { form, editingSale, lookupStatus, updateForm, resetSaleForm, startNewSale, editSale, handleRutBlur, updateItem, addItem, removeItem, buildPayload }
}