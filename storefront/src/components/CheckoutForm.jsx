import { CHILE_REGIONS } from '../data/chileLocations'
import { SHIPPING_CARRIERS } from '../data/shippingCarriers'
import { PHONE_COUNTRY_CODES, parsePhone } from '../utils/phone'

export default function CheckoutForm({ form, onChange, error, submitting, disabled, onSubmit }) {
  const selectedRegion = CHILE_REGIONS.find((region) => region.name === form.delivery_region)
  const phone = parsePhone(form.customer_phone)

  return (
    <form className="checkout-form" autoComplete="on" onSubmit={onSubmit}>
      <fieldset className="payment-options">
        <legend>Método de pago</legend>
        <label>
          <input
            type="radio"
            name="payment_method"
            value="webpay_plus"
            checked={form.payment_method === 'webpay_plus'}
            onChange={(event) => onChange('payment_method', event.target.value)}
          />
          Webpay Plus
          <small>Tarjetas y otros medios disponibles en Transbank. Autorizarás el pago en su sitio seguro.</small>
        </label>
        <label>
          <input
            type="radio"
            name="payment_method"
            value="bank_transfer"
            checked={form.payment_method === 'bank_transfer'}
            onChange={(event) => onChange('payment_method', event.target.value)}
          />
          Transferencia bancaria
          <small>Te contactaremos para coordinar el pago después de registrar el pedido.</small>
        </label>
      </fieldset>
      <label>Nombre completo<input required maxLength="160" autoComplete="shipping name" value={form.customer_name} onChange={(event) => onChange('customer_name', event.target.value)} /></label>
      <label>Correo electrónico<input required type="email" maxLength="255" autoComplete="shipping email" value={form.customer_email} onChange={(event) => onChange('customer_email', event.target.value)} /></label>
      <label>Teléfono
        <span className="phone-input-group">
          <select aria-label="Prefijo telefónico" value={phone.code} onChange={(event) => onChange('customer_phone', `${event.target.value} ${phone.number}`.trim())}>
            {PHONE_COUNTRY_CODES.map(({ code, country }) => (
              <option key={`${country}-${code}`} value={code} title={`${country} (${code})`}>{code}</option>
            ))}
          </select>
          <input required type="tel" maxLength="40" inputMode="tel" autoComplete="shipping tel" placeholder="9 1234 5678" value={phone.number} onChange={(event) => {
            const autofilledPhone = parsePhone(event.target.value)
            const hasCountryPrefix = PHONE_COUNTRY_CODES.some(({ code }) => event.target.value.trim().startsWith(code))
            const code = hasCountryPrefix ? autofilledPhone.code : phone.code
            onChange('customer_phone', `${code} ${autofilledPhone.number}`.trim())
          }} />
        </span>
      </label>
      <label>Dirección<input required maxLength="255" autoComplete="shipping street-address" value={form.delivery_address} onChange={(event) => onChange('delivery_address', event.target.value)} /></label>
      <div className="form-row">
        <label>Región
          <select
            name="delivery_region"
            autoComplete="shipping address-level1"
            required
            value={form.delivery_region}
            onChange={(event) => {
              onChange('delivery_region', event.target.value)
              onChange('delivery_city', '')
            }}
          >
            <option value="">Selecciona una región</option>
            {CHILE_REGIONS.map((region) => <option key={region.name} value={region.name}>{region.name}</option>)}
          </select>
        </label>
        <label>Comuna
          <select
            name="delivery_city"
            autoComplete="shipping address-level2"
            required
            disabled={!selectedRegion}
            value={form.delivery_city}
            onChange={(event) => onChange('delivery_city', event.target.value)}
          >
            <option value="">{selectedRegion ? 'Selecciona una comuna' : 'Primero selecciona una región'}</option>
            {selectedRegion?.communes.map((commune) => <option key={commune} value={commune}>{commune}</option>)}
          </select>
        </label>
      </div>
      <label>Empresa de envío
        <select
          name="shipping_carrier"
          required
          value={form.shipping_carrier}
          onChange={(event) => onChange('shipping_carrier', event.target.value)}
        >
          <option value="">Selecciona una empresa</option>
          {SHIPPING_CARRIERS.map((carrier) => (
            <option key={carrier.value} value={carrier.value}>{carrier.label}</option>
          ))}
        </select>
        <small>El envío no está incluido en el total y lo pagas directamente a la empresa elegida.</small>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-btn checkout-submit" type="submit" disabled={submitting || disabled}>
        {submitting ? 'Registrando pedido...' : 'Confirmar pedido'}
      </button>
      <small>{form.payment_method === 'webpay_plus' ? 'Serás redirigido a Transbank para autorizar el pago de forma segura.' : 'El pedido quedará pendiente de pago. No se realizará ningún cobro en línea.'}</small>
    </form>
  )
}
