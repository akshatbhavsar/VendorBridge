import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Download,
  FileCheck2,
  FileText,
  Filter,
  Gauge,
  History,
  Inbox,
  Layers3,
  LogOut,
  Mail,
  PackageCheck,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react'
import './App.css'
import { AdminWorkingDashboard } from './components/AdminWorkingDashboard'
import './components/AdminWorkingDashboard.css'

const roleProfiles = {
  procurement_officer: {
    label: 'Procurement Officer',
    permissions: ['Create RFQs', 'Compare quotations', 'Generate purchase orders', 'Generate invoices'],
  },
  vendor: {
    label: 'Vendor',
    permissions: ['Submit quotations', 'Track RFQ status', 'View purchase orders'],
  },
  manager: {
    label: 'Manager / Approver',
    permissions: ['Approve requests', 'Reject requests', 'Monitor workflows'],
  },
  admin: {
    label: 'Admin',
    permissions: ['Manage users', 'Manage vendors', 'View procurement analytics'],
  },
}

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}`

const initialAuthForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

// Exclude admin from public login options (manager is now allowed)
const roleOptions = Object.entries(roleProfiles)
  .filter(([key]) => key !== 'admin')
  .map(([value, item]) => ({ value, label: item.label }))

const roleNavItems = {
  procurement_officer: [
    { id: 'dashboard', label: 'Dashboard', icon: Gauge },
    { id: 'vendors', label: 'Vendors', icon: Building2 },
    { id: 'rfqs', label: 'RFQs', icon: Inbox },
    { id: 'quotations', label: 'Quotations', icon: Layers3 },
    { id: 'approvals', label: 'Approvals', icon: ClipboardCheck },
    { id: 'documents', label: 'PO & Invoices', icon: FileCheck2 },
    { id: 'activity', label: 'Activity', icon: Bell },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ],
  vendor: [
    { id: 'dashboard', label: 'Dashboard', icon: Gauge },
    { id: 'quotations', label: 'Quotations', icon: Layers3 },
    { id: 'documents', label: 'PO & Invoices', icon: FileCheck2 },
    { id: 'activity', label: 'Activity', icon: Bell },
  ],
  manager: [
    { id: 'dashboard', label: 'Dashboard', icon: Gauge },
    { id: 'approvals', label: 'Approvals', icon: ClipboardCheck },
    { id: 'activity', label: 'Activity', icon: Bell },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: Gauge },
    { id: 'vendors', label: 'Vendors', icon: Building2 },
    { id: 'documents', label: 'PO & Invoices', icon: FileCheck2 },
    { id: 'activity', label: 'Activity', icon: Bell },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ],
}

const dashboardActionsByRole = {
  procurement_officer: ['Create RFQ', 'Register Vendor', 'Compare Quotes', 'Generate Invoice'],
  vendor: ['Review quotations', 'Download invoices', 'Track activity'],
  manager: ['Review approvals', 'Track spend', 'Audit workflow'],
  admin: ['Manage vendors', 'Inspect reports', 'Review activity'],
}

function getDashboardActions(role) {
  return dashboardActionsByRole[role] || dashboardActionsByRole.procurement_officer
}

function getNavItemsForRole(role) {
  return roleNavItems[role] || roleNavItems.procurement_officer
}

function getDashboardMetrics(role, dashboard, workspaceData, totalSpend) {
  switch (role) {
    case 'vendor':
      return [
        { icon: Layers3, label: 'Submitted quotes', value: workspaceData.quotations.length },
        { icon: FileText, label: 'Invoices available', value: workspaceData.invoices.length },
        { icon: Bell, label: 'Recent activity', value: workspaceData.activity.length },
        { icon: TrendingUp, label: 'Total spend', value: currency(totalSpend) },
      ]
    case 'manager':
      return [
        { icon: ClipboardCheck, label: 'Pending approvals', value: dashboard?.pending_approvals || 0 },
        { icon: Inbox, label: 'Active RFQs', value: dashboard?.active_rfqs || 0 },
        { icon: ShoppingCart, label: 'Recent POs', value: dashboard?.recent_purchase_orders || 0 },
        { icon: FileText, label: 'Invoice spend', value: currency(totalSpend) },
      ]
    case 'admin':
      return [
        { icon: Building2, label: 'Total vendors', value: dashboard?.vendor_count || 0 },
        { icon: Bell, label: 'Recent activity', value: workspaceData.activity.length },
        { icon: FileText, label: 'Recent invoices', value: dashboard?.recent_invoices || 0 },
        { icon: TrendingUp, label: 'Spend summary', value: currency(totalSpend) },
      ]
    default:
      return [
        { icon: ClipboardCheck, label: 'Pending approvals', value: dashboard?.pending_approvals || 0 },
        { icon: Inbox, label: 'Active RFQs', value: dashboard?.active_rfqs || 0 },
        { icon: ShoppingCart, label: 'Recent POs', value: dashboard?.recent_purchase_orders || 0 },
        { icon: FileText, label: 'Invoice spend', value: currency(totalSpend) },
      ]
  }
}

const ADMIN_SECRET_KEY = 'vendorbridge-admin-2026'
const ADMIN_SECRET_PATH = `/${ADMIN_SECRET_KEY}`

function validatePassword(password) {
  const rules = [
    { test: password.length >= 10, message: 'Use at least 10 characters.' },
    { test: /[a-z]/.test(password), message: 'Add a lowercase letter.' },
    { test: /[A-Z]/.test(password), message: 'Add an uppercase letter.' },
    { test: /\d/.test(password), message: 'Add a number.' },
    { test: /[^A-Za-z0-9]/.test(password), message: 'Add a special character.' },
  ]

  return rules.filter((rule) => !rule.test).map((rule) => rule.message)
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Gauge },
  { id: 'vendors', label: 'Vendors', icon: Building2 },
  { id: 'rfqs', label: 'RFQs', icon: Inbox },
  { id: 'quotations', label: 'Quotations', icon: Layers3 },
  { id: 'approvals', label: 'Approvals', icon: ClipboardCheck },
  { id: 'documents', label: 'PO & Invoices', icon: FileCheck2 },
  { id: 'activity', label: 'Activity', icon: Bell },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
]

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatStatus(value = '') {
  return value
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function formatDate(value) {
  if (!value) {
    return 'Not set'
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function countAttachments(value = '') {
  return value.split(',').map((item) => item.trim()).filter(Boolean).length
}

function activityTone(action = '') {
  if (['create', 'signup', 'submit', 'generate'].includes(action)) {
    return 'success'
  }
  if (['request', 'decision'].includes(action)) {
    return 'warning'
  }
  return 'info'
}

function uniqueBy(items, key = 'id') {
  return [...new Map(items.filter(Boolean).map((item) => [item?.[key] ?? item?.id, item])).values()]
}

function dedupeById(items) {
  return uniqueBy(items, 'id')
}

const emptyWorkspaceData = {
  dashboard: null,
  vendors: [],
  rfqs: [],
  quotations: [],
  approvals: [],
  purchaseOrders: [],
  invoices: [],
  activity: [],
}

function App() {
  const [session, setSession] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [role, setRole] = useState('procurement_officer')
  const [authForm, setAuthForm] = useState(initialAuthForm)
  const [authStatus, setAuthStatus] = useState({ type: 'info', message: '' })
  const [authErrors, setAuthErrors] = useState({ name: '', email: '', password: '', confirmPassword: '', role: '' })
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false)
  const [active, setActive] = useState('dashboard')
  const [search, setSearch] = useState('')
  const [workspaceData, setWorkspaceData] = useState(emptyWorkspaceData)
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(false)
  const [workspaceError, setWorkspaceError] = useState('')
  const [workspaceStatus, setWorkspaceStatus] = useState({ type: 'info', message: '' })
  const [showVendorForm, setShowVendorForm] = useState(false)
  const [newVendor, setNewVendor] = useState({
    name: '',
    category: '',
    gst_number: '',
    contact_name: '',
    email: '',
    phone: '',
    status: 'active',
    rating: '4.00',
  })
  const [newRFQ, setNewRFQ] = useState({
    title: '',
    description: '',
    quantity: 1,
    deadline: '',
    attachments: '',
    vendor_ids: [],
  })
  const [adminForm, setAdminForm] = useState({ email: '', password: '' })
  const [adminSession, setAdminSession] = useState(() => localStorage.getItem('vendorbridgeAdminLoggedIn') === 'true')
  const [adminAuthStatus, setAdminAuthStatus] = useState({ type: 'info', message: '' })
  const [isSubmittingAdminAuth, setIsSubmittingAdminAuth] = useState(false)
  const isAdminRoute = window.location.pathname.replace(/\/$/, '') === ADMIN_SECRET_PATH

  const filteredVendors = workspaceData.vendors.filter((vendor) =>
    `${vendor.name} ${vendor.category} ${vendor.status}`.toLowerCase().includes(search.toLowerCase()),
  )
  const profile = roleProfiles[session?.user?.role || role] || roleProfiles.procurement_officer
  const navItems = getNavItemsForRole(session?.user?.role || role)
  const dashboardActions = getDashboardActions(session?.user?.role || role)
  const vendorById = useMemo(
    () => Object.fromEntries(workspaceData.vendors.map((vendor) => [vendor.id, vendor])),
    [workspaceData.vendors],
  )
  const rfqById = useMemo(
    () => Object.fromEntries(workspaceData.rfqs.map((rfq) => [rfq.id, rfq])),
    [workspaceData.rfqs],
  )
  const quoteById = useMemo(
    () => Object.fromEntries(workspaceData.quotations.map((quote) => [quote.id, quote])),
    [workspaceData.quotations],
  )
  const lowestQuote = useMemo(
    () => (workspaceData.quotations.length ? Math.min(...workspaceData.quotations.map((quote) => Number(quote.price))) : 0),
    [workspaceData.quotations],
  )
  const bestDelivery = useMemo(
    () => (workspaceData.quotations.length ? Math.min(...workspaceData.quotations.map((quote) => quote.delivery_days)) : 0),
    [workspaceData.quotations],
  )
  const vendorScoreAverage = useMemo(() => {
    if (!workspaceData.vendors.length) {
      return '0.0'
    }
    const total = workspaceData.vendors.reduce((sum, vendor) => sum + Number(vendor.rating), 0)
    return (total / workspaceData.vendors.length).toFixed(1)
  }, [workspaceData.vendors])
  const totalSpend = Number(workspaceData.dashboard?.total_spend || 0)
  const dashboardMetrics = getDashboardMetrics(session?.user?.role || role, workspaceData.dashboard, workspaceData, totalSpend)

  function updateAuthForm(field, value) {
    setAuthForm((current) => ({ ...current, [field]: value }))
    setAuthErrors((current) => ({ ...current, [field]: '' }))
    if (authStatus.type === 'error') {
      setAuthStatus({ type: 'info', message: '' })
    }
  }

  function changeRole(nextRole) {
    setRole(nextRole)
    setAuthErrors((current) => ({ ...current, role: '' }))
  }

  function resetAuthErrors() {
    setAuthErrors({ name: '', email: '', password: '', confirmPassword: '', role: '' })
  }

  function switchAuthMode(mode) {
    setAuthMode(mode)
    setAuthStatus({ type: 'info', message: '' })
    resetAuthErrors()
    if (mode === 'signup' && ['admin', 'manager'].includes(role)) {
      setRole('procurement_officer')
    }
    setAuthForm((current) => ({
      ...current,
      password: '',
      confirmPassword: '',
    }))
  }

  function validateAuthForm() {
    const email = authForm.email.trim().toLowerCase()
    const password = authForm.password
    const errors = { name: '', email: '', password: '', confirmPassword: '', role: '' }

    if (!email) {
      errors.email = 'Email is required.'
    } else if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.'
    }

    if (authMode === 'forgot') {
      return errors
    }

    if (!password) {
      errors.password = 'Password is required.'
    }

    if (authMode === 'signup') {
      if (authForm.name.trim().length < 2) {
        errors.name = 'Enter your full name.'
      }
      const passwordErrors = validatePassword(password || '')
      if (password && passwordErrors.length > 0) {
        errors.password = passwordErrors.join(' ')
      }
      if (!authForm.confirmPassword) {
        errors.confirmPassword = 'Confirm your password.'
      } else if (password !== authForm.confirmPassword) {
        errors.confirmPassword = 'Password and confirmation must match.'
      }
      if (!role) {
        errors.role = 'Choose a role for your account.'
      }
    }

    return errors
  }

  async function requestAuth(path, payload) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      const detail = Array.isArray(data.detail) ? data.detail.map((item) => item.msg).join(' ') : data.detail
      throw new Error(detail || 'Authentication request failed.')
    }

    return data
  }

  async function apiRequest(path, method = 'GET', payload = null, token = session?.token) {
    const headers = { Authorization: `Bearer ${token}` }
    const options = { method, headers }
    if (payload != null) {
      headers['Content-Type'] = 'application/json'
      options.body = JSON.stringify(payload)
    }

    const response = await fetch(`${API_BASE_URL}${path}`, options)
    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      const detail = Array.isArray(data.detail) ? data.detail.map((item) => item.msg).join(' ') : data.detail
      throw new Error(detail || 'Request failed.')
    }

    return data
  }

  async function requestWorkspace(path, token = session?.token, method = 'GET', payload = null) {
    return apiRequest(path, method, payload, token)
  }

  async function loadWorkspaceData(token = session?.token) {
    if (!token) {
      return
    }

    setIsLoadingWorkspace(true)
    setWorkspaceError('')
    setWorkspaceStatus({ type: 'info', message: '' })

    try {
      const [dashboard, vendorsData, rfqsData, quotationsData, approvalsData, purchaseOrdersData, invoicesData, activityData] =
        await Promise.all([
          requestWorkspace('/dashboard', token),
          requestWorkspace('/vendors', token),
          requestWorkspace('/rfqs', token),
          requestWorkspace('/quotations', token),
          requestWorkspace('/approvals', token),
          requestWorkspace('/purchase-orders', token),
          requestWorkspace('/invoices', token),
          requestWorkspace('/activity', token),
        ])

      setWorkspaceData({
        dashboard,
        vendors: dedupeById(vendorsData).map((vendor) => ({
          ...vendor,
          contact: vendor.contact_name,
          gst: vendor.gst_number,
          status: formatStatus(vendor.status),
        })),
        rfqs: dedupeById(rfqsData).map((rfq) => ({
          ...rfq,
          detail: rfq.description,
          display_id: rfq.rfq_number,
          attachments: countAttachments(rfq.attachments),
          status: formatStatus(rfq.status),
        })),
        quotations: dedupeById(quotationsData).map((quote) => ({
          ...quote,
          price: Number(quote.price),
          tax_percent: Number(quote.tax_percent),
          status: formatStatus(quote.status),
        })),
        approvals: dedupeById(approvalsData).map((approval) => ({
          ...approval,
          status: formatStatus(approval.status),
        })),
        purchaseOrders: dedupeById(purchaseOrdersData).map((purchaseOrder) => ({
          ...purchaseOrder,
          status: formatStatus(purchaseOrder.status),
        })),
        invoices: dedupeById(invoicesData).map((invoice) => ({
          ...invoice,
          subtotal: Number(invoice.subtotal),
          tax_amount: Number(invoice.tax_amount),
          total: Number(invoice.total),
          status: formatStatus(invoice.status),
        })),
        activity: uniqueBy(activityData, 'id')
          .map((item) => ({
            ...item,
            type: formatStatus(item.entity_type),
            time: formatDate(item.created_at),
            tone: activityTone(item.action),
          }))
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
      })
    } catch (error) {
      setWorkspaceError(error.message)
    } finally {
      setIsLoadingWorkspace(false)
    }
  }

  async function handleCreateVendor(event) {
    event.preventDefault()
    try {
      await apiRequest('/vendors', 'POST', {
        ...newVendor,
        rating: Number(newVendor.rating),
      })
      setWorkspaceStatus({ type: 'success', message: 'Vendor created successfully.' })
      setShowVendorForm(false)
      setNewVendor({
        name: '',
        category: '',
        gst_number: '',
        contact_name: '',
        email: '',
        phone: '',
        status: 'active',
        rating: '4.00',
      })
      await loadWorkspaceData()
    } catch (error) {
      setWorkspaceError(error.message)
    }
  }

  async function handleCreateRFQ(event) {
    event.preventDefault()
    try {
      await apiRequest('/rfqs', 'POST', {
        title: newRFQ.title,
        description: newRFQ.description,
        quantity: Number(newRFQ.quantity),
        deadline: newRFQ.deadline,
        attachments: newRFQ.attachments,
        vendor_ids: newRFQ.vendor_ids.filter(Boolean),
      })
      setWorkspaceStatus({ type: 'success', message: 'RFQ created successfully.' })
      setNewRFQ({ title: '', description: '', quantity: 1, deadline: '', attachments: '', vendor_ids: [] })
      await loadWorkspaceData()
      setActive('rfqs')
    } catch (error) {
      setWorkspaceError(error.message)
    }
  }

  async function handleSelectQuote(quoteId) {
    try {
      await apiRequest(`/quotations/${quoteId}`, 'PATCH', { status: 'selected' })
      setWorkspaceStatus({ type: 'success', message: 'Quotation selected successfully.' })
      await loadWorkspaceData()
    } catch (error) {
      setWorkspaceError(error.message)
    }
  }

  async function handleApprovalDecision(approvalId, status) {
    try {
      await apiRequest(`/approvals/${approvalId}/decision`, 'PATCH', { status })
      setWorkspaceStatus({ type: 'success', message: `Approval ${status} successfully.` })
      await loadWorkspaceData()
    } catch (error) {
      setWorkspaceError(error.message)
    }
  }

  async function handleInvoicePrint(invoiceId) {
    try {
      await apiRequest(`/invoices/${invoiceId}/print`, 'POST')
      setWorkspaceStatus({ type: 'success', message: 'Invoice print request sent.' })
    } catch (error) {
      setWorkspaceError(error.message)
    }
  }

  async function handleInvoiceEmail(invoiceId) {
    const email = window.prompt('Send invoice to email address', session.user.email)
    if (!email) {
      return
    }

    try {
      await apiRequest(`/invoices/${invoiceId}/email`, 'POST', { email })
      setWorkspaceStatus({ type: 'success', message: 'Invoice emailed successfully.' })
      await loadWorkspaceData()
    } catch (error) {
      setWorkspaceError(error.message)
    }
  }

  function handleDownloadInvoice(invoice) {
    if (!invoice) {
      return
    }

    const content = `Invoice Number: ${invoice.invoice_number}\nVendor PO: ${invoice.purchase_order_id}\nSubtotal: ${currency(invoice.subtotal)}\nTax: ${currency(invoice.tax_amount)}\nTotal: ${currency(invoice.total)}\nStatus: ${invoice.status}\n`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${invoice.invoice_number}.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setWorkspaceStatus({ type: 'success', message: 'Invoice downloaded as text file.' })
  }

  function handleDashboardAction(action) {
    const routeMap = {
      'Create RFQ': 'rfqs',
      'Register Vendor': 'vendors',
      'Compare Quotes': 'quotations',
      'Generate Invoice': 'documents',
      'Review quotations': 'quotations',
      'Download invoices': 'documents',
      'Track activity': 'activity',
      'Review approvals': 'approvals',
      'Track spend': 'reports',
      'Audit workflow': 'activity',
      'Manage vendors': 'vendors',
      'Inspect reports': 'reports',
      'Review activity': 'activity',
    }

    const nextRoute = routeMap[action]
    if (nextRoute) {
      setActive(nextRoute)
      if (action === 'Register Vendor') {
        setShowVendorForm(true)
      }
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault()
    const errors = validateAuthForm()
    const hasErrors = Object.values(errors).some(Boolean)
    if (hasErrors) {
      setAuthErrors(errors)
      setAuthStatus({ type: 'error', message: 'Please fix the highlighted fields.' })
      return
    }

    if (authMode === 'forgot') {
      setAuthErrors({ name: '', email: '', password: '', confirmPassword: '', role: '' })
      setAuthStatus({ type: 'success', message: 'If this email exists, a secure reset link will be sent by the administrator.' })
      return
    }

    setIsSubmittingAuth(true)
    setAuthStatus({ type: 'info', message: '' })

    try {
      if (authMode === 'signup') {
        await requestAuth('/auth/signup', {
          name: authForm.name.trim(),
          email: authForm.email.trim().toLowerCase(),
          password: authForm.password,
          role,
        })
        setAuthMode('login')
        setAuthForm((current) => ({
          ...current,
          password: '',
          confirmPassword: '',
        }))
        setAuthStatus({ type: 'success', message: 'Account created. Sign in with your password to open the dashboard.' })
        return
      }

      const data = await requestAuth('/auth/login', {
        email: authForm.email.trim().toLowerCase(),
        password: authForm.password,
      })
      setSession({ token: data.access_token, user: data.user })
      setRole(data.user.role)
      setActive('dashboard')
    } catch (error) {
      setAuthStatus({ type: 'error', message: error.message })
    } finally {
      setIsSubmittingAuth(false)
    }
  }

  useEffect(() => {
    if (session?.token) {
      loadWorkspaceData(session.token)
      const interval = setInterval(() => loadWorkspaceData(session.token), 15000)
      return () => clearInterval(interval)
    }

    setWorkspaceData(emptyWorkspaceData)
    setWorkspaceError('')
    setWorkspaceStatus({ type: 'info', message: '' })
  }, [session?.token])

  function updateAdminForm(field, value) {
    setAdminForm((current) => ({ ...current, [field]: value }))
    if (adminAuthStatus.type === 'error') {
      setAdminAuthStatus({ type: 'info', message: '' })
    }
  }

  function handleAdminSubmit(event) {
    event.preventDefault()
    setIsSubmittingAdminAuth(true)
    setAdminAuthStatus({ type: 'info', message: '' })

    try {
      apiRequest('/auth/login', 'POST', {
        email: adminForm.email.trim().toLowerCase(),
        password: adminForm.password,
      })
        .then((data) => {
          if (data.user.role === 'admin') {
            setAdminSession(true)
            localStorage.setItem('vendorbridgeAdminLoggedIn', 'true')
            localStorage.setItem('vendorbridgeAdminToken', data.access_token)
            localStorage.setItem('vendorbridgeAdminUser', JSON.stringify(data.user))
            setAdminAuthStatus({ type: 'success', message: 'Admin access granted. Welcome.' })
            setAdminForm({ email: '', password: '' })
          } else {
            setAdminAuthStatus({ type: 'error', message: 'Only admin users can access this panel.' })
          }
        })
        .catch((error) => {
          setAdminAuthStatus({ type: 'error', message: error.message })
        })
        .finally(() => {
          setIsSubmittingAdminAuth(false)
        })
    } catch (error) {
      setAdminAuthStatus({ type: 'error', message: error.message })
      setIsSubmittingAdminAuth(false)
    }
  }

  function handleAdminLogout() {
    setAdminSession(false)
    localStorage.removeItem('vendorbridgeAdminLoggedIn')
    localStorage.removeItem('vendorbridgeAdminToken')
    localStorage.removeItem('vendorbridgeAdminUser')
    setAdminForm({ email: '', password: '' })
  }

  if (isAdminRoute) {
    if (!adminSession) {
      return (
        <main className="auth-page">
          <section className="auth-visual" aria-label="Admin panel login">
            <div className="brand-mark">
              <ShieldCheck size={24} />
              <span>VendorBridge</span>
            </div>
            <h1>Administrator Portal</h1>
            <p>Use the secret admin key path to sign in securely.</p>
          </section>
          <form className="auth-panel" aria-label="Admin authentication" onSubmit={handleAdminSubmit}>
            <h2>Admin login</h2>
            <label>
              Email
              <input 
                autoComplete="email" 
                onChange={(event) => updateAdminForm('email', event.target.value)} 
                placeholder="admin@vendorbridge.erp" 
                required 
                value={adminForm.email} 
              />
            </label>
            <label>
              Password
              <input 
                autoComplete="current-password" 
                onChange={(event) => updateAdminForm('password', event.target.value)} 
                placeholder="Your admin password" 
                required 
                type="password" 
                value={adminForm.password} 
              />
            </label>
            <button className="primary wide" disabled={isSubmittingAdminAuth} type="submit">
              <ShieldCheck size={18} /> {isSubmittingAdminAuth ? 'Verifying...' : 'Sign in'}
            </button>
            <p className={`validation ${adminAuthStatus.type}`}>
              {adminAuthStatus.message || 'Enter your admin credentials to continue.'}
            </p>
          </form>
        </main>
      )
    }

    // Admin authenticated - show working admin dashboard
    return (
      <AdminWorkingDashboard
        session={{ 
          access_token: localStorage.getItem('vendorbridgeAdminToken'),
          user: { email: localStorage.getItem('vendorbridgeAdminUser') ? JSON.parse(localStorage.getItem('vendorbridgeAdminUser')).email : 'admin@vendorbridge.erp' }
        }}
        onLogout={() => {
          setAdminSession(false)
          localStorage.removeItem('vendorbridgeAdminLoggedIn')
          localStorage.removeItem('vendorbridgeAdminToken')
          setAdminForm({ email: '', password: '' })
        }}
      />
    )
  }

  if (!session) {
    return (
      <main className="auth-page">
        <section className="auth-visual" aria-label="VendorBridge overview">
          <div className="brand-mark">
            <ShieldCheck size={24} />
            <span>VendorBridge</span>
          </div>
          <h1>Procurement & Vendor Management ERP</h1>
          <p>
            Centralize vendors, RFQs, quotations, approvals, purchase orders, invoices, email delivery,
            and procurement audit trails in one operating workspace.
          </p>
          <div className="workflow-strip">
            {['RFQ', 'Quotes', 'Approval', 'PO', 'Invoice'].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </section>

        <form className="auth-panel" aria-label="Authentication" onSubmit={handleAuthSubmit}>
          <div className="auth-tabs">
            {['login', 'signup', 'forgot'].map((mode) => (
              <button
                className={authMode === mode ? 'active' : ''}
                key={mode}
                onClick={() => switchAuthMode(mode)}
                type="button"
              >
                {mode === 'forgot' ? 'Reset' : mode}
              </button>
            ))}
          </div>
          <h2>{authMode === 'signup' ? 'Create workspace access' : authMode === 'forgot' ? 'Recover password' : 'Welcome back'}</h2>
          {authMode === 'signup' && (
            <label>
              Full name
              <input
                autoComplete="name"
                onChange={(event) => updateAuthForm('name', event.target.value)}
                placeholder="Aarav Mehta"
                required
                value={authForm.name}
              />
              {authErrors.name && <p className="validation error">{authErrors.name}</p>}
            </label>
          )}
          <label>
            Email
            <input
              autoComplete="email"
              onChange={(event) => updateAuthForm('email', event.target.value)}
              placeholder="name@company.com"
              required
              type="email"
              value={authForm.email}
            />
            {authErrors.email && <p className="validation error">{authErrors.email}</p>}
          </label>
          {authMode !== 'forgot' && (
            <label>
              Password
              <input
                autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                minLength={authMode === 'signup' ? 10 : 1}
                onChange={(event) => updateAuthForm('password', event.target.value)}
                required
                type="password"
                value={authForm.password}
              />
              {authErrors.password && <p className="validation error">{authErrors.password}</p>}
            </label>
          )}
          {authMode === 'signup' && (
            <label>
              Confirm password
              <input
                autoComplete="new-password"
                minLength="10"
                onChange={(event) => updateAuthForm('confirmPassword', event.target.value)}
                required
                type="password"
                value={authForm.confirmPassword}
              />
              {authErrors.confirmPassword && <p className="validation error">{authErrors.confirmPassword}</p>}
            </label>
          )}
          {authMode !== 'forgot' && (
            <label>
              Role
              <select value={role} onChange={(event) => changeRole(event.target.value)}>
                {roleOptions.map((item) => (
                  <option
                    value={item.value}
                    key={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>
              {authErrors.role && <p className="validation error">{authErrors.role}</p>}
            </label>
          )}
          <button className="primary wide" disabled={isSubmittingAuth} type="submit">
            <ShieldCheck size={18} />
            {isSubmittingAuth ? 'Verifying...' : authMode === 'forgot' ? 'Send reset link' : authMode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
          <p className={`validation ${authStatus.type}`}>
            {authStatus.message ||
              (authMode === 'signup'
                ? 'Signup creates an account only. You must sign in before accessing the dashboard.'
                : 'Access is verified by the backend before opening the ERP workspace.')}
          </p>
        </form>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark compact">
          <ShieldCheck size={22} />
          <span>VendorBridge</span>
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button className={active === item.id ? 'active' : ''} key={item.id} onClick={() => setActive(item.id)} type="button">
                <Icon size={18} />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="role-card">
          <span>{profile.label}</span>
          <strong>{session.user.email}</strong>
          <button type="button" onClick={() => setSession(null)}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p>Procurement Control Center</p>
            <h1>{navItems.find((item) => item.id === active)?.label}</h1>
          </div>
          <div className="top-actions">
            <div className="searchbox">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search vendors, RFQs, invoices" />
            </div>
            <span className="role-badge">{profile.label}</span>
          </div>
        </header>

        <Permissions profile={profile} />
        {workspaceError && (
          <div className="notice error">
            <AlertCircle size={17} />
            {workspaceError}
          </div>
        )}
        {workspaceStatus.message && (
          <div className={`notice ${workspaceStatus.type === 'success' ? 'success' : workspaceStatus.type}`}>
            <ShieldCheck size={17} />
            {workspaceStatus.message}
          </div>
        )}
        {isLoadingWorkspace && (
          <div className="notice">
            <ShieldCheck size={17} />
            Loading original workspace data...
          </div>
        )}
        {active === 'dashboard' && (
          <Dashboard
            role={session?.user?.role || role}
            dashboard={workspaceData.dashboard}
            logs={workspaceData.activity}
            totalSpend={totalSpend}
            metrics={dashboardMetrics}
            actions={dashboardActions}
            onAction={handleDashboardAction}
          />
        )}
        {active === 'vendors' && (
          <Vendors
            vendors={filteredVendors}
            showVendorForm={showVendorForm}
            setShowVendorForm={setShowVendorForm}
            newVendor={newVendor}
            updateNewVendor={(field, value) => setNewVendor((current) => ({ ...current, [field]: value }))}
            handleCreateVendor={handleCreateVendor}
          />
        )}
        {active === 'rfqs' && (
          <RFQs
            rfqs={workspaceData.rfqs}
            vendors={workspaceData.vendors}
            newRFQ={newRFQ}
            updateNewRFQ={(field, value) => setNewRFQ((current) => ({ ...current, [field]: value }))}
            handleCreateRFQ={handleCreateRFQ}
          />
        )}
        {active === 'quotations' && (
          <Quotations
            bestDelivery={bestDelivery}
            lowestQuote={lowestQuote}
            quotations={workspaceData.quotations}
            vendorById={vendorById}
            onSelectQuote={handleSelectQuote}
          />
        )}
        {active === 'approvals' && (
          <Approvals approvals={workspaceData.approvals} quoteById={quoteById} rfqById={rfqById} onDecision={handleApprovalDecision} />
        )}
        {active === 'documents' && (
          <Documents
            invoices={workspaceData.invoices}
            purchaseOrders={workspaceData.purchaseOrders}
            quoteById={quoteById}
            vendorById={vendorById}
            onPrint={handleInvoicePrint}
            onEmail={handleInvoiceEmail}
            onDownload={handleDownloadInvoice}
          />
        )}
        {active === 'activity' && <Activity logs={workspaceData.activity} />}
        {active === 'reports' && (
          <Reports dashboard={workspaceData.dashboard} totalSpend={totalSpend} vendorScoreAverage={vendorScoreAverage} />
        )}
      </section>
    </main>
  )
}

function Permissions({ profile }) {
  return (
    <section className="permission-row">
      {profile.permissions.map((permission) => (
        <span key={permission}>
          <CheckCircle2 size={15} />
          {permission}
        </span>
      ))}
    </section>
  )
}

function Dashboard({ role, dashboard, logs, totalSpend, metrics, actions, onAction }) {
  const roleCopy = {
    procurement_officer: 'Create RFQs, compare supplier quotes, and manage invoices for your team.',
    vendor: 'Review your quotes, monitor purchase orders, and download invoices.',
    manager: 'Approve procurement requests, track workflow progress, and monitor spend.',
    admin: 'Manage vendors, inspect activity, and export procurement analytics.',
  }[role] || 'Monitor procurement workflows and take action from your dashboard.'

  return (
    <>
      <section className="metric-grid">
        {metrics.map((metric) => (
          <Metric key={metric.label} icon={metric.icon} label={metric.label} value={metric.value} tone={metric.tone || 'blue'} />
        ))}
      </section>
      <section className="two-column">
        <Panel title="Quick Actions" icon={Sparkles}>
          <p className="panel-copy">{roleCopy}</p>
          <div className="action-grid">
            {actions.map((action) => (
              <button className="action-card" key={action} type="button" onClick={() => onAction(action)}>
                <Plus size={18} />
                {action}
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Recent Procurement Flow" icon={History}>
          <Timeline items={logs} />
        </Panel>
      </section>
    </>
  )
}

function Vendors({ vendors: visibleVendors, showVendorForm, setShowVendorForm, newVendor, updateNewVendor, handleCreateVendor }) {
  return (
    <Panel
      title="Vendor Registry"
      icon={Building2}
      action={
        <button className="primary" type="button" onClick={() => setShowVendorForm((current) => !current)}>
          <Plus size={17} />
          {showVendorForm ? 'Close form' : 'Add Vendor'}
        </button>
      }
    >
      {showVendorForm && (
        <form className="vendor-form" onSubmit={handleCreateVendor}>
          <div className="form-grid">
            <label>
              Name
              <input value={newVendor.name} onChange={(event) => updateNewVendor('name', event.target.value)} required />
            </label>
            <label>
              Category
              <input value={newVendor.category} onChange={(event) => updateNewVendor('category', event.target.value)} required />
            </label>
            <label>
              GST number
              <input value={newVendor.gst_number} onChange={(event) => updateNewVendor('gst_number', event.target.value)} required />
            </label>
            <label>
              Contact name
              <input value={newVendor.contact_name} onChange={(event) => updateNewVendor('contact_name', event.target.value)} required />
            </label>
            <label>
              Email
              <input value={newVendor.email} onChange={(event) => updateNewVendor('email', event.target.value)} type="email" required />
            </label>
            <label>
              Phone
              <input value={newVendor.phone} onChange={(event) => updateNewVendor('phone', event.target.value)} required />
            </label>
          </div>
          <button className="primary" type="submit">
            <Plus size={17} /> Save vendor
          </button>
        </form>
      )}
      <div className="table">
        <div className="table-head vendor-row">
          <span>Vendor</span>
          <span>Category</span>
          <span>GST</span>
          <span>Status</span>
          <span>Rating</span>
        </div>
        {visibleVendors.map((vendor) => (
          <div className="vendor-row table-row" key={vendor.id}>
            <span>
              <strong>{vendor.name}</strong>
              <small>{vendor.contact} · {vendor.email}</small>
            </span>
            <span>{vendor.category}</span>
            <span>{vendor.gst}</span>
            <Status label={vendor.status} />
            <span className="rating"><Star size={15} fill="currentColor" /> {vendor.rating}</span>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function RFQs({ rfqs, vendors: availableVendors, newRFQ, updateNewRFQ, handleCreateRFQ }) {
  return (
    <section className="two-column rfq-layout">
      <Panel title="Create RFQ" icon={Inbox}>
        <form className="form-grid" onSubmit={handleCreateRFQ}>
          <label>
            RFQ title
            <input
              placeholder="Enter RFQ title"
              required
              value={newRFQ.title}
              onChange={(event) => updateNewRFQ('title', event.target.value)}
            />
          </label>
          <label>
            Product / service details
            <textarea
              placeholder="Enter product or service requirements"
              required
              value={newRFQ.description}
              onChange={(event) => updateNewRFQ('description', event.target.value)}
            />
          </label>
          <label>
            Quantity
            <input
              min="1"
              placeholder="0"
              type="number"
              value={newRFQ.quantity}
              onChange={(event) => updateNewRFQ('quantity', Number(event.target.value))}
              required
            />
          </label>
          <label>
            Deadline
            <input
              type="date"
              value={newRFQ.deadline}
              onChange={(event) => updateNewRFQ('deadline', event.target.value)}
              required
            />
          </label>
          <label>
            Attachments
            <input
              value={newRFQ.attachments}
              onChange={(event) => updateNewRFQ('attachments', event.target.value)}
              placeholder="spec-sheet.pdf,warranty-terms.pdf"
            />
          </label>
          <label>
            Assign vendor
            <select
              value={newRFQ.vendor_ids[0] ?? ''}
              onChange={(event) => updateNewRFQ('vendor_ids', event.target.value ? [Number(event.target.value)] : [])}
              required
            >
              <option disabled value="">
                Select vendor
              </option>
              {availableVendors.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.name}
                </option>
              ))}
            </select>
          </label>
          <button className="primary" type="submit">
            <Plus size={17} /> Publish RFQ
          </button>
        </form>
      </Panel>
      <Panel title="RFQ Pipeline" icon={Filter}>
        <div className="stack">
          {rfqs.map((rfq) => (
            <article className="record-card" key={rfq.id}>
              <div>
                <strong>{rfq.title}</strong>
                <p>{rfq.detail}</p>
              </div>
              <div className="record-meta">
                <span>{rfq.display_id}</span>
                <span>{rfq.quantity} qty</span>
                <span>{rfq.attachments} files</span>
                <Status label={rfq.status} />
              </div>
            </article>
          ))}
          {!rfqs.length && <EmptyState message="No RFQs found." />}
        </div>
      </Panel>
    </section>
  )
}

function Quotations({ lowestQuote, bestDelivery, quotations, vendorById, onSelectQuote }) {
  return (
    <Panel title="Quotation Comparison" icon={Layers3} action={<button className="ghost" type="button"><ChevronDown size={16} /> Sort by value</button>}>
      <div className="quote-grid">
        {quotations.map((quote) => (
          <article className={quote.price === lowestQuote ? 'quote-card winner' : 'quote-card'} key={quote.id}>
            <div className="quote-head">
              <span>{quote.quote_number}</span>
              <Status label={quote.status} />
            </div>
            <h3>{vendorById[quote.vendor_id]?.name || `Vendor #${quote.vendor_id}`}</h3>
            <p>{quote.notes}</p>
            <div className="quote-stats">
              <span className={quote.price === lowestQuote ? 'highlight' : ''}>{currency(quote.price)}</span>
              <span className={quote.delivery_days === bestDelivery ? 'highlight' : ''}>{quote.delivery_days} days</span>
              <span><Star size={15} fill="currentColor" /> {vendorById[quote.vendor_id]?.rating || '0.00'}</span>
            </div>
            <button className="primary" type="button" disabled={quote.status.toLowerCase() === 'selected'} onClick={() => onSelectQuote(quote.id)}>
              <CheckCircle2 size={17} /> {quote.status.toLowerCase() === 'selected' ? 'Selected' : 'Select Quote'}
            </button>
          </article>
        ))}
        {!quotations.length && <EmptyState message="No quotations found." />}
      </div>
    </Panel>
  )
}

function Approvals({ approvals, quoteById, rfqById, onDecision }) {
  const currentApproval = approvals[0]
  const currentQuote = currentApproval ? quoteById[currentApproval.quotation_id] : null
  const currentRfq = currentApproval ? rfqById[currentApproval.rfq_id] : null

  return (
    <section className="two-column approval-layout">
      <Panel title="Approval Request" icon={ClipboardCheck}>
        {currentApproval ? (
          <div className="approval-box">
            <Status label={currentApproval.status} />
            <h3>{currentRfq?.rfq_number || `RFQ #${currentApproval.rfq_id}`} - {currentRfq?.title || 'Approval request'}</h3>
            <p>Total approval amount: {currency(Number(currentQuote?.price || 0))}. Remarks: {currentApproval.remarks || 'No remarks added.'}</p>
            <textarea defaultValue={currentApproval.remarks} readOnly />
            <div className="button-row">
              <button className="primary" type="button" onClick={() => onDecision(currentApproval.id, 'approved')}><CheckCircle2 size={17} /> Approve</button>
              <button className="danger" type="button" onClick={() => onDecision(currentApproval.id, 'rejected')}><XCircle size={17} /> Reject</button>
            </div>
          </div>
        ) : (
          <EmptyState message="No approval requests found." />
        )}
      </Panel>
      <Panel title="Workflow Timeline" icon={History}>
        <div className="approval-timeline">
          {approvals.map((item) => (
            <div className="approval-step" key={item.id}>
              <span className={item.status.toLowerCase()}></span>
              <div>
                <strong>{rfqById[item.rfq_id]?.rfq_number || `RFQ #${item.rfq_id}`}</strong>
                <p>{formatDate(item.created_at)} - Quotation #{item.quotation_id}</p>
              </div>
              <Status label={item.status} />
            </div>
          ))}
          {!approvals.length && <EmptyState message="No approval history found." />}
        </div>
      </Panel>
    </section>
  )
}

function Documents({ invoices, purchaseOrders, quoteById, vendorById, onPrint, onEmail, onDownload }) {
  const selectedInvoice = invoices[0]
  const selectedPo = selectedInvoice ? purchaseOrders.find((po) => po.id === selectedInvoice.purchase_order_id) : purchaseOrders[0]
  const selectedQuote = selectedPo ? quoteById[selectedPo.quotation_id] : null
  const selectedVendor = selectedQuote ? vendorById[selectedQuote.vendor_id] : null

  return (
    <section className="two-column docs-layout">
      <Panel title="Purchase Orders" icon={PackageCheck}>
        <div className="stack">
          {purchaseOrders.map((po) => {
            const quote = quoteById[po.quotation_id]
            const vendor = quote ? vendorById[quote.vendor_id] : null

            return (
              <article className="record-card" key={po.id}>
                <div>
                  <strong>{po.po_number}</strong>
                  <p>{vendor?.name || 'Vendor unavailable'} - Quotation #{po.quotation_id}</p>
                </div>
                <Status label={po.status} />
              </article>
            )
          })}
          {!purchaseOrders.length && <EmptyState message="No purchase orders found." />}
        </div>
      </Panel>
      <Panel title="Generated Invoice" icon={FileText}>
        {selectedInvoice ? (
          <div className="invoice">
            <div className="invoice-head">
              <div>
                <span>{selectedInvoice.invoice_number}</span>
                <h3>{selectedVendor?.name || 'Vendor unavailable'}</h3>
              </div>
              <Status label={selectedInvoice.status} />
            </div>
            <div className="invoice-lines">
              <span>Subtotal<strong>{currency(selectedInvoice.subtotal)}</strong></span>
              <span>GST<strong>{currency(selectedInvoice.tax_amount)}</strong></span>
              <span>Total<strong>{currency(selectedInvoice.total)}</strong></span>
              <span>Created<strong>{formatDate(selectedInvoice.created_at)}</strong></span>
            </div>
            <div className="button-row">
              <button className="ghost" type="button" onClick={() => onDownload(selectedInvoice)}><Download size={17} /> PDF</button>
              <button className="ghost" type="button" onClick={() => onPrint(selectedInvoice.id)}><Printer size={17} /> Print</button>
              <button className="primary" type="button" onClick={() => onEmail(selectedInvoice.id)}><Mail size={17} /> Email</button>
            </div>
          </div>
        ) : (
          <EmptyState message="No invoices found." />
        )}
      </Panel>
    </section>
  )
}

function Activity({ logs }) {
  return (
    <Panel title="Activity Logs & Notifications" icon={Bell}>
      <Timeline items={logs} />
    </Panel>
  )
}

function Reports({ dashboard, totalSpend, vendorScoreAverage }) {
  return (
    <>
      <section className="metric-grid">
        <Metric icon={TrendingUp} label="Total vendors" value={dashboard?.vendor_count || 0} tone="green" />
        <Metric icon={Users} label="Vendor score avg." value={vendorScoreAverage} tone="blue" />
        <Metric icon={AlertCircle} label="Pending approvals" value={dashboard?.pending_approvals || 0} tone="amber" />
        <Metric icon={FileText} label="Spend summary" value={currency(totalSpend)} tone="rose" />
      </section>
      <Panel title="Procurement Analytics" icon={BarChart3} action={<button className="ghost" type="button"><Download size={16} /> Export</button>}>
        <div className="chart">
          {[58, 74, 49, 86, 68, 93].map((height, index) => (
            <span style={{ height: `${height}%` }} key={index}></span>
          ))}
        </div>
      </Panel>
    </>
  )
}

function Metric({ icon: Icon, label, value, tone }) {
  return (
    <article className={`metric ${tone}`}>
      <Icon size={22} />
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

function Panel({ title, icon: Icon, action, children }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2><Icon size={20} /> {title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function Status({ label }) {
  const key = label.toLowerCase().replaceAll(' ', '-')
  return <span className={`status ${key}`}>{label}</span>
}

function Timeline({ items }) {
  return (
    <div className="timeline">
      {items.map((item) => (
        <article className={`log ${item.tone}`} key={`${item.message}-${item.time}`}>
          <span>{item.type}</span>
          <strong>{item.message}</strong>
          <small>{item.time}</small>
        </article>
      ))}
      {!items.length && <EmptyState message="No activity found." />}
    </div>
  )
}

function EmptyState({ message }) {
  return <p className="empty-state">{message}</p>
}

export default App
