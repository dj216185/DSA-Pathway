"""
Comprehensive test for MongoDB Atlas integration
Tests: Connection, User model, Database operations, Auth service
"""
import os
import sys
import certifi
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def print_section(title):
    print("\n" + "="*60)
    print(f"  {title}")
    print("="*60)

def test_mongodb_connection():
    """Test 1: MongoDB Atlas Connection"""
    print_section("TEST 1: MongoDB Atlas Connection")
    
    try:
        from pymongo import MongoClient
        
        uri = os.getenv('MONGODB_URI')
        db_name = os.getenv('MONGODB_DB_NAME', 'dsa_pathway')
        
        if not uri:
            print("❌ FAILED: MONGODB_URI not found in .env")
            return False
        
        print(f"✓ MONGODB_URI found")
        print(f"✓ Database name: {db_name}")
        
        # Connect with timeout
        client = MongoClient(uri, serverSelectionTimeoutMS=10000, tlsCAFile=certifi.where())
        
        # Ping to verify connection
        client.admin.command('ping')
        print("✓ Successfully pinged MongoDB Atlas!")
        
        # Get server info
        info = client.server_info()
        print(f"✓ MongoDB version: {info['version']}")
        
        # List databases
        db_names = client.list_database_names()
        print(f"✓ Available databases: {', '.join(db_names[:5])}")
        
        print("\n✅ MongoDB Connection Test PASSED")
        return True
        
    except Exception as e:
        print(f"\n❌ MongoDB Connection Test FAILED")
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_user_model():
    """Test 2: User Model"""
    print_section("TEST 2: User Model (to_dict/from_dict)")
    
    try:
        from models.user import User
        
        # Create a test user
        user = User(
            user_id="test123",
            username="testuser",
            email="test@example.com",
            password_hash="hashed_password"
        )
        
        print("✓ User object created")
        
        # Test to_dict
        user_dict = user.to_dict()
        print(f"✓ to_dict() - Keys: {list(user_dict.keys())}")
        
        # Test from_dict
        user_restored = User.from_dict(user_dict)
        print(f"✓ from_dict() - Username: {user_restored.username}")
        
        # Verify data integrity
        assert user_restored.user_id == user.user_id
        assert user_restored.username == user.username
        assert user_restored.email == user.email
        print("✓ Data integrity verified")
        
        print("\n✅ User Model Test PASSED")
        return True
        
    except Exception as e:
        print(f"\n❌ User Model Test FAILED")
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_database_operations():
    """Test 3: Database CRUD Operations"""
    print_section("TEST 3: Database CRUD Operations")
    
    try:
        from models.user import User, UserDatabase
        
        # Initialize database
        db = UserDatabase()
        print("✓ UserDatabase initialized")
        
        # Clean up test user if exists
        test_email = "mongodb_test@example.com"
        existing = db.get_user_by_email(test_email)
        if existing:
            db.delete_user(existing.user_id)
            print("✓ Cleaned up existing test user")
        
        # CREATE
        test_user = User(
            user_id="mongo_test_123",
            username="mongotest",
            email=test_email,
            password_hash="test_hash"
        )
        created = db.create_user(test_user)
        assert created, "Failed to create user"
        print("✓ CREATE: User created in MongoDB")
        
        # READ by email
        user_by_email = db.get_user_by_email(test_email)
        assert user_by_email is not None
        assert user_by_email.email == test_email
        print(f"✓ READ (by email): Found user '{user_by_email.username}'")
        
        # READ by username
        user_by_username = db.get_user_by_username("mongotest")
        assert user_by_username is not None
        print(f"✓ READ (by username): Found user '{user_by_username.email}'")
        
        # READ by ID
        user_by_id = db.get_user_by_id("mongo_test_123")
        assert user_by_id is not None
        print(f"✓ READ (by ID): Found user '{user_by_id.username}'")
        
        # UPDATE
        user_by_id.visited_questions.append({
            'question_id': 'test_q1',
            'title': 'Test Question'
        })
        updated = db.update_user(user_by_id)
        assert updated, "Failed to update user"
        print("✓ UPDATE: Added visited question")
        
        # Verify update
        user_updated = db.get_user_by_id("mongo_test_123")
        assert len(user_updated.visited_questions) == 1
        print(f"✓ UPDATE verified: {len(user_updated.visited_questions)} visited questions")
        
        # DELETE
        deleted = db.delete_user("mongo_test_123")
        assert deleted, "Failed to delete user"
        print("✓ DELETE: User removed from MongoDB")
        
        # Verify deletion
        user_deleted = db.get_user_by_id("mongo_test_123")
        assert user_deleted is None
        print("✓ DELETE verified: User not found")
        
        print("\n✅ Database CRUD Operations Test PASSED")
        return True
        
    except Exception as e:
        print(f"\n❌ Database CRUD Operations Test FAILED")
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_auth_service():
    """Test 4: Auth Service Integration"""
    print_section("TEST 4: Auth Service Integration")
    
    try:
        from services.auth_service import AuthService
        
        auth = AuthService()
        print("✓ AuthService initialized")
        
        # Clean up test user if exists
        test_email = "authtest@example.com"
        existing = auth.db.get_user_by_email(test_email)
        if existing:
            auth.db.delete_user(existing.user_id)
            print("✓ Cleaned up existing test user")
        
        # Test signup
        signup_result = auth.signup(
            username="authtest",
            email=test_email,
            password="testpass123"
        )
        
        assert signup_result['success'], f"Signup failed: {signup_result['message']}"
        assert signup_result['token'] is not None
        print(f"✓ SIGNUP: User created, token issued")
        print(f"  User ID: {signup_result['user']['user_id'][:20]}...")
        
        # Test login
        login_result = auth.login(
            email=test_email,
            password="testpass123"
        )
        
        assert login_result['success'], f"Login failed: {login_result['message']}"
        assert login_result['token'] is not None
        print(f"✓ LOGIN: Authentication successful")
        
        # Test token verification
        token = login_result['token']
        verified = auth.verify_token(token)
        assert verified is not None
        assert verified['email'] == test_email
        print(f"✓ TOKEN VERIFY: Token valid, email={verified['email']}")
        
        # Test user progress update
        user_id = signup_result['user']['user_id']
        question_data = {
            'question_id': 'leetcode_1',
            'title': 'Two Sum',
            'platform': 'leetcode',
            'difficulty': 'easy'
        }
        
        progress_updated = auth.update_user_progress(user_id, question_data)
        assert progress_updated
        print("✓ PROGRESS UPDATE: Question visit recorded")
        
        # Get progress
        progress = auth.get_user_progress(user_id)
        assert progress is not None
        assert progress['total_visited'] == 1
        print(f"✓ GET PROGRESS: {progress['total_visited']} questions visited")
        
        # Clean up
        auth.db.delete_user(user_id)
        print("✓ Cleanup complete")
        
        print("\n✅ Auth Service Integration Test PASSED")
        return True
        
    except Exception as e:
        print(f"\n❌ Auth Service Integration Test FAILED")
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    print("\n" + "🔷"*30)
    print("  DSA-Pathway MongoDB Atlas Integration Test Suite")
    print("🔷"*30)
    
    results = {
        "MongoDB Connection": test_mongodb_connection(),
        "User Model": test_user_model(),
        "Database CRUD": test_database_operations(),
        "Auth Service": test_auth_service()
    }
    
    # Summary
    print("\n" + "="*60)
    print("  TEST SUMMARY")
    print("="*60)
    
    for test_name, passed in results.items():
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{test_name:.<40} {status}")
    
    total = len(results)
    passed = sum(results.values())
    
    print("\n" + "-"*60)
    print(f"  Total: {passed}/{total} tests passed")
    print("-"*60)
    
    if all(results.values()):
        print("\n🎉 All tests passed! MongoDB Atlas integration successful!")
        return 0
    else:
        print("\n⚠️  Some tests failed. Please review the errors above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
