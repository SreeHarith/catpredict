from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    email: str
    name: str
    role: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    class Config:
        orm_mode = True
        from_attributes = True

class TelemetryBase(BaseModel):
    vibration: float
    temperature: float
    oil_pressure: float
    rpm: int

class Telemetry(TelemetryBase):
    id: int
    asset_id: str
    timestamp: datetime
    class Config:
        orm_mode = True
        from_attributes = True

class AlertBase(BaseModel):
    title: str
    description: str
    severity: str
    status: str

class Alert(AlertBase):
    id: str
    asset_id: str
    timestamp: datetime
    class Config:
        orm_mode = True
        from_attributes = True

class AssetBase(BaseModel):
    name: str
    model: str
    location: str
    lat: float
    lng: float
    status: str
    health_score: int
    engine_hours: float
    year: int
    rul_days: Optional[int] = None

class Asset(AssetBase):
    id: str
    telemetry: List[Telemetry] = []
    alerts: List[Alert] = []
    class Config:
        orm_mode = True
        from_attributes = True
