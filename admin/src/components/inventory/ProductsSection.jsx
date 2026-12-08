import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, Boxes, Check, ChevronDown, LoaderCircle, Pencil, Search, SlidersHorizontal, Trash2, X } from 'lucide-react'
import { formatFabricWidth, INVENTORY_PAGE_SIZE, LOW_STOCK_THRESHOLD } from '../../config/inventory'

function getStockClass(value) {
  const stock = Number(value ?? 0)
  if (stock === 0) return 'stock-empty'
  return stock <= LOW_STOCK_THRESHOLD ? 'stock-low' : 'stock-ok'
}

function ProductThumbnail({ imageUrl, name }) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => setImageFailed(false), [imageUrl])

  return (
    <div className="product-thumbnail">
      {imageUrl && !imageFailed
        ? <img src={imageUrl} alt="" onError={() => setImageFailed(true)} />
        : <span>{(name || 'P').trim().slice(0, 1).toUpperCase()}</span>}
    </div>
  )
}

export default function ProductsSection({ searchInputRef, searchShortcut, pagination, lowStock, setLowStock, setPage, search, setSearch, categoryId, setCategoryId, categories, error, setError, notice, setNotice, loading, products, money, onEditProduct, onDeleteProduct, page }) {
  return (
    <section className="inventory-section">
      <div className="section-heading"><div><h2>Productos</h2><span>{pagination.total} registros</span></div><button className={`filter-toggle ${lowStock ? 'filter-toggle-on' : ''}`} onClick={() => { setLowStock((current) => !current); setPage(1) }}><SlidersHorizontal size={16} />{lowStock ? 'Ver todos' : 'Stock bajo'}</button></div>
      <div className="toolbar">
        <label className="search-control"><Search size={17} /><input ref={searchInputRef} placeholder="Buscar por nombre…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} /><kbd>{searchShortcut}</kbd></label>
        <label className="category-control"><span>Categoría</span><span className="select-wrap"><select value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(1) }}><option value="">Todas</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><ChevronDown size={15} /></span></label>
      </div>
      {error && <div className="inline-alert"><AlertCircle size={17} /><span>{error}</span><button onClick={() => setError('')} aria-label="Cerrar alerta"><X size={16} /></button></div>}
      {notice && <div className="inline-success"><Check size={17} /><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Cerrar aviso"><X size={16} /></button></div>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>PRODUCTO</th><th>CATEGORÍA</th><th>PRECIO</th><th>STOCK</th><th>ESTADO</th><th><span className="sr-only">Acciones</span></th></tr></thead>
          <tbody>
            {loading && <tr><td className="table-state" colSpan="6"><LoaderCircle className="spin" size={20} />Cargando productos…</td></tr>}
            {!loading && products.map((product) => (
              <tr key={product.id}>
                <td><div className="product-cell"><ProductThumbnail imageUrl={product.image_url} name={product.name} /><div><strong>{product.name}</strong><small>{product.material || 'Sin material'}{product.color ? ` · ${product.color}` : ''}{product.unit_type === 'metro' && product.width_cm ? ` · Ancho ${formatFabricWidth(product.width_cm)}` : ''}</small></div></div></td>
                <td className="category-cell">{product.category?.name || 'Sin categoría'}</td>
                <td className="price-cell">{money(Number(product.price || 0))}</td>
                <td><span className={`stock-pill ${getStockClass(product.stock)}`}><i />{Number(product.stock ?? 0)} <small>{product.unit_type === 'metro' ? 'm' : product.unit_type || 'unid.'}</small></span></td>
                <td><span className={`status-label ${product.is_active ? 'status-active' : 'status-inactive'}`}>{product.is_active ? 'Activo' : 'Inactivo'}</span></td>
                <td><div className="row-actions"><button className="icon-button" type="button" title="Editar producto" aria-label={`Editar ${product.name}`} onClick={() => onEditProduct(product)}><Pencil size={16} /></button><button className="icon-button icon-danger" type="button" title="Eliminar producto" aria-label={`Eliminar ${product.name}`} onClick={() => onDeleteProduct(product)}><Trash2 size={16} /></button></div></td>
              </tr>
            ))}
            {!loading && products.length === 0 && <tr><td className="table-state empty-state" colSpan="6"><div className="empty-symbol"><Boxes size={24} /></div><strong>No encontramos productos</strong><span>Prueba otro filtro o crea un producto nuevo.</span><button className="button button-quiet" onClick={() => { setSearch(''); setCategoryId(''); setLowStock(false) }}>Limpiar filtros</button></td></tr>}
          </tbody>
        </table>
      </div>
      <footer className="table-footer"><span>Mostrando {products.length ? (pagination.current_page - 1) * INVENTORY_PAGE_SIZE + 1 : 0}–{(pagination.current_page - 1) * INVENTORY_PAGE_SIZE + products.length} de {pagination.total}</span><div className="pagination"><button className="icon-button" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} aria-label="Página anterior"><ArrowLeft size={16} /></button><span>Página <b>{pagination.current_page || 1}</b> de {pagination.last_page || 1}</span><button className="icon-button" disabled={page >= pagination.last_page || loading} onClick={() => setPage((current) => current + 1)} aria-label="Página siguiente"><ArrowRight size={16} /></button></div></footer>
    </section>
  )
}