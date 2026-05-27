import hashlib
import secrets
import jwt
from datetime import datetime, timedelta
from typing import Dict, Optional, Any, List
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
    
    def _user_to_response(self, user: User) -> Dict[str, Any]:
        """Convert user to a safe response dict (no password hash)"""
        return {
            'user_id': user.user_id,
            'username': user.username,
            'email': user.email,
            'visited_questions': user.visited_questions,
            'completed_questions': user.completed_questions,
            'last_accessed_question': user.last_accessed_question,
            'login_streak': user.login_streak,
            'total_logins': user.total_logins,
            'last_login_date': user.last_login_date,
        }
    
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
        
        # Record first login
        user.record_login()
        
        # Save to database
        if self.db.create_user(user):
            token = self._create_token(user)
            print(f"[AUTH] Signup successful: {username} ({email})")
            return {
                'success': True,
                'message': 'User registered successfully',
                'token': token,
                'user': self._user_to_response(user)
            }
        else:
            print(f"[AUTH] Signup failed: {username} ({email})")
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
        
        # Record login for streak
        user.record_login()
        self.db.update_user(user)
        
        # Create token
        token = self._create_token(user)
        
        print(f"[AUTH] Login successful: {user.username} ({email})")
        return {
            'success': True,
            'message': 'Login successful',
            'token': token,
            'user': self._user_to_response(user)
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
        """Update user's visited questions with full question data"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            print(f"[AUTH] Cannot update progress - user not found: {user_id}")
            return False
        
        user.add_visited_question(question_data)
        result = self.db.update_user(user)
        print(f"[AUTH] Progress updated for {user.username}: visited '{question_data.get('title', 'unknown')}'")
        return result
    
    def update_question_score(self, user_id: str, question_id: str, score: int) -> bool:
        """Update score for a specific question"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            return False
        
        if user.update_question_score(question_id, score):
            return self.db.update_user(user)
        return False
    
    def mark_question_completed(self, user_id: str, question_id: str) -> bool:
        """Mark a question as completed for user"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            return False
        
        user.mark_completed(question_id)
        return self.db.update_user(user)
    
    def get_user_progress(self, user_id: str) -> Dict[str, Any]:
        """Get user's full progress data including tag stats"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            return None
        
        return {
            'visited_questions': user.visited_questions,
            'completed_questions': user.completed_questions,
            'total_visited': len(user.visited_questions),
            'total_completed': len(user.completed_questions),
            'progress_data': user.progress_data,
            'last_accessed_question': user.last_accessed_question,
            'login_streak': user.login_streak,
            'total_logins': user.total_logins,
            'last_login_date': user.last_login_date,
            'tag_stats': user.get_tag_stats(),
            'weak_topics': user.get_weak_topics(),
        }
    
    def get_last_question(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get the user's last accessed question for resume feature"""
        user = self.db.get_user_by_id(user_id)
        if not user or not user.last_accessed_question:
            return None
        return user.last_accessed_question
    
    def get_recent_questions(self, user_id: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Get user's most recently visited questions"""
        user = self.db.get_user_by_id(user_id)
        if not user:
            return []
        
        # Sort by visited_at descending and take the latest N
        sorted_questions = sorted(
            user.visited_questions,
            key=lambda q: q.get('visited_at', ''),
            reverse=True
        )
        return sorted_questions[:limit]
    
    # --- Learning Session Caching ---
    
    def save_learning_session(self, user_id: str, question_id: str,
                               question_data: Dict[str, Any],
                               session_data: Dict[str, Any]) -> bool:
        """Save AI-generated learning session to avoid redundant AI queries"""
        return self.db.save_learning_session(user_id, question_id, question_data, session_data)
    
    def get_cached_session(self, user_id: str, question_id: str) -> Optional[Dict[str, Any]]:
        """Get cached AI response for a question"""
        return self.db.get_learning_session(user_id, question_id)
