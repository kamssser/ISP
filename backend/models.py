from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from backend.database import Base
import datetime

class PackagePlan(Base):
    __tablename__ = "package_plans"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True)
    price = Column(Float)
    speed_mbps = Column(Integer)
    is_taxable = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class MarketingSales(Base):
    __tablename__ = "marketing_sales"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True)
    type = Column(String(50)) # Agent, Channel
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Installation(Base):
    __tablename__ = "installations"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255))
    identity_number = Column(String(50))
    phone_number = Column(String(20))
    email = Column(String(255), nullable=True)
    address = Column(Text)
    city = Column(String(100))
    postal_code = Column(String(20))
    coordinates = Column(String(100), nullable=True)
    
    package_plan_id = Column(Integer, ForeignKey("package_plans.id"))
    package_plan = relationship("PackagePlan")
    
    marketing_sales_id = Column(Integer, ForeignKey("marketing_sales.id"))
    marketing_sales = relationship("MarketingSales")
    
    technician_id = Column(Integer, ForeignKey("technicians.id"), nullable=True)
    technician = relationship("Technician")

    installation_date = Column(DateTime)
    ktp_photo_path = Column(String(500), nullable=True)
    house_photo_path = Column(String(500), nullable=True)
    
    status = Column(String(50), default="Pending")
    status_reason = Column(Text, nullable=True)
    custom_id = Column(String(20), unique=True, nullable=True)
    pppoe_password = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Technician(Base):
    __tablename__ = "technicians"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    email = Column(String(255), unique=True, index=True, nullable=True)
    phone = Column(String(20))
    status = Column(String(50), default="Active")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class OLT(Base):
    __tablename__ = "olts"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True)
    ip_address = Column(String(50))
    port = Column(Integer, default=23) # Telnet Port
    snmp_port = Column(Integer, default=161) # SNMP Port
    olt_type = Column(String(50)) # ZTE_C300, ZTE_C320, HIOSO
    connection_type = Column(String(50), default="Telnet") # Telnet, SNMP
    
    # Credentials for Telnet
    username = Column(String(100), nullable=True)
    password = Column(String(100), nullable=True)
    
    # SNMP
    snmp_community = Column(String(100), nullable=True)
    snmp_version = Column(String(10), default="2c")
    
    status = Column(String(50), default="Active") # Active, Inactive
    is_connected = Column(Boolean, default=False)
    last_connected = Column(DateTime, nullable=True)

    # Defaults for Provisioning
    default_tcont_profile = Column(String(255), nullable=True)
    default_traffic_profile = Column(String(255), nullable=True)
    default_vlan_id = Column(Integer, nullable=True)
    default_vlan_profile = Column(String(255), nullable=True)
    provisioning_syntax = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(255))
    details = Column(Text)
    category = Column(String(50)) # JOB, TECHNIER, SYSTEM, etc.
    technician_id = Column(Integer, ForeignKey("technicians.id"), nullable=True)
    technician = relationship("Technician")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
