import enum
from datetime import date, datetime, timezone
from decimal import Decimal

from sqlalchemy import Date, DateTime, Enum, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class UserRole(str, enum.Enum):
    procurement_officer = "procurement_officer"
    vendor = "vendor"
    manager = "manager"
    admin = "admin"


class VendorStatus(str, enum.Enum):
    active = "active"
    inactive = "inactive"
    under_review = "under_review"
    blocked = "blocked"


class RFQStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    quotation_review = "quotation_review"
    approval_pending = "approval_pending"
    approved = "approved"
    rejected = "rejected"
    converted = "converted"


class QuotationStatus(str, enum.Enum):
    draft = "draft"
    submitted = "submitted"
    selected = "selected"
    rejected = "rejected"


class ApprovalStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class DocumentStatus(str, enum.Enum):
    draft = "draft"
    ready_to_send = "ready_to_send"
    sent = "sent"
    paid = "paid"
    cancelled = "cancelled"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.procurement_officer)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    vendor: Mapped["Vendor | None"] = relationship(back_populates="user")


class Vendor(Base):
    __tablename__ = "vendors"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(180), index=True)
    category: Mapped[str] = mapped_column(String(120), index=True)
    gst_number: Mapped[str] = mapped_column(String(40), unique=True)
    contact_name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    phone: Mapped[str] = mapped_column(String(40))
    status: Mapped[VendorStatus] = mapped_column(Enum(VendorStatus), default=VendorStatus.under_review)
    rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    user: Mapped[User | None] = relationship(back_populates="vendor")
    quotations: Mapped[list["Quotation"]] = relationship(back_populates="vendor")


class RFQ(Base):
    __tablename__ = "rfqs"

    id: Mapped[int] = mapped_column(primary_key=True)
    rfq_number: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(220))
    description: Mapped[str] = mapped_column(Text)
    quantity: Mapped[int] = mapped_column(Integer)
    deadline: Mapped[date] = mapped_column(Date)
    attachments: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[RFQStatus] = mapped_column(Enum(RFQStatus), default=RFQStatus.draft)
    created_by_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    created_by: Mapped[User] = relationship()
    vendor_links: Mapped[list["RFQVendor"]] = relationship(back_populates="rfq", cascade="all, delete-orphan")
    quotations: Mapped[list["Quotation"]] = relationship(back_populates="rfq")
    approvals: Mapped[list["Approval"]] = relationship(back_populates="rfq")


class RFQVendor(Base):
    __tablename__ = "rfq_vendors"

    id: Mapped[int] = mapped_column(primary_key=True)
    rfq_id: Mapped[int] = mapped_column(ForeignKey("rfqs.id", ondelete="CASCADE"))
    vendor_id: Mapped[int] = mapped_column(ForeignKey("vendors.id"))
    invited_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    rfq: Mapped[RFQ] = relationship(back_populates="vendor_links")
    vendor: Mapped[Vendor] = relationship()


class Quotation(Base):
    __tablename__ = "quotations"

    id: Mapped[int] = mapped_column(primary_key=True)
    quote_number: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    rfq_id: Mapped[int] = mapped_column(ForeignKey("rfqs.id"))
    vendor_id: Mapped[int] = mapped_column(ForeignKey("vendors.id"))
    price: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    tax_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=18)
    delivery_days: Mapped[int] = mapped_column(Integer)
    notes: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[QuotationStatus] = mapped_column(Enum(QuotationStatus), default=QuotationStatus.submitted)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    rfq: Mapped[RFQ] = relationship(back_populates="quotations")
    vendor: Mapped[Vendor] = relationship(back_populates="quotations")
    purchase_order: Mapped["PurchaseOrder | None"] = relationship(back_populates="quotation")


class Approval(Base):
    __tablename__ = "approvals"

    id: Mapped[int] = mapped_column(primary_key=True)
    rfq_id: Mapped[int] = mapped_column(ForeignKey("rfqs.id"))
    quotation_id: Mapped[int] = mapped_column(ForeignKey("quotations.id"))
    approver_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    status: Mapped[ApprovalStatus] = mapped_column(Enum(ApprovalStatus), default=ApprovalStatus.pending)
    remarks: Mapped[str] = mapped_column(Text, default="")
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    rfq: Mapped[RFQ] = relationship(back_populates="approvals")
    quotation: Mapped[Quotation] = relationship()
    approver: Mapped[User] = relationship()


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    po_number: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    quotation_id: Mapped[int] = mapped_column(ForeignKey("quotations.id"), unique=True)
    status: Mapped[DocumentStatus] = mapped_column(Enum(DocumentStatus), default=DocumentStatus.ready_to_send)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    quotation: Mapped[Quotation] = relationship(back_populates="purchase_order")
    invoice: Mapped["Invoice | None"] = relationship(back_populates="purchase_order")


class Invoice(Base):
    __tablename__ = "invoices"

    id: Mapped[int] = mapped_column(primary_key=True)
    invoice_number: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    purchase_order_id: Mapped[int] = mapped_column(ForeignKey("purchase_orders.id"), unique=True)
    subtotal: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    tax_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    total: Mapped[Decimal] = mapped_column(Numeric(14, 2))
    status: Mapped[DocumentStatus] = mapped_column(Enum(DocumentStatus), default=DocumentStatus.ready_to_send)
    emailed_to: Mapped[str] = mapped_column(String(255), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    purchase_order: Mapped[PurchaseOrder] = relationship(back_populates="invoice")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    entity_type: Mapped[str] = mapped_column(String(80))
    entity_id: Mapped[int | None] = mapped_column(Integer)
    action: Mapped[str] = mapped_column(String(160))
    message: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    actor: Mapped[User | None] = relationship()


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    title: Mapped[str] = mapped_column(String(160))
    message: Mapped[str] = mapped_column(Text)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    user: Mapped[User] = relationship()
