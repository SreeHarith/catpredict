from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    role = Column(String)
    hashed_password = Column(String)

class Asset(Base):
    __tablename__ = "assets"
    id = Column(String, primary_key=True, index=True) # e.g., 'CAT-320-001'
    name = Column(String)
    model = Column(String)
    location = Column(String)
    lat = Column(Float)
    lng = Column(Float)
    status = Column(String) # 'healthy', 'warning', 'critical'
    health_score = Column(Integer)
    engine_hours = Column(Float)
    year = Column(Integer)
    
    # RUL prediction
    rul_days = Column(Integer, nullable=True)

    telemetry = relationship("Telemetry", back_populates="asset")
    alerts = relationship("Alert", back_populates="asset")

class Telemetry(Base):
    __tablename__ = "telemetry"
    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(String, ForeignKey("assets.id"))
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    vibration = Column(Float)
    temperature = Column(Float)
    oil_pressure = Column(Float)
    rpm = Column(Integer)

    asset = relationship("Asset", back_populates="telemetry")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(String, primary_key=True, index=True)
    asset_id = Column(String, ForeignKey("assets.id"))
    title = Column(String)
    description = Column(String)
    severity = Column(String) # 'high', 'medium', 'low'
    status = Column(String) # 'open', 'resolved'
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    asset = relationship("Asset", back_populates="alerts")
