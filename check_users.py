"""
Script to check users in MongoDB database
"""
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from datetime import datetime

load_dotenv()

def check_users():
    """Check and display all users in the database"""
    try:
        mongo_uri = os.getenv('MONGODB_URI')
        db_name = os.getenv('MONGODB_DB_NAME', 'dsa_pathway')
        
        if not mongo_uri:
            print("ERROR: MONGODB_URI not found in .env file")
            return
        
        print("Connecting to MongoDB Atlas...")
        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=10000)
        
        # Test connection
        info = client.server_info()
        print(f"✓ Connected to MongoDB {info['version']}\n")
        
        db = client[db_name]
        
        # Get users collection
        users_collection = db['users']
        
        # Count total users
        total_users = users_collection.count_documents({})
        print(f"{'='*60}")
        print(f"Database: {db_name}")
        print(f"Total users: {total_users}")
        print(f"{'='*60}\n")
        
        if total_users == 0:
            print("No users found in the database.")
            print("The database is empty and ready for new entries!")
        else:
            # Display all users
            print("Users in database:\n")
            for idx, user in enumerate(users_collection.find({}), 1):
                print(f"User #{idx}:")
                print(f"  User ID: {user.get('user_id')}")
                print(f"  Username: {user.get('username')}")
                print(f"  Email: {user.get('email')}")
                print(f"  Created: {user.get('created_at')}")
                print(f"  Visited Questions: {len(user.get('visited_questions', []))}")
                print(f"  Completed Questions: {len(user.get('completed_questions', []))}")
                print()
        
        # Check indexes
        print(f"\n{'='*60}")
        print("Indexes on 'users' collection:")
        print(f"{'='*60}")
        indexes = users_collection.list_indexes()
        for idx in indexes:
            print(f"  - {idx['name']}: {idx.get('key', {})}")
        
        client.close()
        print(f"\n{'='*60}")
        print("✓ Check complete!")
        print(f"{'='*60}")
        
    except Exception as e:
        print(f"\n✗ ERROR: {e}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    check_users()
