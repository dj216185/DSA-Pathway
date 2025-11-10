import hashlib
import secrets
import jwt
from datetime import datetime, timedelta
from typing import Dict, Optional, Any
import os
from models.user import User, UserDatabase

# Secret key for JWT - in production, use environment variable
JWT_SECRET = os.getenv('JWT_SECRET', 'dsa-pathway-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24 * 7  # 7 days

class AuthService:
    """Authentication service for user management"""
    
    def __init__(self):
        self.db = UserDatabase()
    
    def _hash_password(self, password: str) -> str:
        """Hash password using SHA-256"""
        return hashlib.sha256(password.encode()).hexdigest()
    
    def _generate_user_id(self) -> str:
        """Generate unique user ID"""
        return secrets.token_urlsafe(16)
    
    def _create_token(self, user: User) -> str:
        """Create JWT token for user"""
        payload = {
            'user_id': user.user_id,
            'username': user.username,
            'email': user.email,
            'exp': datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
        }
        return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    
    def signup(self, username: str, email: str, password: str) -> Dict[str, Any]:
        """
        Register a new user
        Returns: {'success': bool, 'message': str, 'token': str, 'user': dict}
        """
        # Validate inputs
        if not username or not email or not password:
            return {
                'success': False,
                'message': 'All fields are required',
                'token': None,
                'user': None
            }
        
        if len(password) < 6:
            return {
                'success': False,
                'message': 'Password must be at least 6 characters',
                'token': None,
                'user': None
            }
        
        # Check if user already exists
        if self.db.get_user_by_email(email):
            return {
                'success': False,
                'message': 'Email already registered',
                'token': None,
                'user': None
            }
        
        if self.db.get_user_by_username(username):
            return {
                'success': False,
                'message': 'Username already taken',
                'token': None,
                'user': None
            }
        
        # Create new user
        user = User(
            user_id=self._generate_user_id(),
            username=username,
            email=email,
            password_hash=self._hash_password(password)
        )
        
        # Save to database
        if self.db.create_user(user):
            token = self._create_token(user)
            return {
                'success': True,
                'message': 'User registered successfully',
                'token': token,
                'user': {
                    'user_id': user.user_id,
                    'username': user.username,
                    'email': user.email,
                    'visited_questions': user.visited_questions,
                    'completed_questions': user.completed_questions
                }
            }
        else:
            return {
                'success': False,
                'message': 'Failed to create user',
                'token': None,
                'user': None
            }
    
    def login(self, email: str, password: str) -> Dict[str, Any]:
        """
        Authenticate user
        Returns: {'success': bool, 'message': str, 'token': str, 'user': dict}
        """
        if not email or not password:
            return {
                'success': False,
                'message': 'Email and password are required',
                'token': None,
                'user': None
            }
        
        # Find user by email
        user = self.db.get_user_by_email(email)
        
        if not user:
            return {
                'success': False,
                'message': 'Invalid email or password',
                'token': None,
                'user': None
            }
        
        # Verify password
        password_hash = self._hash_password(password)
        if password_hash != user.password_hash:
            return {
                'success': False,
                'message': 'Invalid email or password',
                'token': None,
                'user': None
            }
        
        # Create token
        token = self._create_token(user)
        
        return {
            'success': True,
            'message': 'Login successful',
            'token': token,
            'user': {
                'user_id': user.user_id,
                'username': user.username,
                'email': user.email,
                'visited_questions': user.visited_questions,
                'completed_questions': user.completed_questions
            }
        }
    
    def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Verify JWT token and return user data
        Returns: user data dict or None if invalid
        """
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    def get_user_from_token(self, token: str) -> Optional[User]:
        """Get user object from token"""
        payload = self.verify_token(token)
        if payload:
            return self.db.get_user_by_id(payload['user_id'])
        return None
    
    def update_user_progress(self, user_id: str, question_data: Dict[str, Any]) -> bool:
        """Update user's visited questions"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            return False
        
        user.add_visited_question(question_data)
        return self.db.update_user(user)
    
    def mark_question_completed(self, user_id: str, question_id: str) -> bool:
        """Mark a question as completed for user"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            return False
        
        user.mark_completed(question_id)
        return self.db.update_user(user)
    
    def get_user_progress(self, user_id: str) -> Dict[str, Any]:
        """Get user's progress data"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            return None
        
        return {
            'visited_questions': user.visited_questions,
            'completed_questions': user.completed_questions,
            'total_visited': len(user.visited_questions),
            'total_completed': len(user.completed_questions),
            'progress_data': user.progress_data
        }
