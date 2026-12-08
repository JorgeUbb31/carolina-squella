import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Check, ChevronDown, ImagePlus, LoaderCircle } from 'lucide-react'
import { FABRIC_WIDTHS, formatFabricWidth, isSoldByMeterCategory } from '../config/inventory'
import { buildProductPayload, EMPTY_PRODUCT, toFormProduct, updateCategoryFields } from '../utils/productForm'
import Modal from './Modal'

export default function ProductModal({ product, categories, onClose, onSave }) {
  const [form, setForm] = useState(() => toFormProduct(product || EMPTY_PRODUCT))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imageFailed, setImageFailed] = useState(false)
  const [imagePreview, setImagePreview] = useState(product?.image_url || '')
  const imageInputRef = useRef(null)
  const editing = Boolean(product?.id)
  const originalCategory = categories.find((category) => String(category.id) === String(product?.category_id))
  const selectedCategory = categories.find((category) => String(category.id) === String(form.category_id))
  const soldByMeter = isSoldByMeterCategory(selectedCategory)
  const wasSoldByMeter = isSoldByMeterCategory(originalCategory)
  const fabricWidths = form.width_cm && !FABRIC_WIDTHS.includes(Number(form.width_cm))
    ? [...FABRIC_WIDTHS, Number(form.width_cm)].sort((left, right) => left - right)
    : FABRIC_WIDTHS

  useEffect(() => {
    setImageFailed(false)
    if (!imageFile) {
      setImagePreview(product?.image_url || '')
      return undefined
    }

    const previewUrl = URL.createObjectURL(imageFile)
    setImagePreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [imageFile, product?.image_url])

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) {
      setImageFile(null)
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    const allowedExtension = /\.(jpe?g|png|webp)$/i.test(file.name)
    const allowedType = allowedTypes.includes(file.type) || (!file.type && allowedExtension)
    if (!allowedType || file.size > 5 * 1024 * 1024) {
      setImageFile(null)
      event.target.value = ''
      setError(file.size > 5 * 1024 * 1024
        ? 'La imagen no puede superar los 5 MB.'
        : 'Selecciona una imagen JPG, PNG o WEBP.')
      return
    }

    setError('')
    setImageFile(file)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const payload = buildProductPayload(form, product, soldByMeter, wasSoldByMeter)
    try {
      await onSave(payload, product?.id, imageFile)
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      className="product-modal"
      eyebrow="FICHA DE PRODUCTO"
      title={editing ? 'Editar producto' : 'Nuevo producto'}
      onClose={onClose}
      busy={busy}
    >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field field-wide">Nombre<input placeholder="Ej.: Cortina Blackout Nube" value={form.name} onChange={(event) => change('name', event.target.value)} required maxLength="255" /></label>
            <label className="field">Tipo de producto
              <span className="select-wrap"><select value={form.category_id} onChange={(event) => {
                const categoryId = event.target.value
                setForm((current) => updateCategoryFields(current, categoryId, categories))
              }}>
                <option value="">Selecciona un tipo</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select><ChevronDown size={16} /></span>
            </label>
            <label className="field">{soldByMeter ? 'Precio por metro (CLP)' : 'Precio (CLP)'}<input type="number" min="0" step="1" placeholder="Ej.: 48900" value={form.price} onChange={(event) => change('price', event.target.value)} required /></label>
            <label className="field">{soldByMeter ? 'Stock disponible (metros)' : 'Stock disponible'}<input type="number" min="0" step="1" placeholder="Ej.: 15" value={form.stock} onChange={(event) => change('stock', event.target.value)} required /></label>
            <label className="field">Material<input placeholder="Ej.: Poliéster" value={form.material || ''} onChange={(event) => change('material', event.target.value)} maxLength="255" /></label>
            <label className="field">Color<input placeholder="Ej.: Blanco" value={form.color || ''} onChange={(event) => change('color', event.target.value)} /></label>
            <label className="field">Diseño / patrón<input placeholder="Ej.: Liso" value={form.pattern || ''} onChange={(event) => change('pattern', event.target.value)} /></label>
            {soldByMeter && (
              <label className="field">Ancho del rollo
                <span className="select-wrap"><select value={form.width_cm ? String(form.width_cm) : ''} onChange={(event) => change('width_cm', event.target.value)} required>
                  <option value="">Selecciona ancho</option>{fabricWidths.map((width) => <option key={width} value={width}>{formatFabricWidth(width)} ({width} cm)</option>)}
                </select><ChevronDown size={16} /></span>
              </label>
            )}
            {!soldByMeter && (
              <label className="field">Alto (cm)<input type="number" min="1" step="1" placeholder="Ej.: 220" value={form.height_cm || ''} onChange={(event) => change('height_cm', event.target.value)} /></label>
            )}
            <label className="field field-wide image-upload-field">
              <span>Imagen del producto</span>
              <span className="image-upload-control"><ImagePlus size={17} /><input ref={imageInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={handleImageChange} /></span>
              <small>JPG, PNG o WEBP. Tamaño máximo: 5 MB.</small>
            </label>
            {imagePreview && (
              <div className="field field-wide image-preview">
                <span>Vista previa</span>
                <div>{imageFailed
                  ? <span className="image-preview-fallback">No se pudo cargar la imagen.</span>
                  : <img src={imagePreview} alt={`Vista previa de ${form.name || 'la imagen del producto'}`} onError={() => setImageFailed(true)} />}
                  {imageFile && <button className="button button-quiet" type="button" onClick={() => { setImageFile(null); if (imageInputRef.current) imageInputRef.current.value = '' }}>Quitar imagen seleccionada</button>}
                </div>
              </div>
            )}
            <label className="field field-wide">Descripción<textarea rows="3" placeholder="Describe el producto, sus medidas y características." value={form.description || ''} onChange={(event) => change('description', event.target.value)} /></label>
          </div>
          <div className="toggle-grid">
            {[[ 'is_blackout', 'Blackout' ], [ 'is_thermal', 'Térmico' ], [ 'is_waterproof', 'Impermeable' ], [ 'sample_available', 'Muestra disponible' ], [ 'is_active', 'Producto activo' ]].map(([key, label]) => (
              <label className="check-option" key={key}><input type="checkbox" checked={Boolean(form[key])} onChange={(event) => change(key, event.target.checked)} /><span className="check-box"><Check size={13} /></span>{label}</label>
            ))}
          </div>
          {error && <p className="form-error"><AlertCircle size={16} />{error}</p>}
          <footer className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose} disabled={busy}>Cancelar</button><button className="button button-primary" type="submit" disabled={busy}>{busy && <LoaderCircle className="spin" size={17} />}{editing ? 'Guardar cambios' : 'Crear producto'}</button></footer>
        </form>
    </Modal>
  )
}
