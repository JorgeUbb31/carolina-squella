import { useState } from 'react'
import { formatCurrency } from '../utils/formatters'
import useAdminCategories from './useAdminCategories'
import useAdminProducts from './useAdminProducts'
import useAdminSession from './useAdminSession'

export default function useAdminInventory() {
  const session = useAdminSession()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editingProduct, setEditingProduct] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('products')
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [deleteConfirmation, setDeleteConfirmation] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const products = useAdminProducts(session.user, session.setUser, setError)
  const categories = useAdminCategories(session.user, setError)

  async function handleSaveProduct(productData, id, imageFile) {
    try {
      await products.saveAndRefresh(productData, id, imageFile)
      setModalOpen(false)
      setEditingProduct(null)
      setNotice(id ? 'Producto actualizado.' : 'Producto creado correctamente.')
      setError('')
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  async function handleSaveCategory(categoryData, id) {
    try {
      await categories.saveAndRefresh(categoryData, id)
      setCategoryModalOpen(false)
      setEditingCategory(null)
      setNotice(id ? 'Categoría actualizada.' : 'Categoría creada correctamente.')
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  function requestDeleteCategory(category) {
    setDeleteConfirmation({
      type: 'category',
      item: category,
      title: 'Eliminar categoría',
      message: `¿Eliminar “${category.name}”?`,
    })
  }

  function requestDeleteProduct(product) {
    setDeleteConfirmation({
      type: 'product',
      item: product,
      title: 'Eliminar producto',
      message: `¿Eliminar “${product.name}”? Esta acción no se puede deshacer.`,
    })
  }

  async function handleConfirmDelete() {
    if (!deleteConfirmation || deleteBusy) return
    setDeleteBusy(true)
    setError('')
    try {
      if (deleteConfirmation.type === 'category') {
        await categories.removeCategory(deleteConfirmation.item)
        setNotice('Categoría eliminada.')
      } else {
        await products.removeProduct(deleteConfirmation.item)
        setNotice('Producto eliminado.')
      }
      setDeleteConfirmation(null)
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setDeleteBusy(false)
    }
  }

  function openProductModal(product = null) {
    setEditingProduct(product)
    setModalOpen(true)
  }

  function closeProductModal() {
    setModalOpen(false)
    setEditingProduct(null)
  }

  function openCategoryModal(category = null) {
    setEditingCategory(category)
    setCategoryModalOpen(true)
  }

  function closeCategoryModal() {
    setCategoryModalOpen(false)
    setEditingCategory(null)
  }

  const inventoryPageProps = {
    user: session.user,
    onLogout: session.handleLogout,
    activeSection,
    setActiveSection,
    pagination: products.pagination,
    adminCategories: categories.adminCategories,
    adminCategoriesLoading: categories.adminCategoriesLoading,
    onCreateProduct: () => openProductModal(),
    onCreateCategory: () => openCategoryModal(),
    lowStock: products.lowStock,
    setLowStock: products.setLowStock,
    setPage: products.setPage,
    search: products.search,
    setSearch: products.setSearch,
    categoryId: products.categoryId,
    setCategoryId: products.setCategoryId,
    categories: categories.categories,
    error,
    setError,
    notice,
    setNotice,
    loading: products.loading,
    products: products.products,
    money: formatCurrency,
    onEditProduct: openProductModal,
    onDeleteProduct: requestDeleteProduct,
    page: products.page,
    onEditCategory: openCategoryModal,
    onDeleteCategory: requestDeleteCategory,
  }

  return {
    authReady: session.authReady,
    user: session.user,
    handleLogin: session.handleLogin,
    inventoryPageProps,
    modalOpen,
    editingProduct,
    categories: categories.categories,
    closeProductModal,
    handleSaveProduct,
    categoryModalOpen,
    editingCategory,
    closeCategoryModal,
    handleSaveCategory,
    deleteConfirmation,
    deleteBusy,
    handleConfirmDelete,
    closeDeleteConfirmation: () => {
      if (!deleteBusy) setDeleteConfirmation(null)
    },
  }
}
