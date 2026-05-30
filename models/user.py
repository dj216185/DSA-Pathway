from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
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
        self.visited_questions = []
        self.completed_questions = []
        self.progress_data = {}
        self.last_accessed_question = None
        self.login_streak = 0
        self.total_logins = 0
        self.last_login_date = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            'user_id': self.user_id,
            'username': self.username,
            'email': self.email,
            'email_lower': self.email.lower(),
            'username_lower': self.username.lower(),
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
        existing = next((q for q in self.visited_questions if q.get('question_id') == visit_record['question_id']), None)
        if existing:
            existing['visited_at'] = visit_record['visited_at']
            for key in ['description', 'code_template', 'language', 'tags', 'tips', 'examples']:
                if visit_record.get(key):
                    existing[key] = visit_record[key]
        else:
            self.visited_questions.append(visit_record)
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
        for q in self.visited_questions:
            if q.get('question_id') == question_id or q.get('id') == question_id:
                q['self_assessment'] = assessment
                return True
        return False

    def get_due_reviews(self) -> List[Dict[str, Any]]:
        now = datetime.now()
        due = []
        for q in self.visited_questions:
            next_review = q.get('next_review_date')
            if next_review:
                try:
                    if datetime.fromisoformat(next_review) <= now:
                        due.append(q)
                except ValueError:
                    continue
        return due

    def update_review(self, question_id: str, difficulty_rating: str) -> bool:
        for q in self.visited_questions:
            if q.get('question_id') == question_id:
                current_interval = q.get('review_interval', 1)
                if difficulty_rating == 'easy':
                    next_interval = max(3, int(current_interval * 2))
                elif difficulty_rating == 'medium':
                    next_interval = max(1, int(current_interval * 1.5))
                else:
                    next_interval = 1
                q['review_interval'] = next_interval
                q['review_count'] = q.get('review_count', 0) + 1
                q['next_review_date'] = (datetime.now() + timedelta(days=next_interval)).isoformat()
                return True
        return False

    def update_question_score(self, question_id: str, score: int):
        for q in self.visited_questions:
            if q.get('question_id') == question_id:
                q['score'] = score
                return True
        return False

    def mark_completed(self, question_id: str):
        if question_id not in self.completed_questions:
            self.completed_questions.append(question_id)

    def record_login(self):
        today = datetime.now().strftime('%Y-%m-%d')
        if self.last_login_date == today:
            return
        yesterday = (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
        if self.last_login_date == yesterday:
            self.login_streak += 1
        elif self.last_login_date is None:
            self.login_streak = 1
        else:
            self.login_streak = 1
        self.total_logins += 1
        self.last_login_date = today

    def get_tag_stats(self) -> Dict[str, Dict[str, Any]]:
        tag_stats = {}
        for q in self.visited_questions:
            tags = q.get('tags', [])
            qid = q.get('question_id')
            is_completed = qid in self.completed_questions
            score = q.get('score')
            for tag in tags:
                if tag not in tag_stats:
                    tag_stats[tag] = {'total': 0, 'completed': 0, 'attempted': 0, 'total_score': 0}
                tag_stats[tag]['total'] += 1
                if is_completed:
                    tag_stats[tag]['completed'] += 1
                if score is not None:
                    tag_stats[tag]['attempted'] += 1
                    tag_stats[tag]['total_score'] += score
        for tag, stats in tag_stats.items():
            stats['completion_pct'] = round((stats['completed'] / stats['total']) * 100) if stats['total'] > 0 else 0
            stats['avg_score'] = round(stats['total_score'] / stats['attempted'], 1) if stats['attempted'] > 0 else None
        return tag_stats

    def get_weak_topics(self, min_attempts: int = 3, threshold: float = 50.0) -> List[Dict[str, Any]]:
        tag_stats = self.get_tag_stats()
        weak = []
        for tag, stats in tag_stats.items():
            if stats['attempted'] >= min_attempts and stats['avg_score'] is not None:
                accuracy = (stats['avg_score'] / 10.0) * 100
                if accuracy < threshold:
                    weak.append({'tag': tag, 'accuracy': round(accuracy, 1), 'attempts': stats['attempted'], 'avg_score': stats['avg_score']})
        return sorted(weak, key=lambda x: x['accuracy'])


class UserDatabase:
    """Firebase Firestore-backed user database with a local JSON file-based fallback.

    Setup (one-time):
    1. Go to https://console.firebase.google.com → create a project → enable Firestore.
    2. Project Settings → Service Accounts → Generate new private key → download JSON.
    3. Copy the ENTIRE contents of that JSON file.
    4. In Render: add env var  FIREBASE_CREDENTIALS_JSON = <paste the full JSON>
    """

    def __init__(self):
        # ── Local fallback paths ─────────────────────────────────────────────
        self.is_local = False
        self.data_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
        os.makedirs(self.data_dir, exist_ok=True)
        self.users_file = os.path.join(self.data_dir, 'local_users.json')
        self.sessions_file = os.path.join(self.data_dir, 'local_sessions.json')
        self.topics_file = os.path.join(self.data_dir, 'local_topics.json')

        # ── Firestore connection ─────────────────────────────────────────────
        creds_json = os.getenv('FIREBASE_CREDENTIALS_JSON')
        if not creds_json:
            print("[DB] Warning: FIREBASE_CREDENTIALS_JSON not set. Falling back to local storage.")
            self.is_local = True
            return

        try:
            from google.cloud import firestore
            from google.oauth2 import service_account

            creds_dict = json.loads(creds_json)
            credentials = service_account.Credentials.from_service_account_info(
                creds_dict,
                scopes=['https://www.googleapis.com/auth/cloud-platform'],
            )
            self._fs = firestore.Client(credentials=credentials, project=creds_dict['project_id'])
            # Lightweight ping to confirm connectivity
            list(self._fs.collection('_health').limit(1).stream())
            print(f"[DB] Connected to Firebase Firestore (project: {creds_dict['project_id']})")
        except Exception as e:
            print(f"[DB] Firestore connection failed: {e}")
            if os.getenv('FLASK_ENV') == 'production' or os.getenv('STRICT_DB') == 'true':
                print("[DB] CRITICAL: Strict mode — refusing to run on ephemeral local storage.")
                raise e
            print("[DB] Warning: Falling back to local file-based database.")
            self.is_local = True

    # ── Local file helpers ───────────────────────────────────────────────────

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
            print(f"[DB Local] Write failed {filepath}: {e}")

    # ── Health ───────────────────────────────────────────────────────────────

    def ping(self) -> bool:
        """Returns True if the database is reachable."""
        if self.is_local:
            return False
        try:
            list(self._fs.collection('_health').limit(1).stream())
            return True
        except Exception:
            return False

    # ── Users ────────────────────────────────────────────────────────────────

    def create_user(self, user: User) -> bool:
        if self.is_local:
            users = self._read_file(self.users_file)
            if any(
                u['email'].lower() == user.email.lower()
                or u['username'].lower() == user.username.lower()
                or u['user_id'] == user.user_id
                for u in users
            ):
                return False
            users.append(user.to_dict())
            self._write_file(self.users_file, users)
            print(f"[DB Local] User created: {user.username}")
            return True

        try:
            self._fs.collection('users').document(user.user_id).set(user.to_dict())
            print(f"[DB] User created: {user.username} ({user.email})")
            return True
        except Exception as e:
            print(f"[DB] Failed to create user: {e}")
            return False

    def get_user_by_id(self, user_id: str) -> Optional[User]:
        if self.is_local:
            users = self._read_file(self.users_file)
            data = next((u for u in users if u['user_id'] == user_id), None)
            return User.from_dict(data) if data else None

        try:
            doc = self._fs.collection('users').document(user_id).get()
            return User.from_dict(doc.to_dict()) if doc.exists else None
        except Exception as e:
            print(f"[DB] get_user_by_id failed: {e}")
            return None

    def get_user_by_email(self, email: str) -> Optional[User]:
        if not email:
            return None
        if self.is_local:
            users = self._read_file(self.users_file)
            data = next((u for u in users if u['email'].lower() == email.lower()), None)
            return User.from_dict(data) if data else None

        try:
            docs = list(
                self._fs.collection('users')
                .where('email_lower', '==', email.strip().lower())
                .limit(1)
                .stream()
            )
            return User.from_dict(docs[0].to_dict()) if docs else None
        except Exception as e:
            print(f"[DB] get_user_by_email failed: {e}")
            return None

    def get_user_by_username(self, username: str) -> Optional[User]:
        if not username:
            return None
        if self.is_local:
            users = self._read_file(self.users_file)
            data = next((u for u in users if u['username'].lower() == username.lower()), None)
            return User.from_dict(data) if data else None

        try:
            docs = list(
                self._fs.collection('users')
                .where('username_lower', '==', username.strip().lower())
                .limit(1)
                .stream()
            )
            return User.from_dict(docs[0].to_dict()) if docs else None
        except Exception as e:
            print(f"[DB] get_user_by_username failed: {e}")
            return None

    def update_user(self, user: User) -> bool:
        if self.is_local:
            users = self._read_file(self.users_file)
            for i, u in enumerate(users):
                if u['user_id'] == user.user_id:
                    users[i] = user.to_dict()
                    self._write_file(self.users_file, users)
                    return True
            print(f"[DB Local] Update failed — not found: {user.user_id}")
            return False

        try:
            self._fs.collection('users').document(user.user_id).set(user.to_dict())
            print(f"[DB] User updated: {user.username}")
            return True
        except Exception as e:
            print(f"[DB] update_user failed: {e}")
            return False

    def delete_user(self, user_id: str) -> bool:
        if self.is_local:
            users = self._read_file(self.users_file)
            new_users = [u for u in users if u['user_id'] != user_id]
            if len(new_users) < len(users):
                self._write_file(self.users_file, new_users)
                return True
            return False

        try:
            self._fs.collection('users').document(user_id).delete()
            return True
        except Exception as e:
            print(f"[DB] delete_user failed: {e}")
            return False

    # ── Learning Sessions ────────────────────────────────────────────────────

    def save_learning_session(self, user_id: str, question_id: str,
                               question_data: Dict[str, Any],
                               session_data: Dict[str, Any]) -> bool:
        if self.is_local:
            sessions = self._read_file(self.sessions_file)
            doc = {
                'user_id': user_id, 'question_id': question_id,
                'question': question_data, 'session': session_data,
                'created_at': datetime.now().isoformat(),
                'updated_at': datetime.now().isoformat(),
            }
            for i, s in enumerate(sessions):
                if s['user_id'] == user_id and s['question_id'] == question_id:
                    sessions[i] = doc
                    break
            else:
                sessions.append(doc)
            self._write_file(self.sessions_file, sessions)
            return True

        try:
            doc_id = f"{user_id}_{question_id}"
            now = datetime.now().isoformat()
            self._fs.collection('learning_sessions').document(doc_id).set({
                'user_id': user_id, 'question_id': question_id,
                'question': question_data, 'session': session_data,
                'updated_at': now,
            }, merge=True)
            # Set created_at only on first write
            ref = self._fs.collection('learning_sessions').document(doc_id)
            if not ref.get().to_dict().get('created_at'):
                ref.update({'created_at': now})
            print(f"[DB] Session saved: user={user_id} q={question_id}")
            return True
        except Exception as e:
            print(f"[DB] save_learning_session failed: {e}")
            return False

    def get_learning_session(self, user_id: str, question_id: str) -> Optional[Dict[str, Any]]:
        if self.is_local:
            sessions = self._read_file(self.sessions_file)
            return next((s for s in sessions if s['user_id'] == user_id and s['question_id'] == question_id), None)

        try:
            doc = self._fs.collection('learning_sessions').document(f"{user_id}_{question_id}").get()
            return doc.to_dict() if doc.exists else None
        except Exception as e:
            print(f"[DB] get_learning_session failed: {e}")
            return None

    def get_all_sessions_for_user(self, user_id: str) -> List[Dict[str, Any]]:
        if self.is_local:
            sessions = self._read_file(self.sessions_file)
            return sorted(
                [s for s in sessions if s['user_id'] == user_id],
                key=lambda x: x.get('updated_at', ''), reverse=True
            )

        try:
            docs = (
                self._fs.collection('learning_sessions')
                .where('user_id', '==', user_id)
                .order_by('updated_at', direction='DESCENDING')
                .stream()
            )
            return [d.to_dict() for d in docs]
        except Exception as e:
            print(f"[DB] get_all_sessions_for_user failed: {e}")
            return []

    # ── Global Topics Cache ──────────────────────────────────────────────────

    def save_topic(self, concept: str, topic_data: Dict[str, Any], explored_by: str = None) -> bool:
        if self.is_local:
            topics = self._read_file(self.topics_file)
            now = datetime.now().isoformat()
            for t in topics:
                if t['concept'] == concept:
                    t['data'] = topic_data
                    t['updated_at'] = now
                    t['explore_count'] = t.get('explore_count', 0) + 1
                    if explored_by and explored_by not in t.get('explored_by', []):
                        t.setdefault('explored_by', []).append(explored_by)
                    break
            else:
                topics.append({
                    'concept': concept, 'data': topic_data,
                    'created_at': now, 'updated_at': now,
                    'explore_count': 1,
                    'explored_by': [explored_by] if explored_by else [],
                })
            self._write_file(self.topics_file, topics)
            return True

        try:
            from google.cloud import firestore as _fs_module
            ref = self._fs.collection('topics').document(concept)
            doc = ref.get()
            now = datetime.now().isoformat()
            if doc.exists:
                existing = doc.to_dict()
                explored_by_list = existing.get('explored_by', [])
                if explored_by and explored_by not in explored_by_list:
                    explored_by_list = explored_by_list + [explored_by]
                ref.update({
                    'data': topic_data,
                    'updated_at': now,
                    'explore_count': _fs_module.Increment(1),
                    'explored_by': explored_by_list,
                })
            else:
                ref.set({
                    'concept': concept, 'data': topic_data,
                    'created_at': now, 'updated_at': now,
                    'explore_count': 1,
                    'explored_by': [explored_by] if explored_by else [],
                })
            print(f"[DB] Topic saved: {concept}")
            return True
        except Exception as e:
            print(f"[DB] save_topic failed: {e}")
            return False

    def get_popular_topics(self, limit: int = 6) -> List[Dict[str, Any]]:
        if self.is_local:
            topics = self._read_file(self.topics_file)
            popular = sorted(topics, key=lambda x: x.get('explore_count', 0), reverse=True)
            return [
                {
                    'concept': p['concept'],
                    'explore_count': p.get('explore_count', 0),
                    'data': {'definition': p['data'].get('definition', ''), 'when_to_use': p['data'].get('when_to_use', '')},
                    'updated_at': p.get('updated_at'),
                }
                for p in popular[:limit]
            ]

        try:
            docs = (
                self._fs.collection('topics')
                .order_by('explore_count', direction='DESCENDING')
                .limit(limit)
                .stream()
            )
            return [
                {
                    'concept': d.to_dict()['concept'],
                    'explore_count': d.to_dict().get('explore_count', 0),
                    'data': {
                        'definition': d.to_dict().get('data', {}).get('definition', ''),
                        'when_to_use': d.to_dict().get('data', {}).get('when_to_use', ''),
                    },
                    'updated_at': d.to_dict().get('updated_at'),
                }
                for d in docs
            ]
        except Exception as e:
            print(f"[DB] get_popular_topics failed: {e}")
            return []

    def get_user_topics(self, user_id: str, limit: int = 6) -> List[Dict[str, Any]]:
        if self.is_local:
            topics = self._read_file(self.topics_file)
            user_topics = sorted(
                [t for t in topics if user_id in t.get('explored_by', [])],
                key=lambda x: x.get('updated_at', ''), reverse=True
            )
            return [
                {
                    'concept': t['concept'],
                    'explore_count': t.get('explore_count', 0),
                    'data': {'definition': t['data'].get('definition', ''), 'when_to_use': t['data'].get('when_to_use', '')},
                    'updated_at': t.get('updated_at'),
                }
                for t in user_topics[:limit]
            ]

        try:
            docs = (
                self._fs.collection('topics')
                .where('explored_by', 'array_contains', user_id)
                .order_by('updated_at', direction='DESCENDING')
                .limit(limit)
                .stream()
            )
            return [
                {
                    'concept': d.to_dict()['concept'],
                    'explore_count': d.to_dict().get('explore_count', 0),
                    'data': {
                        'definition': d.to_dict().get('data', {}).get('definition', ''),
                        'when_to_use': d.to_dict().get('data', {}).get('when_to_use', ''),
                    },
                    'updated_at': d.to_dict().get('updated_at'),
                }
                for d in docs
            ]
        except Exception as e:
            print(f"[DB] get_user_topics failed: {e}")
            return []

    def get_topic_by_concept(self, concept: str) -> Optional[Dict[str, Any]]:
        if self.is_local:
            topics = self._read_file(self.topics_file)
            return next((t for t in topics if t['concept'] == concept), None)

        try:
            doc = self._fs.collection('topics').document(concept).get()
            return doc.to_dict() if doc.exists else None
        except Exception as e:
            print(f"[DB] get_topic_by_concept failed: {e}")
            return None

    # ── Community Marketplace (shared system designs) ─────────────────────────

    @property
    def community_file(self) -> str:
        return os.path.join(self.data_dir, 'community_designs.json')

    def publish_community_design(self, design: Dict[str, Any], author_id: str,
                                 author_name: str) -> Optional[str]:
        """Publish a system design to the public marketplace. Returns the design id."""
        from datetime import datetime
        import secrets

        design_id = design.get('id') or secrets.token_urlsafe(8)
        doc = {
            'design_id': design_id,
            'title': design.get('title', 'Untitled Design'),
            'description': design.get('description', ''),
            'difficulty': design.get('difficulty', 'Medium'),
            'tags': design.get('tags', []),
            'design': design,                       # full design payload
            'author_id': author_id,
            'author_name': author_name or 'Anonymous',
            'likes': 0,
            'liked_by': [],
            'views': 0,
            'published_at': datetime.now().isoformat(),
        }

        if self.is_local:
            items = self._read_file(self.community_file)
            # de-dupe: same author + same title overwrites
            items = [i for i in items if not (i['author_id'] == author_id and i['title'] == doc['title'])]
            items.append(doc)
            self._write_file(self.community_file, items)
            print(f"[DB Local] Published community design: {doc['title']}")
            return design_id

        try:
            self._fs.collection('community_designs').document(design_id).set(doc)
            print(f"[DB] Published community design: {doc['title']} by {author_name}")
            return design_id
        except Exception as e:
            print(f"[DB] publish_community_design failed: {e}")
            return None

    def get_community_designs(self, sort: str = 'recent', limit: int = 60) -> List[Dict[str, Any]]:
        """List published designs. sort = 'recent' | 'popular'. Strips heavy payload."""
        def _summary(d: Dict[str, Any]) -> Dict[str, Any]:
            return {
                'design_id': d.get('design_id'),
                'title': d.get('title'),
                'description': d.get('description'),
                'difficulty': d.get('difficulty'),
                'tags': d.get('tags', []),
                'author_name': d.get('author_name'),
                'author_id': d.get('author_id'),
                'likes': d.get('likes', 0),
                'views': d.get('views', 0),
                'published_at': d.get('published_at'),
                'module_count': len(d.get('design', {}).get('architecture', [])),
            }

        if self.is_local:
            items = self._read_file(self.community_file)
            key = 'likes' if sort == 'popular' else 'published_at'
            items = sorted(items, key=lambda x: x.get(key, 0), reverse=True)
            return [_summary(i) for i in items[:limit]]

        try:
            field = 'likes' if sort == 'popular' else 'published_at'
            docs = (
                self._fs.collection('community_designs')
                .order_by(field, direction='DESCENDING')
                .limit(limit)
                .stream()
            )
            return [_summary(d.to_dict()) for d in docs]
        except Exception as e:
            print(f"[DB] get_community_designs failed: {e}")
            return []

    def get_community_design(self, design_id: str) -> Optional[Dict[str, Any]]:
        """Fetch one full community design and increment its view counter."""
        if self.is_local:
            items = self._read_file(self.community_file)
            for i in items:
                if i['design_id'] == design_id:
                    i['views'] = i.get('views', 0) + 1
                    self._write_file(self.community_file, items)
                    return i
            return None

        try:
            from google.cloud import firestore as _fs_module
            ref = self._fs.collection('community_designs').document(design_id)
            doc = ref.get()
            if not doc.exists:
                return None
            try:
                ref.update({'views': _fs_module.Increment(1)})
            except Exception:
                pass
            return doc.to_dict()
        except Exception as e:
            print(f"[DB] get_community_design failed: {e}")
            return None

    def like_community_design(self, design_id: str, user_id: str) -> Dict[str, Any]:
        """Toggle a like. Returns {liked: bool, likes: int}."""
        if self.is_local:
            items = self._read_file(self.community_file)
            for i in items:
                if i['design_id'] == design_id:
                    liked_by = i.get('liked_by', [])
                    if user_id in liked_by:
                        liked_by.remove(user_id)
                        liked = False
                    else:
                        liked_by.append(user_id)
                        liked = True
                    i['liked_by'] = liked_by
                    i['likes'] = len(liked_by)
                    self._write_file(self.community_file, items)
                    return {'liked': liked, 'likes': i['likes']}
            return {'liked': False, 'likes': 0}

        try:
            ref = self._fs.collection('community_designs').document(design_id)
            doc = ref.get()
            if not doc.exists:
                return {'liked': False, 'likes': 0}
            data = doc.to_dict()
            liked_by = data.get('liked_by', [])
            if user_id in liked_by:
                liked_by.remove(user_id)
                liked = False
            else:
                liked_by.append(user_id)
                liked = True
            ref.update({'liked_by': liked_by, 'likes': len(liked_by)})
            return {'liked': liked, 'likes': len(liked_by)}
        except Exception as e:
            print(f"[DB] like_community_design failed: {e}")
            return {'liked': False, 'likes': 0}
