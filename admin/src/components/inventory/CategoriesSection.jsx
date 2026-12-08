import { AlertCircle, Boxes, Check, Pencil, Tags, Trash2, X } from 'lucide-react'

export default function CategoriesSection({ adminCategories, error, setError, notice, setNotice, onEditCategory, onDeleteCategory }) {
  return (
    <section className="inventory-section">
      <div className="section-heading"><div><h2>Tipos de producto</h2><span>{adminCategories.length} categorías</span></div></div>
      {error && <div className="inline-alert"><AlertCircle size={17} /><span>{error}</span><button onClick={() => setError('')} aria-label="Cerrar alerta"><X size={16} /></button></div>}
      {notice && <div className="inline-success"><Check size={17} /><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Cerrar aviso"><X size={16} /></button></div>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>CATEGORÍA</th><th>DESCRIPCIÓN</th><th>PRODUCTOS</th><th>ESTADO</th><th><span className="sr-only">Acciones</span></th></tr></thead>
          <tbody>
            {adminCategories.map((category) => (
              <tr key={category.id}>
                <td><strong className="category-name-cell">{category.name}</strong><small className="category-slug">/{category.slug}</small></td>
                <td className="category-description">{category.description || 'Sin descripción'}</td>
                <td className="price-cell">{category.products_count || 0}</td>
                <td><span className={`status-label ${category.is_active ? 'status-active' : 'status-inactive'}`}>{category.is_active ? 'Activa' : 'Inactiva'}</span></td>
                <td><div className="row-actions"><button className="icon-button" type="button" title="Editar categoría" aria-label={`Editar ${category.name}`} onClick={() => onEditCategory(category)}><Pencil size={16} /></button><button className="icon-button icon-danger" type="button" title="Eliminar categoría" aria-label={`Eliminar ${category.name}`} onClick={() => onDeleteCategory(category)}><Trash2 size={16} /></button></div></td>
              </tr>
            ))}
            {adminCategories.length === 0 && <tr><td className="table-state empty-state" colSpan="5"><div className="empty-symbol"><Boxes size={24} /></div><strong>No hay categorías</strong><span>Crea la primera categoría para clasificar productos.</span></td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}