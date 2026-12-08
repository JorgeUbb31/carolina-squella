import { isSoldByMeterCategory } from '../config/inventory'
import createSlug from './createSlug'

export const EMPTY_PRODUCT = {
  category_id: '',
  name: '',
  description: '',
  price: '',
  stock: '0',
  material: '',
  color: '',
  pattern: '',
  width_cm: '',
  height_cm: '',
  is_blackout: false,
  is_thermal: false,
  is_waterproof: false,
  sample_available: false,
  unit_type: 'pieza',
  image_url: '',
  is_active: true,
}

export function toFormProduct(product = EMPTY_PRODUCT) {
  return Object.fromEntries(
    Object.entries(EMPTY_PRODUCT).map(([key, fallback]) => [key, product[key] ?? fallback]),
  )
}

export function updateCategoryFields(current, categoryId, categories) {
  const category = categories.find((item) => String(item.id) === categoryId)
  const currentCategory = categories.find((item) => String(item.id) === String(current.category_id))
  const categorySellsByMeter = isSoldByMeterCategory(category)
  const currentSellsByMeter = isSoldByMeterCategory(currentCategory)
  return {
    ...current,
    category_id: categoryId,
    width_cm: currentSellsByMeter !== categorySellsByMeter ? '' : current.width_cm,
    unit_type: categoryId === current.category_id ? current.unit_type : categorySellsByMeter ? 'metro' : 'pieza',
  }
}

export function buildProductPayload(form, product, soldByMeter, wasSoldByMeter) {
  return {
    ...form,
    slug: createSlug(form.name),
    category_id: form.category_id ? Number(form.category_id) : null,
    price: Number(form.price),
    stock: Number(form.stock),
    width_cm: soldByMeter
      ? form.width_cm ? Number(form.width_cm) : null
      : wasSoldByMeter ? null : form.width_cm ? Number(form.width_cm) : null,
    height_cm: soldByMeter ? null : form.height_cm ? Number(form.height_cm) : null,
    unit_type: soldByMeter
      ? 'metro'
      : String(product?.category_id) === String(form.category_id) ? product?.unit_type || 'pieza' : 'pieza',
  }
}