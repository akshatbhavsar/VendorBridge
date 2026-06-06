from datetime import date, datetime
from decimal import Decimal

import re

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models import ApprovalStatus, DocumentStatus, QuotationStatus, RFQStatus, UserRole, VendorStatus


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)
    role: UserRole = UserRole.procurement_officer

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, value: str) -> str:
        return " ".join(value.strip().split())

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        checks = (
            (r"[a-z]", "one lowercase letter"),
            (r"[A-Z]", "one uppercase letter"),
            (r"\d", "one number"),
            (r"[^A-Za-z0-9]", "one special character"),
        )
        missing = [message for pattern, message in checks if not re.search(pattern, value)]
        if missing:
            raise ValueError(f"Password must include {', '.join(missing)}")
        return value


class UserRead(ORMModel):
    id: int
    name: str
    email: EmailStr
    role: UserRole
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class VendorCreate(BaseModel):
    name: str
    category: str
    gst_number: str
    contact_name: str
    email: EmailStr
    phone: str
    status: VendorStatus = VendorStatus.under_review
    rating: Decimal = Decimal("0")


class VendorUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    gst_number: str | None = None
    contact_name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    status: VendorStatus | None = None
    rating: Decimal | None = None


class VendorRead(ORMModel):
    id: int
    name: str
    category: str
    gst_number: str
    contact_name: str
    email: EmailStr
    phone: str
    status: VendorStatus
    rating: Decimal
    created_at: datetime


class RFQCreate(BaseModel):
    title: str
    description: str
    quantity: int = Field(gt=0)
    deadline: date
    attachments: str = ""
    vendor_ids: list[int] = []


class RFQRead(ORMModel):
    id: int
    rfq_number: str
    title: str
    description: str
    quantity: int
    deadline: date
    attachments: str
    status: RFQStatus
    created_at: datetime


class QuotationCreate(BaseModel):
    rfq_id: int
    vendor_id: int
    price: Decimal = Field(gt=0)
    tax_percent: Decimal = Decimal("18")
    delivery_days: int = Field(gt=0)
    notes: str = ""
    status: QuotationStatus = QuotationStatus.submitted


class QuotationUpdate(BaseModel):
    price: Decimal | None = Field(default=None, gt=0)
    tax_percent: Decimal | None = None
    delivery_days: int | None = Field(default=None, gt=0)
    notes: str | None = None
    status: QuotationStatus | None = None


class QuotationRead(ORMModel):
    id: int
    quote_number: str
    rfq_id: int
    vendor_id: int
    price: Decimal
    tax_percent: Decimal
    delivery_days: int
    notes: str
    status: QuotationStatus
    created_at: datetime


class QuotationComparison(BaseModel):
    rfq_id: int
    lowest_price_quote_id: int | None
    fastest_delivery_quote_id: int | None
    quotations: list[QuotationRead]


class ApprovalCreate(BaseModel):
    rfq_id: int
    quotation_id: int
    approver_id: int
    remarks: str = ""


class ApprovalDecision(BaseModel):
    status: ApprovalStatus
    remarks: str = ""


class ApprovalRead(ORMModel):
    id: int
    rfq_id: int
    quotation_id: int
    approver_id: int
    status: ApprovalStatus
    remarks: str
    decided_at: datetime | None
    created_at: datetime


class PurchaseOrderRead(ORMModel):
    id: int
    po_number: str
    quotation_id: int
    status: DocumentStatus
    created_at: datetime


class InvoiceRead(ORMModel):
    id: int
    invoice_number: str
    purchase_order_id: int
    subtotal: Decimal
    tax_amount: Decimal
    total: Decimal
    status: DocumentStatus
    emailed_to: str
    created_at: datetime


class EmailInvoiceRequest(BaseModel):
    email: EmailStr


class ActivityLogRead(ORMModel):
    id: int
    actor_id: int | None
    entity_type: str
    entity_id: int | None
    action: str
    message: str
    created_at: datetime


class DashboardSummary(BaseModel):
    pending_approvals: int
    active_rfqs: int
    recent_purchase_orders: int
    recent_invoices: int
    total_spend: Decimal
    vendor_count: int
