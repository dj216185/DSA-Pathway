"""Quick DB verification test"""
import os
import sys
from dotenv import load_dotenv

load_dotenv()

try:
    from models.user import UserDatabase
    db = UserDatabase()
    
    user_count = db.collection.count_documents({})
    session_count = db.sessions_collection.count_documents({})
    
    with open('db_check_result.txt', 'w') as f:
        f.write(f"DB Connected: YES\n")
        f.write(f"Users count: {user_count}\n")
        f.write(f"Sessions count: {session_count}\n")
        
        if user_count > 0:
            for user in db.collection.find({}, {'_id': 0, 'password_hash': 0}):
                f.write(f"\nUser: {user.get('username')} | Email: {user.get('email')} | "
                        f"Visited: {len(user.get('visited_questions', []))} | "
                        f"Completed: {len(user.get('completed_questions', []))}\n")
        
        f.write("\nAll checks passed!\n")
    
    # Also write to stderr which sometimes works when stdout doesn't
    sys.stderr.write("DB check completed - see db_check_result.txt\n")

except Exception as e:
    with open('db_check_result.txt', 'w') as f:
        f.write(f"ERROR: {e}\n")
    sys.stderr.write(f"DB check error: {e}\n")
