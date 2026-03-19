from fastapi import FastAPI, Depends, UploadFile, File, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from backend import models, database
import shutil
import os
import random
import string
import re
from datetime import datetime, timedelta

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static for uploads
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Dependency
get_db = database.get_db

# Create Tables
models.Base.metadata.create_all(bind=database.engine)

# --- Pydantic Models ---

class PackageBase(BaseModel):
    name: str
    price: float
    speed_mbps: int
    is_taxable: bool = False

class PackageCreate(PackageBase):
    pass

class Package(PackageBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class MarketingBase(BaseModel):
    name: str
    type: str

class MarketingCreate(MarketingBase):
    pass

class Marketing(MarketingBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class TechnicianBase(BaseModel):
    name: str
    email: Optional[str] = None
    phone: str
    status: str = "Active"

class TechnicianCreate(TechnicianBase):
    pass

class TechnicianDisplay(TechnicianBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class InstallationDisplay(BaseModel):
    id: int
    full_name: str
    identity_number: str
    phone_number: str
    email: Optional[str] = None
    address: str
    city: str
    postal_code: str
    coordinates: Optional[str] = None
    package_plan_id: int
    marketing_sales_id: int
    technician_id: Optional[int] = None
    installation_date: datetime
    status: str
    status_reason: Optional[str] = None
    custom_id: Optional[str] = None
    pppoe_password: Optional[str] = None
    created_at: datetime
    ktp_photo_path: Optional[str] = None
    house_photo_path: Optional[str] = None
    
    technician: Optional[TechnicianDisplay] = None
    package_plan: Package
    marketing_sales: Marketing

    class Config:
        from_attributes = True

class ActivityLogDisplay(BaseModel):
    id: int
    action: str
    details: Optional[str] = None
    category: str
    technician_id: Optional[int] = None
    technician: Optional[TechnicianDisplay] = None
    created_at: datetime

    class Config:
        from_attributes = True

class DashboardStats(BaseModel):
    total_jobs: int
    new_jobs: int
    process_jobs: int
    done_jobs: int
    daily_done_jobs: int # Completions since 06:00 WIB
    total_technicians: int
    active_technicians: int

class TechnicianPerformance(BaseModel):
    id: int
    name: str
    pending_jobs: int
    process_jobs: int
    problem_jobs: int
    done_jobs: int
    total_jobs: int

# --- Helpers ---

def generate_pppoe_password():
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for _ in range(8))

def generate_custom_id(db: Session):
    while True:
        # Generate 6-char random string (Uppercase + Digits)
        chars = string.ascii_uppercase + string.digits
        new_id = ''.join(random.choice(chars) for _ in range(6))
        
        # Check uniqueness
        exists = db.query(models.Installation).filter(models.Installation.custom_id == new_id).first()
        if not exists:
            return new_id

def log_activity(db: Session, action: str, details: str, category: str, technician_id: Optional[int] = None):
    new_log = models.ActivityLog(
        action=action,
        details=details,
        category=category,
        technician_id=technician_id
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

# --- Endpoints ---

# 1. Packages
@app.get("/packages", response_model=List[Package])
def get_packages(db: Session = Depends(get_db)):
    return db.query(models.PackagePlan).all()

@app.post("/packages", response_model=Package)
def create_package(package: PackageCreate, db: Session = Depends(get_db)):
    db_package = models.PackagePlan(**package.dict())
    db.add(db_package)
    db.commit()
    db.refresh(db_package)
    return db_package

@app.delete("/packages/{id}")
def delete_package(id: int, db: Session = Depends(get_db)):
    db_package = db.query(models.PackagePlan).filter(models.PackagePlan.id == id).first()
    if not db_package:
        raise HTTPException(status_code=404, detail="Package not found")
    db.delete(db_package)
    db.commit()
    return {"message": "Package deleted"}

# 2. Marketing
@app.get("/marketing", response_model=List[Marketing])
def get_marketing(db: Session = Depends(get_db)):
    return db.query(models.MarketingSales).all()

@app.post("/marketing", response_model=Marketing)
def create_marketing(marketing: MarketingCreate, db: Session = Depends(get_db)):
    db_marketing = models.MarketingSales(**marketing.dict())
    db.add(db_marketing)
    db.commit()
    db.refresh(db_marketing)
    return db_marketing

@app.delete("/marketing/{id}")
def delete_marketing(id: int, db: Session = Depends(get_db)):
    db_marketing = db.query(models.MarketingSales).filter(models.MarketingSales.id == id).first()
    if not db_marketing:
        raise HTTPException(status_code=404, detail="Marketing not found")
    db.delete(db_marketing)
    db.commit()
    return {"message": "Marketing deleted"}

# 3. Installations
@app.post("/installations", response_model=InstallationDisplay)
def create_installation(
    full_name: str = Form(...),
    identity_number: str = Form(...),
    phone_number: str = Form(...),
    email: str = Form(None),
    address: str = Form(...),
    city: str = Form(...),
    postal_code: str = Form(...),
    coordinates: str = Form(None),
    package_plan_id: int = Form(...),
    marketing_sales_id: int = Form(...),
    installation_date: str = Form(...), # expecting YYYY-MM-DD
    ktp_photo: UploadFile = File(None),
    house_photo: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    # Handle Date
    try:
        inst_date = datetime.strptime(installation_date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    # Handle File Uploads
    ktp_path = None
    if ktp_photo:
        file_location = f"uploads/ktp_{int(datetime.now().timestamp())}_{ktp_photo.filename}"
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(ktp_photo.file, file_object)
        ktp_path = file_location

    house_path = None
    if house_photo:
        file_location = f"uploads/house_{int(datetime.now().timestamp())}_{house_photo.filename}"
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(house_photo.file, file_object)
        house_path = file_location

    # Generate Credentials
    try:
        custom_id = generate_custom_id(db)
        pppoe_password = generate_pppoe_password()

        new_installation = models.Installation(
            full_name=full_name,
            identity_number=identity_number,
            phone_number=phone_number,
            email=email,
            address=address,
            city=city,
            postal_code=postal_code,
            coordinates=coordinates,
            package_plan_id=package_plan_id,
            marketing_sales_id=marketing_sales_id,
            installation_date=inst_date,
            ktp_photo_path=ktp_path,
            house_photo_path=house_path,
            custom_id=custom_id,
            pppoe_password=pppoe_password
        )
        
        db.add(new_installation)
        db.commit()
        db.refresh(new_installation)
        return new_installation
    except Exception as e:
        import traceback
        with open("create_error.txt", "w") as f:
            f.write(str(e))
            f.write("\n")
            f.write(traceback.format_exc())
            # List packages and marketing to debug FK
            packages = db.query(models.PackagePlan).all()
            f.write(f"\nPackages: {[p.id for p in packages]}")
            marketings = db.query(models.MarketingSales).all()
            f.write(f"\nMarketing: {[m.id for m in marketings]}")
            
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/installations", response_model=List[InstallationDisplay])
def get_installations(db: Session = Depends(get_db)):
    return db.query(models.Installation).all()

@app.delete("/installations/{id}")
def delete_installation(id: int, db: Session = Depends(get_db)):
    db_installation = db.query(models.Installation).filter(models.Installation.id == id).first()
    if not db_installation:
        raise HTTPException(status_code=404, detail="Installation not found")
    
    # Optional: Delete associated files
    if db_installation.ktp_photo_path and os.path.exists(db_installation.ktp_photo_path):
        os.remove(db_installation.ktp_photo_path)
    if db_installation.house_photo_path and os.path.exists(db_installation.house_photo_path):
        os.remove(db_installation.house_photo_path)

    db.delete(db_installation)
    db.commit()
    return {"message": "Installation deleted"}

class StatusUpdate(BaseModel):
    status: str
    reason: Optional[str] = None

@app.put("/installations/{id}/status")
def update_installation_status(id: int, status_update: StatusUpdate, db: Session = Depends(get_db)):
    db_installation = db.query(models.Installation).filter(models.Installation.id == id).first()
    if not db_installation:
        raise HTTPException(status_code=404, detail="Installation not found")
    
    db_installation.status = status_update.status
    if status_update.reason:
        db_installation.status_reason = status_update.reason
        
    db.commit()
    
    # Log Activity
    log_activity(
        db, 
        action=f"Updated status to {db_installation.status}",
        details=f"Installation: {db_installation.full_name} ({db_installation.custom_id or db_installation.id}). Reason: {status_update.reason or 'None'}",
        category="JOB"
    )

    return {"message": "Status updated successfully", "status": db_installation.status}

class AssignTechnician(BaseModel):
    technician_id: int

@app.put("/installations/{id}/assign")
def assign_technician(id: int, assignment: AssignTechnician, db: Session = Depends(get_db)):
    db_installation = db.query(models.Installation).filter(models.Installation.id == id).first()
    if not db_installation:
        raise HTTPException(status_code=404, detail="Installation not found")
    
    db_tech = db.query(models.Technician).filter(models.Technician.id == assignment.technician_id).first()
    if not db_tech:
        raise HTTPException(status_code=404, detail="Technician not found")

    db_installation.technician_id = assignment.technician_id
    db_installation.status = "Process" # Update status to Process
    db.commit()

    # Log Activity
    log_activity(
        db,
        action="Assigned Technician",
        details=f"Assigned {db_tech.name} to {db_installation.full_name}",
        category="JOB",
        technician_id=assignment.technician_id
    )

    return {"message": "Technician assigned successfully", "status": db_installation.status}

class TransferJob(BaseModel):
    installation_ids: List[int]
    new_technician_id: int

@app.put("/installations/transfer")
def transfer_jobs(transfer_data: TransferJob, db: Session = Depends(get_db)):
    # Validate new technician
    new_tech = db.query(models.Technician).filter(models.Technician.id == transfer_data.new_technician_id).first()
    if not new_tech:
        raise HTTPException(status_code=404, detail="New technician not found")
    
    # Bulk update
    updated_count = db.query(models.Installation).filter(
        models.Installation.id.in_(transfer_data.installation_ids)
    ).update(
        {models.Installation.technician_id: transfer_data.new_technician_id},
        synchronize_session=False
    )
    
    db.commit()

    # Log Activity
    log_activity(
        db,
        action="Transferred Jobs",
        details=f"Transferred {updated_count} jobs to {new_tech.name}",
        category="JOB",
        technician_id=transfer_data.new_technician_id
    )

    return {"message": f"Successfully transferred {updated_count} jobs to {new_tech.name}"}


@app.get("/technicians", response_model=List[TechnicianDisplay])
def get_technicians(db: Session = Depends(get_db)):
    return db.query(models.Technician).all()

@app.post("/technicians", response_model=TechnicianDisplay)
def create_technician(tech: TechnicianCreate, db: Session = Depends(get_db)):
    db_tech = models.Technician(
        name=tech.name,
        email=tech.email,
        phone=tech.phone,
        status=tech.status
    )
    db.add(db_tech)
    db.commit()
    db.refresh(db_tech)

    # Log Activity
    log_activity(
        db,
        action="Created Technician",
        details=f"Name: {db_tech.name}, Status: {db_tech.status}",
        category="TECHNICIAN"
    )

    return db_tech

@app.delete("/technicians/{id}")
def delete_technician(id: int, db: Session = Depends(get_db)):
    db_tech = db.query(models.Technician).filter(models.Technician.id == id).first()
    if not db_tech:
        raise HTTPException(status_code=404, detail="Technician not found")
    db.delete(db_tech)
    db.commit()

    # Log Activity
    log_activity(
        db,
        action="Deleted Technician",
        details=f"Deleted technician with ID {id}",
        category="TECHNICIAN"
    )

    return {"message": "Technician deleted"}


# --- Dashboard & Logs ---

@app.get("/teknisi/dashboard/stats", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_jobs = db.query(models.Installation).count()
    new_jobs = db.query(models.Installation).filter(models.Installation.status == "Pending").count()
    process_jobs = db.query(models.Installation).filter(models.Installation.status == "Process").count()
    done_jobs = db.query(models.Installation).filter(models.Installation.status == "Complete").count()
    
    # Calculate Daily Done Jobs (since 06:00 WIB reset)
    # WIB is UTC+7. 06:00 AM WIB is 11:00 PM UTC the previous day.
    now_utc = datetime.utcnow()
    now_wib = now_utc + timedelta(hours=7)
    reset_today_wib = now_wib.replace(hour=6, minute=0, second=0, microsecond=0)
    
    if now_wib < reset_today_wib:
        reset_time_wib = reset_today_wib - timedelta(days=1)
    else:
        reset_time_wib = reset_today_wib
        
    reset_time_utc = reset_time_wib - timedelta(hours=7)
    
    daily_done_jobs = db.query(models.ActivityLog).filter(
        models.ActivityLog.action == "Updated status to Complete",
        models.ActivityLog.created_at >= reset_time_utc
    ).count()
    
    total_techs = db.query(models.Technician).count()
    active_techs = db.query(models.Technician).filter(models.Technician.status == "Active").count()
    
    return {
        "total_jobs": total_jobs,
        "new_jobs": new_jobs,
        "process_jobs": process_jobs,
        "done_jobs": done_jobs,
        "daily_done_jobs": daily_done_jobs,
        "total_technicians": total_techs,
        "active_technicians": active_techs
    }

@app.get("/teknisi/dashboard/logs", response_model=List[ActivityLogDisplay])
def get_activity_logs(limit: int = 20, db: Session = Depends(get_db)):
    return db.query(models.ActivityLog).order_by(models.ActivityLog.created_at.desc()).limit(limit).all()

@app.get("/teknisi/dashboard/performances", response_model=List[TechnicianPerformance])
def get_technician_performances(db: Session = Depends(get_db)):
    techs = db.query(models.Technician).all()
    results = []
    for tech in techs:
        # Get job counts by status for this technician
        pending = db.query(models.Installation).filter(
            models.Installation.technician_id == tech.id,
            models.Installation.status == "Pending"
        ).count()
        process = db.query(models.Installation).filter(
            models.Installation.technician_id == tech.id,
            models.Installation.status == "Process"
        ).count()
        problem = db.query(models.Installation).filter(
            models.Installation.technician_id == tech.id,
            models.Installation.status == "Problem"
        ).count()
        done = db.query(models.Installation).filter(
            models.Installation.technician_id == tech.id,
            models.Installation.status == "Complete"
        ).count()
        
        total = pending + process + problem + done
        
        results.append({
            "id": tech.id,
            "name": tech.name,
            "pending_jobs": pending,
            "process_jobs": process,
            "problem_jobs": problem,
            "done_jobs": done,
            "total_jobs": total
        })
    return results


# --- OLT Models ---

class OLTBase(BaseModel):
    name: str
    ip_address: str
    port: int = 23 # Telnet Port
    snmp_port: int = 161 # SNMP Port
    olt_type: str
    # connection_type is deprecated/removed in UI but we keep it optional or ignore
    username: Optional[str] = None
    password: Optional[str] = None
    snmp_community: Optional[str] = None
    snmp_version: str = "2c"
    status: str = "Active"
    
    # Defaults
    default_tcont_profile: Optional[str] = None
    default_traffic_profile: Optional[str] = None
    default_vlan_id: Optional[int] = None
    default_vlan_profile: Optional[str] = None
    provisioning_syntax: Optional[str] = None

class OLTCreate(OLTBase):
    pass

class OLTUpdate(BaseModel):
    name: Optional[str] = None
    ip_address: Optional[str] = None
    port: Optional[int] = None
    snmp_port: Optional[int] = None
    olt_type: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None
    snmp_community: Optional[str] = None
    snmp_version: Optional[str] = None
    status: Optional[str] = None
    default_tcont_profile: Optional[str] = None
    default_traffic_profile: Optional[str] = None
    default_vlan_id: Optional[int] = None
    default_vlan_profile: Optional[str] = None
    provisioning_syntax: Optional[str] = None

class OLTDisplay(OLTBase):
    id: int
    is_connected: bool
    last_connected: Optional[datetime]
    created_at: datetime
    class Config:
        from_attributes = True

# --- OLT Connection Helpers ---
import asyncio
from concurrent.futures import ThreadPoolExecutor
from netmiko import ConnectHandler
from pysnmp.hlapi.asyncio import (
    getCmd, SnmpEngine, CommunityData, UdpTransportTarget, 
    ContextData, ObjectType, ObjectIdentity
)

# Helper for running sync functions in threadpool
async def run_sync(func, *args, **kwargs):
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, lambda: func(*args, **kwargs))

def test_telnet_connection_sync(ip, port, username, password, device_type="zte_c320"): 
    try:
        device = {
            'device_type': 'zte_zxros_telnet', 
            'host': ip,
            'port': port,
            'username': username,
            'password': password,
        }
        
        if "HIOSO" in device_type.upper():
             device['device_type'] = 'generic_termserver_telnet' 

        net_connect = ConnectHandler(**device)
        net_connect.disconnect()
        return True, "Telnet Connection Successful"
    except Exception as e:
        return False, f"Telnet Error: {str(e)}"

# Async wrapper for telnet
async def test_telnet_connection(ip, port, username, password, device_type="zte_c320"):
    return await run_sync(test_telnet_connection_sync, ip, port, username, password, device_type)

async def test_snmp_connection(ip, port, community, version="2c"):
    try:
        errorIndication, errorStatus, errorIndex, varBinds = await getCmd(
            SnmpEngine(),
            CommunityData(community, mpModel=1 if version=="2c" else 0),
            UdpTransportTarget((ip, port), timeout=2.0, retries=1),
            ContextData(),
            ObjectType(ObjectIdentity('1.3.6.1.2.1.1.1.0'))
        )
        
        if errorIndication:
            return False, f"SNMP Error: {errorIndication}"
        elif errorStatus:
            return False, f"SNMP Status Error: {errorStatus.prettyPrint()}"
        else:
            return True, "SNMP Connection Successful"
            
    except Exception as e:
        return False, f"SNMP Exception: {str(e)}"

# --- OLT Endpoints ---

class TestConnectionRequest(BaseModel):
    ip_address: str
    port: int # Can be telnet or snmp port depending on protocol
    protocol: str # 'Telnet' or 'SNMP'
    username: Optional[str] = None
    password: Optional[str] = None
    snmp_community: Optional[str] = None
    snmp_version: Optional[str] = "2c"
    olt_type: Optional[str] = "ZTE_C320"

@app.post("/olts/test")
async def test_olt_connection_endpoint(req: TestConnectionRequest):
    if req.protocol == "Telnet":
        success, message = await test_telnet_connection(req.ip_address, req.port, req.username, req.password, req.olt_type)
    else: # SNMP
        success, message = await test_snmp_connection(req.ip_address, req.port, req.snmp_community, req.snmp_version)
        
    if not success:
         raise HTTPException(status_code=400, detail=message)
    return {"message": message}

@app.post("/olts", response_model=OLTDisplay)
def create_olt(olt: OLTCreate, db: Session = Depends(get_db)):
    db_olt = models.OLT(
        name=olt.name,
        ip_address=olt.ip_address,
        port=olt.port,
        snmp_port=olt.snmp_port,
        olt_type=olt.olt_type,
        connection_type="Dual", # Hardcoded or meaningless now
        username=olt.username,
        password=olt.password,
        snmp_community=olt.snmp_community,
        snmp_version=olt.snmp_version,
        status=olt.status,
        is_connected=False,
        default_tcont_profile=olt.default_tcont_profile,
        default_traffic_profile=olt.default_traffic_profile,
        default_vlan_id=olt.default_vlan_id,
        default_vlan_profile=olt.default_vlan_profile,
        provisioning_syntax=olt.provisioning_syntax
    )
    db.add(db_olt)
    db.commit()
    db.refresh(db_olt)
    return db_olt

@app.put("/olts/{id}", response_model=OLTDisplay)
def update_olt(id: int, olt_update: OLTUpdate, db: Session = Depends(get_db)):
    db_olt = db.query(models.OLT).filter(models.OLT.id == id).first()
    if not db_olt:
        raise HTTPException(status_code=404, detail="OLT not found")
    
    update_data = olt_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_olt, key, value)
        
    db.commit()
    db.refresh(db_olt)
    return db_olt

@app.get("/olts", response_model=List[OLTDisplay])
def get_olts(db: Session = Depends(get_db)):
    return db.query(models.OLT).all()


# --- Provisioning Models ---

class UncfgOnu(BaseModel):
    onu_index: str
    sn: str
    state: str

class GlobalUncfgOnu(UncfgOnu):
    olt_id: int
    olt_name: str
    # Add defaults here so frontend can pre-fill immediately
    default_tcont_profile: Optional[str] = None
    default_traffic_profile: Optional[str] = None
    default_vlan_id: Optional[int] = None
    default_vlan_profile: Optional[str] = None

@app.get("/provisioning/scan-all", response_model=List[GlobalUncfgOnu])
async def scan_all_olts_endpoint(db: Session = Depends(get_db)):
    olts = db.query(models.OLT).filter(models.OLT.status == "Active").all()
    
    async def fetch_uncfg(olt):
        try:
            device = {
                'device_type': 'zte_zxros_telnet', 
                'host': olt.ip_address,
                'port': olt.port,
                'username': olt.username,
                'password': olt.password,
                'timeout': 10,
            }
            if "HIOSO" in olt.olt_type.upper():
                 device['device_type'] = 'generic_termserver_telnet' 

            def run_cmd():
                with ConnectHandler(**device) as net_connect:
                    net_connect.enable()
                    output = net_connect.send_command("show gpon onu uncfg")
                    return output

            output = await run_sync(run_cmd)
            
            results = []
            lines = output.splitlines()
            for line in lines:
                if "gpon-onu" in line:
                    parts = line.split()
                    if len(parts) >= 3:
                         results.append(GlobalUncfgOnu(
                             onu_index=parts[0],
                             sn=parts[1],
                             state=parts[2],
                             olt_id=olt.id,
                             olt_name=olt.name,
                             default_tcont_profile=olt.default_tcont_profile,
                             default_traffic_profile=olt.default_traffic_profile,
                             default_vlan_id=olt.default_vlan_id,
                             default_vlan_profile=olt.default_vlan_profile
                         ))
            return results
        except Exception as e:
            print(f"Error scanning OLT {olt.name}: {e}")
            return []

    # Run scans concurrently
    if not olts:
        return []
        
    tasks = [fetch_uncfg(olt) for olt in olts]
    results_lists = await asyncio.gather(*tasks)
    
    # Flatten list
    all_results = [item for sublist in results_lists for item in sublist]
    return all_results

@app.get("/provisioning/uncfg/{olt_id}", response_model=List[UncfgOnu])
async def get_olt_uncfg_endpoint(olt_id: int, db: Session = Depends(get_db)):
    olt = db.query(models.OLT).filter(models.OLT.id == olt_id).first()
    if not olt:
        raise HTTPException(status_code=404, detail="OLT not found")
        
    def run_scan():
        try:
            device = {
                'device_type': 'zte_zxros_telnet', 
                'host': olt.ip_address,
                'port': olt.port,
                'username': olt.username,
                'password': olt.password,
                'timeout': 10,
            }
            if "HIOSO" in olt.olt_type.upper():
                 device['device_type'] = 'generic_termserver_telnet' 

            with ConnectHandler(**device) as net_connect:
                net_connect.enable()
                output = net_connect.send_command("show gpon onu uncfg")
                
                results = []
                lines = output.splitlines()
                for line in lines:
                    if "gpon-onu" in line:
                        parts = line.split()
                        if len(parts) >= 3:
                             results.append(UncfgOnu(
                                 onu_index=parts[0],
                                 sn=parts[1],
                                 state=parts[2]
                             ))
                return results
        except Exception as e:
            print(f"Error scanning OLT {olt.name}: {e}")
            return []

    return await run_sync(run_scan)

class ProvisionRequest(BaseModel):
    olt_id: int
    onu_index: str # e.g. gpon-onu_1/2/1:1
    sn: str
    onu_id: int
    
    # Customer Info
    name: str # Customer Name
    username: str # PPPoE Username
    password: str # PPPoE Password
    
    # Technical Details
    onu_type: str = "ALL"
    tcont_profile: str = "default"
    service_name: str = "default"
    service_desc: str = "HSD_INTERNET"
    traffic_profile: str = "default"
    vlan_id: int = 1
    vlan_profile: str = "PPPOE"

@app.post("/provisioning/configure")
async def provision_onu_endpoint(req: ProvisionRequest, db: Session = Depends(get_db)):
    olt = db.query(models.OLT).filter(models.OLT.id == req.olt_id).first()
    if not olt:
        raise HTTPException(status_code=404, detail="OLT not found")
        
    try:
        # Parse interface from onu_index
        # Format: gpon-onu_1/2/1:1 -> interface: 1/2/1
        match = re.search(r'gpon-onu_(\d+/\d+/\d+):', req.onu_index)
        if not match:
             # Try failover parsing or error
             match = re.search(r'_(\d+/\d+/\d+)', req.onu_index)
             if not match:
                raise HTTPException(status_code=400, detail="Could not parse interface from ONU Index")
        
        interface = match.group(1)
        
        def run_provisioning():
            device = {
                'device_type': 'zte_zxros_telnet', 
                'host': olt.ip_address,
                'port': olt.port,
                'username': olt.username,
                'password': olt.password,
            }
            if "HIOSO" in olt.olt_type.upper():
                 device['device_type'] = 'generic_termserver_telnet' 

            if olt.provisioning_syntax:
                # Use custom syntax
                raw_syntax = olt.provisioning_syntax
                # Replace placeholders
                placeholders = {
                    "interface": interface,
                    "onu_id": str(req.onu_id),
                    "sn": req.sn,
                    "name": req.name,
                    "username": req.username,
                    "password": req.password,
                    "tcont_profile": req.tcont_profile,
                    "traffic_profile": req.traffic_profile,
                    "vlan_id": str(req.vlan_id),
                    "vlan_profile": req.vlan_profile,
                    "service_desc": req.service_desc
                }
                
                cmd_sequence = []
                for line in raw_syntax.splitlines():
                    cmd = line.strip()
                    if not cmd: continue
                    for key, val in placeholders.items():
                        cmd = cmd.replace(f"{{{{{key}}}}}", val)
                    cmd_sequence.append(cmd)
            else:
                # Fallback to default ZTE sequence
                cmd_sequence = [
                    "conf t",
                    f"interface gpon-olt_{interface}",
                    f"onu {req.onu_id} type {req.onu_type} sn {req.sn}",
                    "exit",
                    f"interface gpon-onu_{interface}:{req.onu_id}",
                    f"name {req.name}",
                    f"description {req.service_desc}",
                    f"tcont 1 profile {req.tcont_profile}",
                    "gemport 1 tcont 1",
                    f"service-port 1 vport 1 user-vlan {req.vlan_id} vlan {req.vlan_id}",
                    "exit",
                    f"pon-onu-mng gpon-onu_{interface}:{req.onu_id}",
                    f"service 1 gemport 1 vlan {req.vlan_id}",
                    f"wan-ip 1 mode pppoe username {req.username} password {req.password} vlan-profile {req.vlan_profile} host 1",
                    "wan 1 ethuni 1 ssid 1 service internet host 1",
                    "exit",
                    "write"
                ]

            output_log = ""
            with ConnectHandler(**device) as net_connect:
                net_connect.enable()
                for cmd in cmd_sequence:
                    # Use expect_string to allow prompt changes (e.g. config mode)
                    output = net_connect.send_command(cmd, expect_string=r"#")
                    output_log += f"\nCMD: {cmd}\nOUT: {output}"
            return output_log

        log = await run_sync(run_provisioning)
        return {"message": "Provisioning command execution completed", "log": log}

    except Exception as e:
         raise HTTPException(status_code=500, detail=f"Provisioning Failed: {str(e)}")

@app.get("/provisioning/next-id/{olt_id}")
async def get_next_onu_id_endpoint(olt_id: int, interface: str, db: Session = Depends(get_db)):
    olt = db.query(models.OLT).filter(models.OLT.id == olt_id).first()
    if not olt:
        raise HTTPException(status_code=404, detail="OLT not found")
        
    def get_next_id():
        try:
             # Parse interface from input (e.g. gpon-onu_1/2/1:1) -> gpon-olt_1/2/1
            if "gpon-onu" in interface:
                # Extract 1/2/1
                match = re.search(r'gpon-onu_(\d+/\d+/\d+)', interface)
                if match:
                    target_interface = f"gpon-olt_{match.group(1)}"
                else:
                    # Fallback
                    target_interface = interface.replace("gpon-onu", "gpon-olt").split(":")[0]
            else:
                 target_interface = interface

            device = {
                'device_type': 'zte_zxros_telnet',
                'host': olt.ip_address,
                'port': olt.port,
                'username': olt.username,
                'password': olt.password,
                'global_delay_factor': 0.5,
            }
            if "HIOSO" in olt.olt_type.upper():
                 device['device_type'] = 'generic_termserver_telnet' 

            with ConnectHandler(**device) as net_connect:
                net_connect.enable()
                # Use show running-config to see configured ONUs
                cmd = f"show running-config interface {target_interface}"
                output = net_connect.send_command(cmd)
                
                # Output example:
                # interface gpon-olt_1/2/1
                #   onu 1 type ALL sn ...
                #   onu 2 type ALL sn ...
                
                used_ids = set()
                for line in output.splitlines():
                    line = line.strip()
                    if line.startswith("onu "):
                        # Format: onu 1 type ...
                        parts = line.split()
                        if len(parts) > 1 and parts[1].isdigit():
                            used_ids.add(int(parts[1]))
                
                # Find first hole
                for i in range(1, 129):
                    if i not in used_ids:
                        return i
                
                return None # Full
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to get next ID: {str(e)}")

    next_id = await run_sync(get_next_id)
    
    if next_id is None:
         # Return a specific structure or error that frontend can distinguish as "FULL"
         return {"next_id": None, "status": "FULL", "message": "PON Port is Full (Max 128)"}
         
    return {"next_id": next_id, "status": "AVAILABLE", "message": "Found free ID"}

@app.get("/provisioning/init-data/{olt_id}")
async def get_provisioning_init_data(olt_id: int, interface: Optional[str] = None, quick: bool = False, db: Session = Depends(get_db)):
    olt = db.query(models.OLT).filter(models.OLT.id == olt_id).first()
    if not olt:
        raise HTTPException(status_code=404, detail="OLT not found")

    async def fetch_telnet_data():
        # Initialize result with OLT defaults from DB
        result = {
            "next_id": None,
            "id_status": "NONE",
            "message": "Initializing...",
            "defaults": {
                "tcont": olt.default_tcont_profile,
                "traffic": olt.default_traffic_profile,
                "vlan_id": olt.default_vlan_id,
                "vlan_profile": olt.default_vlan_profile
            },
            "tcont": [],
            "traffic": [],
            "vlan_profiles": [],
            "vlan_ids": []
        }
        
        try:
            device = {
                'device_type': 'zte_zxros_telnet',
                'host': olt.ip_address,
                'port': olt.port,
                'username': olt.username,
                'password': olt.password,
                'global_delay_factor': 0.5,
            }
            if olt.olt_type and "HIOSO" in olt.olt_type.upper():
                 device['device_type'] = 'generic_termserver_telnet' 

            def run_sync_telnet():
                with ConnectHandler(**device) as net_connect:
                    net_connect.enable()
                    
                    if interface:
                        # Normalize target_interface to gpon-olt_X/Y/Z
                        match = re.search(r'(\d+/\d+/\d+)', interface)
                        if match:
                            target_interface = f"gpon-olt_{match.group(1)}"
                        else:
                            target_interface = interface
                        
                        output_id = net_connect.send_command(f"show running-config interface {target_interface}")
                        # More robust parsing: find any "onu ID" pattern in the config
                        found_ids = re.findall(r'^\s*onu\s+(\d+)\s+', output_id, re.MULTILINE)
                        used_ids = {int(id_str) for id_str in found_ids}

                        # Fallback: try show gpon onu state (it gives IDs in format gpon-onu_1/2/1:ID)
                        if not used_ids:
                            output_state = net_connect.send_command(f"show gpon onu state {target_interface}")
                            match_prefix = target_interface.replace("gpon-olt", "gpon-onu")
                            found_ids_state = re.findall(rf'{re.escape(match_prefix)}:(\d+)', output_state)
                            used_ids.update({int(id_str) for id_str in found_ids_state})

                        print(f"DEBUG: OLT {olt.name} Target: {target_interface} Used IDs: {used_ids}")
                        
                        for i in range(1, 129):
                            if i not in used_ids:
                                result["next_id"] = i
                                result["id_status"] = "AVAILABLE"
                                result["message"] = "Found free ID"
                                break
                        if result["next_id"] is None:
                            result["id_status"] = "FULL"
                            result["message"] = "PON Port is Full"

                    if quick:
                        return result

                    # 2. Get Profiles
                    output_tcont = net_connect.send_command("show gpon profile tcont")
                    for line in output_tcont.splitlines():
                        if "Profile name" in line:
                            parts = line.split(":")
                            if len(parts) > 1:
                                name = parts[1].strip()
                                if name: result["tcont"].append(name)

                    output_traffic = net_connect.send_command("show gpon profile traffic")
                    for line in output_traffic.splitlines():
                        if "Profile name" in line:
                            parts = line.split(":")
                            if len(parts) > 1:
                                name = parts[1].strip()
                                if name: result["traffic"].append(name)
                    
                    output_vlan_prof = net_connect.send_command("show gpon onu profile vlan")
                    for line in output_vlan_prof.splitlines():
                        if "Profile name:" in line:
                            parts = line.split(":")
                            if len(parts) > 1:
                                name = parts[1].strip()
                                if name: result["vlan_profiles"].append(name)

                    # 3. Get VLAN IDs
                    output_vlan = net_connect.send_command("show vlan summary")
                    is_parsing = False
                    for line in output_vlan.splitlines():
                        if "Details are following:" in line:
                            is_parsing = True
                            continue
                        if is_parsing:
                            if not line.strip() or "ZXAN#" in line: break
                            parts = line.strip().split(',')
                            for part in parts:
                                part = part.strip()
                                if '-' in part:
                                    try:
                                        s, e = map(int, part.split('-'))
                                        result["vlan_ids"].extend(range(s, e + 1))
                                    except: pass
                                elif part.isdigit():
                                    result["vlan_ids"].append(int(part))
                    return result

            return await run_sync(run_sync_telnet)
        except Exception as e:
            result["message"] = f"Telnet Error: {str(e)}"
            return result

    return await fetch_telnet_data()

@app.delete("/olts/{id}")
def delete_olt(id: int, db: Session = Depends(get_db)):
    db_olt = db.query(models.OLT).filter(models.OLT.id == id).first()
    if not db_olt:
        raise HTTPException(status_code=404, detail="OLT not found")
    db.delete(db_olt)
    db.commit()
    return {"message": "OLT deleted"}
