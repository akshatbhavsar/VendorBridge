# Role-Wise Features Integration Guide

## Overview
This guide explains how to integrate the new role-specific dashboard and management components into the existing App.jsx application.

## New Components Created

### Dashboard Components
1. **VendorDashboard** (`src/components/VendorDashboard.jsx`)
   - Shows RFQ invitations, submitted quotations, and purchase orders
   - Displays recent activity timeline
   - Quick action buttons for viewing invitations and submitting quotations

2. **ProcurementDashboard** (`src/components/ProcurementDashboard.jsx`)
   - Shows active RFQs, pending approvals, and purchase orders
   - Displays total procurement spend
   - Lists pending approvals with vendor information

3. **ManagerDashboard** (`src/components/ManagerDashboard.jsx`)
   - Shows pending approval requests with details
   - Displays approval history
   - Shows workflow overview with approval statistics

4. **AdminDashboard** (`src/components/AdminDashboard.jsx`)
   - Shows total vendors, users, and active RFQs
   - Displays procurement spending summary
   - Lists vendors and users with management options

### Management Components
1. **RFQManagement** (`src/components/ManagementPages.jsx`)
   - Create, edit, and cancel RFQs
   - View all RFQs with status tracking

2. **QuotationManagement** (`src/components/ManagementPages.jsx`)
   - Submit quotations for vendors
   - View and compare quotations for procurement officers

3. **POAndInvoiceManagement** (`src/components/ManagementPages.jsx`)
   - Manage purchase orders and invoices
   - Print, email, and download documents

4. **UserManagement** (`src/components/AdminPages.jsx`)
   - Add, edit, and deactivate users
   - Assign roles to users

5. **VendorManagement** (`src/components/AdminPages.jsx`)
   - Register and manage vendors
   - Activate/deactivate vendors
   - View vendor statistics

6. **ReportsAndAnalytics** (`src/components/AdminPages.jsx`)
   - Procurement statistics
   - Vendor performance analysis
   - Monthly trends and export options

## Integration Steps

### 1. Import New Components in App.jsx

Add these imports at the top of src/App.jsx:

```javascript
import { VendorDashboard } from './components/VendorDashboard'
import { ProcurementDashboard } from './components/ProcurementDashboard'
import { ManagerDashboard } from './components/ManagerDashboard'
import { AdminDashboard } from './components/AdminDashboard'
import { RFQManagement, QuotationManagement, POAndInvoiceManagement } from './components/ManagementPages'
import { UserManagement, VendorManagement, ReportsAndAnalytics } from './components/AdminPages'
```

### 2. Update State Management

Add state for role-specific data:

```javascript
const [roleSpecificData, setRoleSpecificData] = useState({
  vendorDashboard: null,
  procurementDashboard: null,
  managerDashboard: null,
  adminDashboard: null,
  rfqInvitations: [],
  vendorQuotations: [],
  vendorPurchaseOrders: [],
  managerPendingApprovals: [],
  managerApprovalHistory: [],
  users: [],
  vendors: [],
})
```

### 3. Add API Fetch Functions

Add these fetch functions to load role-specific data:

```javascript
async function fetchRoleSpecificData() {
  if (!session?.user) return
  
  try {
    const headers = { Authorization: `Bearer ${session.access_token}` }
    
    if (session.user.role === 'vendor') {
      const [dashboardRes, invitationsRes, quotationsRes, posRes] = await Promise.all([
        fetch(`${API_BASE_URL}/dashboard/role-specific`, { headers }),
        fetch(`${API_BASE_URL}/vendor/rfq-invitations`, { headers }),
        fetch(`${API_BASE_URL}/vendor/quotations`, { headers }),
        fetch(`${API_BASE_URL}/vendor/purchase-orders`, { headers }),
      ])
      
      const [dashboard, invitations, quotations, pos] = await Promise.all([
        dashboardRes.json(),
        invitationsRes.json(),
        quotationsRes.json(),
        posRes.json(),
      ])
      
      setRoleSpecificData((current) => ({
        ...current,
        vendorDashboard: dashboard,
        rfqInvitations: invitations,
        vendorQuotations: quotations,
        vendorPurchaseOrders: pos,
      }))
    }
    
    if (session.user.role === 'procurement_officer') {
      const dashboardRes = await fetch(`${API_BASE_URL}/dashboard/role-specific`, { headers })
      const dashboard = await dashboardRes.json()
      setRoleSpecificData((current) => ({
        ...current,
        procurementDashboard: dashboard,
      }))
    }
    
    if (session.user.role === 'manager') {
      const [pendingRes, historyRes] = await Promise.all([
        fetch(`${API_BASE_URL}/manager/pending-approvals`, { headers }),
        fetch(`${API_BASE_URL}/manager/approval-history`, { headers }),
      ])
      
      const [pending, history] = await Promise.all([
        pendingRes.json(),
        historyRes.json(),
      ])
      
      setRoleSpecificData((current) => ({
        ...current,
        managerPendingApprovals: pending,
        managerApprovalHistory: history,
      }))
    }
    
    if (session.user.role === 'admin') {
      const [dashboardRes, usersRes, vendorsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/dashboard/role-specific`, { headers }),
        fetch(`${API_BASE_URL}/admin/users`, { headers }),
        fetch(`${API_BASE_URL}/vendors`, { headers }),
      ])
      
      const [dashboard, users, vendors] = await Promise.all([
        dashboardRes.json(),
        usersRes.json(),
        vendorsRes.json(),
      ])
      
      setRoleSpecificData((current) => ({
        ...current,
        adminDashboard: dashboard,
        users,
        vendors,
      }))
    }
  } catch (error) {
    console.error('Error fetching role-specific data:', error)
    setWorkspaceError('Failed to load role-specific data')
  }
}
```

### 4. Update Dashboard Section Rendering

Replace the existing dashboard rendering with role-specific dashboards:

```javascript
{active === 'dashboard' && (
  <>
    {session?.user?.role === 'vendor' && (
      <VendorDashboard
        role={session.user.role}
        dashboardData={roleSpecificData.vendorDashboard}
        rfqInvitations={roleSpecificData.rfqInvitations}
        quotations={roleSpecificData.vendorQuotations}
        purchaseOrders={roleSpecificData.vendorPurchaseOrders}
        logs={workspaceData.activity}
      />
    )}
    {session?.user?.role === 'procurement_officer' && (
      <ProcurementDashboard
        dashboardData={roleSpecificData.procurementDashboard}
        activeRFQs={workspaceData.rfqs}
        pendingApprovals={workspaceData.approvals}
        purchaseOrders={workspaceData.purchaseOrders}
        invoices={workspaceData.invoices}
        totalSpend={totalSpend}
      />
    )}
    {session?.user?.role === 'manager' && (
      <ManagerDashboard
        dashboardData={roleSpecificData.managerDashboard}
        pendingApprovals={roleSpecificData.managerPendingApprovals}
        approvalHistory={roleSpecificData.managerApprovalHistory}
      />
    )}
    {session?.user?.role === 'admin' && (
      <AdminDashboard
        dashboardData={roleSpecificData.adminDashboard}
        vendors={roleSpecificData.vendors}
        users={roleSpecificData.users}
        totalSpend={roleSpecificData.adminDashboard?.total_spend}
      />
    )}
  </>
)}
```

### 5. Update Quotations Section

```javascript
{active === 'quotations' && (
  <QuotationManagement
    quotations={workspaceData.quotations}
    vendorById={vendorById}
    userRole={session?.user?.role}
    onSelectQuote={handleSelectQuote}
    onResubmitQuote={handleResubmitQuote}
  />
)}
```

### 6. Update Documents Section

```javascript
{active === 'documents' && (
  <POAndInvoiceManagement
    purchaseOrders={workspaceData.purchaseOrders}
    invoices={workspaceData.invoices}
    userRole={session?.user?.role}
    onPrint={handleInvoicePrint}
    onEmail={handleInvoiceEmail}
    onDownload={handleDownloadInvoice}
  />
)}
```

### 7. Add Admin-Specific Sections

Add these new sections to the main rendering:

```javascript
{active === 'users' && session?.user?.role === 'admin' && (
  <UserManagement
    users={roleSpecificData.users}
    onAddUser={() => setShowUserForm(true)}
    onEditUser={(user) => setEditingUser(user)}
    onDeactivateUser={handleDeactivateUser}
    onActivateUser={handleActivateUser}
  />
)}

{active === 'vendor-management' && session?.user?.role === 'admin' && (
  <VendorManagement
    vendors={roleSpecificData.vendors}
    onAddVendor={() => setShowVendorForm(true)}
    onEditVendor={(vendor) => setEditingVendor(vendor)}
    onActivateVendor={handleActivateVendor}
    onDeactivateVendor={handleDeactivateVendor}
  />
)}
```

### 8. Update Navigation Items

The existing roleNavItems should already include the necessary navigation items. If not, update them:

```javascript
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
    { id: 'users', label: 'Users', icon: Users },
    { id: 'documents', label: 'PO & Invoices', icon: FileCheck2 },
    { id: 'activity', label: 'Activity', icon: Bell },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ],
}
```

## Features Included

### Vendor Role
- ✅ Dashboard with RFQ invitations, quotations, and POs
- ✅ View RFQ details
- ✅ Submit quotations
- ✅ Edit/resubmit quotations
- ✅ View quotation status
- ✅ Download POs
- ✅ Activity logs

### Procurement Officer Role
- ✅ Dashboard with RFQs, approvals, POs, invoices
- ✅ Create RFQs
- ✅ Edit RFQs
- ✅ Cancel RFQs
- ✅ Compare quotations
- ✅ Send for approval
- ✅ Manage vendors
- ✅ Generate/manage invoices
- ✅ Email/print invoices

### Manager / Approver Role
- ✅ Dashboard with pending/approved/rejected requests
- ✅ View pending approvals
- ✅ Approve/reject requests
- ✅ Add approval remarks
- ✅ View approval history
- ✅ Workflow overview

### Admin Role
- ✅ Dashboard with vendor/user counts, RFQs, spend
- ✅ User management (add, edit, deactivate)
- ✅ Vendor management (register, edit, activate/deactivate)
- ✅ View reports and analytics
- ✅ System audit logs

## Next Steps

1. Copy the component files to your project's src/components directory
2. Update your App.jsx with the imports and integration code
3. Update CSS styling to match your design system
4. Test each role's features thoroughly
5. Add error handling and validation as needed
6. Implement the remaining backend endpoints as per the API documentation
7. Add real-time notifications for status updates
