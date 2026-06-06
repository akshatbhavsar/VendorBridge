import { Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react'

export function UserManagement({ users, onAddUser, onEditUser, onDeactivateUser, onActivateUser }) {
  return (
    <div className="page-section">
      <div className="page-header">
        <h2>User Management</h2>
        <p>Manage system users and assign roles</p>
      </div>

      <div className="section">
        <button className="btn btn-primary" onClick={onAddUser}>
          <Plus size={18} /> Add New User
        </button>
      </div>

      <div className="section">
        <h3>All Users</h3>
        {users && users.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="badge">{user.role}</span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className="status-badge active">Active</span>
                    </td>
                    <td>
                      <button className="btn-link" onClick={() => onEditUser(user)}>
                        <Edit2 size={16} />
                      </button>{' '}
                      |{' '}
                      <button className="btn-link text-warning" onClick={() => onDeactivateUser(user.id)}>
                        <XCircle size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No users found</p>
        )}
      </div>
    </div>
  )
}

export function VendorManagement({ vendors, onAddVendor, onEditVendor, onActivateVendor, onDeactivateVendor }) {
  const statusCounts = {
    active: vendors?.filter((v) => v.status === 'active').length || 0,
    inactive: vendors?.filter((v) => v.status === 'inactive').length || 0,
    under_review: vendors?.filter((v) => v.status === 'under_review').length || 0,
    blocked: vendors?.filter((v) => v.status === 'blocked').length || 0,
  }

  return (
    <div className="page-section">
      <div className="page-header">
        <h2>Vendor Management</h2>
        <p>Register, manage, and monitor vendors</p>
      </div>

      {/* Vendor Statistics */}
      <div className="section">
        <h3>Vendor Statistics</h3>
        <div className="status-grid">
          <div className="status-card">
            <p className="count">{statusCounts.active}</p>
            <p className="label">Active</p>
          </div>
          <div className="status-card">
            <p className="count">{statusCounts.under_review}</p>
            <p className="label">Under Review</p>
          </div>
          <div className="status-card">
            <p className="count">{statusCounts.inactive}</p>
            <p className="label">Inactive</p>
          </div>
          <div className="status-card">
            <p className="count">{statusCounts.blocked}</p>
            <p className="label">Blocked</p>
          </div>
        </div>
      </div>

      <div className="section">
        <button className="btn btn-primary" onClick={onAddVendor}>
          <Plus size={18} /> Register New Vendor
        </button>
      </div>

      <div className="section">
        <h3>All Vendors</h3>
        {vendors && vendors.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Vendor Name</th>
                  <th>Category</th>
                  <th>GST Number</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((vendor) => (
                  <tr key={vendor.id}>
                    <td>{vendor.name}</td>
                    <td>{vendor.category}</td>
                    <td>{vendor.gst_number}</td>
                    <td>{vendor.contact_name}</td>
                    <td>{vendor.email}</td>
                    <td>⭐ {vendor.rating}</td>
                    <td>
                      <span className={`status-badge ${vendor.status}`}>{vendor.status}</span>
                    </td>
                    <td>
                      <button className="btn-link" onClick={() => onEditVendor(vendor)}>
                        <Edit2 size={16} />
                      </button>{' '}
                      |{' '}
                      {vendor.status === 'active' ? (
                        <button className="btn-link text-warning" onClick={() => onDeactivateVendor(vendor.id)}>
                          <XCircle size={16} />
                        </button>
                      ) : (
                        <button className="btn-link text-success" onClick={() => onActivateVendor(vendor.id)}>
                          <CheckCircle size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No vendors found</p>
        )}
      </div>
    </div>
  )
}

export function ReportsAndAnalytics({ dashboardData, vendorStats, procurementStats }) {
  const currency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value)
  }

  return (
    <div className="page-section">
      <div className="page-header">
        <h2>Reports & Analytics</h2>
        <p>Procurement insights and vendor performance</p>
      </div>

      {/* Procurement Statistics */}
      <div className="section">
        <h3>Procurement Statistics</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <p className="stat-label">Total RFQs</p>
            <p className="stat-value">{procurementStats?.total_rfqs || 0}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Active RFQs</p>
            <p className="stat-value">{procurementStats?.active_rfqs || 0}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Completed RFQs</p>
            <p className="stat-value">{procurementStats?.completed_rfqs || 0}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Total Spend</p>
            <p className="stat-value">{currency(procurementStats?.total_spend || 0)}</p>
          </div>
        </div>
      </div>

      {/* Vendor Performance */}
      <div className="section">
        <h3>Vendor Performance</h3>
        {vendorStats && vendorStats.length > 0 ? (
          <div className="vendor-performance">
            {vendorStats.slice(0, 5).map((vendor) => (
              <div key={vendor.id} className="performance-card">
                <div className="vendor-header">
                  <h4>{vendor.name}</h4>
                  <p className="category">{vendor.category}</p>
                </div>
                <div className="performance-metrics">
                  <div className="metric">
                    <span className="label">Rating:</span>
                    <span className="value">⭐ {vendor.rating}/5</span>
                  </div>
                  <div className="metric">
                    <span className="label">Status:</span>
                    <span className={`status-badge ${vendor.status}`}>{vendor.status}</span>
                  </div>
                  <div className="metric">
                    <span className="label">RFQs Participated:</span>
                    <span className="value">{vendor.rfq_count || 0}</span>
                  </div>
                  <div className="metric">
                    <span className="label">Quotations Submitted:</span>
                    <span className="value">{vendor.quotation_count || 0}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No vendor data available</p>
        )}
      </div>

      {/* Monthly Trends */}
      <div className="section">
        <h3>Monthly Procurement Trends</h3>
        <p className="chart-placeholder">
          [Chart visualization would go here - using a chart library like Recharts or Chart.js]
        </p>
      </div>

      {/* Export Options */}
      <div className="section">
        <h3>Export Reports</h3>
        <div className="action-buttons">
          <button className="btn btn-secondary">Export as PDF</button>
          <button className="btn btn-secondary">Export as Excel</button>
        </div>
      </div>
    </div>
  )
}
