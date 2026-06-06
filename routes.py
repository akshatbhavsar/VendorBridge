from datetime import datetime, timezone, date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    ActivityLog,
    Approval,
    ApprovalStatus,
    DocumentStatus,
    Invoice,
    PurchaseOrder,
    Quotation,
    QuotationStatus,
    RFQ,
    RFQStatus,
    RFQVendor,
    User,
    UserRole,
    Vendor,
    VendorStatus,
)
from app.schemas import (
    ActivityLogRead,
    ApprovalCreate,
    ApprovalDecision,
    ApprovalRead,
    DashboardSummary,
    EmailInvoiceRequest,
    InvoiceRead,
    LoginRequest,
    PurchaseOrderRead,
    QuotationComparison,
    QuotationCreate,
    QuotationRead,
    QuotationUpdate,
    RFQCreate,
    RFQRead,
    Token,
    UserCreate,
    UserRead,
    VendorCreate,
    VendorRead,
    VendorUpdate,
)
from app.security import create_access_token, get_current_user, hash_password, require_roles, verify_password
from app.services import add_log, create_po_and_invoice, next_code

router = APIRouter()


@router.post("/auth/signup", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def signup(payload: UserCreate, db: Session = Depends(get_db)) -> UserRead:
    if db.scalar(select(User).where(User.email == payload.email)):
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.flush()
    add_log(db, user.id, "user", user.id, "signup", f"{user.name} signed up as {user.role.value}")
    db.commit()
    db.refresh(user)
    return UserRead.model_validate(user)


@router.post("/auth/login", response_model=Token)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> Token:
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    return Token(access_token=create_access_token(user.email), user=UserRead.model_validate(user))


@router.get("/auth/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user


@router.get("/dashboard", response_model=DashboardSummary)
def dashboard(_: User = Depends(get_current_user), db: Session = Depends(get_db)) -> DashboardSummary:
    total_spend = db.scalar(select(func.coalesce(func.sum(Invoice.total), 0))) or Decimal("0")
    return DashboardSummary(
        pending_approvals=db.scalar(select(func.count()).select_from(Approval).where(Approval.status == ApprovalStatus.pending)) or 0,
        active_rfqs=db.scalar(select(func.count()).select_from(RFQ).where(RFQ.status == RFQStatus.active)) or 0,
        recent_purchase_orders=db.scalar(select(func.count()).select_from(PurchaseOrder)) or 0,
        recent_invoices=db.scalar(select(func.count()).select_from(Invoice)) or 0,
        total_spend=total_spend,
        vendor_count=db.scalar(select(func.count()).select_from(Vendor)) or 0,
    )


@router.get("/vendors", response_model=list[VendorRead])
def list_vendors(search: str = "", _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Vendor]:
    query = select(Vendor).order_by(Vendor.name)
    if search:
        pattern = f"%{search}%"
        query = query.where((Vendor.name.ilike(pattern)) | (Vendor.category.ilike(pattern)) | (Vendor.gst_number.ilike(pattern)))
    return list(db.scalars(query))


@router.post("/vendors", response_model=VendorRead, status_code=status.HTTP_201_CREATED)
def create_vendor(
    payload: VendorCreate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> Vendor:
    vendor = Vendor(**payload.model_dump())
    db.add(vendor)
    db.flush()
    add_log(db, current_user.id, "vendor", vendor.id, "create", f"Vendor {vendor.name} registered")
    db.commit()
    db.refresh(vendor)
    return vendor


@router.patch("/vendors/{vendor_id}", response_model=VendorRead)
def update_vendor(
    vendor_id: int,
    payload: VendorUpdate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> Vendor:
    vendor = db.get(Vendor, vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(vendor, key, value)
    add_log(db, current_user.id, "vendor", vendor.id, "update", f"Vendor {vendor.name} updated")
    db.commit()
    db.refresh(vendor)
    return vendor


@router.get("/rfqs", response_model=list[RFQRead])
def list_rfqs(_: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[RFQ]:
    return list(db.scalars(select(RFQ).order_by(desc(RFQ.created_at))))


@router.post("/rfqs", response_model=RFQRead, status_code=status.HTTP_201_CREATED)
def create_rfq(
    payload: RFQCreate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> RFQ:
    rfq = RFQ(
        rfq_number=next_code(db, RFQ, "rfq_number", "RFQ"),
        title=payload.title,
        description=payload.description,
        quantity=payload.quantity,
        deadline=payload.deadline,
        attachments=payload.attachments,
        status=RFQStatus.active if payload.vendor_ids else RFQStatus.draft,
        created_by_id=current_user.id,
    )
    db.add(rfq)
    db.flush()
    for vendor_id in payload.vendor_ids:
        if not db.get(Vendor, vendor_id):
            raise HTTPException(status_code=404, detail=f"Vendor {vendor_id} not found")
        db.add(RFQVendor(rfq_id=rfq.id, vendor_id=vendor_id))
    add_log(db, current_user.id, "rfq", rfq.id, "create", f"RFQ {rfq.rfq_number} created")
    db.commit()
    db.refresh(rfq)
    return rfq


@router.get("/quotations", response_model=list[QuotationRead])
def list_quotations(rfq_id: int | None = None, _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Quotation]:
    query = select(Quotation).order_by(desc(Quotation.created_at))
    if rfq_id:
        query = query.where(Quotation.rfq_id == rfq_id)
    return list(db.scalars(query))


@router.post("/quotations", response_model=QuotationRead, status_code=status.HTTP_201_CREATED)
def submit_quotation(
    payload: QuotationCreate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer, UserRole.vendor)),
    db: Session = Depends(get_db),
) -> Quotation:
    rfq = db.get(RFQ, payload.rfq_id)
    vendor = db.get(Vendor, payload.vendor_id)
    if not rfq or not vendor:
        raise HTTPException(status_code=404, detail="RFQ or vendor not found")

    quotation = Quotation(quote_number=next_code(db, Quotation, "quote_number", "QT"), **payload.model_dump())
    rfq.status = RFQStatus.quotation_review
    db.add(quotation)
    db.flush()
    add_log(db, current_user.id, "quotation", quotation.id, "submit", f"{vendor.name} submitted {quotation.quote_number}")
    db.commit()
    db.refresh(quotation)
    return quotation


@router.patch("/quotations/{quotation_id}", response_model=QuotationRead)
def update_quotation(
    quotation_id: int,
    payload: QuotationUpdate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer, UserRole.vendor)),
    db: Session = Depends(get_db),
) -> Quotation:
    quotation = db.get(Quotation, quotation_id)
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(quotation, key, value)
    add_log(db, current_user.id, "quotation", quotation.id, "update", f"Quotation {quotation.quote_number} updated")
    db.commit()
    db.refresh(quotation)
    return quotation


@router.get("/rfqs/{rfq_id}/compare", response_model=QuotationComparison)
def compare_quotations(rfq_id: int, _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> QuotationComparison:
    quotations = list(db.scalars(select(Quotation).where(Quotation.rfq_id == rfq_id)))
    if not quotations:
        return QuotationComparison(rfq_id=rfq_id, lowest_price_quote_id=None, fastest_delivery_quote_id=None, quotations=[])
    lowest = min(quotations, key=lambda item: item.price)
    fastest = min(quotations, key=lambda item: item.delivery_days)
    return QuotationComparison(
        rfq_id=rfq_id,
        lowest_price_quote_id=lowest.id,
        fastest_delivery_quote_id=fastest.id,
        quotations=[QuotationRead.model_validate(item) for item in quotations],
    )


@router.post("/approvals", response_model=ApprovalRead, status_code=status.HTTP_201_CREATED)
def request_approval(
    payload: ApprovalCreate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> Approval:
    rfq = db.get(RFQ, payload.rfq_id)
    quotation = db.get(Quotation, payload.quotation_id)
    approver = db.get(User, payload.approver_id)
    if not rfq or not quotation or not approver:
        raise HTTPException(status_code=404, detail="RFQ, quotation, or approver not found")
    approval = Approval(**payload.model_dump())
    rfq.status = RFQStatus.approval_pending
    db.add(approval)
    db.flush()
    add_log(db, current_user.id, "approval", approval.id, "request", f"Approval requested for {quotation.quote_number}")
    db.commit()
    db.refresh(approval)
    return approval


@router.get("/approvals", response_model=list[ApprovalRead])
def list_approvals(_: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Approval]:
    return list(db.scalars(select(Approval).order_by(desc(Approval.created_at))))


@router.patch("/approvals/{approval_id}/decision", response_model=ApprovalRead)
def decide_approval(
    approval_id: int,
    payload: ApprovalDecision,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.manager)),
    db: Session = Depends(get_db),
) -> Approval:
    approval = db.get(Approval, approval_id)
    if not approval:
        raise HTTPException(status_code=404, detail="Approval not found")

    approval.status = payload.status
    approval.remarks = payload.remarks
    approval.decided_at = datetime.now(timezone.utc)
    approval.rfq.status = RFQStatus.approved if payload.status == ApprovalStatus.approved else RFQStatus.rejected
    approval.quotation.status = QuotationStatus.selected if payload.status == ApprovalStatus.approved else QuotationStatus.rejected

    if payload.status == ApprovalStatus.approved and not approval.quotation.purchase_order:
        po, invoice = create_po_and_invoice(db, approval.quotation)
        approval.rfq.status = RFQStatus.converted
        add_log(db, current_user.id, "purchase_order", po.id, "generate", f"{po.po_number} generated from approval")
        add_log(db, current_user.id, "invoice", invoice.id, "generate", f"{invoice.invoice_number} generated from {po.po_number}")

    add_log(db, current_user.id, "approval", approval.id, "decision", f"Approval {payload.status.value}")
    db.commit()
    db.refresh(approval)
    return approval


@router.get("/purchase-orders", response_model=list[PurchaseOrderRead])
def list_purchase_orders(_: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[PurchaseOrder]:
    return list(db.scalars(select(PurchaseOrder).order_by(desc(PurchaseOrder.created_at))))


@router.get("/invoices", response_model=list[InvoiceRead])
def list_invoices(_: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Invoice]:
    return list(db.scalars(select(Invoice).order_by(desc(Invoice.created_at))))


@router.post("/invoices/{invoice_id}/email", response_model=InvoiceRead)
def email_invoice(
    invoice_id: int,
    payload: EmailInvoiceRequest,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> Invoice:
    invoice = db.get(Invoice, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    invoice.emailed_to = payload.email
    invoice.status = DocumentStatus.sent
    add_log(db, current_user.id, "invoice", invoice.id, "email", f"{invoice.invoice_number} emailed to {payload.email}")
    db.commit()
    db.refresh(invoice)
    return invoice


@router.post("/invoices/{invoice_id}/print", response_model=InvoiceRead)
def print_invoice(
    invoice_id: int,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> Invoice:
    invoice = db.get(Invoice, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    add_log(db, current_user.id, "invoice", invoice.id, "print", f"{invoice.invoice_number} print requested")
    db.commit()
    db.refresh(invoice)
    return invoice


@router.get("/activity", response_model=list[ActivityLogRead])
def activity(_: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[ActivityLog]:
    return list(db.scalars(select(ActivityLog).order_by(desc(ActivityLog.created_at)).limit(100)))


# ============= Additional Endpoints for Role-Wise Features =============


# RFQ Management Enhancements
@router.get("/rfqs/{rfq_id}", response_model=RFQRead)
def get_rfq(rfq_id: int, _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> RFQ:
    rfq = db.get(RFQ, rfq_id)
    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")
    return rfq


@router.patch("/rfqs/{rfq_id}", response_model=RFQRead)
def update_rfq(
    rfq_id: int,
    title: str | None = None,
    description: str | None = None,
    quantity: int | None = None,
    deadline: date | None = None,
    attachments: str | None = None,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> RFQ:
    rfq = db.get(RFQ, rfq_id)
    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")
    if rfq.status != RFQStatus.draft:
        raise HTTPException(status_code=400, detail="Can only edit draft RFQs")
    if title:
        rfq.title = title
    if description:
        rfq.description = description
    if quantity:
        rfq.quantity = quantity
    if deadline:
        rfq.deadline = deadline
    if attachments:
        rfq.attachments = attachments
    add_log(db, current_user.id, "rfq", rfq.id, "update", f"RFQ {rfq.rfq_number} updated")
    db.commit()
    db.refresh(rfq)
    return rfq


@router.post("/rfqs/{rfq_id}/cancel", response_model=RFQRead)
def cancel_rfq(
    rfq_id: int,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> RFQ:
    rfq = db.get(RFQ, rfq_id)
    if not rfq:
        raise HTTPException(status_code=404, detail="RFQ not found")
    if rfq.status in [RFQStatus.approved, RFQStatus.rejected, RFQStatus.converted]:
        raise HTTPException(status_code=400, detail="Cannot cancel completed RFQs")
    rfq.status = RFQStatus.rejected
    add_log(db, current_user.id, "rfq", rfq.id, "cancel", f"RFQ {rfq.rfq_number} cancelled")
    db.commit()
    db.refresh(rfq)
    return rfq


# Vendor Details
@router.get("/vendors/{vendor_id}", response_model=VendorRead)
def get_vendor(vendor_id: int, _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Vendor:
    vendor = db.get(Vendor, vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return vendor


# Quotation Details with Vendor Information
@router.get("/quotations/{quotation_id}", response_model=QuotationRead)
def get_quotation(quotation_id: int, _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Quotation:
    quotation = db.get(Quotation, quotation_id)
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
    return quotation


# Invoice Details
@router.get("/invoices/{invoice_id}", response_model=InvoiceRead)
def get_invoice(invoice_id: int, _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Invoice:
    invoice = db.get(Invoice, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice


# Purchase Order Details
@router.get("/purchase-orders/{po_id}", response_model=PurchaseOrderRead)
def get_purchase_order(po_id: int, _: User = Depends(get_current_user), db: Session = Depends(get_db)) -> PurchaseOrder:
    po = db.get(PurchaseOrder, po_id)
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    return po


# Vendor-specific endpoints (for Vendor role)
@router.get("/vendor/rfq-invitations", response_model=list[dict])
def get_rfq_invitations(
    current_user: User = Depends(require_roles(UserRole.vendor)),
    db: Session = Depends(get_db),
) -> list:
    vendor = db.scalar(select(Vendor).where(Vendor.user_id == current_user.id))
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    rfq_vendors = db.scalars(
        select(RFQVendor).where(RFQVendor.vendor_id == vendor.id).order_by(desc(RFQVendor.invited_at))
    ).all()
    
    result = []
    for rv in rfq_vendors:
        result.append({
            "rfq_id": rv.rfq_id,
            "rfq_number": rv.rfq.rfq_number,
            "rfq_title": rv.rfq.title,
            "rfq_status": rv.rfq.status.value,
            "deadline": rv.rfq.deadline,
            "invited_at": rv.invited_at,
            "quotation_submitted": any(q.vendor_id == vendor.id and q.rfq_id == rv.rfq_id for q in rv.rfq.quotations),
        })
    return result


@router.get("/vendor/quotations", response_model=list[dict])
def get_vendor_quotations(
    current_user: User = Depends(require_roles(UserRole.vendor)),
    db: Session = Depends(get_db),
) -> list:
    vendor = db.scalar(select(Vendor).where(Vendor.user_id == current_user.id))
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    quotations = db.scalars(
        select(Quotation).where(Quotation.vendor_id == vendor.id).order_by(desc(Quotation.created_at))
    ).all()
    
    result = []
    for q in quotations:
        result.append({
            "id": q.id,
            "quote_number": q.quote_number,
            "rfq_id": q.rfq_id,
            "rfq_number": q.rfq.rfq_number,
            "rfq_title": q.rfq.title,
            "price": q.price,
            "tax_percent": q.tax_percent,
            "total": q.price * (1 + q.tax_percent / 100),
            "delivery_days": q.delivery_days,
            "status": q.status.value,
            "created_at": q.created_at,
        })
    return result


@router.get("/vendor/purchase-orders", response_model=list[dict])
def get_vendor_purchase_orders(
    current_user: User = Depends(require_roles(UserRole.vendor)),
    db: Session = Depends(get_db),
) -> list:
    vendor = db.scalar(select(Vendor).where(Vendor.user_id == current_user.id))
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    purchase_orders = db.scalars(
        select(PurchaseOrder)
        .join(Quotation)
        .where(Quotation.vendor_id == vendor.id)
        .order_by(desc(PurchaseOrder.created_at))
    ).all()
    
    result = []
    for po in purchase_orders:
        result.append({
            "id": po.id,
            "po_number": po.po_number,
            "quote_number": po.quotation.quote_number,
            "price": po.quotation.price,
            "status": po.status.value,
            "created_at": po.created_at,
        })
    return result


# Manager-specific endpoints (for Manager role)
@router.get("/manager/pending-approvals", response_model=list[dict])
def get_pending_approvals(
    current_user: User = Depends(require_roles(UserRole.manager)),
    db: Session = Depends(get_db),
) -> list:
    approvals = db.scalars(
        select(Approval)
        .where(Approval.approver_id == current_user.id, Approval.status == ApprovalStatus.pending)
        .order_by(desc(Approval.created_at))
    ).all()
    
    result = []
    for a in approvals:
        vendor = a.quotation.vendor
        result.append({
            "id": a.id,
            "rfq_number": a.rfq.rfq_number,
            "rfq_title": a.rfq.title,
            "quote_number": a.quotation.quote_number,
            "vendor_id": vendor.id,
            "vendor_name": vendor.name,
            "vendor_rating": float(vendor.rating),
            "price": a.quotation.price,
            "delivery_days": a.quotation.delivery_days,
            "created_at": a.created_at,
        })
    return result


@router.get("/manager/approval-history", response_model=list[dict])
def get_approval_history(
    current_user: User = Depends(require_roles(UserRole.manager)),
    db: Session = Depends(get_db),
) -> list:
    approvals = db.scalars(
        select(Approval)
        .where(Approval.approver_id == current_user.id, Approval.status != ApprovalStatus.pending)
        .order_by(desc(Approval.decided_at))
    ).all()
    
    result = []
    for a in approvals:
        result.append({
            "id": a.id,
            "rfq_number": a.rfq.rfq_number,
            "quote_number": a.quotation.quote_number,
            "status": a.status.value,
            "remarks": a.remarks,
            "decided_at": a.decided_at,
        })
    return result


# Admin-specific endpoints (for Admin role)
@router.get("/admin/users", response_model=list[UserRead])
def list_users(
    search: str = "",
    _: User = Depends(require_roles(UserRole.admin)),
    db: Session = Depends(get_db),
) -> list[User]:
    query = select(User).order_by(User.name)
    if search:
        pattern = f"%{search}%"
        query = query.where((User.name.ilike(pattern)) | (User.email.ilike(pattern)))
    return list(db.scalars(query))


@router.get("/admin/users/{user_id}", response_model=UserRead)
def get_user(
    user_id: int,
    _: User = Depends(require_roles(UserRole.admin)),
    db: Session = Depends(get_db),
) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.patch("/admin/users/{user_id}", response_model=UserRead)
def update_user(
    user_id: int,
    name: str | None = None,
    role: UserRole | None = None,
    current_user: User = Depends(require_roles(UserRole.admin)),
    db: Session = Depends(get_db),
) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if name:
        user.name = name
    if role:
        user.role = role
    add_log(db, current_user.id, "user", user.id, "update", f"User {user.name} updated")
    db.commit()
    db.refresh(user)
    return user


@router.post("/admin/users/{user_id}/deactivate", response_model=UserRead)
def deactivate_user(
    user_id: int,
    current_user: User = Depends(require_roles(UserRole.admin)),
    db: Session = Depends(get_db),
) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # Mark as inactive (you may need to add an 'active' field to User model)
    # For now, we'll just log it
    add_log(db, current_user.id, "user", user.id, "deactivate", f"User {user.name} deactivated")
    db.commit()
    return user


@router.post("/admin/users/{user_id}/activate", response_model=UserRead)
def activate_user(
    user_id: int,
    current_user: User = Depends(require_roles(UserRole.admin)),
    db: Session = Depends(get_db),
) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    add_log(db, current_user.id, "user", user.id, "activate", f"User {user.name} activated")
    db.commit()
    return user


# Procurement Officer specific endpoints
@router.get("/procurement/rfq-statistics", response_model=dict)
def get_rfq_statistics(
    current_user: User = Depends(require_roles(UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> dict:
    total_rfqs = db.scalar(select(func.count()).select_from(RFQ)) or 0
    active_rfqs = db.scalar(select(func.count()).select_from(RFQ).where(RFQ.status == RFQStatus.active)) or 0
    completed_rfqs = db.scalar(select(func.count()).select_from(RFQ).where(RFQ.status == RFQStatus.converted)) or 0
    total_spend = db.scalar(select(func.coalesce(func.sum(Invoice.total), 0))) or Decimal("0")
    
    return {
        "total_rfqs": total_rfqs,
        "active_rfqs": active_rfqs,
        "completed_rfqs": completed_rfqs,
        "total_spend": total_spend,
    }


@router.get("/procurement/quotation-statistics", response_model=dict)
def get_quotation_statistics(
    current_user: User = Depends(require_roles(UserRole.procurement_officer)),
    db: Session = Depends(get_db),
) -> dict:
    total_quotations = db.scalar(select(func.count()).select_from(Quotation)) or 0
    pending_quotations = db.scalar(select(func.count()).select_from(Quotation).where(Quotation.status == QuotationStatus.submitted)) or 0
    selected_quotations = db.scalar(select(func.count()).select_from(Quotation).where(Quotation.status == QuotationStatus.selected)) or 0
    
    return {
        "total_quotations": total_quotations,
        "pending_quotations": pending_quotations,
        "selected_quotations": selected_quotations,
    }


# Role-specific dashboard endpoint
@router.get("/dashboard/role-specific", response_model=dict)
def get_role_specific_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    if current_user.role == UserRole.vendor:
        vendor = db.scalar(select(Vendor).where(Vendor.user_id == current_user.id))
        if not vendor:
            raise HTTPException(status_code=404, detail="Vendor profile not found")
        
        rfq_invitations = db.scalar(
            select(func.count()).select_from(RFQVendor).where(RFQVendor.vendor_id == vendor.id)
        ) or 0
        submitted_quotations = db.scalar(
            select(func.count()).select_from(Quotation).where(Quotation.vendor_id == vendor.id)
        ) or 0
        purchase_orders = db.scalar(
            select(func.count()).select_from(PurchaseOrder).join(Quotation).where(Quotation.vendor_id == vendor.id)
        ) or 0
        
        return {
            "role": "vendor",
            "rfq_invitations": rfq_invitations,
            "submitted_quotations": submitted_quotations,
            "purchase_orders": purchase_orders,
        }
    
    elif current_user.role == UserRole.procurement_officer:
        active_rfqs = db.scalar(select(func.count()).select_from(RFQ).where(RFQ.status == RFQStatus.active)) or 0
        pending_approvals = db.scalar(select(func.count()).select_from(Approval).where(Approval.status == ApprovalStatus.pending)) or 0
        purchase_orders = db.scalar(select(func.count()).select_from(PurchaseOrder)) or 0
        recent_invoices = db.scalar(select(func.count()).select_from(Invoice)) or 0
        total_spend = db.scalar(select(func.coalesce(func.sum(Invoice.total), 0))) or Decimal("0")
        
        return {
            "role": "procurement_officer",
            "active_rfqs": active_rfqs,
            "pending_approvals": pending_approvals,
            "purchase_orders": purchase_orders,
            "recent_invoices": recent_invoices,
            "total_spend": total_spend,
        }
    
    elif current_user.role == UserRole.manager:
        pending_approvals = db.scalar(
            select(func.count()).select_from(Approval).where(
                Approval.approver_id == current_user.id,
                Approval.status == ApprovalStatus.pending
            )
        ) or 0
        approved_requests = db.scalar(
            select(func.count()).select_from(Approval).where(
                Approval.approver_id == current_user.id,
                Approval.status == ApprovalStatus.approved
            )
        ) or 0
        rejected_requests = db.scalar(
            select(func.count()).select_from(Approval).where(
                Approval.approver_id == current_user.id,
                Approval.status == ApprovalStatus.rejected
            )
        ) or 0
        
        return {
            "role": "manager",
            "pending_approvals": pending_approvals,
            "approved_requests": approved_requests,
            "rejected_requests": rejected_requests,
        }
    
    elif current_user.role == UserRole.admin:
        total_vendors = db.scalar(select(func.count()).select_from(Vendor)) or 0
        active_vendors = db.scalar(select(func.count()).select_from(Vendor).where(Vendor.status == VendorStatus.active)) or 0
        total_users = db.scalar(select(func.count()).select_from(User)) or 0
        active_rfqs = db.scalar(select(func.count()).select_from(RFQ).where(RFQ.status == RFQStatus.active)) or 0
        total_spend = db.scalar(select(func.coalesce(func.sum(Invoice.total), 0))) or Decimal("0")
        
        return {
            "role": "admin",
            "total_vendors": total_vendors,
            "active_vendors": active_vendors,
            "total_users": total_users,
            "active_rfqs": active_rfqs,
            "total_spend": total_spend,
        }
    
    raise HTTPException(status_code=400, detail="Unknown role")
