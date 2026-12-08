import { FileDown } from 'lucide-react'

export default function SalesReportControls({ month, generating, onMonthChange, onGenerate }) {
  return (
    <div className="sales-report-controls">
      <label className="field">Mes del informe
        <input type="month" value={month} onChange={(event) => onMonthChange(event.target.value)} />
      </label>
      <button className="button button-primary" type="button" disabled={!month || generating} onClick={onGenerate}>
        <FileDown size={16} />{generating ? 'Generando…' : 'Informe PDF'}
      </button>
    </div>
  )
}