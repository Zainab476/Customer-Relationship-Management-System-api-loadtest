from core.database import Base
from datetime import datetime
from sqlalchemy import Column, DateTime, Integer, String


class Meetings(Base):
    __tablename__ = "meetings"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    title = Column(String(300), nullable=False)
    description = Column(String, nullable=True)
    meeting_date = Column(DateTime(timezone=True), nullable=False)
    duration_minutes = Column(Integer, nullable=True, default=30, server_default='30')
    location = Column(String(300), nullable=True)
    attendees = Column(String, nullable=True)
    status = Column(String(50), nullable=True, default='scheduled', server_default='scheduled')
    related_customer_id = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    updated_at = Column(DateTime(timezone=True), default=datetime.now, onupdate=datetime.now)