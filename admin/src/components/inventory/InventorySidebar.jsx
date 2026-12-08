import { Boxes, ClipboardCheck, DoorOpen, FileText, LoaderCircle, ShoppingBag, Tags } from 'lucide-react'

export default function InventorySidebar({ user, onLogout, activeSection, setActiveSection, productCount, categoryCount, categoriesLoading }) {
  return (
    <aside className="sidebar">
      <a className="sidebar-brand" href="#inventory"><span className="brand-mark">CS</span><span>CAROLINA<br /><b>SQUELLA</b></span></a>
      <button className={`side-link ${activeSection === 'products' ? 'side-link-active' : ''}`} type="button" onClick={() => setActiveSection('products')}><Boxes size={18} /><span>Inventario</span><span className="side-count">{productCount}</span></button>
      <button className={`side-link ${activeSection === 'categories' ? 'side-link-active' : ''}`} type="button" onClick={() => setActiveSection('categories')}><Tags size={18} /><span>Categorías</span><span className="side-count">{categoriesLoading ? <LoaderCircle className="spin" size={13} aria-label="Cargando categorías" /> : categoryCount}</span></button>
      <button className={`side-link ${activeSection === 'quotes' ? 'side-link-active' : ''}`} type="button" aria-label="Cotizaciones" title="Cotizaciones" onClick={() => setActiveSection('quotes')}><FileText size={18} /><span>Cotizaciones</span></button>
      <button className={`side-link ${activeSection === 'sales' ? 'side-link-active' : ''}`} type="button" aria-label="Ventas" title="Ventas" onClick={() => setActiveSection('sales')}><ShoppingBag size={18} /><span>Ventas</span></button>
      <button className={`side-link ${activeSection === 'inventory-controls' ? 'side-link-active' : ''}`} type="button" aria-label="Control de inventario" title="Control de inventario" onClick={() => setActiveSection('inventory-controls')}><ClipboardCheck size={18} /><span>Control de inventario</span></button>
      <div className="sidebar-bottom"><div className="user-chip"><span className="user-avatar">{(user.name || user.email || 'A').slice(0, 1).toUpperCase()}</span><span className="user-info"><b>{user.name || 'Administración'}</b><small>{user.email}</small></span></div><button className="logout-button" onClick={onLogout} title="Cerrar sesión" aria-label="Cerrar sesión"><DoorOpen size={18} /></button></div>
    </aside>
  )
}