"""
Script to clean the MongoDB database for DSA-Pathway
This will remove all existing user data to allow fresh entries
"""
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

def clean_database():
    """Clean all user data from the database"""
    try:
        mongo_uri = os.getenv('MONGODB_URI')
        db_name = os.getenv('MONGODB_DB_NAME', 'dsa_pathway')
        
        if not mongo_uri:
            print("ERROR: MONGODB_URI not found in .env file")
            return False
        
        print(f"Connecting to MongoDB Atlas...")
        client = MongoClient(mongo_uri, serverSelectionTimeoutMS=10000)
        
        # Test connection
        client.server_info()
        print("✓ Connected successfully")
        
        db = client[db_name]
        
        # List all collections
        collections = db.list_collection_names()
        print(f"\nFound collections: {collections}")
        
        # Clean the users collection
        if 'users' in collections:
            users_count = db['users'].count_documents({})
            print(f"\nFound {users_count} user(s) in the database")
            
            if users_count > 0:
                confirm = input("\nAre you sure you want to delete all user data? (yes/no): ").strip().lower()
                
                if confirm == 'yes':
                    # Delete all users
                    result = db['users'].delete_many({})
                    print(f"✓ Deleted {result.deleted_count} user(s)")
                    
                    # Drop and recreate indexes to ensure clean state
                    print("\nRecreating indexes...")
                    db['users'].drop_indexes()
                    db['users'].create_index('user_id', unique=True)
                    db['users'].create_index('email', unique=True)
                    db['users'].create_index('username', unique=True)
                    print("✓ Indexes recreated")
                    
                    print("\n✓ Database cleaned successfully! New entries are now permitted.")
                else:
                    print("Operation cancelled.")
            else:
                print("\nDatabase is already empty. No cleaning needed.")
        else:
            print("\n'users' collection does not exist. Database is clean.")
        
        # Clean any test collections
        test_collections = [col for col in collections if col.startswith('_')]
        if test_collections:
            print(f"\nCleaning test collections: {test_collections}")
            for col in test_collections:
                db[col].drop()
                print(f"✓ Dropped {col}")
        
        client.close()
        print("\n✓ Database cleanup complete!")
        return True
        
    except Exception as e:
        print(f"\n✗ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == '__main__':
    print("=" * 60)
    print("DSA-Pathway Database Cleaner")
    print("=" * 60)
    clean_database()
