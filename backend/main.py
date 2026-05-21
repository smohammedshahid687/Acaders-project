from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import List
import jwt

import models
import schemas
import security
from database import get_db, engine
from sqlalchemy import text

# Run safe automatic migration for owner_email
try:
    with engine.connect() as conn:
        result = conn.execute(text("SHOW COLUMNS FROM restaurants LIKE 'owner_email'")).fetchone()
        if not result:
            conn.execute(text("ALTER TABLE restaurants ADD COLUMN owner_email VARCHAR(255) NULL UNIQUE"))
            conn.commit()
            print("Successfully migrated restaurants table: added owner_email column.")
except Exception as e:
    print(f"Migration notice (can be ignored on fresh setups): {e}")

# Ensure all database tables exist on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="BiteDash API",
    description="Backend API for BiteDash Food Delivery Platform",
    version="1.0.0"
)

# Configure CORS to allow React development server
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security_scheme = HTTPBearer(auto_error=False)

def get_current_user(
    db: Session = Depends(get_db), 
    auth: HTTPAuthorizationCredentials = Depends(security_scheme)
):
    if not auth:
        raise HTTPException(status_code=401, detail="Not authenticated. Please log in.")
    token = auth.credentials
    try:
        payload = jwt.decode(token, security.SECRET_KEY, algorithms=[security.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Could not validate credentials.")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Token has expired or is invalid.")
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User account not found.")
    return user

@app.post("/api/auth/register", response_model=schemas.UserResponse, status_code=201)
def register_user(user_data: schemas.UserRegister, db: Session = Depends(get_db)):
    # Check if email is already registered
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="An account with this email address already exists.")
        
    try:
        hashed_password = security.get_password_hash(user_data.password)
        db_user = models.User(
            fullName=user_data.fullName,
            email=user_data.email,
            password_hash=hashed_password,
            role=user_data.role
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        # If user is registered as kitchen/restaurant role, auto-provision a managed restaurant
        if db_user.role == "restaurant":
            existing_restaurant = db.query(models.Restaurant).filter(models.Restaurant.owner_email == db_user.email).first()
            if not existing_restaurant:
                prefix = db_user.email.split("@")[0].replace(".", " ").title()
                restaurant = models.Restaurant(
                    name=f"{prefix}'s Gourmet Kitchen",
                    cuisine="Chef's Specials",
                    image="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
                    rating=5.0,
                    delivery_time="20-30 min",
                    average_price="$$ (Moderate)",
                    owner_email=db_user.email
                )
                db.add(restaurant)
                db.commit()
                
        return db_user
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@app.post("/api/auth/login", response_model=schemas.TokenResponse)
def login_user(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    if not user or not security.verify_password(login_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email address or password.")
        
    access_token = security.create_access_token(data={"sub": user.email, "role": user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Welcome to the BiteDash API",
        "endpoints": {
            "restaurants": "/api/restaurants"
        }
    }

@app.get("/api/restaurants", response_model=List[schemas.RestaurantWithDishes])
def get_restaurants(db: Session = Depends(get_db)):
    try:
        # Fetching all restaurants with eager-loaded dishes
        restaurants = db.query(models.Restaurant).all()
        return restaurants
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Database query failed: {str(e)}"
        )

@app.get("/api/restaurants/{restaurant_id}", response_model=schemas.RestaurantWithDishes)
def get_restaurant(restaurant_id: int, db: Session = Depends(get_db)):
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail=f"Restaurant with ID {restaurant_id} not found."
        )
    return restaurant

@app.post("/api/orders", response_model=schemas.OrderSchema, status_code=201)
def create_order(order_data: schemas.OrderCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    try:
        # Create Order record
        db_order = models.Order(
            restaurant_name=order_data.restaurant_name,
            total_price=order_data.total_price,
            customer_name=order_data.customer_name,
            customer_email=order_data.customer_email,
            delivery_address=order_data.delivery_address,
            payment_method=order_data.payment_method,
            status="Pending"
        )
        db.add(db_order)
        db.flush() # Yields db_order.id
        
        # Create OrderItem records
        for item in order_data.items:
            db_item = models.OrderItem(
                order_id=db_order.id,
                dish_name=item.dish_name,
                price=item.price,
                quantity=item.quantity
            )
            db.add(db_item)
            
        db.commit()
        db.refresh(db_order)
        return db_order
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to place order: {str(e)}"
        )

# Get or create a restaurant managed by a specific email
@app.get("/api/restaurants/managed/{email}", response_model=schemas.RestaurantWithDishes)
def get_managed_restaurant(email: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Verify owner authorization
    if current_user.email != email:
        raise HTTPException(status_code=403, detail="You do not have permission to manage this kitchen.")
        
    try:
        restaurant = db.query(models.Restaurant).filter(models.Restaurant.owner_email == email).first()
        if not restaurant:
            # Extract a name from email or use owner name
            prefix = email.split("@")[0].replace(".", " ").title()
            # Dynamic tenant provisioning
            restaurant = models.Restaurant(
                name=f"{prefix}'s Gourmet Kitchen",
                cuisine="Chef's Specials",
                image="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
                rating=5.0,
                delivery_time="20-30 min",
                average_price="$$ (Moderate)",
                owner_email=email
            )
            db.add(restaurant)
            db.commit()
            db.refresh(restaurant)
        return restaurant
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve or provision managed restaurant: {str(e)}"
        )

# Add a dish to a specific restaurant
@app.post("/api/restaurants/{restaurant_id}/dishes", response_model=schemas.DishBase, status_code=201)
def create_dish(restaurant_id: int, dish_data: schemas.DishCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    import uuid
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
        
    # Verify owner authorization
    if current_user.email != restaurant.owner_email:
        raise HTTPException(status_code=403, detail="You do not have permission to add dishes to this kitchen.")
    
    # Generate a unique string ID
    dish_id = f"dish_{uuid.uuid4().hex[:8]}"
    
    # Check if we should assign a default image if none provided
    img_url = dish_data.image
    if not img_url or img_url.strip() == "":
        img_url = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=60"
        
    try:
        db_dish = models.Dish(
            id=dish_id,
            restaurant_id=restaurant_id,
            name=dish_data.name,
            price=dish_data.price,
            desc=dish_data.desc,
            image=img_url
        )
        db.add(db_dish)
        db.commit()
        db.refresh(db_dish)
        return db_dish
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create dish: {str(e)}"
        )

# Update a specific dish
@app.put("/api/dishes/{dish_id}", response_model=schemas.DishBase)
def update_dish(dish_id: str, dish_data: schemas.DishUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_dish = db.query(models.Dish).filter(models.Dish.id == dish_id).first()
    if not db_dish:
        raise HTTPException(status_code=404, detail="Dish not found")
        
    # Verify owner authorization
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == db_dish.restaurant_id).first()
    if not restaurant or current_user.email != restaurant.owner_email:
        raise HTTPException(status_code=403, detail="You do not have permission to edit dishes in this kitchen.")
    
    try:
        if dish_data.name is not None:
            db_dish.name = dish_data.name
        if dish_data.price is not None:
            db_dish.price = dish_data.price
        if dish_data.desc is not None:
            db_dish.desc = dish_data.desc
        if dish_data.image is not None and dish_data.image.strip() != "":
            db_dish.image = dish_data.image
            
        db.commit()
        db.refresh(db_dish)
        return db_dish
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update dish: {str(e)}"
        )

# Delete a specific dish
@app.delete("/api/dishes/{dish_id}")
def delete_dish(dish_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_dish = db.query(models.Dish).filter(models.Dish.id == dish_id).first()
    if not db_dish:
        raise HTTPException(status_code=404, detail="Dish not found")
        
    # Verify owner authorization
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.id == db_dish.restaurant_id).first()
    if not restaurant or current_user.email != restaurant.owner_email:
        raise HTTPException(status_code=403, detail="You do not have permission to delete dishes from this kitchen.")
    
    try:
        db.delete(db_dish)
        db.commit()
        return {"status": "success", "message": "Dish deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete dish: {str(e)}"
        )

# Fetch details for a specific order by ID
@app.get("/api/orders/{order_id}", response_model=schemas.OrderSchema)
def get_order(order_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    # Security: Verify that the user owns the order or manages the restaurant for this order
    if current_user.role == "customer" and current_user.email != order.customer_email:
        raise HTTPException(status_code=403, detail="You do not have permission to track this order.")
    elif current_user.role == "restaurant":
        restaurant = db.query(models.Restaurant).filter(models.Restaurant.owner_email == current_user.email).first()
        if not restaurant or order.restaurant_name != restaurant.name:
            raise HTTPException(status_code=403, detail="You do not have permission to access orders for this kitchen.")
            
    return order

# Fetch orders for a specific restaurant by name
@app.get("/api/restaurant/orders", response_model=List[schemas.OrderSchema])
def get_restaurant_orders(restaurant_name: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Verify that the current user owns this restaurant
    restaurant = db.query(models.Restaurant).filter(models.Restaurant.owner_email == current_user.email).first()
    if not restaurant or restaurant_name != restaurant.name:
        raise HTTPException(status_code=403, detail="You do not have permission to access orders for this kitchen.")
        
    try:
        orders = db.query(models.Order).filter(models.Order.restaurant_name == restaurant_name).order_by(models.Order.created_at.desc()).all()
        return orders
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch restaurant orders: {str(e)}"
        )

# Update order status
@app.put("/api/orders/{order_id}/status", response_model=schemas.OrderSchema)
def update_order_status(order_id: int, status_update: schemas.OrderStatusUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    # Verify permission to update status: either the restaurant owner of the order, or the customer of the order (for simulation updates)
    if current_user.role == "customer" and current_user.email != db_order.customer_email:
        raise HTTPException(status_code=403, detail="You do not have permission to manage this order.")
    elif current_user.role == "restaurant":
        restaurant = db.query(models.Restaurant).filter(models.Restaurant.owner_email == current_user.email).first()
        if not restaurant or db_order.restaurant_name != restaurant.name:
            raise HTTPException(status_code=403, detail="You do not have permission to manage this order.")
            
    try:
        db_order.status = status_update.status
        db.commit()
        db.refresh(db_order)
        return db_order
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update order status: {str(e)}"
        )



