import { useState } from 'react'
import { ClipboardCheck, CheckCircle2, XCircle, History, BarChart3 } from 'lucide-react'
import { ManagerReports } from './ReportsWithCharts'
import './ReportsWithCharts.css'

export function ManagerDashboard({ dashboardData, pendingApprovals, approvalHistory }) {
  const [showReports, setShowReports] = useState(false)
  const metrics = [
    { icon: ClipboardCheck, label: 'Pending Approvals', value: dashboardData?.pending_approvals || 0 },
    { icon: CheckCircle2, label: 'Approved Requests', value: dashboardData?.approved_requests || 0 },
    { icon: XCircle, label: 'Rejected Requests', value: dashboardData?.rejected_requests || 0 },
  ]

  return (
    <div className="page-section">
      <div className="page-header">
        <h2>Manager / Approver Dashboard</h2>
        <p>Review and manage procurement approval requests</p>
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
        <ManagerReports dashboardData={dashboardData} />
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

      {/* Pending Approvals */}
      <div className="section">
        <h3>Pending Approval Requests</h3>
        {pendingApprovals && pendingApprovals.length > 0 ? (
          <div className="approval-requests">
            {pendingApprovals.map((approval) => (
              <div key={approval.id} className="approval-request-card">
                <div className="request-header">
                  <div>
                    <h4>{approval.rfq_title}</h4>
                    <p className="rfq-number">RFQ: {approval.rfq_number}</p>
                  </div>
                  <span className="badge badge-warning">Pending Decision</span>
                </div>

                <div className="vendor-info">
                  <h5>Vendor Information</h5>
                  <p>
                    <strong>{approval.vendor_name}</strong>
                  </p>
                  <p className="vendor-rating">⭐ Rating: {approval.vendor_rating}/5</p>
                </div>

                <div className="quotation-details">
                  <div className="detail-row">
                    <span>Quote Number:</span>
                    <strong>{approval.quote_number}</strong>
                  </div>
                  <div className="detail-row">
                    <span>Price:</span>
                    <strong>₹{Number(approval.price).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="detail-row">
                    <span>Delivery Timeline:</span>
                    <strong>{approval.delivery_days} days</strong>
                  </div>
                  <div className="detail-row">
                    <span>Request Date:</span>
                    <strong>{new Date(approval.created_at).toLocaleDateString('en-IN')}</strong>
                  </div>
                </div>

                <div className="approval-form">
                  <textarea placeholder="Add approval remarks / comments..." rows="3" className="remarks-textarea"></textarea>
                  <div className="action-buttons">
                    <button className="btn btn-success">Approve</button>
                    <button className="btn btn-danger">Reject</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No pending approvals</p>
        )}
      </div>

      {/* Approval History */}
      <div className="section">
        <h3>Approval History</h3>
        {approvalHistory && approvalHistory.length > 0 ? (
          <div className="approval-history">
            {approvalHistory.map((item) => (
              <div key={item.id} className="history-item">
                <div className="history-icon">
                  {item.status === 'approved' && <CheckCircle2 size={20} className="text-success" />}
                  {item.status === 'rejected' && <XCircle size={20} className="text-danger" />}
                </div>
                <div className="history-details">
                  <div>
                    <p className="history-title">
                      {item.rfq_number} - {item.quote_number}
                    </p>
                    <p className="history-remark">{item.remarks}</p>
                  </div>
                  <span className={`status-badge ${item.status}`}>{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No approval history yet</p>
        )}
      </div>

      {/* Workflow Overview */}
      <div className="section">
        <h3>Approval Workflow Overview</h3>
        <div className="workflow-stats">
          <div className="stat">
            <p className="stat-value">{dashboardData?.pending_approvals || 0}</p>
            <p className="stat-label">Pending</p>
          </div>
          <div className="stat">
            <p className="stat-value">{dashboardData?.approved_requests || 0}</p>
            <p className="stat-label">Approved</p>
          </div>
          <div className="stat">
            <p className="stat-value">{dashboardData?.rejected_requests || 0}</p>
            <p className="stat-label">Rejected</p>
          </div>
          <div className="stat">
            <p className="stat-value">
              {(
                ((dashboardData?.approved_requests || 0) /
                  ((dashboardData?.approved_requests || 0) +
                    (dashboardData?.rejected_requests || 0) +
                    (dashboardData?.pending_approvals || 0) || 1)) *
                100
              ).toFixed(1)}
              %
            </p>
            <p className="stat-label">Approval Rate</p>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  )
}
