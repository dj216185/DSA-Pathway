# How to Check Users in MongoDB

This guide shows you different methods to verify if users are created in your MongoDB Atlas database.

## Method 1: Using the check_users.py Script (Recommended)

Run the provided Python script:
```powershell
python check_users.py
```

This will display:
- Total number of users
- Details of each user (username, email, user_id)
- Number of visited and completed questions
- Database indexes

## Method 2: Using MongoDB Atlas Web Interface

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Log in with your credentials
3. Click on your cluster (Cluster0)
4. Click "Browse Collections"
5. Select database: `dsa_pathway`
6. Select collection: `users`
7. You'll see all user documents listed

## Method 3: Using Python Console Directly

Open a Python console and run:

```python
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()
uri = os.getenv('MONGODB_URI')
client = MongoClient(uri)
db = client['dsa_pathway']

# Count users
count = db.users.count_documents({})
print(f"Total users: {count}")

# List all users
for user in db.users.find({}):
    print(f"Username: {user['username']}, Email: {user['email']}")
```

## Method 4: Using MongoDB Compass (GUI Tool)

1. Download [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Connect using your MONGODB_URI from .env file:
   ```
   mongodb+srv://deveshjaluka_db_user:HNPa4ZVqtZZDa6NC@cluster0.vjqz0c5.mongodb.net/?retryWrites=true&w=majority
   ```
3. Navigate to `dsa_pathway` database → `users` collection
4. View all documents

## Method 5: Check via API Endpoints

If your backend is running (http://localhost:5000):

### Check Health
```powershell
curl http://localhost:5000/api/health
```

### Register a Test User
```powershell
curl -X POST http://localhost:5000/api/auth/signup `
  -H "Content-Type: application/json" `
  -d '{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"password123\"}'
```

### Login
```powershell
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"test@example.com\",\"password\":\"password123\"}'
```

## Quick Check Commands

### Check if database is accessible:
```powershell
python test_mongo_connection.py
```

### Check users:
```powershell
python check_users.py
```

### Clean database (delete all users):
```powershell
python clean_database.py
```

## What to Look For

When checking if a user is created:

1. **In check_users.py output:**
   - "Total users: 0" means no users exist
   - "Total users: 1+" means users exist
   - User details will be displayed

2. **In MongoDB Atlas:**
   - An empty `users` collection means no users
   - Documents listed mean users exist

3. **In API responses:**
   - 201 status = User created successfully
   - 400 status = User already exists or validation error
   - 200 status on login = User exists and authenticated

## Common Issues

### "Duplicate key error"
- A user with that username/email already exists
- Run `python clean_database.py` to clear the database

### "Connection timeout"
- Check your internet connection
- Verify MONGODB_URI in .env file is correct
- Check MongoDB Atlas whitelist (allow your IP)

### "No users found"
- Database is clean and ready for new entries
- Try creating a user via signup endpoint or frontend
