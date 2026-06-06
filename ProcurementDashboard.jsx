import { useState } from 'react'
import { Inbox, ClipboardCheck, ShoppingCart, FileText, TrendingUp, BarChart3 } from 'lucide-react'
import { ProcurementReports } from './ReportsWithCharts'
import './ReportsWithCharts.css'

export function ProcurementDashboard({ dashboardData, activeRFQs, pendingApprovals, purchaseOrders, invoices, totalSpend }) {
  const [showReports, setShowReports] = useState(false)
  const metrics = [
    { icon: Inbox, label: 'Active RFQs', value: dashboardData?.active_rfqs || 0 },
    { icon: ClipboardCheck, label: 'Pending Approvals', value: dashboardData?.pending_approvals || 0 },
    { icon: ShoppingCart, label: 'Purchase Orders', value: dashboardData?.purchase_orders || 0 },
    { icon: FileText, label: 'Invoices', value: dashboardData?.recent_invoices || 0 },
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
        <h2>Procurement Officer Dashboard</h2>
        <p>Manage RFQs, quotations, approvals, and purchase orders</p>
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
        <ProcurementReports dashboardData={dashboardData} />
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

      {/* Spend Summary */}
      <div className="spend-summary">
        <TrendingUp size={24} />
        <div>
          <p className="label">Total Procurement Spend</p>
          <p className="value">{currency(totalSpend || 0)}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="btn btn-primary">Create RFQ</button>
          <button className="btn btn-secondary">Register Vendor</button>
          <button className="btn btn-secondary">Compare Quotes</button>
          <button className="btn btn-secondary">Generate Invoice</button>
        </div>
      </div>

      {/* Active RFQs */}
      <div className="section">
        <h3>Active RFQs</h3>
        {activeRFQs && activeRFQs.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>RFQ Number</th>
                  <th>Title</th>
                  <th>Quantity</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Quotations</th>
                </tr>
              </thead>
              <tbody>
                {activeRFQs.slice(0, 5).map((rfq) => (
                  <tr key={rfq.id}>
                    <td>{rfq.rfq_number}</td>
                    <td>{rfq.title}</td>
                    <td>{rfq.quantity}</td>
                    <td>{new Date(rfq.deadline).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`status-badge ${rfq.status}`}>{rfq.status}</span>
                    </td>
                    <td>View</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No active RFQs</p>
        )}
      </div>

      {/* Pending Approvals */}
      <div className="section">
        <h3>Pending Approvals</h3>
        {pendingApprovals && pendingApprovals.length > 0 ? (
          <div className="approval-list">
            {pendingApprovals.slice(0, 5).map((approval) => (
              <div key={approval.id} className="approval-card">
                <div className="approval-header">
                  <h4>{approval.rfq_title}</h4>
                  <span className="badge">Pending</span>
                </div>
                <div className="approval-details">
                  <p>
                    <strong>Quote:</strong> {approval.quote_number}
                  </p>
                  <p>
                    <strong>Vendor:</strong> {approval.vendor_name}
                  </p>
                  <p>
                    <strong>Price:</strong> ₹{Number(approval.price).toLocaleString('en-IN')}
                  </p>
                  <p>
                    <strong>Delivery:</strong> {approval.delivery_days} days
                  </p>
                </div>
                <div className="approval-actions">
                  <button className="btn btn-sm btn-success">Approve</button>
                  <button className="btn btn-sm btn-danger">Reject</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No pending approvals</p>
        )}
      </div>

      {/* Recent Invoices */}
      <div className="section">
        <h3>Recent Invoices</h3>
        {invoices && invoices.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>PO Number</th>
                  <th>Subtotal</th>
                  <th>Tax</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.slice(0, 5).map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.invoice_number}</td>
                    <td>{invoice.po_number}</td>
                    <td>₹{Number(invoice.subtotal).toLocaleString('en-IN')}</td>
                    <td>₹{Number(invoice.tax_amount).toLocaleString('en-IN')}</td>
                    <td>₹{Number(invoice.total).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`status-badge ${invoice.status}`}>{invoice.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No invoices yet</p>
        )}
      </div>
        </>
      )}
    </div>
  )
}
