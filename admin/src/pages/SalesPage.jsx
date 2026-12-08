import { useState } from 'react'
import { AlertCircle, Plus, ShoppingBag, Store } from 'lucide-react'
import { getToken } from '../services/api'
import { createInPersonSale, getMonthlySalesReport, updateInPersonSale } from '../services/sales.service'
import InPersonSaleModal from '../components/InPersonSaleModal'
import SalesTable from '../components/SalesTable'
import SalesOverview from '../components/sales/SalesOverview'
import SalesReportControls from '../components/sales/SalesReportControls'
import useInPersonSaleForm from '../hooks/useInPersonSaleForm'
import useSalesData from '../hooks/useSalesData'

function currentMonth() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
}

export default function SalesPage({ onSessionExpired }) {
  const { onlineSales, inPersonSales, products, onlineLoading, inPersonLoading, error, setError, reloadSales } = useSalesData(onSessionExpired)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [activeView, setActiveView] = useState('online')
  const [reportMonth, setReportMonth] = useState(currentMonth)
  const [reportGenerating, setReportGenerating] = useState(false)
  const [saleModalOpen, setSaleModalOpen] = useState(false)
  const saleForm = useInPersonSaleForm(products, setError, onSessionExpired)

  function handleNewSale() {
    saleForm.startNewSale()
    setSaleModalOpen(true)
  }

  function handleEditSale(sale) {
    saleForm.editSale(sale)
    setSaleModalOpen(true)
  }

  async function handleSubmit() {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const result = saleForm.editingSale
        ? await updateInPersonSale(saleForm.editingSale.id, saleForm.buildPayload())
        : await createInPersonSale(saleForm.buildPayload())
      setNotice(saleForm.editingSale
        ? `Venta ${result.order.order_number} corregida.`
        : `Venta ${result.order.order_number} registrada.`)
      setSaleModalOpen(false)
      saleForm.resetSaleForm()
      await reloadSales()
    } catch (saveError) {
      setError(saveError.message)
      if (!getToken()) onSessionExpired()
    } finally {
      setSaving(false)
    }
  }

  async function handleMonthlyReport() {
    const reportWindow = window.open('', '_blank')
    if (!reportWindow) {
      setError('El navegador bloqueó la nueva pestaña. Permite ventanas emergentes para ver el informe.')
      return
    }
    reportWindow.document.title = 'Preparando informe de ventas'
    reportWindow.document.body.textContent = 'Preparando informe…'
    setReportGenerating(true)
    setError('')
    try {
      const pdf = await getMonthlySalesReport(reportMonth)
      reportWindow.location.href = URL.createObjectURL(pdf)
    } catch (reportError) {
      reportWindow.close()
      setError(reportError.message)
      if (!getToken()) onSessionExpired()
    } finally {
      setReportGenerating(false)
    }
  }

  const paidOnlineSales = onlineSales.filter((sale) => sale.status === 'paid')
  const paidInPersonSales = inPersonSales.filter((sale) => sale.status === 'paid')
  const onlineTotal = paidOnlineSales.reduce((total, sale) => total + Number(sale.total || 0), 0)
  const inPersonTotal = paidInPersonSales.reduce((total, sale) => total + Number(sale.total || 0), 0)

  return (
    <>
      <div className="page-heading sales-page-heading">
        <div><h1>Ventas.</h1><p>Registro y seguimiento de ventas online y presenciales.</p></div>
        <SalesReportControls month={reportMonth} generating={reportGenerating} onMonthChange={setReportMonth} onGenerate={handleMonthlyReport} />
      </div>
      {error && <div className="inline-alert"><AlertCircle size={17} /><span>{error}</span></div>}
      {notice && <div className="inline-success">{notice}</div>}

      <SalesOverview inPersonTotal={inPersonTotal} onlineTotal={onlineTotal} paidInPersonCount={paidInPersonSales.length} paidOnlineCount={paidOnlineSales.length} />

      <div className="sales-tabs" role="tablist" aria-label="Tipo de venta">
        <button className={`sales-tab ${activeView === 'in_person' ? 'sales-tab-active' : ''}`} type="button" role="tab" aria-selected={activeView === 'in_person'} onClick={() => setActiveView('in_person')}><Store size={18} /><span><strong>Ventas presenciales</strong><small>{inPersonSales.length} registros</small></span></button>
        <button className={`sales-tab ${activeView === 'online' ? 'sales-tab-active' : ''}`} type="button" role="tab" aria-selected={activeView === 'online'} onClick={() => setActiveView('online')}><ShoppingBag size={18} /><span><strong>Ventas online</strong><small>{onlineSales.length} registros</small></span></button>
      </div>

      {activeView === 'in_person' ? (
        <section className="sales-view" role="tabpanel" aria-label="Ventas presenciales">
          <div className="in-person-sale-toolbar"><div><strong>Ventas registradas en tienda</strong><span>{inPersonSales.length} registros</span></div><button className="button button-primary" type="button" onClick={handleNewSale}><Plus size={16} />Nueva venta</button></div>
          <SalesTable sales={inPersonSales} loading={inPersonLoading} onEditSale={handleEditSale} />
        </section>
      ) : (
        <section className="sales-view" role="tabpanel" aria-label="Ventas online">
          <SalesTable sales={onlineSales} loading={onlineLoading} />
        </section>
      )}

      <InPersonSaleModal
        open={saleModalOpen}
        form={saleForm.form}
        products={products}
        saving={saving}
        error={error}
        lookupStatus={saleForm.lookupStatus}
        editing={Boolean(saleForm.editingSale)}
        onClose={() => { setSaleModalOpen(false); saleForm.resetSaleForm() }}
        onSubmit={handleSubmit}
        onFormChange={saleForm.updateForm}
        onItemChange={saleForm.updateItem}
        onAddItem={saleForm.addItem}
        onRemoveItem={saleForm.removeItem}
        onRutBlur={saleForm.handleRutBlur}
      />
    </>
  )
}
