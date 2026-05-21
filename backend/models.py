from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Restaurant(Base):
    __tablename__ = "restaurants"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    cuisine = Column(String(255), nullable=False)
    image = Column(String(500), nullable=False)
    rating = Column(Float, nullable=False, default=0.0)
    delivery_time = Column(String(100), nullable=False)
    average_price = Column(String(100), nullable=False)
    owner_email = Column(String(255), nullable=True, unique=True)

    # Eager loading with lazy="joined" reduces queries when getting restaurants
    dishes = relationship("Dish", back_populates="restaurant", cascade="all, delete-orphan", lazy="joined")

class Dish(Base):
    __tablename__ = "dishes"

    id = Column(String(100), primary_key=True, index=True)
    restaurant_id = Column(Integer, ForeignKey("restaurants.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    price = Column(Float, nullable=False)
    desc = Column(Text, nullable=True)
    image = Column(String(500), nullable=False)

    restaurant = relationship("Restaurant", back_populates="dishes")

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    restaurant_name = Column(String(255), nullable=False)
    total_price = Column(Float, nullable=False)
    customer_name = Column(String(255), nullable=False)
    customer_email = Column(String(255), nullable=False)
    delivery_address = Column(String(500), nullable=False)
    payment_method = Column(String(50), nullable=False, default="card")
    status = Column(String(100), nullable=False, default="Pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    dish_name = Column(String(255), nullable=False)
    price = Column(Float, nullable=False)
    quantity = Column(Integer, nullable=False)

    order = relationship("Order", back_populates="items")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    fullName = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)  # "customer" or "restaurant"


