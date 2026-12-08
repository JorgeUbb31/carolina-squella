import { ReceiptText, ShoppingBag, Store } from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'

export default function SalesOverview({ inPersonTotal, onlineTotal, paidInPersonCount, paidOnlineCount }) {
  return (
    <div className="sales-overview" aria-label="Resumen de ventas">
      <div className="sales-stat"><span className="sales-stat-icon"><Store size={18} /></span><div><span>Ingreso presencial</span><strong>{formatCurrency(inPersonTotal)}</strong><small>{paidInPersonCount} ventas pagadas</small></div></div>
      <div className="sales-stat"><span className="sales-stat-icon"><ShoppingBag size={18} /></span><div><span>Ingreso online</span><strong>{formatCurrency(onlineTotal)}</strong><small>{paidOnlineCount} ventas pagadas</small></div></div>
      <div className="sales-stat"><span className="sales-stat-icon"><ReceiptText size={18} /></span><div><span>Total ingresado</span><strong>{formatCurrency(inPersonTotal + onlineTotal)}</strong><small>{paidInPersonCount + paidOnlineCount} ventas pagadas</small></div></div>
    </div>
  )
}