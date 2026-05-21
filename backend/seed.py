import os
import pymysql
from dotenv import load_dotenv

# Resolve path relative to seed.py to ensure .env is read correctly
current_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(current_dir, ".env"))

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "bitedash_db")

def init_db():
    print("Connecting directly to MySQL to verify or create database...")
    connection = pymysql.connect(
        host=DB_HOST,
        port=int(DB_PORT),
        user=DB_USER,
        password=DB_PASSWORD
    )
    try:
        with connection.cursor() as cursor:
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
        connection.commit()
        print(f"Database '{DB_NAME}' verified/created.")
    finally:
        connection.close()

    # Now import database modules since the database is guaranteed to exist
    from database import engine, SessionLocal, Base
    from models import Restaurant, Dish, User
    from security import get_password_hash

    # Create tables
    print("Creating tables using SQLAlchemy metadata...")
    Base.metadata.create_all(bind=engine)
    print("Database tables verified/created.")

    db = SessionLocal()
    try:
        # Seed users if they do not exist yet
        user_count = db.query(User).count()
        if user_count == 0:
            print("Seeding default user accounts...")
            default_password_hash = get_password_hash("password123")
            
            # Create user profiles for the restaurants
            restaurant_emails = [
                ("Burger Craft Owner", "burger@bitedash.com"),
                ("The Pizza Press Owner", "pizza@bitedash.com"),
                ("Sushi Master Owner", "sushi@bitedash.com"),
                ("Pasta & Co Owner", "pasta@bitedash.com"),
                ("The Green Bowl Owner", "green@bitedash.com"),
                ("Sweet Treats Owner", "sweet@bitedash.com"),
            ]
            for name, email in restaurant_emails:
                user_obj = User(
                    fullName=name,
                    email=email,
                    password_hash=default_password_hash,
                    role="restaurant"
                )
                db.add(user_obj)
            
            # Seed a default customer for easy manual testing
            customer_obj = User(
                fullName="John Doe",
                email="john@example.com",
                password_hash=default_password_hash,
                role="customer"
            )
            db.add(customer_obj)
            db.commit()
            print("Default user accounts seeded successfully!")

        count = db.query(Restaurant).count()
        if count > 0:
            print("Restaurants already seeded. Skipping restaurant seeding.")
            return

        print("Seeding database with premium gourmet kitchens...")

        restaurants_data = [
            {
                "id": 1,
                "name": "Burger Craft & Co.",
                "cuisine": "Gourmet Burgers",
                "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
                "rating": 4.9,
                "delivery_time": "15-25 min",
                "average_price": "$$ (Moderate)",
                "owner_email": "burger@bitedash.com",
                "dishes": [
                    { "id": "b1", "name": "Double Truffle Burger", "price": 14.99, "desc": "Rich black truffle aioli, double Swiss cheese, caramelized onions on brioche", "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80" },
                    { "id": "b2", "name": "Spicy Jalapeno Crunch", "price": 12.99, "desc": "Crispy onion rings, fiery jalapenos, spicy house sauce, aged pepper jack", "image": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=300&q=80" },
                    { "id": "b3", "name": "Loaded Waffle Fries", "price": 6.99, "desc": "Cheddar cheese sauce, smoked bacon bits, chopped chives", "image": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=300&q=80" }
                ]
            },
            {
                "id": 2,
                "name": "The Pizza Press",
                "cuisine": "Artisanal Pizza",
                "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
                "rating": 4.8,
                "delivery_time": "20-30 min",
                "average_price": "$$ (Moderate)",
                "owner_email": "pizza@bitedash.com",
                "dishes": [
                    { "id": "p1", "name": "Hot Honey Pepperoni", "price": 16.99, "desc": "Double cup pepperoni, spicy hot honey drizzle, fresh basil, fresh mozzarella", "image": "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=300&q=80" },
                    { "id": "p2", "name": "White Truffle Mushroom", "price": 18.50, "desc": "Wild mushrooms, white truffle oil, fontina, fresh rosemary, shaved parmesan", "image": "https://images.unsplash.com/photo-1571066811602-71683a3f680d?auto=format&fit=crop&w=300&q=80" },
                    { "id": "p3", "name": "Cheesy Garlic Knots", "price": 5.99, "desc": "Warm garlic butter sauce, parmesan cheese, house marinara dip", "image": "https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?auto=format&fit=crop&w=300&q=80" }
                ]
            },
            {
                "id": 3,
                "name": "Sushi Master & Grill",
                "cuisine": "Japanese Sushi",
                "image": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
                "rating": 4.9,
                "delivery_time": "25-35 min",
                "average_price": "$$$ (Premium)",
                "owner_email": "sushi@bitedash.com",
                "dishes": [
                    { "id": "s1", "name": "Dragon Roll Special", "price": 19.99, "desc": "Battered eel, crisp cucumber, topped with layered fresh avocado and sweet unagi sauce", "image": "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=300&q=80" },
                    { "id": "s2", "name": "Volcano Roll", "price": 18.50, "desc": "Spicy tuna, soft shell crab, baked with a fiery sriracha cream sauce and tobiko", "image": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=300&q=80" },
                    { "id": "s3", "name": "Crunchy Tempura Shrimp", "price": 12.00, "desc": "Crispy fried shrimp tempura, sweet ginger soy dipping glaze", "image": "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=300&q=80" }
                ]
            },
            {
                "id": 4,
                "name": "Pasta & Co.",
                "cuisine": "Italian Pasta",
                "image": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
                "rating": 4.7,
                "delivery_time": "15-30 min",
                "average_price": "$$ (Moderate)",
                "owner_email": "pasta@bitedash.com",
                "dishes": [
                    { "id": "pa1", "name": "Truffle Mushroom Fettuccine", "price": 17.99, "desc": "Wild seasonal mushrooms, creamy parmesan garlic sauce, fresh parsley, white truffle", "image": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=300&q=80" },
                    { "id": "pa2", "name": "Classic Beef Lasagna", "price": 15.50, "desc": "Layered flat pasta, slow-cooked beef ragu, creamy bechamel, melted mozzarella", "image": "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=300&q=80" },
                    { "id": "pa3", "name": "Crispy Mozzarella Sticks", "price": 7.99, "desc": "Aged mozzarella in garlic herb breadcrumbs, warm house marinara", "image": "https://images.unsplash.com/photo-1531749668029-2db88e4b76ce?auto=format&fit=crop&w=300&q=80" }
                ]
            },
            {
                "id": 5,
                "name": "The Green Bowl",
                "cuisine": "Healthy Salads",
                "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
                "rating": 4.6,
                "delivery_time": "10-20 min",
                "average_price": "$ (Value)",
                "owner_email": "green@bitedash.com",
                "dishes": [
                    { "id": "g1", "name": "Avocado Quinoa Salad", "price": 13.50, "desc": "Organic kale, roasted sweet potatoes, tri-color quinoa, dynamic citrus vinaigrette", "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80" },
                    { "id": "g2", "name": "Sesame Ginger Tofu Bowl", "price": 12.99, "desc": "Crispy pan-fried organic tofu, sweet edamame, red cabbage, warm brown rice", "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80" },
                    { "id": "g3", "name": "Fresh Fruit Cooler", "price": 4.50, "desc": "Cold-pressed watermelon and lime juice with organic mint leaves", "image": "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=300&q=80" }
                ]
            },
            {
                "id": 6,
                "name": "Sweet Treats & Desserts",
                "cuisine": "Sweet Desserts",
                "image": "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
                "rating": 4.8,
                "delivery_time": "15-25 min",
                "average_price": "$ (Value)",
                "owner_email": "sweet@bitedash.com",
                "dishes": [
                    { "id": "d1", "name": "Molten Chocolate Lava Cake", "price": 8.99, "desc": "Warm rich dark chocolate cake with a molten center, vanilla bean gelato", "image": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=300&q=80" },
                    { "id": "d2", "name": "Warm Cinnamon Churros", "price": 7.50, "desc": "Spanish-style cinnamon sugar churros, rich warm caramel dulce de leche dip", "image": "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=300&q=80" },
                    { "id": "d3", "name": "Strawberry Velvet Cheesecake", "price": 8.00, "desc": "Graham cracker butter crust, whipped cream cheese, organic glazed strawberry coulis", "image": "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=300&q=80" }
                ]
            }
        ]

        for rest in restaurants_data:
            restaurant_obj = Restaurant(
                id=rest["id"],
                name=rest["name"],
                cuisine=rest["cuisine"],
                image=rest["image"],
                rating=rest["rating"],
                delivery_time=rest["delivery_time"],
                average_price=rest["average_price"],
                owner_email=rest["owner_email"]
            )
            db.add(restaurant_obj)
            db.flush()
            
            for dish in rest["dishes"]:
                dish_obj = Dish(
                    id=dish["id"],
                    restaurant_id=restaurant_obj.id,
                    name=dish["name"],
                    price=dish["price"],
                    desc=dish["desc"],
                    image=dish["image"]
                )
                db.add(dish_obj)
        
        db.commit()
        print("Database seeded successfully with 6 premium restaurants and 18 signature dishes!")
    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
