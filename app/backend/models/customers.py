from core.database import Base
from datetime import datetime
from sqlalchemy import Column, DateTime, Integer, String


class Customers(Base):
    __tablename__ = "customers"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    name = Column(String(200), nullable=False)
    email = Column(String(200), nullable=False)
    phone = Column(String(50), nullable=True)
    company_id = Column(Integer, nullable=True)
    status = Column(String(50), nullable=True, default='active', server_default='active')
    priority = Column(Integer, nullable=True, default=3, server_default='3')
    notes = Column(String, nullable=True)
    source = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    updated_at = Column(DateTime(timezone=True), default=datetime.now, onupdate=datetime.now)