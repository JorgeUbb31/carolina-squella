import { useEffect, useState } from 'react'
import { BadgePercent, Check } from 'lucide-react'
import Modal from './Modal'
import { IN_PERSON_PAYMENT_METHODS } from '../config/sales'
import { formatCurrency } from '../utils/formatters'
import { isValidChileanRut, normalizeChileanRut } from '../utils/chileanRut'

export default function QuoteSaleModal({ quote, saving, error, onClose, onSubmit }) {
  const [customerRut, setCustomerRut] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [discountPercentage, setDiscountPercentage] = useState('')
  const [rutError, setRutError] = useState('')

  useEffect(() => {
    setCustomerRut('')
    setPaymentMethod('cash')
    setDiscountPercentage('')
    setRutError('')
  }, [quote?.id])

  if (!quote) return null

  const subtotal = Number(quote.total || 0)
  const discountAmount = Math.round(subtotal * Number(discountPercentage || 0) / 100)
  const total = subtotal - discountAmount

  function submitSale(event) {
    event.preventDefault()
    if (!isValidChileanRut(customerRut)) {
      setRutError('Ingresa un RUT chileno válido.')
      return
    }
    setRutError('')
    onSubmit({
      customer_rut: normalizeChileanRut(customerRut),
      payment_method: paymentMethod,
      discount_percentage: Number(discountPercentage),
    })
  }

  return (
    <Modal
      className="in-person-sale-modal quote-sale-modal"
      eyebrow={`COTIZACIÓN ${quote.number}`}
      title="Registrar venta"
      busy={saving}
      closeOnBackdrop={false}
      onClose={onClose}
    >
      <form className="quote-sale-form" onSubmit={submitSale}>
        <div className="quote-sale-customer">
          <strong>{quote.name}</strong>
          <span>{quote.email}</span>
        </div>
        <div className="quote-sale-fields">
          <label className="field">
            <span>RUT</span>
            <input required value={customerRut} maxLength="12" onChange={(event) => { setCustomerRut(event.target.value); setRutError('') }} placeholder="12.345.678-5" autoComplete="off" />
            {rutError && <small className="rut-lookup-error" role="alert">{rutError}</small>}
          </label>
          <label className="field">
            <span>Método de pago</span>
            <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
              {IN_PERSON_PAYMENT_METHODS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Descuento aprobado (%)</span>
            <input required type="number" min="0.01" max="100" step="0.01" value={discountPercentage} onChange={(event) => setDiscountPercentage(event.target.value)} placeholder="Ej. 10" />
          </label>
        </div>
        <div className="quote-sale-total">
          <div><span>Subtotal de la cotización</span><strong>{formatCurrency(subtotal)}</strong></div>
          <div><span><BadgePercent size={15} />Descuento ({Number(discountPercentage || 0)}%)</span><strong>−{formatCurrency(discountAmount)}</strong></div>
          <div className="quote-sale-grand-total"><span>Total de venta</span><strong>{formatCurrency(total)}</strong></div>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button className="button button-quiet" type="button" disabled={saving} onClick={onClose}>Cancelar</button>
          <button className="button button-primary" type="submit" disabled={saving || !discountPercentage}>
            <Check size={16} />{saving ? 'Guardando…' : 'Confirmar venta'}
          </button>
        </div>
      </form>
    </Modal>
  )
}