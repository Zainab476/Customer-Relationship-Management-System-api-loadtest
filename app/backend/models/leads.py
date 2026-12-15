from core.database import Base
from datetime import datetime
from sqlalchemy import Column, DateTime, Integer, String


class Leads(Base):
    __tablename__ = "leads"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    name = Column(String(200), nullable=False)
    email = Column(String(200), nullable=False)
    phone = Column(String(50), nullable=True)
    status = Column(String(50), nullable=True, default='new', server_default='new')
    priority = Column(String(20), nullable=True, default='medium', server_default='medium')
    source = Column(String(100), nullable=True)
    assigned_to = Column(String(200), nullable=True)
    company_name = Column(String(200), nullable=True)
    notes = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    updated_at = Column(DateTime(timezone=True), default=datetime.now, onupdate=datetime.now)