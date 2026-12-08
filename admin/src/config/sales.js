export const SALE_PAYMENT_LABELS = {
  cash: 'Efectivo',
  bank_transfer: 'Transferencia',
  debit_card: 'Tarjeta de débito',
  credit_card: 'Tarjeta de crédito',
  webpay_plus: 'Webpay Plus',
}

export const IN_PERSON_PAYMENT_METHODS = Object.entries(SALE_PAYMENT_LABELS)
  .filter(([value]) => value !== 'webpay_plus')
  .map(([value, label]) => ({ value, label }))