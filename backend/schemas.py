from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DishBase(BaseModel):
    id: str
    name: str
    price: float
    desc: Optional[str] = None
    image: str

    class Config:
        orm_mode = True
        from_attributes = True

class DishCreate(BaseModel):
    name: str
    price: float
    desc: Optional[str] = None
    image: Optional[str] = None

class DishUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    desc: Optional[str] = None
    image: Optional[str] = None

class RestaurantBase(BaseModel):
    id: int
    name: str
    cuisine: str
    image: str
    rating: float
    delivery_time: str
    average_price: str
    owner_email: Optional[str] = None

    class Config:
        orm_mode = True
        from_attributes = True

class RestaurantWithDishes(RestaurantBase):
    dishes: List[DishBase] = []

# New Order and OrderItem Schemas
class OrderItemCreate(BaseModel):
    dish_name: str
    price: float
    quantity: int

class OrderCreate(BaseModel):
    restaurant_name: str
    total_price: float
    customer_name: str
    customer_email: str
    delivery_address: str
    payment_method: str = "card"
    items: List[OrderItemCreate]

class OrderItemSchema(BaseModel):
    id: int
    order_id: int
    dish_name: str
    price: float
    quantity: int

    class Config:
        orm_mode = True
        from_attributes = True

class OrderSchema(BaseModel):
    id: int
    restaurant_name: str
    total_price: float
    customer_name: str
    customer_email: str
    delivery_address: str
    payment_method: str
    status: str
    created_at: Optional[datetime] = None
    items: List[OrderItemSchema]

    class Config:
        orm_mode = True
        from_attributes = True

class OrderStatusUpdate(BaseModel):
    status: str


class UserRegister(BaseModel):
    fullName: str
    email: str
    password: str
    role: str  # "customer" or "restaurant"


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    fullName: str
    email: str
    role: str

    class Config:
        orm_mode = True
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse



