import { useState } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts'
import { Download, TrendingUp } from 'lucide-react'

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#fa709a']

// ============= VENDOR REPORTS =============
export function VendorReports({ dashboardData = {} }) {
  const vendorRfqData = [
    { month: 'Jan', rfqs: 12, submitted: 11, accepted: 9 },
    { month: 'Feb', rfqs: 19, submitted: 18, accepted: 15 },
    { month: 'Mar', rfqs: 8, submitted: 8, accepted: 7 },
    { month: 'Apr', rfqs: 24, submitted: 22, accepted: 19 },
    { month: 'May', rfqs: 31, submitted: 29, accepted: 26 },
    { month: 'Jun', rfqs: 28, submitted: 26, accepted: 23 },
  ]

  const quotationStatusData = [
    { name: 'Submitted', value: 35, color: '#667eea' },
    { name: 'Accepted', value: 28, color: '#43e97b' },
    { name: 'Rejected', value: 12, color: '#f5576c' },
    { name: 'Pending', value: 18, color: '#ffa502' },
  ]

  const vendorPerformanceData = [
    { metric: 'Quote Rate', value: 92 },
    { metric: 'Acceptance Rate', value: 78 },
    { metric: 'On-time Delivery', value: 95 },
    { metric: 'Quality Score', value: 88 },
    { metric: 'Compliance', value: 91 },
  ]

  const poValueData = [
    { month: 'Jan', value: 45000 },
    { month: 'Feb', value: 72000 },
    { month: 'Mar', value: 38000 },
    { month: 'Apr', value: 91000 },
    { month: 'May', value: 125000 },
    { month: 'Jun', value: 118000 },
  ]

  return (
    <div className="reports-container">
      <div className="report-section">
        <h2>📊 RFQ Trends</h2>
        <p className="section-subtitle">RFQ invitations vs Submissions vs Acceptances</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={vendorRfqData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="rfqs" fill="#667eea" name="RFQs Received" />
            <Bar dataKey="submitted" fill="#764ba2" name="Quotations Submitted" />
            <Bar dataKey="accepted" fill="#43e97b" name="Orders Won" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="report-section">
        <h2>💰 PO Value Trend</h2>
        <p className="section-subtitle">Purchase order values over time</p>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={poValueData}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#667eea" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#667eea"
              fillOpacity={1}
              fill="url(#colorValue)"
              name="PO Value"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="report-grid">
        <div className="report-section">
          <h2>📈 Quotation Status</h2>
          <p className="section-subtitle">Current quotation status breakdown</p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={quotationStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {quotationStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="report-section">
          <h2>⭐ Performance Metrics</h2>
          <p className="section-subtitle">Your vendor performance score</p>
          <div className="metrics-list">
            {vendorPerformanceData.map((item) => (
              <div key={item.metric} className="metric-bar">
                <label>{item.metric}</label>
                <div className="bar-container">
                  <div className="bar-fill" style={{ width: `${item.value}%`, backgroundColor: '#667eea' }} />
                </div>
                <span className="metric-value">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="report-actions">
        <button className="btn btn-primary">
          <Download size={18} /> Download Report
        </button>
      </div>
    </div>
  )
}

// ============= PROCUREMENT OFFICER REPORTS =============
export function ProcurementReports({ dashboardData = {} }) {
  const rfqTrendData = [
    { month: 'Jan', created: 15, active: 12, completed: 8, cancelled: 2 },
    { month: 'Feb', created: 22, active: 18, completed: 12, cancelled: 3 },
    { month: 'Mar', created: 18, active: 14, completed: 10, cancelled: 2 },
    { month: 'Apr', created: 28, active: 22, completed: 18, cancelled: 4 },
    { month: 'May', created: 32, active: 24, completed: 22, cancelled: 3 },
    { month: 'Jun', created: 25, active: 20, completed: 18, cancelled: 2 },
  ]

  const vendorQuoteData = [
    { vendor: 'Acme Corp', quotes: 28, selected: 12, rate: 43 },
    { vendor: 'Tech Solutions', quotes: 35, selected: 18, rate: 51 },
    { vendor: 'Global Supplies', quotes: 22, selected: 9, rate: 41 },
    { vendor: 'Prime Industries', quotes: 31, selected: 14, rate: 45 },
    { vendor: 'Quality Vendors', quotes: 24, selected: 11, rate: 46 },
  ]

  const spendByVendorData = [
    { name: 'Acme Corp', value: 85000 },
    { name: 'Tech Solutions', value: 120000 },
    { name: 'Global Supplies', value: 56000 },
    { name: 'Prime Industries', value: 95000 },
    { name: 'Quality Vendors', value: 72000 },
    { name: 'Others', value: 92000 },
  ]

  const procurementCostData = [
    { month: 'Jan', rfqCost: 15000, processingCost: 8000, shippingCost: 12000 },
    { month: 'Feb', rfqCost: 22000, processingCost: 11000, shippingCost: 18000 },
    { month: 'Mar', rfqCost: 18000, processingCost: 9000, shippingCost: 14000 },
    { month: 'Apr', rfqCost: 28000, processingCost: 14000, shippingCost: 22000 },
    { month: 'May', rfqCost: 32000, processingCost: 16000, shippingCost: 25000 },
    { month: 'Jun', rfqCost: 25000, processingCost: 12000, shippingCost: 20000 },
  ]

  return (
    <div className="reports-container">
      <div className="report-section">
        <h2>📈 RFQ Status Trends</h2>
        <p className="section-subtitle">RFQ lifecycle overview</p>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={rfqTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="created" stroke="#667eea" strokeWidth={2} name="Created" />
            <Line type="monotone" dataKey="active" stroke="#764ba2" strokeWidth={2} name="Active" />
            <Line type="monotone" dataKey="completed" stroke="#43e97b" strokeWidth={2} name="Completed" />
            <Line type="monotone" dataKey="cancelled" stroke="#f5576c" strokeWidth={2} name="Cancelled" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="report-section">
        <h2>💰 Spend by Vendor</h2>
        <p className="section-subtitle">Total procurement spend distribution</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={spendByVendorData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={140} />
            <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
            <Bar dataKey="value" fill="#667eea" name="Spend" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="report-grid">
        <div className="report-section">
          <h2>📊 Vendor Quote Analysis</h2>
          <p className="section-subtitle">Quote submissions and selection rate</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={vendorQuoteData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="vendor" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="quotes" fill="#667eea" name="Quotes Submitted" />
              <Bar dataKey="selected" fill="#43e97b" name="Quotes Selected" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="report-section">
          <h2>💵 Procurement Costs</h2>
          <p className="section-subtitle">Breakdown of procurement-related costs</p>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={procurementCostData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
              <Legend />
              <Area type="monotone" dataKey="rfqCost" stackId="1" fill="#667eea" name="RFQ Processing" />
              <Area type="monotone" dataKey="processingCost" stackId="1" fill="#764ba2" name="Order Processing" />
              <Area type="monotone" dataKey="shippingCost" stackId="1" fill="#43e97b" name="Shipping" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="report-actions">
        <button className="btn btn-primary">
          <Download size={18} /> Export Report
        </button>
      </div>
    </div>
  )
}

// ============= MANAGER/APPROVER REPORTS =============
export function ManagerReports({ dashboardData = {} }) {
  const approvalTrendData = [
    { month: 'Jan', pending: 12, approved: 28, rejected: 4, avg_time: 2.3 },
    { month: 'Feb', pending: 15, approved: 35, rejected: 5, avg_time: 2.1 },
    { month: 'Mar', pending: 10, approved: 30, rejected: 3, avg_time: 2.5 },
    { month: 'Apr', pending: 18, approved: 42, rejected: 6, avg_time: 2.2 },
    { month: 'May', pending: 22, approved: 48, rejected: 7, avg_time: 2.0 },
    { month: 'Jun', pending: 16, approved: 40, rejected: 5, avg_time: 2.3 },
  ]

  const approvalValueData = [
    { month: 'Jan', approved: 280000, rejected: 45000, pending: 120000 },
    { month: 'Feb', approved: 350000, rejected: 62000, pending: 150000 },
    { month: 'Mar', approved: 320000, rejected: 48000, pending: 140000 },
    { month: 'Apr', approved: 420000, rejected: 75000, pending: 180000 },
    { month: 'May', approved: 480000, rejected: 85000, pending: 220000 },
    { month: 'Jun', approved: 400000, rejected: 65000, pending: 160000 },
  ]

  const approvalRateByAmountData = [
    { range: '< ₹50K', approved: 95, rejected: 5 },
    { range: '₹50K - ₹200K', approved: 87, rejected: 13 },
    { range: '₹200K - ₹500K', approved: 78, rejected: 22 },
    { range: '₹500K - ₹1M', approved: 65, rejected: 35 },
    { range: '> ₹1M', approved: 58, rejected: 42 },
  ]

  const approvalTimelineData = [
    { day: 'Mon', avgTime: 1.8 },
    { day: 'Tue', avgTime: 2.1 },
    { day: 'Wed', avgTime: 2.3 },
    { day: 'Thu', avgTime: 2.0 },
    { day: 'Fri', avgTime: 2.5 },
  ]

  return (
    <div className="reports-container">
      <div className="report-section">
        <h2>✅ Approval Trends</h2>
        <p className="section-subtitle">Monthly approval statistics</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={approvalTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="approved" fill="#43e97b" name="Approved" />
            <Bar dataKey="rejected" fill="#f5576c" name="Rejected" />
            <Bar dataKey="pending" fill="#ffa502" name="Pending" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="report-section">
        <h2>💰 Approval Value Analysis</h2>
        <p className="section-subtitle">Value of approvals by status</p>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={approvalValueData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => `₹${(value / 1000).toFixed(0)}K`} />
            <Legend />
            <Area type="monotone" dataKey="approved" stackId="1" fill="#43e97b" name="Approved Value" />
            <Area type="monotone" dataKey="rejected" stackId="1" fill="#f5576c" name="Rejected Value" />
            <Area type="monotone" dataKey="pending" stackId="1" fill="#ffa502" name="Pending Value" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="report-grid">
        <div className="report-section">
          <h2>📊 Approval Rate by Amount</h2>
          <p className="section-subtitle">Approval rate varies by purchase amount</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={approvalRateByAmountData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip formatter={(value) => `${value}%`} />
              <Legend />
              <Bar dataKey="approved" fill="#43e97b" name="Approved %" />
              <Bar dataKey="rejected" fill="#f5576c" name="Rejected %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="report-section">
          <h2>⏱️ Approval Time by Day</h2>
          <p className="section-subtitle">Average approval time (in days)</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={approvalTimelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip formatter={(value) => `${value} days`} />
              <Line
                type="monotone"
                dataKey="avgTime"
                stroke="#667eea"
                strokeWidth={2}
                dot={{ fill: '#667eea', r: 5 }}
                activeDot={{ r: 7 }}
                name="Avg Time"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="report-actions">
        <button className="btn btn-primary">
          <Download size={18} /> Download Report
        </button>
      </div>
    </div>
  )
}

// ============= ADMIN REPORTS =============
export function AdminReportsWithCharts({ dashboardData = {} }) {
  const systemOverviewData = [
    { metric: 'Total Vendors', current: 45, previous: 42, change: 7 },
    { metric: 'Total Users', current: 128, previous: 125, change: 2 },
    { metric: 'Active RFQs', current: 52, previous: 48, change: 8 },
    { metric: 'Completed RFQs', current: 287, previous: 275, change: 4 },
  ]

  const rfqActivityData = [
    { month: 'Jan', created: 18, completed: 12, cancelled: 2 },
    { month: 'Feb', created: 24, completed: 18, cancelled: 3 },
    { month: 'Mar', created: 20, completed: 15, cancelled: 2 },
    { month: 'Apr', created: 30, completed: 24, cancelled: 4 },
    { month: 'May', created: 35, completed: 28, cancelled: 3 },
    { month: 'Jun', created: 28, completed: 22, cancelled: 2 },
  ]

  const vendorCategoryData = [
    { name: 'IT Services', value: 12 },
    { name: 'Manufacturing', value: 18 },
    { name: 'Logistics', value: 8 },
    { name: 'Consulting', value: 5 },
    { name: 'Facilities', value: 2 },
  ]

  const userRoleDistributionData = [
    { name: 'Procurement Officers', value: 32 },
    { name: 'Vendors', value: 78 },
    { name: 'Managers', value: 12 },
    { name: 'Admins', value: 6 },
  ]

  const systemHealthData = [
    { metric: 'API Uptime', value: 99.8 },
    { metric: 'Avg Response', value: 245 },
    { metric: 'Error Rate', value: 0.2 },
    { metric: 'Active Sessions', value: 87 },
  ]

  return (
    <div className="reports-container">
      <div className="report-section">
        <h2>📊 RFQ Activity Timeline</h2>
        <p className="section-subtitle">System activity over the past 6 months</p>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={rfqActivityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="created" stroke="#667eea" strokeWidth={2} name="Created" />
            <Line type="monotone" dataKey="completed" stroke="#43e97b" strokeWidth={2} name="Completed" />
            <Line type="monotone" dataKey="cancelled" stroke="#f5576c" strokeWidth={2} name="Cancelled" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="report-grid">
        <div className="report-section">
          <h2>🏢 Vendor Distribution by Category</h2>
          <p className="section-subtitle">Total vendors by category</p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={vendorCategoryData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                {vendorCategoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="report-section">
          <h2>👥 User Role Distribution</h2>
          <p className="section-subtitle">System users by role</p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={userRoleDistributionData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                {userRoleDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="report-section">
        <h2>🎯 System Overview Metrics</h2>
        <p className="section-subtitle">Key performance indicators</p>
        <div className="metrics-grid">
          {systemOverviewData.map((item) => (
            <div key={item.metric} className="metric-card">
              <p className="metric-label">{item.metric}</p>
              <p className="metric-value">{item.current}</p>
              <p className="metric-compare">
                vs {item.previous} <span className={item.change >= 0 ? 'positive' : 'negative'}>
                  {item.change > 0 ? '↑' : '↓'} {Math.abs(item.change)}%
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="report-actions">
        <button className="btn btn-primary">
          <Download size={18} /> Export System Report
        </button>
      </div>
    </div>
  )
}
