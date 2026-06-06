import { useState } from 'react'
import { Inbox, Layers3, ShoppingCart, Bell, AlertCircle, CheckCircle2, BarChart3 } from 'lucide-react'
import { VendorReports } from './ReportsWithCharts'
import './ReportsWithCharts.css'

export function VendorDashboard({ role, dashboardData, rfqInvitations, quotations, purchaseOrders, logs }) {
  const [showReports, setShowReports] = useState(false)
  const metrics = [
    { icon: Inbox, label: 'RFQ Invitations', value: dashboardData?.rfq_invitations || 0 },
    { icon: Layers3, label: 'Submitted Quotes', value: dashboardData?.submitted_quotations || 0 },
    { icon: ShoppingCart, label: 'Purchase Orders', value: dashboardData?.purchase_orders || 0 },
    { icon: Bell, label: 'Recent Activity', value: logs?.length || 0 },
  ]

  return (
    <div className="page-section">
      <div className="page-header">
        <h2>Vendor Dashboard</h2>
        <p>Track your RFQ invitations, quotations, and purchase orders</p>
        <div className="header-actions">
          <button className={`tab-btn ${!showReports ? 'active' : ''}`} onClick={() => setShowReports(false)}>
            Dashboard
          </button>
          <button className={`tab-btn ${showReports ? 'active' : ''}`} onClick={() => setShowReports(true)}>
            <BarChart3 size={18} /> Reports & Analytics
          </button>
        </div>
      </div>

      {showReports ? (
        <VendorReports dashboardData={dashboardData} />
      ) : (
        <>
          {/* Metrics Cards */}
          <div className="metrics-grid">
        {metrics.map((metric) => (
          <div key={metric.label} className="metric-card">
            <metric.icon size={24} />
            <div>
              <p className="metric-label">{metric.label}</p>
              <p className="metric-value">{metric.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="section">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="btn btn-primary">View RFQ Invitations</button>
          <button className="btn btn-secondary">Submit Quotation</button>
          <button className="btn btn-secondary">Download PO</button>
        </div>
      </div>

      {/* RFQ Invitations */}
      <div className="section">
        <h3>Recent RFQ Invitations</h3>
        {rfqInvitations && rfqInvitations.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>RFQ Number</th>
                  <th>Title</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Quotation</th>
                </tr>
              </thead>
              <tbody>
                {rfqInvitations.slice(0, 5).map((rfq) => (
                  <tr key={rfq.rfq_id}>
                    <td>{rfq.rfq_number}</td>
                    <td>{rfq.rfq_title}</td>
                    <td>{new Date(rfq.deadline).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`status-badge ${rfq.rfq_status}`}>{rfq.rfq_status}</span>
                    </td>
                    <td>{rfq.quotation_submitted ? <CheckCircle2 size={18} className="text-success" /> : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No RFQ invitations yet</p>
        )}
      </div>

      {/* Submitted Quotations */}
      <div className="section">
        <h3>Your Submitted Quotations</h3>
        {quotations && quotations.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Quote Number</th>
                  <th>RFQ</th>
                  <th>Price</th>
                  <th>Tax</th>
                  <th>Total</th>
                  <th>Delivery</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {quotations.slice(0, 5).map((quote) => (
                  <tr key={quote.id}>
                    <td>{quote.quote_number}</td>
                    <td>{quote.rfq_number}</td>
                    <td>₹{Number(quote.price).toLocaleString('en-IN')}</td>
                    <td>{quote.tax_percent}%</td>
                    <td>₹{Number(quote.total).toLocaleString('en-IN')}</td>
                    <td>{quote.delivery_days} days</td>
                    <td>
                      <span className={`status-badge ${quote.status}`}>{quote.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No quotations submitted yet</p>
        )}
      </div>

      {/* Recent Activity */}
      <div className="section">
        <h3>Recent Activity</h3>
        {logs && logs.length > 0 ? (
          <div className="activity-list">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="activity-item">
                <div className="activity-icon">
                  {log.action === 'submit' && <CheckCircle2 size={18} />}
                  {log.action === 'update' && <AlertCircle size={18} />}
                  {log.action === 'request' && <Layers3 size={18} />}
                </div>
                <div>
                  <p className="activity-message">{log.message}</p>
                  <p className="activity-time">{new Date(log.created_at).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No recent activity</p>
        )}
      </div>
        </>
      )}
    </div>
  )
}
