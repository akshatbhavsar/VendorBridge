import { Building2, Users, Inbox, TrendingUp, BarChart3 } from 'lucide-react'

export function AdminDashboard({ dashboardData, vendors, users, totalSpend }) {
  const metrics = [
    { icon: Building2, label: 'Total Vendors', value: dashboardData?.total_vendors || 0 },
    { icon: Users, label: 'Total Users', value: dashboardData?.total_users || 0 },
    { icon: Inbox, label: 'Active RFQs', value: dashboardData?.active_rfqs || 0 },
    { icon: TrendingUp, label: 'Total Spend', value: dashboardData?.total_spend || 0 },
  ]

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
        <h2>Admin Dashboard</h2>
        <p>System overview, user management, and vendor management</p>
      </div>

      {/* Metrics Cards */}
      <div className="metrics-grid">
        {metrics.slice(0, 3).map((metric) => (
          <div key={metric.label} className="metric-card">
            <metric.icon size={24} />
            <div>
              <p className="metric-label">{metric.label}</p>
              <p className="metric-value">{metric.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Total Spend */}
      <div className="spend-summary">
        <BarChart3 size={24} />
        <div>
          <p className="label">Procurement Spending Summary</p>
          <p className="value">{currency(dashboardData?.total_spend || 0)}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="btn btn-primary">Add New User</button>
          <button className="btn btn-secondary">Register Vendor</button>
          <button className="btn btn-secondary">View Reports</button>
          <button className="btn btn-secondary">System Logs</button>
        </div>
      </div>

      {/* Vendor Management */}
      <div className="section">
        <h3>Vendor Management</h3>
        <div className="vendor-stats">
          <div className="stat">
            <p className="stat-value">{dashboardData?.total_vendors || 0}</p>
            <p className="stat-label">Total Vendors</p>
          </div>
          <div className="stat">
            <p className="stat-value">{dashboardData?.active_vendors || 0}</p>
            <p className="stat-label">Active Vendors</p>
          </div>
          <div className="stat">
            <p className="stat-value">{(dashboardData?.total_vendors || 0) - (dashboardData?.active_vendors || 0)}</p>
            <p className="stat-label">Inactive Vendors</p>
          </div>
        </div>

        {vendors && vendors.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Vendor Name</th>
                  <th>Category</th>
                  <th>GST Number</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.slice(0, 5).map((vendor) => (
                  <tr key={vendor.id}>
                    <td>{vendor.name}</td>
                    <td>{vendor.category}</td>
                    <td>{vendor.gst_number}</td>
                    <td>{vendor.contact_name}</td>
                    <td>
                      <span className={`status-badge ${vendor.status}`}>{vendor.status}</span>
                    </td>
                    <td>⭐ {vendor.rating}</td>
                    <td>
                      <button className="btn-link">Edit</button> | <button className="btn-link">Deactivate</button>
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

      {/* User Management */}
      <div className="section">
        <h3>User Management</h3>
        <div className="user-stats">
          <div className="stat">
            <p className="stat-value">{dashboardData?.total_users || 0}</p>
            <p className="stat-label">Total Users</p>
          </div>
        </div>

        {users && users.length > 0 ? (
          <div className="table-wrapper">
            <table>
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
                {users.slice(0, 5).map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="badge">{user.role}</span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn-link">Edit</button> | <button className="btn-link">Deactivate</button>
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

      {/* System Overview */}
      <div className="section">
        <h3>System Overview</h3>
        <div className="overview-grid">
          <div className="overview-card">
            <h4>Procurement Activity</h4>
            <p className="overview-stat">{dashboardData?.active_rfqs || 0}</p>
            <p className="overview-label">Active RFQs</p>
          </div>
          <div className="overview-card">
            <h4>Vendor Status</h4>
            <p className="overview-stat">{dashboardData?.active_vendors || 0}</p>
            <p className="overview-label">Active Vendors</p>
          </div>
          <div className="overview-card">
            <h4>Total Spend</h4>
            <p className="overview-stat">{currency(dashboardData?.total_spend || 0)}</p>
            <p className="overview-label">All Time</p>
          </div>
          <div className="overview-card">
            <h4>User Roles</h4>
            <p className="overview-stat">{dashboardData?.total_users || 0}</p>
            <p className="overview-label">Active Users</p>
          </div>
        </div>
      </div>
    </div>
  )
}
