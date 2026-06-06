from datetime import date
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import ActivityLog, ApprovalStatus, DocumentStatus, Invoice, PurchaseOrder, Quotation, RFQ, RFQStatus


def next_code(db: Session, model: type, field_name: str, prefix: str) -> str:
    year = date.today().year
    field = getattr(model, field_name)
    codes = db.scalars(select(field).where(field.like(f"{prefix}-{year}-%"))).all()
    max_sequence = 0
    for code in codes:
        if not code:
            continue
        try:
            sequence = int(str(code).rsplit('-', 1)[-1])
            max_sequence = max(max_sequence, sequence)
        except ValueError:
            continue
    return f"{prefix}-{year}-{max_sequence + 1:04d}"


def add_log(db: Session, actor_id: int | None, entity_type: str, entity_id: int | None, action: str, message: str) -> None:
    db.add(
        ActivityLog(
            actor_id=actor_id,
            entity_type=entity_type,
            entity_id=entity_id,
            action=action,
            message=message,
        ),
    )


def create_po_and_invoice(db: Session, quotation: Quotation) -> tuple[PurchaseOrder, Invoice]:
    purchase_order = PurchaseOrder(
        po_number=next_code(db, PurchaseOrder, "po_number", "PO"),
        quotation_id=quotation.id,
        status=DocumentStatus.ready_to_send,
    )
    db.add(purchase_order)
    db.flush()

    tax_amount = quotation.price * (quotation.tax_percent / Decimal("100"))
    invoice = Invoice(
        invoice_number=next_code(db, Invoice, "invoice_number", "INV"),
        purchase_order_id=purchase_order.id,
        subtotal=quotation.price,
        tax_amount=tax_amount,
        total=quotation.price + tax_amount,
        status=DocumentStatus.ready_to_send,
    )
    db.add(invoice)
    return purchase_order, invoice


def update_rfq_status_after_approval(rfq: RFQ, status: ApprovalStatus) -> None:
    if status == ApprovalStatus.approved:
        rfq.status = RFQStatus.approved
    if status == ApprovalStatus.rejected:
        rfq.status = RFQStatus.rejected
