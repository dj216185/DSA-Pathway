"""
Test script to verify authentication endpoints
"""
import requests
import json

BASE_URL = "http://localhost:5000"

def test_signup():
    """Test user signup"""
    print("Testing signup...")
    
    data = {
        "username": "testuser",
        "email": "test@example.com",
        "password": "password123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/auth/signup", json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_login():
    """Test user login"""
    print("\nTesting login...")
    
    data = {
        "email": "test@example.com",
        "password": "password123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/auth/login", json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_verify_token(token):
    """Test token verification"""
    print("\nTesting token verification...")
    
    headers = {
        "Authorization": f"Bearer {token}"
    }
    
    try:
        response = requests.get(f"{BASE_URL}/api/auth/verify", headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

if __name__ == "__main__":
    print("=" * 60)
    print("DSA-Pathway Authentication Test")
    print("=" * 60)
    
    # Test signup
    signup_result = test_signup()
    
    if signup_result and signup_result.get('success'):
        token = signup_result.get('token')
        
        # Test token verification
        test_verify_token(token)
        
        # Test login with same credentials
        test_login()
    else:
        print("\nSignup failed, testing login with existing user...")
        login_result = test_login()
        
        if login_result and login_result.get('success'):
            token = login_result.get('token')
            test_verify_token(token)
    
    print("\n" + "=" * 60)
    print("Test Complete!")
    print("=" * 60)
