import { useEffect, useRef } from 'react'
import { CirclePlus } from 'lucide-react'
import QuoteRequestsPage from './QuoteRequestsPage'
import SalesPage from './SalesPage'
import InventoryControlPage from './InventoryControlPage'
import InventorySidebar from '../components/inventory/InventorySidebar'
import ProductsSection from '../components/inventory/ProductsSection'
import CategoriesSection from '../components/inventory/CategoriesSection'

export default function InventoryPage({
  user,
  onLogout,
  activeSection,
  setActiveSection,
  pagination,
  adminCategories,
  adminCategoriesLoading,
  onCreateProduct,
  onCreateCategory,
  lowStock,
  setLowStock,
  setPage,
  search,
  setSearch,
  categoryId,
  setCategoryId,
  categories,
  error,
  setError,
  notice,
  setNotice,
  loading,
  products,
  money,
  onEditProduct,
  onDeleteProduct,
  page,
  onEditCategory,
  onDeleteCategory,
}) {
  const searchInputRef = useRef(null)
  const searchShortcut = navigator.userAgent.includes('Mac') ? '⌘ K' : 'Ctrl K'

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(''), 4000)
    return () => window.clearTimeout(timeout)
  }, [notice, setNotice])

  useEffect(() => {
    setNotice('')
  }, [activeSection, setNotice])

  useEffect(() => {
    function handleSearchShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (document.activeElement?.closest('[aria-modal="true"]')) return
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleSearchShortcut)
    return () => window.removeEventListener('keydown', handleSearchShortcut)
  }, [])

  return (
    <div className="app-shell">
      <InventorySidebar
        user={user}
        onLogout={onLogout}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        productCount={pagination.total}
        categoryCount={adminCategories.length}
        categoriesLoading={adminCategoriesLoading}
      />
      <main className="main-content" id="inventory">
        <section className="page-content">
          {activeSection === 'quotes' ? <QuoteRequestsPage onSessionExpired={onLogout} /> : activeSection === 'sales' ? <SalesPage onSessionExpired={onLogout} /> : activeSection === 'inventory-controls' ? <InventoryControlPage onSessionExpired={onLogout} /> : (
            <>
              <div className="page-heading"><div><h1>{activeSection === 'products' ? 'Inventario.' : 'Categorías.'}</h1></div><button className="button button-primary" onClick={activeSection === 'products' ? onCreateProduct : onCreateCategory}><CirclePlus size={18} />{activeSection === 'products' ? 'Nuevo producto' : 'Nueva categoría'}</button></div>
              {activeSection === 'products' ? (
                <ProductsSection
                  searchInputRef={searchInputRef}
                  searchShortcut={searchShortcut}
                  pagination={pagination}
                  lowStock={lowStock}
                  setLowStock={setLowStock}
                  setPage={setPage}
                  search={search}
                  setSearch={setSearch}
                  categoryId={categoryId}
                  setCategoryId={setCategoryId}
                  categories={categories}
                  error={error}
                  setError={setError}
                  notice={notice}
                  setNotice={setNotice}
                  loading={loading}
                  products={products}
                  money={money}
                  onEditProduct={onEditProduct}
                  onDeleteProduct={onDeleteProduct}
                  page={page}
                />
              ) : (
                <CategoriesSection
                  adminCategories={adminCategories}
                  error={error}
                  setError={setError}
                  notice={notice}
                  setNotice={setNotice}
                  onEditCategory={onEditCategory}
                  onDeleteCategory={onDeleteCategory}
                />
              )}
            </>
          )}
        </section>
      </main>
    </div>
  )
}
