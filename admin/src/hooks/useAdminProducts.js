import { useEffect, useRef, useState } from 'react'
import { getToken } from '../services/api'
import { deleteProduct, getProducts, saveProduct } from '../services/products.service'
import { INVENTORY_PAGE_SIZE, LOW_STOCK_THRESHOLD } from '../config/inventory'

function isAbortError(error) {
  return error?.name === 'AbortError'
}

function getProductParams({ page, search, categoryId, lowStock }) {
  const params = { per_page: String(INVENTORY_PAGE_SIZE), page: String(page) }
  if (search.trim()) params.search = search.trim()
  if (categoryId) params.category_id = categoryId
  if (lowStock) params.low_stock_below = String(LOW_STOCK_THRESHOLD)
  return params
}

export default function useAdminProducts(user, onAuthFailure, setError) {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [lowStock, setLowStock] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const refreshController = useRef(null)

  useEffect(() => () => refreshController.current?.abort(), [])

  useEffect(() => {
    if (!user) return
    let cancelled = false
    setLoading(true)
    setError('')
    getProducts(getProductParams({ page, search, categoryId, lowStock }))
      .then((result) => {
        if (cancelled) return
        setProducts(result.data || [])
        setPagination({ current_page: result.current_page, last_page: result.last_page, total: result.total })
      })
      .catch((loadError) => {
        if (cancelled) return
        setError(loadError.message)
        if (!getToken()) onAuthFailure(null)
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [user, page, search, categoryId, lowStock, onAuthFailure, setError])

  async function refreshProducts({ page: requestedPage = page } = {}) {
    refreshController.current?.abort()
    const controller = new AbortController()
    refreshController.current = controller
    try {
      const result = await getProducts(getProductParams({ page: requestedPage, search, categoryId, lowStock }), { signal: controller.signal })
      setProducts(result.data || [])
      setPagination({ current_page: result.current_page, last_page: result.last_page, total: result.total })
    } catch (refreshError) {
      if (!isAbortError(refreshError)) throw refreshError
    }
  }

  async function saveAndRefresh(productData, id, imageFile) {
    await saveProduct(productData, id, imageFile)
    if (page === 1) await refreshProducts({ page: 1 })
    else setPage(1)
  }

  async function removeProduct(product) {
    await deleteProduct(product.id)
    if (products.length === 1 && page > 1) setPage((current) => current - 1)
    else await refreshProducts()
  }

  return {
    products,
    pagination,
    search,
    setSearch,
    categoryId,
    setCategoryId,
    lowStock,
    setLowStock,
    page,
    setPage,
    loading,
    refreshProducts,
    saveAndRefresh,
    removeProduct,
  }
}