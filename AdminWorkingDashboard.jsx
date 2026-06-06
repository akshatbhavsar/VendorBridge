import { useState, useEffect } from 'react'
import { Users, Building2, BarChart3, Activity, LogOut } from 'lucide-react'
import { AdminUserManagement, AdminVendorManagement, AdminReportsAnalytics, AdminActivityLogs } from './AdminWorkingFeatures'
import './AdminWorkingFeatures.css'

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}`

export function AdminWorkingDashboard({ session, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [dashboardData, setDashboardData] = useState(null)
  const [users, setUsers] = useState([])
  const [vendors, setVendors] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const headers = {
    Authorization: `Bearer ${session?.access_token}`,
    'Content-Type': 'application/json',
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    setLoading(true)
    try {
      const [dashRes, usersRes, vendorsRes, logsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/dashboard/role-specific`, { headers }),
        fetch(`${API_BASE_URL}/admin/users`, { headers }),
        fetch(`${API_BASE_URL}/vendors`, { headers }),
        fetch(`${API_BASE_URL}/activity`, { headers }),
      ])

      if (!dashRes.ok || !usersRes.ok || !vendorsRes.ok) throw new Error('Failed to load data')

      const [dash, usersList, vendorsList, logsList] = await Promise.all([
        dashRes.json(),
        usersRes.json(),
        vendorsRes.json(),
        logsRes.json(),
      ])

      setDashboardData(dash)
      setUsers(usersList)
      setVendors(vendorsList)
      setLogs(logsList)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAddUser(formData) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers,
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to add user')
      const newUser = await res.json()
      setUsers([...users, newUser])
    } catch (err) {
      throw err
    }
  }

  async function handleEditUser(userId, formData) {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to update user')
      const updated = await res.json()
      setUsers(users.map((u) => (u.id === userId ? updated : u)))
    } catch (err) {
      throw err
    }
  }

  async function handleDeleteUser(userId) {
    try {
      await fetch(`${API_BASE_URL}/admin/users/${userId}/deactivate`, {
        method: 'POST',
        headers,
      })
      setUsers(users.filter((u) => u.id !== userId))
    } catch (err) {
      throw err
    }
  }

  async function handleAddVendor(formData) {
    try {
      const res = await fetch(`${API_BASE_URL}/vendors`, {
        method: 'POST',
        headers,
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to add vendor')
      const newVendor = await res.json()
      setVendors([...vendors, newVendor])
    } catch (err) {
      throw err
    }
  }

  async function handleEditVendor(vendorId, formData) {
    try {
      const res = await fetch(`${API_BASE_URL}/vendors/${vendorId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to update vendor')
      const updated = await res.json()
      setVendors(vendors.map((v) => (v.id === vendorId ? updated : v)))
    } catch (err) {
      throw err
    }
  }

  async function handleDeleteVendor(vendorId) {
    try {
      setVendors(vendors.filter((v) => v.id !== vendorId))
    } catch (err) {
      throw err
    }
  }

  const currency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value || 0)
  }

  if (loading) {
    return <div className="loading-state">Loading admin dashboard...</div>
  }

  return (
    <div className="admin-workspace">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-header">
          <h1>🛡️ Admin Panel</h1>
          <p className="admin-subtitle">Control Center</p>
        </div>

        <nav className="admin-nav">
          <button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Users size={20} /> Dashboard
          </button>
          <button
            className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={20} /> User Management
          </button>
          <button
            className={`nav-item ${activeTab === 'vendors' ? 'active' : ''}`}
            onClick={() => setActiveTab('vendors')}
          >
            <Building2 size={20} /> Vendor Management
          </button>
          <button
            className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            <BarChart3 size={20} /> Reports & Analytics
          </button>
          <button
            className={`nav-item ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
          >
            <Activity size={20} /> Activity Logs
          </button>
        </nav>

        <div className="admin-footer">
          <div className="admin-user">
            <p className="user-name">Admin</p>
            <p className="user-email">{session?.user?.email}</p>
          </div>
          <button className="btn btn-secondary" onClick={onLogout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {error && <div className="alert alert-error">Error: {error}</div>}

        {activeTab === 'overview' && (
          <div className="admin-overview">
            <h2>Dashboard Overview</h2>

            <div className="overview-grid">
              <div className="overview-card">
                <div className="card-icon">👥</div>
                <div className="card-content">
                  <p className="card-label">Total Users</p>
                  <p className="card-value">{dashboardData?.total_users || 0}</p>
                </div>
              </div>

              <div className="overview-card">
                <div className="card-icon">🏢</div>
                <div className="card-content">
                  <p className="card-label">Total Vendors</p>
                  <p className="card-value">{dashboardData?.total_vendors || 0}</p>
                </div>
              </div>

              <div className="overview-card">
                <div className="card-icon">📋</div>
                <div className="card-content">
                  <p className="card-label">Active RFQs</p>
                  <p className="card-value">{dashboardData?.active_rfqs || 0}</p>
                </div>
              </div>

              <div className="overview-card">
                <div className="card-icon">💰</div>
                <div className="card-content">
                  <p className="card-label">Total Spend</p>
                  <p className="card-value">{currency(dashboardData?.total_spend)}</p>
                </div>
              </div>
            </div>

            <div className="quick-stats">
              <div className="stat-group">
                <h3>System Status</h3>
                <div className="stat">
                  <span>Active Vendors</span>
                  <strong>{dashboardData?.active_vendors || 0}</strong>
                </div>
                <div className="stat">
                  <span>Total Users</span>
                  <strong>{dashboardData?.total_users || 0}</strong>
                </div>
              </div>

              <div className="stat-group">
                <h3>Quick Actions</h3>
                <button className="btn btn-primary" onClick={() => setActiveTab('users')}>
                  ➕ Add User
                </button>
                <button className="btn btn-primary" onClick={() => setActiveTab('vendors')}>
                  ➕ Register Vendor
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <AdminUserManagement
            users={users}
            onAddUser={handleAddUser}
            onEditUser={handleEditUser}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {activeTab === 'vendors' && (
          <AdminVendorManagement
            vendors={vendors}
            onAddVendor={handleAddVendor}
            onEditVendor={handleEditVendor}
            onDeleteVendor={handleDeleteVendor}
          />
        )}

        {activeTab === 'reports' && <AdminReportsAnalytics dashboardData={dashboardData} />}

        {activeTab === 'logs' && <AdminActivityLogs logs={logs} />}
      </main>
    </div>
  )
}
