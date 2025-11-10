from datetime import datetime
from typing import List, Dict, Any
import json
import os

class User:
    """User model for authentication and progress tracking"""
    
    def __init__(self, user_id: str, username: str, email: str, password_hash: str):
        self.user_id = user_id
        self.username = username
        self.email = email
        self.password_hash = password_hash
        self.created_at = datetime.now()
        self.visited_questions = []  # List of question IDs/titles visited
        self.completed_questions = []  # List of completed question IDs
        self.progress_data = {}  # Additional progress tracking
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert user to dictionary for storage"""
        return {
            'user_id': self.user_id,
            'username': self.username,
            'email': self.email,
            'password_hash': self.password_hash,
            'created_at': self.created_at.isoformat(),
            'visited_questions': self.visited_questions,
            'completed_questions': self.completed_questions,
            'progress_data': self.progress_data
        }
    
    @staticmethod
    def from_dict(data: Dict[str, Any]) -> 'User':
        """Create user from dictionary"""
        user = User(
            user_id=data['user_id'],
            username=data['username'],
            email=data['email'],
            password_hash=data['password_hash']
        )
        user.created_at = datetime.fromisoformat(data.get('created_at', datetime.now().isoformat()))
        user.visited_questions = data.get('visited_questions', [])
        user.completed_questions = data.get('completed_questions', [])
        user.progress_data = data.get('progress_data', {})
        return user
    
    def add_visited_question(self, question_data: Dict[str, Any]):
        """Add a question to visited history"""
        visit_record = {
            'question_id': question_data.get('question_id'),
            'title': question_data.get('title'),
            'platform': question_data.get('platform'),
            'difficulty': question_data.get('difficulty'),
            'visited_at': datetime.now().isoformat()
        }
        
        # Avoid duplicates - update if exists
        existing = next((q for q in self.visited_questions if q['question_id'] == visit_record['question_id']), None)
        if existing:
            existing['visited_at'] = visit_record['visited_at']
        else:
            self.visited_questions.append(visit_record)
    
    def mark_completed(self, question_id: str):
        """Mark a question as completed"""
        if question_id not in self.completed_questions:
            self.completed_questions.append(question_id)


class UserDatabase:
    """Simple file-based user database"""
    
    def __init__(self, db_path: str = 'data/users.json'):
        self.db_path = db_path
        self._ensure_db_exists()
    
    def _ensure_db_exists(self):
        """Create database file if it doesn't exist"""
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        if not os.path.exists(self.db_path):
            with open(self.db_path, 'w') as f:
                json.dump({}, f)
    
    def _load_users(self) -> Dict[str, Dict]:
        """Load all users from database"""
        try:
            with open(self.db_path, 'r') as f:
                return json.load(f)
        except Exception:
            return {}
    
    def _save_users(self, users: Dict[str, Dict]):
        """Save all users to database"""
        with open(self.db_path, 'w') as f:
            json.dump(users, f, indent=2)
    
    def create_user(self, user: User) -> bool:
        """Create a new user"""
        users = self._load_users()
        
        # Check if user already exists
        if user.user_id in users:
            return False
        
        users[user.user_id] = user.to_dict()
        self._save_users(users)
        return True
    
    def get_user_by_id(self, user_id: str) -> User:
        """Get user by ID"""
        users = self._load_users()
        user_data = users.get(user_id)
        if user_data:
            return User.from_dict(user_data)
        return None
    
    def get_user_by_email(self, email: str) -> User:
        """Get user by email"""
        users = self._load_users()
        for user_data in users.values():
            if user_data['email'] == email:
                return User.from_dict(user_data)
        return None
    
    def get_user_by_username(self, username: str) -> User:
        """Get user by username"""
        users = self._load_users()
        for user_data in users.values():
            if user_data['username'] == username:
                return User.from_dict(user_data)
        return None
    
    def update_user(self, user: User) -> bool:
        """Update existing user"""
        users = self._load_users()
        if user.user_id not in users:
            return False
        
        users[user.user_id] = user.to_dict()
        self._save_users(users)
        return True
    
    def delete_user(self, user_id: str) -> bool:
        """Delete user"""
        users = self._load_users()
        if user_id in users:
            del users[user_id]
            self._save_users(users)
            return True
        return False
