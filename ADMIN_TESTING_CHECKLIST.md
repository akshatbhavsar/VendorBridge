# 🧪 Admin Features Testing Checklist

## Pre-Testing Setup

- [ ] Backend running on `localhost:8000`
- [ ] Frontend running on `localhost:5173`
- [ ] Both services started without errors
- [ ] Browser DevTools console open (F12)

---

## 🔐 Admin Login Flow

### Admin Portal Access

- [ ] Navigate to `http://localhost:5173/vendorbridge-admin-2026`
- [ ] See "Administrator Portal" page with login form
- [ ] Form has Email and Password fields
- [ ] Security message displayed

### Login Credentials

Use these credentials to test:
```
Email:    Admin
Password: Admin@123
```

- [ ] Enter email: "Admin"
- [ ] Enter password: "Admin@123"
- [ ] Click "Sign in" button
- [ ] Button shows "Verifying..." state
- [ ] After login, see admin dashboard (not error message)

---

## 📊 Dashboard Overview Tab

### Overview Cards

- [ ] See 4 metric cards:
  - [ ] 👥 Total Users (shows number)
  - [ ] 🏢 Total Vendors (shows number)
  - [ ] 📋 Active RFQs (shows number)
  - [ ] 💰 Total Spend (shows currency value)

### Quick Stats Section

- [ ] See "System Status" box
  - [ ] Shows "Active Vendors" count
  - [ ] Shows "Total Users" count
- [ ] See "Quick Actions" box
  - [ ] "➕ Add User" button
  - [ ] "➕ Register Vendor" button
- [ ] Buttons clickable (navigate to respective tabs)

### Tab Navigation

- [ ] Sidebar visible on left
- [ ] 5 navigation items visible:
  - [ ] Dashboard (active/highlighted)
  - [ ] User Management
  - [ ] Vendor Management
  - [ ] Reports & Analytics
  - [ ] Activity Logs

---

## 👥 User Management Tab

### User List Display

- [ ] See table with columns:
  - [ ] Name
  - [ ] Email
  - [ ] Role
  - [ ] Status
  - [ ] Actions

- [ ] Each row has:
  - [ ] Edit button (pencil icon)
  - [ ] Delete button (trash icon)

### Add User Form

- [ ] Click "Add User" or "➕ Add User" button
- [ ] Modal form appears with:
  - [ ] Name input field
  - [ ] Email input field
  - [ ] Password input field
  - [ ] Role dropdown (Procurement Officer, Vendor, Manager)
  - [ ] Cancel button
  - [ ] Submit button

### Add User Workflow

- [ ] Fill name: "John Doe"
- [ ] Fill email: "john.doe@test.com"
- [ ] Fill password: "Test@1234"
- [ ] Select role: "Procurement Officer"
- [ ] Click Submit
- [ ] Modal closes
- [ ] Success message appears: "User added successfully"
- [ ] New user appears in table

### Edit User Workflow

- [ ] Click Edit (pencil) on any user
- [ ] Modal opens with current data
- [ ] Form fields are pre-filled
- [ ] Modal title shows "Edit User"
- [ ] Modify name: "Jane Doe"
- [ ] Click Submit
- [ ] Success message: "User updated successfully"
- [ ] Table updates with new name

### Delete User Workflow

- [ ] Click Delete (trash) on any user
- [ ] User removed from table
- [ ] Success message appears

### Form Validation

- [ ] Leave Name empty, try submit → Error message
- [ ] Leave Email empty, try submit → Error message
- [ ] Enter invalid email, try submit → Error message
- [ ] Leave Role empty, try submit → Error message

---

## 🏢 Vendor Management Tab

### Vendor List Display

- [ ] See vendor statistics:
  - [ ] Total Vendors
  - [ ] Active Vendors
  - [ ] Inactive Vendors

- [ ] See vendor table with columns:
  - [ ] Vendor Name
  - [ ] Category
  - [ ] GST Number
  - [ ] Contact Name
  - [ ] Status
  - [ ] Rating
  - [ ] Actions

### Add Vendor Form

- [ ] Click "Add Vendor" or "➕ Register Vendor" button
- [ ] Modal form appears with fields:
  - [ ] Vendor Name
  - [ ] Category (dropdown)
  - [ ] GST Number
  - [ ] Contact Name
  - [ ] Email
  - [ ] Phone
  - [ ] Status (Active/Inactive/Under Review/Blocked)
  - [ ] Rating (0-5)

### Add Vendor Workflow

- [ ] Fill Vendor Name: "Tech Solutions Inc"
- [ ] Select Category: "IT Services"
- [ ] Fill GST: "22AABCU9603R1Z5"
- [ ] Fill Contact: "Raj Kumar"
- [ ] Fill Email: "raj@techsolutions.com"
- [ ] Fill Phone: "9876543210"
- [ ] Select Status: "Active"
- [ ] Set Rating: "4.5"
- [ ] Click Submit
- [ ] Success message: "Vendor added successfully"
- [ ] Vendor appears in table
- [ ] Statistics update

### Edit Vendor Workflow

- [ ] Click Edit on any vendor
- [ ] Modal opens with data
- [ ] Update any field: Rating to "5"
- [ ] Click Submit
- [ ] Success message: "Vendor updated successfully"
- [ ] Table updates

### Delete Vendor Workflow

- [ ] Click Delete on vendor
- [ ] Vendor removed from list
- [ ] Statistics update

---

## 📈 Reports & Analytics Tab

### Overview Report

- [ ] Click "Reports & Analytics" tab
- [ ] See "Overview" tab is active
- [ ] View metrics:
  - [ ] Total Vendors (card)
  - [ ] Total Users (card)
  - [ ] Active RFQs (card)
  - [ ] Total Spend (card)

### Procurement Stats Tab

- [ ] Click "Procurement Stats" tab
- [ ] See statistics:
  - [ ] Total RFQs
  - [ ] Active RFQs
  - [ ] Completed RFQs
  - [ ] Average Quote Time
  - [ ] Total Spend

### Vendor Performance Tab

- [ ] Click "Vendor Performance" tab
- [ ] See vendor list with:
  - [ ] Vendor name
  - [ ] Category
  - [ ] RFQ count
  - [ ] Win rate percentage
  - [ ] Average rating

### Export Buttons

- [ ] See "Export as PDF" button
- [ ] See "Export as Excel" button
- [ ] (Buttons ready for backend implementation)

---

## 📋 Activity Logs Tab

### Activity Log Display

- [ ] See activity log list
- [ ] Each log entry shows:
  - [ ] Action icon (create/edit/delete)
  - [ ] Action message
  - [ ] Entity type (badge)
  - [ ] Timestamp

### Filter Buttons

- [ ] See filter buttons:
  - [ ] "All" (default selected)
  - [ ] "Created"
  - [ ] "Updated"
  - [ ] "Deleted"

### Filter Functionality

- [ ] Click "Created" filter
- [ ] List shows only create actions
- [ ] Click "Updated" filter
- [ ] List shows only update actions
- [ ] Click "Deleted" filter
- [ ] List shows only delete actions
- [ ] Click "All" filter
- [ ] List shows all activities

---

## 🎨 UI/UX Testing

### Responsiveness

- [ ] **Desktop (1024px+)**
  - [ ] Sidebar visible on left
  - [ ] Main content takes up remaining space
  - [ ] All buttons/forms visible

- [ ] **Tablet (768px-1023px)**
  - [ ] Layout adjusts properly
  - [ ] Sidebar may collapse
  - [ ] Forms still functional

- [ ] **Mobile (320px-767px)**
  - [ ] Navigation converts to horizontal menu
  - [ ] Forms stack vertically
  - [ ] All buttons clickable
  - [ ] Modal still usable

### Color & Theme

- [ ] Purple gradient sidebar
- [ ] White content area
- [ ] Blue buttons for primary actions
- [ ] Red buttons for delete
- [ ] Green success messages
- [ ] Red error messages
- [ ] All colors accessible

### Interactions

- [ ] Hover effects on buttons
- [ ] Form inputs highlight on focus
- [ ] Modal can be closed
- [ ] Alerts auto-dismiss after 3-5 seconds
- [ ] Loading states show feedback
- [ ] Disabled states visible

---

## 🔄 Data Flow Testing

### Add → Display

- [ ] Add new user
- [ ] User appears in User Management list
- [ ] User count increases in Overview

### Edit → Update

- [ ] Edit vendor rating
- [ ] Vendor details update in list
- [ ] Vendor Performance shows new rating

### Delete → Remove

- [ ] Delete user
- [ ] User disappears from list
- [ ] User count decreases
- [ ] Activity log shows delete action

---

## ⚠️ Error Handling

### Network Errors

- [ ] Stop backend server
- [ ] Try to load data
- [ ] See error message
- [ ] Error message is helpful

### Validation Errors

- [ ] Try to add user without email
- [ ] See validation error
- [ ] Form doesn't submit

### Authentication Errors

- [ ] Logout (Sign out button)
- [ ] Redirect to login page
- [ ] Session cleared

---

## 🔐 Security Checks

### Admin Access

- [ ] Only `/vendorbridge-admin-2026` path shows admin
- [ ] Direct URL bypass doesn't work
- [ ] Must authenticate to see dashboard
- [ ] Logout clears session

### Data Privacy

- [ ] Passwords not visible in forms
- [ ] No sensitive data in URLs
- [ ] API calls use bearer token
- [ ] CORS configured properly

---

## 📱 Mobile Testing

### Portrait Mode (320px)

- [ ] Sidebar converts to navigation
- [ ] Tables horizontal-scroll if needed
- [ ] Forms are single column
- [ ] Buttons full-width

### Landscape Mode (480px)

- [ ] Layout adjusts
- [ ] All content accessible
- [ ] No horizontal overflow
- [ ] Touch targets large enough

---

## 🚀 Performance Testing

### Load Times

- [ ] Dashboard loads < 2 seconds
- [ ] Tables render smoothly
- [ ] Modals appear instantly
- [ ] Buttons respond immediately

### Large Data Sets

- [ ] 100+ users don't crash
- [ ] 100+ vendors load fine
- [ ] Scrolling smooth
- [ ] Search filters work

---

## 🔗 API Integration Verification

### Network Requests

Open DevTools → Network tab, then:

- [ ] **Add User**
  - [ ] POST request to `/api/v1/auth/signup`
  - [ ] Status: 200-201
  - [ ] Response contains user ID

- [ ] **Update User**
  - [ ] PATCH request to `/api/v1/admin/users/{id}`
  - [ ] Status: 200
  - [ ] Response shows updated user

- [ ] **Delete User**
  - [ ] POST request to `/api/v1/admin/users/{id}/deactivate`
  - [ ] Status: 200

- [ ] **Add Vendor**
  - [ ] POST request to `/api/v1/vendors`
  - [ ] Status: 200-201
  - [ ] Response contains vendor ID

- [ ] **Load Dashboard**
  - [ ] GET request to `/api/v1/dashboard/role-specific`
  - [ ] Status: 200
  - [ ] Contains metrics data

---

## ✅ Final Checklist

- [ ] All forms work without errors
- [ ] All buttons are clickable
- [ ] All tabs switch correctly
- [ ] Data persists after refresh
- [ ] Errors display gracefully
- [ ] Mobile view works
- [ ] API calls succeed
- [ ] UI matches design
- [ ] Navigation intuitive
- [ ] Performance acceptable

---

## 🎯 Success Criteria

✅ **Admin can:**
1. Login securely
2. View system dashboard
3. Add/Edit/Delete users
4. Add/Edit/Delete vendors
5. View reports and analytics
6. Track activity logs
7. Switch between tabs
8. See real data from API
9. Get success/error feedback
10. Logout securely

---

**Testing Complete When:** All checkboxes are marked ✓

**Common Issues & Fixes:**

| Issue | Solution |
|-------|----------|
| API returns 401 | Check JWT token validity |
| Modal won't close | Clear browser cache |
| Styles look wrong | Hard refresh (Ctrl+Shift+R) |
| Tables empty | Verify backend is running |
| Forms not submitting | Check DevTools console for errors |

---

**Report Issues:**
- Screenshot the error
- Note the steps to reproduce
- Check browser console (F12)
- Include API response details

