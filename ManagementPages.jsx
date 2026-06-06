import { Plus, Edit2, Trash2, Download, Mail, Printer } from 'lucide-react'

export function RFQManagement({ rfqs, vendors, onCreateRFQ, onEditRFQ, onCancelRFQ, userRole }) {
  const canEdit = ['procurement_officer', 'admin'].includes(userRole)

  return (
    <div className="page-section">
      <div className="page-header">
        <h2>RFQ Management</h2>
        <p>Create, manage, and track Request for Quotations</p>
      </div>

      {canEdit && (
        <div className="section">
          <button className="btn btn-primary" onClick={onCreateRFQ}>
            <Plus size={18} /> Create New RFQ
          </button>
        </div>
      )}

      <div className="section">
        <h3>All RFQs</h3>
        {rfqs && rfqs.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>RFQ Number</th>
                  <th>Title</th>
                  <th>Quantity</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Created</th>
                  {canEdit && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {rfqs.map((rfq) => (
                  <tr key={rfq.id}>
                    <td>{rfq.rfq_number}</td>
                    <td>{rfq.title}</td>
                    <td>{rfq.quantity}</td>
                    <td>{new Date(rfq.deadline).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`status-badge ${rfq.status}`}>{rfq.status}</span>
                    </td>
                    <td>{new Date(rfq.created_at).toLocaleDateString('en-IN')}</td>
                    {canEdit && (
                      <td>
                        {rfq.status === 'draft' && (
                          <>
                            <button className="btn-link" onClick={() => onEditRFQ(rfq)}>
                              <Edit2 size={16} />
                            </button>{' '}
                            |{' '}
                          </>
                        )}
                        {['draft', 'active'].includes(rfq.status) && (
                          <button className="btn-link text-danger" onClick={() => onCancelRFQ(rfq.id)}>
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No RFQs found</p>
        )}
      </div>
    </div>
  )
}

export function QuotationManagement({ quotations, vendorById, userRole, onSelectQuote, onResubmitQuote }) {
  const isProcurementOfficer = userRole === 'procurement_officer'

  return (
    <div className="page-section">
      <div className="page-header">
        <h2>Quotation Management</h2>
        <p>Manage and compare vendor quotations</p>
      </div>

      <div className="section">
        <h3>All Quotations</h3>
        {quotations && quotations.length > 0 ? (
          <div className="quotation-cards">
            {quotations.map((quote) => (
              <div key={quote.id} className="quotation-card">
                <div className="quote-header">
                  <div>
                    <h4>{quote.quote_number}</h4>
                    <p className="vendor-name">{vendorById?.[quote.vendor_id]?.name || 'Unknown Vendor'}</p>
                  </div>
                  <span className={`status-badge ${quote.status}`}>{quote.status}</span>
                </div>

                <div className="quote-details">
                  <div className="detail-group">
                    <span className="label">Price</span>
                    <p className="value">₹{Number(quote.price).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="detail-group">
                    <span className="label">Tax</span>
                    <p className="value">{quote.tax_percent}%</p>
                  </div>
                  <div className="detail-group">
                    <span className="label">Total</span>
                    <p className="value">₹{(Number(quote.price) * (1 + Number(quote.tax_percent) / 100)).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="detail-group">
                    <span className="label">Delivery</span>
                    <p className="value">{quote.delivery_days} days</p>
                  </div>
                </div>

                {quote.notes && (
                  <div className="quote-notes">
                    <p className="label">Notes:</p>
                    <p>{quote.notes}</p>
                  </div>
                )}

                <div className="quote-actions">
                  {isProcurementOfficer && quote.status === 'submitted' && (
                    <button className="btn btn-sm btn-success" onClick={() => onSelectQuote(quote.id)}>
                      Select for Approval
                    </button>
                  )}
                  {userRole === 'vendor' && quote.status === 'draft' && (
                    <>
                      <button className="btn btn-sm btn-primary" onClick={() => onResubmitQuote(quote.id)}>
                        Submit
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No quotations found</p>
        )}
      </div>
    </div>
  )
}

export function POAndInvoiceManagement({ purchaseOrders, invoices, userRole, onPrint, onEmail, onDownload }) {
  const currency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value)
  }

  return (
    <div className="page-section">
      <div className="page-header">
        <h2>Purchase Orders & Invoices</h2>
        <p>Manage POs and invoices</p>
      </div>

      {/* Purchase Orders */}
      <div className="section">
        <h3>Purchase Orders</h3>
        {purchaseOrders && purchaseOrders.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Quote Number</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map((po) => (
                  <tr key={po.id}>
                    <td>{po.po_number}</td>
                    <td>{po.quote_number}</td>
                    <td>{currency(po.price)}</td>
                    <td>
                      <span className={`status-badge ${po.status}`}>{po.status}</span>
                    </td>
                    <td>{new Date(po.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn-link" onClick={() => onDownload(po.id)}>
                        <Download size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No purchase orders</p>
        )}
      </div>

      {/* Invoices */}
      <div className="section">
        <h3>Invoices</h3>
        {invoices && invoices.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Subtotal</th>
                  <th>Tax</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.invoice_number}</td>
                    <td>{currency(invoice.subtotal)}</td>
                    <td>{currency(invoice.tax_amount)}</td>
                    <td>{currency(invoice.total)}</td>
                    <td>
                      <span className={`status-badge ${invoice.status}`}>{invoice.status}</span>
                    </td>
                    <td className="action-buttons">
                      <button className="btn-link" onClick={() => onDownload(invoice.id)} title="Download">
                        <Download size={16} />
                      </button>{' '}
                      {['procurement_officer', 'admin'].includes(userRole) && (
                        <>
                          |{' '}
                          <button className="btn-link" onClick={() => onPrint(invoice.id)} title="Print">
                            <Printer size={16} />
                          </button>{' '}
                          |{' '}
                          <button className="btn-link" onClick={() => onEmail(invoice.id)} title="Email">
                            <Mail size={16} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No invoices found</p>
        )}
      </div>
    </div>
  )
}
