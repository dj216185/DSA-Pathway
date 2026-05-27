"""Quick test to verify MongoDB Atlas connectivity"""
import os
import traceback
import certifi
from dotenv import load_dotenv

load_dotenv()

try:
    from pymongo import MongoClient
    
    uri = os.getenv('MONGODB_URI')
    print(f"URI loaded: {bool(uri)}")
    
    if not uri:
        print("ERROR: MONGODB_URI not found in .env")
    else:
        print("Connecting to MongoDB Atlas...")
        client = MongoClient(uri, serverSelectionTimeoutMS=10000, tlsCAFile=certifi.where())
        info = client.server_info()
        print(f"SUCCESS! Connected to MongoDB {info['version']}")
        
        # List databases
        db_names = client.list_database_names()
        print(f"Databases: {db_names}")
        
        # Test write to dsa_pathway
        db = client[os.getenv('MONGODB_DB_NAME', 'dsa_pathway')]
        result = db['_connection_test'].insert_one({'test': True})
        print(f"Write test passed! Inserted ID: {result.inserted_id}")
        db['_connection_test'].drop()
        print("Cleanup done. All tests passed!")
        
except Exception as e:
    print(f"ERROR: {e}")
    traceback.print_exc()
