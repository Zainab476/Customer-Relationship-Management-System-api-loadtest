from core.database import Base
from datetime import datetime
from sqlalchemy import Column, Date, DateTime, Integer, String


class Tasks(Base):
    __tablename__ = "tasks"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    title = Column(String(300), nullable=False)
    description = Column(String, nullable=True)
    status = Column(String(50), nullable=True, default='todo', server_default='todo')
    priority = Column(String(20), nullable=True, default='medium', server_default='medium')
    deadline = Column(Date, nullable=True)
    assigned_to = Column(String(200), nullable=True)
    related_customer_id = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    updated_at = Column(DateTime(timezone=True), default=datetime.now, onupdate=datetime.now)