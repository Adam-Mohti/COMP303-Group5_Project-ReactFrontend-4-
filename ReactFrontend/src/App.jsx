import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

const emptySeller = {
  name: '',
  businessName: '',
  email: '',
  phoneNumber: '',
  businessAddress: '',
  registrationDate: '',
  status: 'Active',
}

const emptyProduct = {
  name: '',
  description: '',
  category: 'Electronics',
  price: '',
  quantityAvailable: '',
  imageUrl: '',
  sellerId: '',
  status: 'Available',
}

const emptyCustomer = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  shippingAddress: '',
  city: '',
  country: '',
}

const emptyOrder = {
  customerId: '',
  productId: '',
  quantity: 1,
  shippingAddress: '',
  status: 'Placed',
}

const sections = [
  { id: 'dashboard', label: 'Dashboard', icon: '⌂' },
  { id: 'sellers', label: 'Sellers', icon: '♙' },
  { id: 'products', label: 'Products', icon: '▣' },
  { id: 'customers', label: 'Customers', icon: '♧' },
  { id: 'orders', label: 'Orders', icon: '▤' },
]

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const body = await response.text()
    let message = `Request failed (${response.status})`

    if (body) {
      try {
        const parsed = JSON.parse(body)
        message = parsed.message || parsed.error || message
      } catch {
        message = body
      }
    }

    throw new Error(message)
  }

  if (response.status === 204) return null
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

function valueOf(record, ...keys) {
  for (const key of keys) {
    if (record?.[key] !== undefined && record[key] !== null) return record[key]
  }
  return ''
}

function idOf(record) {
  return valueOf(record, 'id', '_id', 'sellerId', 'productId', 'customerId', 'orderId')
}

function nameOf(record) {
  return valueOf(record, 'name', 'businessName') || 'Unnamed'
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(Number(value || 0))
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

function StatusBadge({ status }) {
  const normalized = String(status || 'Unknown').toLowerCase().replace(/\s+/g, '-')
  return <span className={`status status-${normalized}`}>{status || 'Unknown'}</span>
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <p className="eyebrow">Marketplace management</p>
            <h2 id="modal-title">{title}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}

function EmptyState({ title, message }) {
  return (
    <div className="empty-state">
      <span>◇</span>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  )
}

function App() {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [sellers, setSellers] = useState([])
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(null)
  const [modal, setModal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sellerFilter, setSellerFilter] = useState('All')
  const [customerFilter, setCustomerFilter] = useState('All')

  const notify = (type, message) => {
    setNotice({ type, message })
    window.setTimeout(() => setNotice(null), 4000)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [sellerData, productData, customerData, orderData] = await Promise.all([
        apiRequest('/sellers'),
        apiRequest('/products'),
        apiRequest('/customers'),
        apiRequest('/orders'),
      ])
      setSellers(Array.isArray(sellerData) ? sellerData : sellerData?.content || [])
      setProducts(Array.isArray(productData) ? productData : productData?.content || [])
      setCustomers(Array.isArray(customerData) ? customerData : customerData?.content || [])
      setOrders(Array.isArray(orderData) ? orderData : orderData?.content || [])
    } catch (error) {
      notify('error', error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(loadData, 0)
    return () => window.clearTimeout(timeoutId)
  }, [])

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => valueOf(product, 'category')).filter(Boolean))],
    [products],
  )

  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const term = search.trim().toLowerCase()
        const matchesSearch = !term || nameOf(product).toLowerCase().includes(term)
        const matchesCategory = category === 'All' || product.category === category
        const matchesSeller = sellerFilter === 'All' || valueOf(product, 'sellerId') === sellerFilter
        return matchesSearch && matchesCategory && matchesSeller
      }),
    [products, search, category, sellerFilter],
  )

  const visibleOrders = useMemo(
    () =>
      orders.filter(
        (order) => customerFilter === 'All' || valueOf(order, 'customerId') === customerFilter,
      ),
    [orders, customerFilter],
  )

  const openCreate = (type) => {
    setEditing(null)
    setModal(type)
  }

  const openEdit = (type, record) => {
    setEditing(record)
    setModal(type)
  }

  const removeRecord = async (type, record) => {
    if (!window.confirm(`Delete this ${type.slice(0, -1)}? This action cannot be undone.`)) return

    try {
      await apiRequest(`/${type}/${idOf(record)}`, { method: 'DELETE' })
      await loadData()
      notify('success', `${type.slice(0, -1)} deleted successfully.`)
    } catch (error) {
      notify('error', error.message)
    }
  }

  const saveRecord = async (type, payload) => {
    const isEdit = Boolean(editing)
    const path = isEdit ? `/${type}/${idOf(editing)}` : `/${type}`

    try {
      await apiRequest(path, {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      setModal(null)
      setEditing(null)
      await loadData()
      notify('success', `${type.slice(0, -1)} ${isEdit ? 'updated' : 'created'} successfully.`)
    } catch (error) {
      notify('error', error.message)
    }
  }

  const placeOrder = async (payload) => {
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          quantity: Number(payload.quantity),
          items: [{ productId: payload.productId, quantity: Number(payload.quantity) }],
        }),
      })
      setModal(null)
      await loadData()
      notify('success', 'Order placed successfully.')
    } catch (error) {
      notify('error', error.message)
    }
  }

  const updateOrderStatus = async (order, status) => {
    try {
      await apiRequest(`/orders/${idOf(order)}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      await loadData()
      notify('success', `Order status updated to ${status}.`)
    } catch (error) {
      notify('error', error.message)
    }
  }

  const cancelOrder = async (order) => {
    if (!window.confirm('Cancel this order?')) return
    try {
      await apiRequest(`/orders/${idOf(order)}/cancel`, { method: 'PUT' })
      await loadData()
      notify('success', 'Order cancelled successfully.')
    } catch (error) {
      notify('error', error.message)
    }
  }

  const stats = [
    { label: 'Registered sellers', value: sellers.length, icon: '♙', tone: 'blue' },
    { label: 'Products listed', value: products.length, icon: '▣', tone: 'purple' },
    { label: 'Customers', value: customers.length, icon: '♧', tone: 'green' },
    { label: 'Orders', value: orders.length, icon: '▤', tone: 'orange' },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">M</div>
          <div>
            <strong>MarketHub</strong>
            <span>Management</span>
          </div>
        </div>
        <nav aria-label="Primary navigation">
          <p>Workspace</p>
          {sections.map((section) => (
            <button
              key={section.id}
              className={activeSection === section.id ? 'active' : ''}
              type="button"
              onClick={() => setActiveSection(section.id)}
            >
              <span>{section.icon}</span>
              {section.label}
            </button>
          ))}
        </nav>
        <div className="gateway-status">
          <span className="pulse" />
          <div>
            <strong>API Gateway</strong>
            <small>{API_BASE_URL}</small>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <p className="eyebrow">Online marketplace</p>
            <h1>{sections.find((section) => section.id === activeSection)?.label}</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" type="button" aria-label="Notifications">●</button>
            <div className="avatar">AD</div>
          </div>
        </header>

        {notice && <div className={`notice ${notice.type}`}>{notice.message}</div>}

        {loading ? (
          <div className="loading">Loading marketplace data…</div>
        ) : (
          <>
            {activeSection === 'dashboard' && (
              <Dashboard
                stats={stats}
                sellers={sellers}
                products={products}
                orders={orders}
                onNavigate={setActiveSection}
                onCreate={openCreate}
              />
            )}
            {activeSection === 'sellers' && (
              <SellerSection
                sellers={sellers}
                onCreate={() => openCreate('seller')}
                onEdit={(seller) => openEdit('seller', seller)}
                onDelete={(seller) => removeRecord('sellers', seller)}
                onView={(seller) => setModal({ type: 'view-seller', record: seller })}
              />
            )}
            {activeSection === 'products' && (
              <ProductSection
                products={visibleProducts}
                categories={categories}
                search={search}
                category={category}
                sellerFilter={sellerFilter}
                sellers={sellers}
                onSearch={setSearch}
                onCategory={setCategory}
                onSellerFilter={setSellerFilter}
                onCreate={() => openCreate('product')}
                onEdit={(product) => openEdit('product', product)}
                onDelete={(product) => removeRecord('products', product)}
                onView={(product) => setModal({ type: 'view-product', record: product })}
              />
            )}
            {activeSection === 'customers' && (
              <CustomerSection
                customers={customers}
                onCreate={() => openCreate('customer')}
                onEdit={(customer) => openEdit('customer', customer)}
                onDelete={(customer) => removeRecord('customers', customer)}
                onView={(customer) => setModal({ type: 'view-customer', record: customer })}
              />
            )}
            {activeSection === 'orders' && (
              <OrderSection
                orders={visibleOrders}
                customers={customers}
                customerFilter={customerFilter}
                onCustomerFilter={setCustomerFilter}
                onCreate={() => openCreate('order')}
                onView={(order) => setModal({ type: 'view-order', record: order })}
                onStatus={updateOrderStatus}
                onCancel={cancelOrder}
              />
            )}
          </>
        )}
      </main>

      {modal === 'seller' && (
        <SellerForm
          initial={editing || emptySeller}
          onClose={() => setModal(null)}
          onSubmit={(payload) => saveRecord('sellers', payload)}
        />
      )}
      {modal === 'product' && (
        <ProductForm
          initial={editing || emptyProduct}
          sellers={sellers}
          onClose={() => setModal(null)}
          onSubmit={(payload) => saveRecord('products', payload)}
        />
      )}
      {modal === 'customer' && (
        <CustomerForm
          initial={editing || emptyCustomer}
          onClose={() => setModal(null)}
          onSubmit={(payload) => saveRecord('customers', payload)}
        />
      )}
      {modal === 'order' && (
        <OrderForm
          customers={customers}
          products={products}
          initial={emptyOrder}
          onClose={() => setModal(null)}
          onSubmit={placeOrder}
        />
      )}
      {modal?.type === 'view-seller' && (
        <DetailModal title="Seller details" onClose={() => setModal(null)}>
          <DetailGrid
            items={[
              ['Business', valueOf(modal.record, 'businessName')],
              ['Contact', valueOf(modal.record, 'name')],
              ['Email', valueOf(modal.record, 'email')],
              ['Phone', valueOf(modal.record, 'phoneNumber')],
              ['Address', valueOf(modal.record, 'businessAddress')],
              ['Registered', formatDate(valueOf(modal.record, 'registrationDate'))],
            ]}
          />
        </DetailModal>
      )}
      {modal?.type === 'view-product' && (
        <DetailModal title="Product details" onClose={() => setModal(null)}>
          <DetailGrid
            items={[
              ['Name', valueOf(modal.record, 'name')],
              ['Category', valueOf(modal.record, 'category')],
              ['Price', formatCurrency(valueOf(modal.record, 'price'))],
              ['Quantity', valueOf(modal.record, 'quantityAvailable')],
              ['Seller', valueOf(modal.record, 'sellerName', 'sellerId')],
              ['Description', valueOf(modal.record, 'description')],
            ]}
          />
        </DetailModal>
      )}
      {modal?.type === 'view-customer' && (
        <DetailModal title="Customer details" onClose={() => setModal(null)}>
          <DetailGrid
            items={[
              ['Name', `${valueOf(modal.record, 'firstName')} ${valueOf(modal.record, 'lastName')}`],
              ['Email', valueOf(modal.record, 'email')],
              ['Phone', valueOf(modal.record, 'phoneNumber')],
              ['Address', valueOf(modal.record, 'shippingAddress')],
              ['City', valueOf(modal.record, 'city')],
              ['Country', valueOf(modal.record, 'country')],
            ]}
          />
        </DetailModal>
      )}
      {modal?.type === 'view-order' && (
        <DetailModal title={`Order ${idOf(modal.record)}`} onClose={() => setModal(null)}>
          <DetailGrid
            items={[
              ['Customer', valueOf(modal.record, 'customerName', 'customerId')],
              ['Date', formatDate(valueOf(modal.record, 'orderDate', 'createdAt'))],
              ['Total', formatCurrency(valueOf(modal.record, 'totalAmount', 'total'))],
              ['Shipping address', valueOf(modal.record, 'shippingAddress')],
              ['Status', valueOf(modal.record, 'status')],
            ]}
          />
        </DetailModal>
      )}
    </div>
  )
}

function Dashboard({ stats, sellers, products, orders, onNavigate, onCreate }) {
  const recentOrders = [...orders].slice(-5).reverse()

  return (
    <div className="page">
      <section className="welcome-card">
        <div>
          <p className="eyebrow">Today’s overview</p>
          <h2>Manage your marketplace with confidence.</h2>
          <p>Track inventory, customers, sellers, and orders from one workspace.</p>
        </div>
        <button className="primary" type="button" onClick={() => onCreate('order')}>
          + Place an order
        </button>
      </section>

      <section className="stats-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.tone}`}>{stat.icon}</div>
            <div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <PanelHeader title="Recent orders" action="View all" onAction={() => onNavigate('orders')} />
          {recentOrders.length ? (
            <div className="compact-list">
              {recentOrders.map((order) => (
                <div key={idOf(order)}>
                  <span className="order-icon">▤</span>
                  <div>
                    <strong>Order {idOf(order)}</strong>
                    <small>{formatDate(valueOf(order, 'orderDate', 'createdAt'))}</small>
                  </div>
                  <StatusBadge status={valueOf(order, 'status')} />
                  <b>{formatCurrency(valueOf(order, 'totalAmount', 'total'))}</b>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No orders yet" message="New orders will appear here." />
          )}
        </article>

        <article className="panel">
          <PanelHeader title="Inventory snapshot" action="Manage" onAction={() => onNavigate('products')} />
          <div className="inventory">
            <div><span>Available</span><strong>{products.filter((item) => item.status === 'Available').length}</strong></div>
            <div><span>Out of stock</span><strong>{products.filter((item) => item.status === 'Out of Stock').length}</strong></div>
            <div><span>Discontinued</span><strong>{products.filter((item) => item.status === 'Discontinued').length}</strong></div>
          </div>
          <div className="seller-summary">
            <p>Active sellers</p>
            <strong>{sellers.filter((seller) => seller.status === 'Active').length} of {sellers.length}</strong>
          </div>
        </article>
      </section>
    </div>
  )
}

function PanelHeader({ title, action, onAction }) {
  return (
    <header className="panel-header">
      <h2>{title}</h2>
      <button type="button" onClick={onAction}>{action} →</button>
    </header>
  )
}

function SectionHeader({ title, description, action, onAction }) {
  return (
    <header className="section-header">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <button className="primary" type="button" onClick={onAction}>+ {action}</button>
    </header>
  )
}

function TableActions({ onView, onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <button type="button" onClick={onView}>View</button>
      <button type="button" onClick={onEdit}>Edit</button>
      <button className="danger-text" type="button" onClick={onDelete}>Delete</button>
    </div>
  )
}

function SellerSection({ sellers, onCreate, onEdit, onDelete, onView }) {
  return (
    <div className="page">
      <SectionHeader title="Seller management" description="Manage seller profiles and business information." action="Add seller" onAction={onCreate} />
      <article className="panel table-panel">
        {sellers.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Seller</th><th>Business</th><th>Contact</th><th>Status</th><th>Registered</th><th /></tr></thead>
              <tbody>
                {sellers.map((seller) => (
                  <tr key={idOf(seller)}>
                    <td><strong>{valueOf(seller, 'name')}</strong><small>{idOf(seller)}</small></td>
                    <td>{valueOf(seller, 'businessName')}</td>
                    <td>{valueOf(seller, 'email')}<small>{valueOf(seller, 'phoneNumber')}</small></td>
                    <td><StatusBadge status={valueOf(seller, 'status')} /></td>
                    <td>{formatDate(valueOf(seller, 'registrationDate'))}</td>
                    <td><TableActions onView={() => onView(seller)} onEdit={() => onEdit(seller)} onDelete={() => onDelete(seller)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No sellers found" message="Add your first seller to begin." />}
      </article>
    </div>
  )
}

function ProductSection({ products, categories, search, category, sellerFilter, sellers, onSearch, onCategory, onSellerFilter, onCreate, onEdit, onDelete, onView }) {
  return (
    <div className="page">
      <SectionHeader title="Product catalog" description="Search, filter, and manage marketplace inventory." action="Add product" onAction={onCreate} />
      <div className="filters">
        <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search products…" /></label>
        <select value={category} onChange={(event) => onCategory(event.target.value)} aria-label="Filter by category">
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={sellerFilter} onChange={(event) => onSellerFilter(event.target.value)} aria-label="Filter by seller">
          <option value="All">All sellers</option>
          {sellers.map((seller) => <option key={idOf(seller)} value={idOf(seller)}>{nameOf(seller)}</option>)}
        </select>
      </div>
      {products.length ? (
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={idOf(product)}>
              <div className="product-image">{valueOf(product, 'imageUrl') ? <img src={valueOf(product, 'imageUrl')} alt="" /> : '▣'}</div>
              <div className="product-body">
                <div className="product-meta"><span>{valueOf(product, 'category')}</span><StatusBadge status={valueOf(product, 'status')} /></div>
                <h3>{nameOf(product)}</h3>
                <p>{valueOf(product, 'description')}</p>
                <div className="product-footer">
                  <div><strong>{formatCurrency(valueOf(product, 'price'))}</strong><small>{valueOf(product, 'quantityAvailable')} in stock</small></div>
                  <TableActions onView={() => onView(product)} onEdit={() => onEdit(product)} onDelete={() => onDelete(product)} />
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="panel"><EmptyState title="No matching products" message="Try adjusting your filters or add a product." /></div>}
    </div>
  )
}

function CustomerSection({ customers, onCreate, onEdit, onDelete, onView }) {
  return (
    <div className="page">
      <SectionHeader title="Customer profiles" description="Register and maintain customer account details." action="Register customer" onAction={onCreate} />
      <article className="panel table-panel">
        {customers.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Location</th><th /></tr></thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={idOf(customer)}>
                    <td><strong>{valueOf(customer, 'firstName')} {valueOf(customer, 'lastName')}</strong><small>{idOf(customer)}</small></td>
                    <td>{valueOf(customer, 'email')}</td>
                    <td>{valueOf(customer, 'phoneNumber')}</td>
                    <td>{valueOf(customer, 'city')}{valueOf(customer, 'country') ? `, ${valueOf(customer, 'country')}` : ''}</td>
                    <td><TableActions onView={() => onView(customer)} onEdit={() => onEdit(customer)} onDelete={() => onDelete(customer)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No customers found" message="Register your first customer." />}
      </article>
    </div>
  )
}

function OrderSection({ orders, customers, customerFilter, onCustomerFilter, onCreate, onView, onStatus, onCancel }) {
  const statusOptions = ['Placed', 'Processing', 'Shipped', 'Delivered']
  return (
    <div className="page">
      <SectionHeader title="Order management" description="Review order history and update fulfillment status." action="Place order" onAction={onCreate} />
      <div className="filters single-filter">
        <select value={customerFilter} onChange={(event) => onCustomerFilter(event.target.value)} aria-label="Filter orders by customer">
          <option value="All">All customers</option>
          {customers.map((customer) => <option key={idOf(customer)} value={idOf(customer)}>{valueOf(customer, 'firstName')} {valueOf(customer, 'lastName')}</option>)}
        </select>
      </div>
      <article className="panel table-panel">
        {orders.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {orders.map((order) => {
                  const status = valueOf(order, 'status')
                  const statusIndex = statusOptions.indexOf(status)
                  const nextStatus = statusOptions[statusIndex + 1]
                  return (
                    <tr key={idOf(order)}>
                      <td><strong>{idOf(order)}</strong></td>
                      <td>{valueOf(order, 'customerName', 'customerId')}</td>
                      <td>{formatDate(valueOf(order, 'orderDate', 'createdAt'))}</td>
                      <td><strong>{formatCurrency(valueOf(order, 'totalAmount', 'total'))}</strong></td>
                      <td><StatusBadge status={status} /></td>
                      <td>
                        <div className="row-actions">
                          <button type="button" onClick={() => onView(order)}>View</button>
                          {nextStatus && <button type="button" onClick={() => onStatus(order, nextStatus)}>{nextStatus}</button>}
                          {status !== 'Cancelled' && status !== 'Delivered' && <button className="danger-text" type="button" onClick={() => onCancel(order)}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No orders found" message="Place an order or change the customer filter." />}
      </article>
    </div>
  )
}

function DetailModal({ title, onClose, children }) {
  return (
    <Modal title={title} onClose={onClose}>
      {children}
      <div className="modal-actions"><button type="button" onClick={onClose}>Close</button></div>
    </Modal>
  )
}

function DetailGrid({ items }) {
  return (
    <dl className="detail-grid">
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>
      ))}
    </dl>
  )
}

function SellerForm({ initial, onClose, onSubmit }) {
  const [form, setForm] = useState(initial)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  return (
    <Modal title={idOf(initial) ? 'Edit seller' : 'Add seller'} onClose={onClose}>
      <form onSubmit={(event) => { event.preventDefault(); onSubmit(form) }}>
        <div className="form-grid">
          <Field label="Seller name"><input name="name" value={form.name || ''} onChange={update} required /></Field>
          <Field label="Business name"><input name="businessName" value={form.businessName || ''} onChange={update} required /></Field>
          <Field label="Email"><input name="email" type="email" value={form.email || ''} onChange={update} required /></Field>
          <Field label="Phone"><input name="phoneNumber" value={form.phoneNumber || ''} onChange={update} required /></Field>
          <Field label="Registration date"><input name="registrationDate" type="date" value={form.registrationDate || ''} onChange={update} required /></Field>
          <Field label="Status"><select name="status" value={form.status || 'Active'} onChange={update}><option>Active</option><option>Inactive</option></select></Field>
          <Field label="Business address"><textarea name="businessAddress" value={form.businessAddress || ''} onChange={update} required /></Field>
        </div>
        <FormActions onClose={onClose} />
      </form>
    </Modal>
  )
}

function ProductForm({ initial, sellers, onClose, onSubmit }) {
  const [form, setForm] = useState(initial)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  return (
    <Modal title={idOf(initial) ? 'Edit product' : 'Add product'} onClose={onClose}>
      <form onSubmit={(event) => {
        event.preventDefault()
        onSubmit({ ...form, price: Number(form.price), quantityAvailable: Number(form.quantityAvailable) })
      }}>
        <div className="form-grid">
          <Field label="Product name"><input name="name" value={form.name || ''} onChange={update} required /></Field>
          <Field label="Category"><select name="category" value={form.category || 'Electronics'} onChange={update}><option>Electronics</option><option>Clothing</option><option>Books</option><option>Home</option><option>Other</option></select></Field>
          <Field label="Price"><input name="price" type="number" min="0.01" step="0.01" value={form.price || ''} onChange={update} required /></Field>
          <Field label="Quantity available"><input name="quantityAvailable" type="number" min="0" step="1" value={form.quantityAvailable || ''} onChange={update} required /></Field>
          <Field label="Seller"><select name="sellerId" value={form.sellerId || ''} onChange={update} required><option value="">Select seller</option>{sellers.map((seller) => <option key={idOf(seller)} value={idOf(seller)}>{nameOf(seller)}</option>)}</select></Field>
          <Field label="Status"><select name="status" value={form.status || 'Available'} onChange={update}><option>Available</option><option>Out of Stock</option><option>Discontinued</option></select></Field>
          <Field label="Image URL (optional)"><input name="imageUrl" type="url" value={form.imageUrl || ''} onChange={update} /></Field>
          <Field label="Description"><textarea name="description" value={form.description || ''} onChange={update} required /></Field>
        </div>
        <FormActions onClose={onClose} />
      </form>
    </Modal>
  )
}

function CustomerForm({ initial, onClose, onSubmit }) {
  const [form, setForm] = useState(initial)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  return (
    <Modal title={idOf(initial) ? 'Edit customer' : 'Register customer'} onClose={onClose}>
      <form onSubmit={(event) => { event.preventDefault(); onSubmit(form) }}>
        <div className="form-grid">
          <Field label="First name"><input name="firstName" value={form.firstName || ''} onChange={update} required /></Field>
          <Field label="Last name"><input name="lastName" value={form.lastName || ''} onChange={update} required /></Field>
          <Field label="Email"><input name="email" type="email" value={form.email || ''} onChange={update} required /></Field>
          <Field label="Phone"><input name="phoneNumber" value={form.phoneNumber || ''} onChange={update} required /></Field>
          <Field label="City"><input name="city" value={form.city || ''} onChange={update} required /></Field>
          <Field label="Country"><input name="country" value={form.country || ''} onChange={update} /></Field>
          <Field label="Shipping address"><textarea name="shippingAddress" value={form.shippingAddress || ''} onChange={update} required /></Field>
        </div>
        <FormActions onClose={onClose} />
      </form>
    </Modal>
  )
}

function OrderForm({ customers, products, initial, onClose, onSubmit }) {
  const [form, setForm] = useState(initial)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const selectedProduct = products.find((product) => idOf(product) === form.productId)
  const total = Number(selectedProduct?.price || 0) * Number(form.quantity || 0)
  return (
    <Modal title="Place customer order" onClose={onClose}>
      <form onSubmit={(event) => { event.preventDefault(); onSubmit(form) }}>
        <div className="form-grid">
          <Field label="Customer"><select name="customerId" value={form.customerId} onChange={update} required><option value="">Select customer</option>{customers.map((customer) => <option key={idOf(customer)} value={idOf(customer)}>{valueOf(customer, 'firstName')} {valueOf(customer, 'lastName')}</option>)}</select></Field>
          <Field label="Product"><select name="productId" value={form.productId} onChange={update} required><option value="">Select product</option>{products.filter((product) => product.status === 'Available').map((product) => <option key={idOf(product)} value={idOf(product)}>{nameOf(product)} — {formatCurrency(product.price)}</option>)}</select></Field>
          <Field label="Quantity"><input name="quantity" type="number" min="1" max={selectedProduct?.quantityAvailable || undefined} value={form.quantity} onChange={update} required /></Field>
          <Field label="Shipping address"><textarea name="shippingAddress" value={form.shippingAddress} onChange={update} required /></Field>
        </div>
        <div className="order-total"><span>Calculated total</span><strong>{formatCurrency(total)}</strong></div>
        <FormActions onClose={onClose} submitLabel="Place order" />
      </form>
    </Modal>
  )
}

function FormActions({ onClose, submitLabel = 'Save changes' }) {
  return (
    <div className="modal-actions">
      <button type="button" onClick={onClose}>Cancel</button>
      <button className="primary" type="submit">{submitLabel}</button>
    </div>
  )
}

export default App
