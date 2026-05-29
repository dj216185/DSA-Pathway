from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
import json
import os
import time
import certifi

class User:
    """User model for authentication and progress tracking"""
    
    def __init__(self, user_id: str, username: str, email: str, password_hash: str):
        self.user_id = user_id
        self.username = username
        self.email = email
        self.password_hash = password_hash
        self.created_at = datetime.now()
        self.visited_questions = []  # List of full question records
        self.completed_questions = []  # List of completed question IDs
        self.progress_data = {}  # Additional progress tracking
        # New fields
        self.last_accessed_question = None  # {question_id, title, difficulty, accessed_at}
        self.login_streak = 0
        self.total_logins = 0
        self.last_login_date = None  # ISO date string (date only, no time)
    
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
            'progress_data': self.progress_data,
            'last_accessed_question': self.last_accessed_question,
            'login_streak': self.login_streak,
            'total_logins': self.total_logins,
            'last_login_date': self.last_login_date,
        }
    
    @staticmethod
    def from_dict(data: Dict[str, Any]) -> 'User':
        """Create user from dictionary (backward-compatible)"""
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
        user.last_accessed_question = data.get('last_accessed_question')
        user.login_streak = data.get('login_streak', 0)
        user.total_logins = data.get('total_logins', 0)
        user.last_login_date = data.get('last_login_date')
        return user
    
    def add_visited_question(self, question_data: Dict[str, Any]):
        """Add a question to visited history with full data"""
        visit_record = {
            'question_id': question_data.get('question_id'),
            'title': question_data.get('title'),
            'platform': question_data.get('platform'),
            'difficulty': question_data.get('difficulty'),
            'description': question_data.get('description', ''),
            'code_template': question_data.get('code_template', ''),
            'language': question_data.get('language', ''),
            'tags': question_data.get('tags', []),
            'tips': question_data.get('tips', []),
            'score': question_data.get('score'),
            'examples': question_data.get('examples', []),
            'visited_at': datetime.now().isoformat(),
        }
        
        # Avoid duplicates - update if exists
        existing = next((q for q in self.visited_questions if q.get('question_id') == visit_record['question_id']), None)
        if existing:
            existing['visited_at'] = visit_record['visited_at']
            # Update fields that may have been empty before
            for key in ['description', 'code_template', 'language', 'tags', 'tips', 'examples']:
                if visit_record.get(key):
                    existing[key] = visit_record[key]
        else:
            self.visited_questions.append(visit_record)
        
        # Update last accessed — store full data so resume can load without re-fetch
        self.last_accessed_question = {
            'question_id': visit_record['question_id'],
            'title': visit_record['title'],
            'difficulty': visit_record['difficulty'],
            'platform': visit_record.get('platform'),
            'description': visit_record.get('description', ''),
            'examples': visit_record.get('examples', []),
            'tags': visit_record.get('tags', []),
            'tips': visit_record.get('tips', []),
            'language': visit_record.get('language', ''),
            'code_template': visit_record.get('code_template', ''),
            'accessed_at': visit_record['visited_at'],
        }
    
    def save_self_assessment(self, question_id: str, assessment: str) -> bool:
        """Save user's difficulty self-assessment (easy/just_right/too_hard)"""
        for q in self.visited_questions:
            # Match by question_id or composite id
            if q.get('question_id') == question_id or q.get('id') == question_id:
                q['self_assessment'] = assessment
                return True
        return False

    def get_due_reviews(self) -> List[Dict[str, Any]]:
        """Get questions due for review based on spaced repetition"""
        now = datetime.now()
        due = []
        for q in self.visited_questions:
            next_review = q.get('next_review_date')
            if next_review:
                try:
                    review_date = datetime.fromisoformat(next_review)
                    if review_date <= now:
                        due.append(q)
                except ValueError:
                    continue
        return due

    def update_review(self, question_id: str, difficulty_rating: str) -> bool:
        """
        Update spaced repetition schedule.
        difficulty_rating: 'easy' (x2 interval), 'medium' (x1.5), 'hard' (reset)
        """
        for q in self.visited_questions:
            if q.get('question_id') == question_id:
                current_interval = q.get('review_interval', 1)
                review_count = q.get('review_count', 0)
                
                if difficulty_rating == 'easy':
                    next_interval = max(3, int(current_interval * 2))
                elif difficulty_rating == 'medium':
                    next_interval = max(1, int(current_interval * 1.5))
                else: # hard
                    next_interval = 1 # Reset to 1 day
                
                q['review_interval'] = next_interval
                q['review_count'] = review_count + 1
                q['next_review_date'] = (datetime.now() + timedelta(days=next_interval)).isoformat()
                return True
        return False

    def update_question_score(self, question_id: str, score: int):
        """Update score for a visited question"""
        for q in self.visited_questions:
            if q.get('question_id') == question_id:
                q['score'] = score
                return True
        return False
    
    def mark_completed(self, question_id: str):
        """Mark a question as completed"""
        if question_id not in self.completed_questions:
            self.completed_questions.append(question_id)
    
    def record_login(self):
        """Record a login and update streak"""
        today = datetime.now().strftime('%Y-%m-%d')
        
        if self.last_login_date == today:
            # Already logged in today, don't double count
            return
        
        yesterday = (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
        
        if self.last_login_date == yesterday:
            self.login_streak += 1
        elif self.last_login_date is None:
            self.login_streak = 1
        else:
            # Streak broken
            self.login_streak = 1
        
        self.total_logins += 1
        self.last_login_date = today
    
    def get_tag_stats(self) -> Dict[str, Dict[str, Any]]:
        """Compute per-tag progress stats from visited/completed questions"""
        tag_stats = {}
        
        for q in self.visited_questions:
            tags = q.get('tags', [])
            qid = q.get('question_id')
            is_completed = qid in self.completed_questions
            score = q.get('score')
            
            for tag in tags:
                if tag not in tag_stats:
                    tag_stats[tag] = {
                        'total': 0,
                        'completed': 0,
                        'attempted': 0,  # has a score
                        'total_score': 0,
                    }
                tag_stats[tag]['total'] += 1
                if is_completed:
                    tag_stats[tag]['completed'] += 1
                if score is not None:
                    tag_stats[tag]['attempted'] += 1
                    tag_stats[tag]['total_score'] += score
        
        # Calculate percentages and averages
        for tag, stats in tag_stats.items():
            stats['completion_pct'] = round((stats['completed'] / stats['total']) * 100) if stats['total'] > 0 else 0
            stats['avg_score'] = round(stats['total_score'] / stats['attempted'], 1) if stats['attempted'] > 0 else None
        
        return tag_stats
    
    def get_weak_topics(self, min_attempts: int = 3, threshold: float = 50.0) -> List[Dict[str, Any]]:
        """Identify tags where accuracy is below threshold"""
        tag_stats = self.get_tag_stats()
        weak = []
        
        for tag, stats in tag_stats.items():
            if stats['attempted'] >= min_attempts and stats['avg_score'] is not None:
                accuracy = (stats['avg_score'] / 10.0) * 100  # score is out of 10
                if accuracy < threshold:
                    weak.append({
                        'tag': tag,
                        'accuracy': round(accuracy, 1),
                        'attempts': stats['attempted'],
                        'avg_score': stats['avg_score'],
                    })
        
        return sorted(weak, key=lambda x: x['accuracy'])


class UserDatabase:
    """MongoDB Atlas-backed user database with a local JSON file-based fallback"""

    _MAX_RETRIES = 3
    _RETRY_DELAY_SECONDS = 4

    def __init__(self):
        from pymongo import MongoClient
        import json

        mongo_uri = os.getenv('MONGODB_URI')
        db_name = os.getenv('MONGODB_DB_NAME', 'dsa_pathway')

        # Local JSON database configuration (fallback)
        self.is_local = False
        self.data_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
        os.makedirs(self.data_dir, exist_ok=True)
        self.users_file = os.path.join(self.data_dir, 'local_users.json')
        self.sessions_file = os.path.join(self.data_dir, 'local_sessions.json')
        self.topics_file = os.path.join(self.data_dir, 'local_topics.json')

        if not mongo_uri:
            print("[DB] Warning: MONGODB_URI not set. Falling back to local file-based database.")
            self.is_local = True
            return

        is_production = os.getenv('FLASK_ENV') == 'production' or os.getenv('STRICT_DB') == 'true'
        last_error = None

        for attempt in range(1, self._MAX_RETRIES + 1):
            try:
                print(f"[DB] Connecting to MongoDB Atlas (attempt {attempt}/{self._MAX_RETRIES})...")
                self.client = MongoClient(
                    mongo_uri,
                    serverSelectionTimeoutMS=30000,
                    connectTimeoutMS=20000,
                    socketTimeoutMS=30000,
                    retryWrites=True,
                    retryReads=True,
                    tlsCAFile=certifi.where(),
                )
                # Force a real server round-trip to confirm the connection
                self.client.server_info()
                self.db = self.client[db_name]
                self.collection = self.db['users']
                self.sessions_collection = self.db['learning_sessions']
                self.topics_collection = self.db['topics']
                self._indexes_created = False
                print(f"[DB] Connected successfully to MongoDB Atlas: {db_name}")
                return
            except Exception as e:
                last_error = e
                print(f"[DB] Attempt {attempt} failed: {e}")
                if attempt < self._MAX_RETRIES:
                    print(f"[DB] Retrying in {self._RETRY_DELAY_SECONDS}s...")
                    time.sleep(self._RETRY_DELAY_SECONDS)

        # All attempts exhausted
        print(f"[DB] ERROR: Could not connect to MongoDB Atlas after {self._MAX_RETRIES} attempts.")
        print("[DB] >>> FIX: Go to MongoDB Atlas → Network Access → Add IP Address → Allow from Anywhere (0.0.0.0/0)")
        print("[DB] >>> Render uses dynamic outbound IPs — static whitelisting will not work.")
        if is_production:
            print("[DB] CRITICAL: Strict database mode active. Crashing to prevent data loss on ephemeral storage.")
            raise last_error
        print("[DB] Warning: Falling back to local file-based database (data will be lost on restart).")
        self.is_local = True

    def _read_file(self, filepath: str) -> list:
        if not os.path.exists(filepath):
            return []
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return []

    def _write_file(self, filepath: str, data: list):
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            print(f"[DB Local] Failed to write file {filepath}: {e}")
    
    def _ensure_indexes(self):
        """Create indexes lazily on first use"""
        if self.is_local or self._indexes_created:
            return
        try:
            self.collection.create_index('user_id', unique=True)
            self.collection.create_index('email', unique=True)
            self.collection.create_index('username', unique=True)
            self.sessions_collection.create_index(
                [('user_id', 1), ('question_id', 1)],
                unique=True
            )
            self.topics_collection.create_index('concept', unique=True)
            self.topics_collection.create_index('explore_count', sparse=True)
            self._indexes_created = True
            print("[DB] Indexes created successfully")
        except Exception as e:
            print(f"[DB] Warning: Could not create indexes (will retry): {e}")
    
    def create_user(self, user: User) -> bool:
        """Create a new user"""
        if self.is_local:
            users = self._read_file(self.users_file)
            if any(u['email'].lower() == user.email.lower() or u['username'].lower() == user.username.lower() or u['user_id'] == user.user_id for u in users):
                return False
            users.append(user.to_dict())
            self._write_file(self.users_file, users)
            print(f"[DB Local] User created successfully: {user.username} ({user.email})")
            return True
            
        try:
            self._ensure_indexes()
            self.collection.insert_one(user.to_dict())
            print(f"[DB] User created successfully: {user.username} ({user.email})")
            return True
        except Exception as e:
            print(f"[DB] Failed to create user: {e}")
            return False
    
    def get_user_by_id(self, user_id: str) -> User:
        """Get user by ID"""
        if self.is_local:
            users = self._read_file(self.users_file)
            user_data = next((u for u in users if u['user_id'] == user_id), None)
            return User.from_dict(user_data) if user_data else None
            
        user_data = self.collection.find_one(
            {'user_id': user_id},
            {'_id': 0}
        )
        if user_data:
            return User.from_dict(user_data)
        return None
    
    def get_user_by_email(self, email: str) -> User:
        """Get user by email (case-insensitive)"""
        if not email:
            return None
        if self.is_local:
            users = self._read_file(self.users_file)
            user_data = next((u for u in users if u['email'].lower() == email.lower()), None)
            return User.from_dict(user_data) if user_data else None
            
        import re
        email_regex = re.compile(f"^{re.escape(email.strip())}$", re.IGNORECASE)
        user_data = self.collection.find_one(
            {'email': email_regex},
            {'_id': 0}
        )
        if user_data:
            return User.from_dict(user_data)
        return None
    
    def get_user_by_username(self, username: str) -> User:
        """Get user by username (case-insensitive)"""
        if not username:
            return None
        if self.is_local:
            users = self._read_file(self.users_file)
            user_data = next((u for u in users if u['username'].lower() == username.lower()), None)
            return User.from_dict(user_data) if user_data else None
            
        import re
        username_regex = re.compile(f"^{re.escape(username.strip())}$", re.IGNORECASE)
        user_data = self.collection.find_one(
            {'username': username_regex},
            {'_id': 0}
        )
        if user_data:
            return User.from_dict(user_data)
        return None
    
    def update_user(self, user: User) -> bool:
        """Update existing user"""
        if self.is_local:
            users = self._read_file(self.users_file)
            for i, u in enumerate(users):
                if u['user_id'] == user.user_id:
                    users[i] = user.to_dict()
                    self._write_file(self.users_file, users)
                    print(f"[DB Local] User updated: {user.username}")
                    return True
            print(f"[DB Local] User update failed - not found: {user.user_id}")
            return False
            
        result = self.collection.update_one(
            {'user_id': user.user_id},
            {'$set': user.to_dict()}
        )
        updated = result.matched_count > 0
        if updated:
            print(f"[DB] User updated: {user.username}")
        else:
            print(f"[DB] User update failed - not found: {user.user_id}")
        return updated
    
    def delete_user(self, user_id: str) -> bool:
        """Delete user"""
        if self.is_local:
            users = self._read_file(self.users_file)
            new_users = [u for u in users if u['user_id'] != user_id]
            if len(new_users) < len(users):
                self._write_file(self.users_file, new_users)
                return True
            return False
            
        result = self.collection.delete_one({'user_id': user_id})
        return result.deleted_count > 0

    # --- Learning Session Caching ---
    
    def save_learning_session(self, user_id: str, question_id: str, 
                               question_data: Dict[str, Any], 
                               session_data: Dict[str, Any]) -> bool:
        """Save or update a learning session (AI response cache)"""
        if self.is_local:
            sessions = self._read_file(self.sessions_file)
            doc = {
                'user_id': user_id,
                'question_id': question_id,
                'question': question_data,
                'session': session_data,
                'created_at': datetime.now().isoformat(),
                'updated_at': datetime.now().isoformat()
            }
            # Upsert
            for i, s in enumerate(sessions):
                if s['user_id'] == user_id and s['question_id'] == question_id:
                    sessions[i] = doc
                    break
            else:
                sessions.append(doc)
            self._write_file(self.sessions_file, sessions)
            print(f"[DB Local] Learning session saved for user {user_id}, question {question_id}")
            return True
            
        try:
            doc = {
                'user_id': user_id,
                'question_id': question_id,
                'question': question_data,
                'session': session_data,
                'created_at': datetime.now().isoformat(),
                'updated_at': datetime.now().isoformat()
            }
            self.sessions_collection.update_one(
                {'user_id': user_id, 'question_id': question_id},
                {'$set': doc},
                upsert=True
            )
            print(f"[DB] Learning session saved for user {user_id}, question {question_id}")
            return True
        except Exception as e:
            print(f"[DB] Failed to save learning session: {e}")
            return False
    
    def get_learning_session(self, user_id: str, question_id: str) -> Dict[str, Any]:
        """Get a cached learning session for a specific question"""
        if self.is_local:
            sessions = self._read_file(self.sessions_file)
            return next((s for s in sessions if s['user_id'] == user_id and s['question_id'] == question_id), None)
            
        try:
            result = self.sessions_collection.find_one(
                {'user_id': user_id, 'question_id': question_id},
                {'_id': 0}
            )
            return result
        except Exception as e:
            print(f"[DB] Failed to get learning session: {e}")
            return None
    
    def get_all_sessions_for_user(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all cached learning sessions for a user"""
        if self.is_local:
            sessions = self._read_file(self.sessions_file)
            user_sessions = [s for s in sessions if s['user_id'] == user_id]
            return sorted(user_sessions, key=lambda x: x.get('updated_at', ''), reverse=True)
            
        try:
            results = self.sessions_collection.find(
                {'user_id': user_id},
                {'_id': 0}
            ).sort('updated_at', -1)
            return list(results)
        except Exception as e:
            print(f"[DB] Failed to get user sessions: {e}")
            return []

    # --- Global Topics Cache ---

    def save_topic(self, concept: str, topic_data: Dict[str, Any], explored_by: str = None) -> bool:
        """Save or update a globally explored topic. Increments explore count."""
        if self.is_local:
            topics = self._read_file(self.topics_file)
            now = datetime.now().isoformat()
            for t in topics:
                if t['concept'] == concept:
                    t['data'] = topic_data
                    t['updated_at'] = now
                    t['explore_count'] = t.get('explore_count', 0) + 1
                    if explored_by:
                        explored_by_list = t.get('explored_by', [])
                        if explored_by not in explored_by_list:
                            explored_by_list.append(explored_by)
                            t['explored_by'] = explored_by_list
                    break
            else:
                t = {
                    'concept': concept,
                    'data': topic_data,
                    'created_at': now,
                    'updated_at': now,
                    'explore_count': 1,
                    'explored_by': [explored_by] if explored_by else []
                }
                topics.append(t)
            self._write_file(self.topics_file, topics)
            print(f"[DB Local] Topic saved/updated: {concept}")
            return True
            
        try:
            now = datetime.now().isoformat()
            update = {
                '$set': {
                    'concept': concept,
                    'data': topic_data,
                    'updated_at': now,
                },
                '$inc': {'explore_count': 1},
                '$setOnInsert': {'created_at': now},
            }
            if explored_by:
                update['$addToSet'] = {'explored_by': explored_by}

            self.topics_collection.update_one(
                {'concept': concept},
                update,
                upsert=True
            )
            print(f"[DB] Topic saved/updated: {concept}")
            return True
        except Exception as e:
            print(f"[DB] Failed to save topic: {e}")
            return False

    def get_popular_topics(self, limit: int = 6) -> List[Dict[str, Any]]:
        """Get the most explored topics globally (sorted by explore count)"""
        if self.is_local:
            topics = self._read_file(self.topics_file)
            popular = sorted(topics, key=lambda x: x.get('explore_count', 0), reverse=True)
            result = []
            for p in popular[:limit]:
                result.append({
                    'concept': p['concept'],
                    'explore_count': p.get('explore_count', 0),
                    'data': {
                        'definition': p['data'].get('definition', ''),
                        'when_to_use': p['data'].get('when_to_use', '')
                    },
                    'updated_at': p.get('updated_at')
                })
            return result
            
        try:
            results = self.topics_collection.find(
                {},
                {'_id': 0, 'concept': 1, 'explore_count': 1, 'data.definition': 1, 'data.when_to_use': 1, 'updated_at': 1}
            ).sort('explore_count', -1).limit(limit)
            return list(results)
        except Exception as e:
            print(f"[DB] Failed to get popular topics: {e}")
            return []

    def get_user_topics(self, user_id: str, limit: int = 6) -> List[Dict[str, Any]]:
        """Get topics explored by a specific user"""
        if self.is_local:
            topics = self._read_file(self.topics_file)
            user_topics = [t for t in topics if user_id in t.get('explored_by', [])]
            recent = sorted(user_topics, key=lambda x: x.get('updated_at', ''), reverse=True)
            result = []
            for r in recent[:limit]:
                result.append({
                    'concept': r['concept'],
                    'explore_count': r.get('explore_count', 0),
                    'data': {
                        'definition': r['data'].get('definition', ''),
                        'when_to_use': r['data'].get('when_to_use', '')
                    },
                    'updated_at': r.get('updated_at')
                })
            return result
            
        try:
            results = self.topics_collection.find(
                {'explored_by': user_id},
                {'_id': 0, 'concept': 1, 'explore_count': 1, 'data.definition': 1, 'data.when_to_use': 1, 'updated_at': 1}
            ).sort('updated_at', -1).limit(limit)
            return list(results)
        except Exception as e:
            print(f"[DB] Failed to get user topics: {e}")
            return []

    def get_topic_by_concept(self, concept: str) -> Optional[Dict[str, Any]]:
        """Get a cached topic by concept name"""
        if self.is_local:
            topics = self._read_file(self.topics_file)
            return next((t for t in topics if t['concept'] == concept), None)
            
        try:
            result = self.topics_collection.find_one(
                {'concept': concept},
                {'_id': 0}
            )
            return result
        except Exception as e:
            print(f"[DB] Failed to get topic: {e}")
            return None
