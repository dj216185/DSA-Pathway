"""Quick scan of dsa_pathway database only"""
import os
from dotenv import load_dotenv
load_dotenv()

try:
    from pymongo import MongoClient
    
    uri = os.getenv('MONGODB_URI')
    client = MongoClient(uri, serverSelectionTimeoutMS=5000, connectTimeoutMS=5000)
    
    db = client['dsa_pathway']
    
    results = []
    results.append("Database: dsa_pathway")
    
    for col_name in db.list_collection_names():
        col = db[col_name]
        count = col.count_documents({})
        results.append(f"  Collection '{col_name}': {count} documents")
        
        if col_name == 'users' and count > 0:
            for user in col.find({}, {'_id': 0, 'password_hash': 0}):
                results.append(f"    -> username={user.get('username')}, email={user.get('email')}")
    
    # Also check if there's a 'test' or default database
    results.append("\nAll database names:")
    for name in client.list_database_names():
        results.append(f"  - {name}")
    
    with open('quick_scan.txt', 'w', encoding='utf-8') as f:
        f.write('\n'.join(results))
    
    client.close()

except Exception as e:
    with open('quick_scan.txt', 'w', encoding='utf-8') as f:
        f.write(f"ERROR: {e}\n")
        import traceback
        f.write(traceback.format_exc())
