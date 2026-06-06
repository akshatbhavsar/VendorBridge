from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models import User, UserRole
from app.security import hash_password


def seed_database(db: Session) -> None:
    """Create the default admin user if it doesn't exist."""
    # Check if admin user already exists
    admin_user = db.scalar(select(User).where(User.email == "admin@vendorbridge.erp"))
    
    if not admin_user:
        # Create default admin user
        admin = User(
            name="Admin",
            email="admin@vendorbridge.erp",
            password_hash=hash_password("Admin@123"),
            role=UserRole.admin
        )
        db.add(admin)
        db.commit()
