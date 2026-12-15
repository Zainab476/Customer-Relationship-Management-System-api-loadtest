from core.database import Base
from datetime import datetime
from sqlalchemy import Column, DateTime, Integer, String


class Activities(Base):
    __tablename__ = "activities"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    type = Column(String(50), nullable=False)
    description = Column(String(500), nullable=False)
    related_entity = Column(String(50), nullable=True)
    related_entity_id = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    updated_at = Column(DateTime(timezone=True), default=datetime.now, onupdate=datetime.now)