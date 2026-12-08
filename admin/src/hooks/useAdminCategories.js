import { useEffect, useRef, useState } from 'react'
import { deleteCategory, getAdminCategories, getCategories, saveCategory } from '../services/categories.service'

function isAbortError(error) {
  return error?.name === 'AbortError'
}

export default function useAdminCategories(user, setError) {
  const [categories, setCategories] = useState([])
  const [adminCategories, setAdminCategories] = useState([])
  const [adminCategoriesLoading, setAdminCategoriesLoading] = useState(false)
  const refreshController = useRef(null)

  useEffect(() => () => refreshController.current?.abort(), [])

  async function refreshAdminCategories() {
    refreshController.current?.abort()
    const controller = new AbortController()
    refreshController.current = controller
    setAdminCategoriesLoading(true)
    try {
      setError('')
      const [adminResult, categoryResult] = await Promise.all([
        getAdminCategories({ signal: controller.signal }),
        getCategories({ signal: controller.signal }),
      ])
      setAdminCategories(adminResult)
      setCategories(categoryResult)
    } catch (loadError) {
      if (!isAbortError(loadError)) setError(loadError.message)
    } finally {
      if (refreshController.current === controller) setAdminCategoriesLoading(false)
    }
  }

  useEffect(() => {
    if (user) refreshAdminCategories()
  }, [user])

  async function saveAndRefresh(categoryData, id) {
    await saveCategory(categoryData, id)
    await refreshAdminCategories()
  }

  async function removeCategory(category) {
    await deleteCategory(category.id)
    await refreshAdminCategories()
  }

  return { categories, adminCategories, adminCategoriesLoading, refreshAdminCategories, saveAndRefresh, removeCategory }
}