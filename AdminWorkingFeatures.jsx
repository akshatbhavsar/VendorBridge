import { useState } from 'react'
import { Plus, Edit2, Trash2, X, Check, AlertCircle } from 'lucide-react'

export function AdminUserManagement({ users = [], onAddUser, onEditUser, onDeleteUser }) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'procurement_officer',
  })
  const [status, setStatus] = useState({ type: '', message: '' })

  const handleOpenForm = () => {
    setEditingId(null)
    setFormData({ name: '', email: '', password: '', role: 'procurement_officer' })
    setShowForm(true)
  }

  const handleEditClick = (user) => {
    setEditingId(user.id)
    setFormData({ name: user.name, email: user.email, password: '', role: user.role })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await onEditUser(editingId, formData)
        setStatus({ type: 'success', message: 'User updated successfully' })
      } else {
        await onAddUser(formData)
        setStatus({ type: 'success', message: 'User added successfully' })
      }
      setShowForm(false)
      setTimeout(() => setStatus({ type: '', message: '' }), 3000)
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    }
  }

  return (
    <div className="admin-section">
      <div className="section-header">
        <h2>👥 User Management</h2>
        <button className="btn btn-primary" onClick={handleOpenForm}>
          <Plus size={18} /> Add New User
        </button>
      </div>

      {status.message && (
        <div className={`alert alert-${status.type}`}>
          <AlertCircle size={18} />
          {status.message}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingId ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={() => setShowForm(false)}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter email"
                  required
                />
              </div>

              <div className="form-group">
                <label>Password {editingId ? '(leave empty to keep current)' : '*'}</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter password"
                  required={!editingId}
                />
              </div>

              <div className="form-group">
                <label>Role *</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="procurement_officer">Procurement Officer</option>
                  <option value="vendor">Vendor</option>
                  <option value="manager">Manager / Approver</option>
                </select>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-success">
                  <Check size={18} /> {editingId ? 'Update User' : 'Create User'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users && users.length > 0 ? (
              users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className="badge badge-info">{user.role.replace(/_/g, ' ')}</span>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString('en-IN')}</td>
                  <td className="action-buttons">
                    <button
                      className="btn-icon"
                      onClick={() => handleEditClick(user)}
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      className="btn-icon btn-danger"
                      onClick={() => {
                        if (confirm('Are you sure?')) onDeleteUser(user.id)
                      }}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center text-muted">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminVendorManagement({ vendors = [], onAddVendor, onEditVendor, onDeleteVendor }) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    gst_number: '',
    contact_name: '',
    email: '',
    phone: '',
    status: 'active',
    rating: '4.00',
  })
  const [status, setStatus] = useState({ type: '', message: '' })

  const handleOpenForm = () => {
    setEditingId(null)
    setFormData({
      name: '',
      category: '',
      gst_number: '',
      contact_name: '',
      email: '',
      phone: '',
      status: 'active',
      rating: '4.00',
    })
    setShowForm(true)
  }

  const handleEditClick = (vendor) => {
    setEditingId(vendor.id)
    setFormData(vendor)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await onEditVendor(editingId, formData)
        setStatus({ type: 'success', message: 'Vendor updated successfully' })
      } else {
        await onAddVendor(formData)
        setStatus({ type: 'success', message: 'Vendor registered successfully' })
      }
      setShowForm(false)
      setTimeout(() => setStatus({ type: '', message: '' }), 3000)
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
    }
  }

  const activeCount = vendors?.filter((v) => v.status === 'active').length || 0
  const inactiveCount = vendors?.filter((v) => v.status === 'inactive').length || 0

  return (
    <div className="admin-section">
      <div className="section-header">
        <h2>🏢 Vendor Management</h2>
        <button className="btn btn-primary" onClick={handleOpenForm}>
          <Plus size={18} /> Register New Vendor
        </button>
      </div>

      {status.message && (
        <div className={`alert alert-${status.type}`}>
          <AlertCircle size={18} />
          {status.message}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-box">
          <p className="stat-label">Total Vendors</p>
          <p className="stat-value">{vendors?.length || 0}</p>
        </div>
        <div className="stat-box">
          <p className="stat-label">Active Vendors</p>
          <p className="stat-value">{activeCount}</p>
        </div>
        <div className="stat-box">
          <p className="stat-label">Inactive Vendors</p>
          <p className="stat-value">{inactiveCount}</p>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingId ? 'Edit Vendor' : 'Register New Vendor'}</h3>
              <button onClick={() => setShowForm(false)}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form">
              <div className="form-row">
                <div className="form-group">
                  <label>Vendor Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter vendor name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g., Electronics, Hardware"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>GST Number *</label>
                  <input
                    type="text"
                    value={formData.gst_number}
                    onChange={(e) => setFormData({ ...formData, gst_number: e.target.value })}
                    placeholder="Enter GST number"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Contact Name *</label>
                  <input
                    type="text"
                    value={formData.contact_name}
                    onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                    placeholder="Contact person name"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter email"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="under_review">Under Review</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Rating (0-5)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-success">
                  <Check size={18} /> {editingId ? 'Update Vendor' : 'Register Vendor'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Vendor Name</th>
              <th>Category</th>
              <th>GST Number</th>
              <th>Contact</th>
              <th>Email</th>
              <th>Status</th>
              <th>Rating</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {vendors && vendors.length > 0 ? (
              vendors.map((vendor) => (
                <tr key={vendor.id}>
                  <td>{vendor.name}</td>
                  <td>{vendor.category}</td>
                  <td>{vendor.gst_number}</td>
                  <td>{vendor.contact_name}</td>
                  <td>{vendor.email}</td>
                  <td>
                    <span className={`badge badge-${vendor.status === 'active' ? 'success' : 'warning'}`}>
                      {vendor.status}
                    </span>
                  </td>
                  <td>⭐ {vendor.rating}</td>
                  <td className="action-buttons">
                    <button
                      className="btn-icon"
                      onClick={() => handleEditClick(vendor)}
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      className="btn-icon btn-danger"
                      onClick={() => {
                        if (confirm('Are you sure?')) onDeleteVendor(vendor.id)
                      }}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center text-muted">
                  No vendors found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminReportsAnalytics({ dashboardData = {} }) {
  const [selectedReport, setSelectedReport] = useState('overview')

  const currency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value || 0)
  }

  return (
    <div className="admin-section">
      <div className="section-header">
        <h2>📊 Reports & Analytics</h2>
      </div>

      <div className="report-tabs">
        <button
          className={`tab-btn ${selectedReport === 'overview' ? 'active' : ''}`}
          onClick={() => setSelectedReport('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${selectedReport === 'procurement' ? 'active' : ''}`}
          onClick={() => setSelectedReport('procurement')}
        >
          Procurement Stats
        </button>
        <button
          className={`tab-btn ${selectedReport === 'vendors' ? 'active' : ''}`}
          onClick={() => setSelectedReport('vendors')}
        >
          Vendor Performance
        </button>
      </div>

      {selectedReport === 'overview' && (
        <div className="report-content">
          <h3>System Overview</h3>
          <div className="metrics-grid">
            <div className="metric-card">
              <p className="metric-label">Total Vendors</p>
              <p className="metric-value">{dashboardData.total_vendors || 0}</p>
              <p className="metric-percent">
                {dashboardData.active_vendors || 0} active
              </p>
            </div>
            <div className="metric-card">
              <p className="metric-label">Total Users</p>
              <p className="metric-value">{dashboardData.total_users || 0}</p>
            </div>
            <div className="metric-card">
              <p className="metric-label">Active RFQs</p>
              <p className="metric-value">{dashboardData.active_rfqs || 0}</p>
            </div>
            <div className="metric-card">
              <p className="metric-label">Total Spend</p>
              <p className="metric-value">{currency(dashboardData.total_spend)}</p>
            </div>
          </div>
        </div>
      )}

      {selectedReport === 'procurement' && (
        <div className="report-content">
          <h3>Procurement Statistics</h3>
          <div className="report-stats">
            <div className="stat-section">
              <p className="stat-title">RFQ Summary</p>
              <div className="stat-items">
                <div className="stat-item">
                  <span>Total RFQs:</span>
                  <strong>0</strong>
                </div>
                <div className="stat-item">
                  <span>Active RFQs:</span>
                  <strong>{dashboardData.active_rfqs || 0}</strong>
                </div>
                <div className="stat-item">
                  <span>Completed RFQs:</span>
                  <strong>0</strong>
                </div>
              </div>
            </div>
            <div className="stat-section">
              <p className="stat-title">Spending Summary</p>
              <div className="stat-items">
                <div className="stat-item">
                  <span>Total Spend:</span>
                  <strong>{currency(dashboardData.total_spend)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedReport === 'vendors' && (
        <div className="report-content">
          <h3>Vendor Performance</h3>
          <div className="performance-section">
            <p className="section-subtitle">Top Performing Vendors</p>
            <div className="performance-list">
              {[1, 2, 3].map((i) => (
                <div key={i} className="performance-item">
                  <div className="vendor-info">
                    <p className="vendor-name">Vendor {i}</p>
                    <p className="vendor-category">Category</p>
                  </div>
                  <div className="vendor-metrics">
                    <span className="metric">⭐ Rating: 4.5/5</span>
                    <span className="metric">RFQs: 12</span>
                    <span className="metric">Won: 8</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="report-actions">
        <button className="btn btn-secondary">📥 Export as PDF</button>
        <button className="btn btn-secondary">📊 Export as Excel</button>
      </div>
    </div>
  )
}

export function AdminActivityLogs({ logs = [] }) {
  const [filter, setFilter] = useState('all')

  const filteredLogs = logs.filter((log) => {
    if (filter === 'all') return true
    return log.action === filter
  })

  return (
    <div className="admin-section">
      <div className="section-header">
        <h2>📋 Activity Logs</h2>
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'create' ? 'active' : ''}`}
            onClick={() => setFilter('create')}
          >
            Created
          </button>
          <button
            className={`filter-btn ${filter === 'update' ? 'active' : ''}`}
            onClick={() => setFilter('update')}
          >
            Updated
          </button>
          <button
            className={`filter-btn ${filter === 'delete' ? 'active' : ''}`}
            onClick={() => setFilter('delete')}
          >
            Deleted
          </button>
        </div>
      </div>

      <div className="activity-log-list">
        {filteredLogs && filteredLogs.length > 0 ? (
          filteredLogs.slice(0, 20).map((log) => (
            <div key={log.id} className="activity-log-item">
              <div className="log-icon">
                {log.action === 'create' && <Plus size={20} />}
                {log.action === 'update' && <Edit2 size={20} />}
                {log.action === 'delete' && <Trash2 size={20} />}
              </div>
              <div className="log-content">
                <p className="log-message">{log.message}</p>
                <p className="log-time">{new Date(log.created_at).toLocaleString('en-IN')}</p>
              </div>
              <div className="log-meta">
                <span className="badge">{log.entity_type}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-muted text-center">No activity logs found</p>
        )}
      </div>
    </div>
  )
}
