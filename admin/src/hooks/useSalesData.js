import { useCallback, useEffect, useRef, useState } from 'react'
import { getToken } from '../services/api'
import { getProducts } from '../services/products.service'
import { getSales } from '../services/sales.service'

function isAbortError(error) {
  return error?.name === 'AbortError'
}

export default function useSalesData(onSessionExpired) {
  const [onlineSales, setOnlineSales] = useState([])
  const [inPersonSales, setInPersonSales] = useState([])
  const [products, setProducts] = useState([])
  const [onlineLoading, setOnlineLoading] = useState(true)
  const [inPersonLoading, setInPersonLoading] = useState(true)
  const [error, setError] = useState('')
  const requestController = useRef(null)

  const loadSalesData = useCallback(async (signal) => {
    const [online, inPerson, productResult] = await Promise.all([
      getSales({ sale_source: 'online', per_page: '50' }, { signal }),
      getSales({ sale_source: 'in_person', per_page: '50' }, { signal }),
      getProducts({ per_page: '100' }, { signal }),
    ])
    setOnlineSales(online.data || [])
    setInPersonSales(inPerson.data || [])
    setProducts((productResult.data || []).filter((product) => product.is_active))
  }, [])

  const handleLoadError = useCallback((loadError) => {
    if (isAbortError(loadError)) return
    setError(loadError.message)
    if (!getToken()) onSessionExpired()
  }, [onSessionExpired])

  const reloadSales = useCallback(async () => {
    requestController.current?.abort()
    const controller = new AbortController()
    requestController.current = controller
    setOnlineLoading(true)
    setInPersonLoading(true)
    setError('')
    try {
      await loadSalesData(controller.signal)
    } catch (loadError) {
      handleLoadError(loadError)
    } finally {
      if (requestController.current === controller) {
        setOnlineLoading(false)
        setInPersonLoading(false)
      }
    }
  }, [handleLoadError, loadSalesData])

  useEffect(() => {
    const controller = new AbortController()
    requestController.current = controller
    loadSalesData(controller.signal)
      .catch(handleLoadError)
      .finally(() => {
        if (requestController.current === controller) {
          setOnlineLoading(false)
          setInPersonLoading(false)
        }
      })
    return () => controller.abort()
  }, [handleLoadError, loadSalesData])

  return {
    onlineSales,
    inPersonSales,
    products,
    onlineLoading,
    inPersonLoading,
    error,
    setError,
    reloadSales,
  }
}
