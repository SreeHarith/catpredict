from database import SessionLocal, engine
import models
import datetime

def seed_db():
    # Ensure tables exist
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if we already have data
    if db.query(models.Asset).first():
        print("Database already seeded.")
        return

    # Seed Assets
    assets = [
        models.Asset(
            id="CAT-320-001",
            name="Excavator Alpha",
            model="CAT 320",
            location="Site A - North Pit",
            lat=45.123,
            lng=-93.456,
            status="healthy",
            health_score=92,
            engine_hours=1250.5,
            year=2021,
            rul_days=180
        ),
        models.Asset(
            id="CAT-797-042",
            name="Haul Truck Bravo",
            model="CAT 797F",
            location="Site B - Processing",
            lat=45.130,
            lng=-93.450,
            status="warning",
            health_score=78,
            engine_hours=8400.0,
            year=2019,
            rul_days=45
        ),
        models.Asset(
            id="CAT-950-112",
            name="Wheel Loader Charlie",
            model="CAT 950 GC",
            location="Site A - Stockpile",
            lat=45.125,
            lng=-93.460,
            status="critical",
            health_score=45,
            engine_hours=4200.0,
            year=2020,
            rul_days=12
        )
    ]
    db.add_all(assets)
    db.commit()

    # Seed Alerts
    alerts = [
        models.Alert(
            id="ALT-1001",
            asset_id="CAT-950-112",
            title="Hydraulic Pump Imminent Failure",
            description="High vibration detected (0.45 in/s) combined with dropping oil pressure. Model predicts 85% chance of failure within 12 days.",
            severity="high",
            status="open",
            timestamp=datetime.datetime.utcnow()
        ),
        models.Alert(
            id="ALT-1002",
            asset_id="CAT-797-042",
            title="Engine Temperature Anomaly",
            description="Coolant temperature running 15% above normal baseline for past 48 hours. Inspect cooling system.",
            severity="medium",
            status="open",
            timestamp=datetime.datetime.utcnow() - datetime.timedelta(hours=2)
        )
    ]
    db.add_all(alerts)
    db.commit()

    print("Database successfully seeded with initial mock data!")
    db.close()

if __name__ == "__main__":
    seed_db()
