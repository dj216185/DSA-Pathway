"""
Flask backend for DSA-Pathway Learning Platform
"""
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import subprocess
import tempfile
from dotenv import load_dotenv
from functools import wraps
from services.llm_service import call_llm
from services.question_service import QuestionService
from services.learning_service import LearningService
from services.auth_service import AuthService

load_dotenv()

# API only mode for separate deployment
app = Flask(__name__)

# CORS configuration for separate frontend deployment
CORS(app, resources={
    r"/*": {
        "origins": "*",  # Allow all origins for now, restrict in production
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": False
    }
})

# Initialize services
question_service = QuestionService()
learning_service = LearningService()
auth_service = AuthService()


def token_required(f):
    """Decorator to require authentication token"""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({"error": "Token is missing"}), 401
        
        # Remove 'Bearer ' prefix if present
        if token.startswith('Bearer '):
            token = token[7:]
        
        user_data = auth_service.verify_token(token)
        if not user_data:
            return jsonify({"error": "Invalid or expired token"}), 401
        
        # Pass user_data to the route
        return f(user_data=user_data, *args, **kwargs)
    
    return decorated


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint — also reports database connection status"""
    db = auth_service.db
    if db.is_local:
        db_status = "local_fallback"
        db_message = "Using ephemeral local storage. Set FIREBASE_CREDENTIALS_JSON to persist data."
    elif db.ping():
        db_status = "firestore_connected"
        db_message = "Connected to Firebase Firestore"
    else:
        db_status = "firestore_error"
        db_message = "Firestore ping failed"

    return jsonify({
        "status": "healthy",
        "message": "DSA-Pathway is running",
        "database": db_status,
        "database_message": db_message,
    }), 200


@app.route('/api/auth/signup', methods=['POST'])
def signup():
    """
    Register a new user
    Request body: { "username": "...", "email": "...", "password": "..." }
    """
    try:
        data = request.json
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        
        print(f"[API] Signup attempt: {username} ({email})")
        result = auth_service.signup(username, email, password)
        
        if result['success']:
            print(f"[API] Signup success: {username}")
            return jsonify(result), 201
        else:
            print(f"[API] Signup failed: {result['message']}")
            return jsonify(result), 400
    except Exception as e:
        print(f"[API] Signup error: {e}")
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/auth/login', methods=['POST'])
def login():
    """
    Authenticate user
    Request body: { "email": "...", "password": "..." }
    """
    try:
        data = request.json
        email = data.get('email')
        password = data.get('password')
        
        print(f"[API] Login attempt: {email}")
        result = auth_service.login(email, password)
        
        if result['success']:
            print(f"[API] Login success: {email}")
            return jsonify(result), 200
        else:
            print(f"[API] Login failed: {result['message']}")
            return jsonify(result), 401
    except Exception as e:
        print(f"[API] Login error: {e}")
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/auth/verify', methods=['GET'])
@token_required
def verify_token(user_data):
    """
    Verify token and return user data
    Requires: Authorization header with Bearer token
    """
    try:
        user = auth_service.db.get_user_by_id(user_data['user_id'])
        if user:
            # Record login on token verify (covers app re-opens)
            user.record_login()
            auth_service.db.update_user(user)
            return jsonify({
                "success": True,
                "user": auth_service._user_to_response(user)
            }), 200
        else:
            return jsonify({"success": False, "message": "User not found"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/user/progress', methods=['GET'])
@token_required
def get_user_progress(user_data):
    """
    Get user's learning progress
    Requires: Authorization header with Bearer token
    """
    try:
        progress = auth_service.get_user_progress(user_data['user_id'])
        if progress:
            return jsonify({"success": True, "progress": progress}), 200
        else:
            return jsonify({"success": False, "message": "User not found"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/user/visit-question', methods=['POST'])
@token_required
def visit_question(user_data):
    """
    Record that user visited a question
    Request body: { "question": {...} }
    Requires: Authorization header with Bearer token
    """
    try:
        data = request.json
        question = data.get('question')
        
        if not question:
            return jsonify({"success": False, "message": "Question data is required"}), 400
        
        print(f"[API] Visit question: user={user_data['user_id']}, question={question.get('title', question.get('question_id', 'unknown'))}")
        success = auth_service.update_user_progress(user_data['user_id'], question)
        
        if success:
            return jsonify({"success": True, "message": "Progress updated"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to update progress"}), 500
    except Exception as e:
        print(f"[API] Visit question error: {e}")
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/user/complete-question', methods=['POST'])
@token_required
def complete_question(user_data):
    """
    Mark a question as completed
    Request body: { "question_id": "..." }
    Requires: Authorization header with Bearer token
    """
    try:
        data = request.json
        question_id = data.get('question_id')
        
        if not question_id:
            return jsonify({"success": False, "message": "Question ID is required"}), 400
        
        success = auth_service.mark_question_completed(user_data['user_id'], question_id)
        
        if success:
            return jsonify({"success": True, "message": "Question marked as completed"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to update completion status"}), 500
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

# --- New Progress & Resume Endpoints ---

@app.route('/api/user/last-question', methods=['GET'])
@token_required
def get_last_question(user_data):
    """
    Get user's last accessed question for resume feature
    """
    try:
        last = auth_service.get_last_question(user_data['user_id'])
        if last:
            return jsonify({"success": True, "question": last}), 200
        else:
            return jsonify({"success": False, "message": "No recent question"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/user/recent-questions', methods=['GET'])
@token_required
def get_recent_questions(user_data):
    """
    Get user's recently visited questions (for dashboard)
    """
    try:
        limit = request.args.get('limit', 5, type=int)
        questions = auth_service.get_recent_questions(user_data['user_id'], limit)
        return jsonify({"success": True, "questions": questions}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/user/update-score', methods=['POST'])
@token_required
def update_question_score(user_data):
    """
    Update score for a visited question
    Request body: { "question_id": "...", "score": 7 }
    """
    try:
        data = request.json
        question_id = data.get('question_id')
        score = data.get('score')
        
        if not question_id or score is None:
            return jsonify({"success": False, "message": "question_id and score required"}), 400
        
        success = auth_service.update_question_score(user_data['user_id'], question_id, score)
        if success:
            return jsonify({"success": True, "message": "Score updated"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to update score"}), 500
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/user/self-assessment', methods=['POST'])
@token_required
def save_self_assessment(user_data):
    """
    Save user's difficulty assessment and update review schedule
    Request body: { "question_id": "...", "assessment": "easy"|"just_right"|"too_hard" }
    """
    try:
        data = request.json
        question_id = data.get('question_id')
        assessment = data.get('assessment')
        
        if not question_id or not assessment:
            return jsonify({"success": False, "message": "question_id and assessment required"}), 400
        
        # Fetch user ONCE so all mutations are on the same object
        user = auth_service.db.get_user_by_id(user_data['user_id'])
        if not user:
            return jsonify({"success": False, "message": "User not found"}), 404

        # Save the assessment
        user.save_self_assessment(question_id, assessment)
        
        # Update spaced repetition schedule based on assessment
        # easy -> easy, just_right -> medium, too_hard -> hard
        difficulty_map = {
            'easy': 'easy',
            'just_right': 'medium',
            'too_hard': 'hard'
        }
        user.update_review(question_id, difficulty_map.get(assessment, 'medium'))
        
        # Save user to persist changes
        auth_service.db.update_user(user)
        
        return jsonify({"success": True, "message": "Assessment saved and review scheduled"}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/user/due-reviews', methods=['GET'])
@token_required
def get_due_reviews(user_data):
    """
    Get questions due for review
    """
    try:
        user = auth_service.db.get_user_by_id(user_data['user_id'])
        due_questions = user.get_due_reviews()
        return jsonify({"success": True, "questions": due_questions}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/user/complete-review', methods=['POST'])
@token_required
def complete_review(user_data):
    """
    Mark a review as complete and schedule next
    Request body: { "question_id": "...", "difficulty": "easy"|"medium"|"hard" }
    """
    try:
        data = request.json
        question_id = data.get('question_id')
        difficulty = data.get('difficulty', 'medium')
        
        user = auth_service.db.get_user_by_id(user_data['user_id'])
        if not user:
            return jsonify({"success": False, "message": "User not found"}), 404
        user.update_review(question_id, difficulty)
        auth_service.db.update_user(user)
        
        return jsonify({"success": True, "message": "Review completed"}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/user/save-session', methods=['POST'])
@token_required
def save_learning_session(user_data):
    """
    Save an AI-generated learning session to avoid redundant AI queries
    Request body: { "question_id": "...", "question": {...}, "session": {...} }
    Requires: Authorization header with Bearer token
    """
    try:
        data = request.json
        question_id = data.get('question_id')
        question = data.get('question')
        session = data.get('session')
        
        if not question_id or not session:
            return jsonify({"success": False, "message": "question_id and session are required"}), 400
        
        print(f"[API] Saving learning session: user={user_data['user_id']}, question={question_id}")
        success = auth_service.save_learning_session(
            user_data['user_id'], question_id, question, session
        )
        
        if success:
            return jsonify({"success": True, "message": "Session saved"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to save session"}), 500
    except Exception as e:
        print(f"[API] Save session error: {e}")
        return jsonify({"success": False, "message": str(e)}), 500


@app.route('/api/user/cached-session/<question_id>', methods=['GET'])
@token_required
def get_cached_session(user_data, question_id):
    """
    Get a cached AI-generated learning session for a question
    Requires: Authorization header with Bearer token
    """
    try:
        print(f"[API] Checking cached session: user={user_data['user_id']}, question={question_id}")
        cached = auth_service.get_cached_session(user_data['user_id'], question_id)
        
        if cached:
            print(f"[API] Cache HIT for question {question_id}")
            return jsonify({
                "success": True,
                "session": cached.get('session'),
                "question": cached.get('question'),
                "cached_at": cached.get('updated_at')
            }), 200
        else:
            print(f"[API] Cache MISS for question {question_id}")
            return jsonify({"success": False, "message": "No cached session found"}), 404
    except Exception as e:
        print(f"[API] Get cached session error: {e}")
        return jsonify({"success": False, "message": str(e)}), 500


# --- Question & Learning Endpoints ---

@app.route('/api/questions/fetch', methods=['POST'])
def fetch_question():
    """
    Fetch a question from a platform (LeetCode, etc.) or get a random question
    Request body: { "platform": "leetcode", "question_id": "1" } or { "random": true }
    """
    try:
        data = request.json
        
        if data.get('random'):
            question = question_service.get_random_question()
        else:
            platform = data.get('platform', 'leetcode')
            question_id = data.get('question_id')
            
            if not question_id:
                return jsonify({"error": "question_id is required"}), 400
            
            question = question_service.fetch_question(platform, question_id)
        
        return jsonify(question), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/learning/submit-intuition', methods=['POST'])
def submit_intuition():
    """
    Submit user's intuition for a problem
    Request body: { "question": {...}, "intuition": "user's thinking process" }
    """
    try:
        data = request.json
        question = data.get('question')
        intuition = data.get('intuition')
        code = data.get('code')
        
        if not question or not intuition:
            return jsonify({"error": "Both question and intuition are required"}), 400
        
        # Analyze intuition and provide feedback with code
        result = learning_service.analyze_intuition(question, intuition, code)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/learning/explore-concept', methods=['POST'])
def explore_concept():
    """
    Explore a specific concept in depth.
    First checks global topic cache, then calls LLM if needed.
    Request body: { "concept": "Binary Search", "context": {...} }
    """
    try:
        data = request.json
        concept = data.get('concept')
        context = data.get('context', {})
        
        if not concept:
            return jsonify({"error": "concept is required"}), 400
        
        # Check cache first to save API costs
        cached = auth_service.db.get_topic_by_concept(concept)
        if cached and cached.get('data'):
            print(f"[API] Topic cache HIT: {concept}")
            # Still increment explore count & track user
            user_id = None
            auth_header = request.headers.get('Authorization', '')
            if auth_header.startswith('Bearer '):
                try:
                    token = auth_header.split(' ')[1]
                    decoded = auth_service.verify_token(token)
                    if decoded:
                        user_id = decoded.get('user_id')
                except:
                    pass
            auth_service.db.save_topic(concept, cached['data'], explored_by=user_id)
            return jsonify(cached['data']), 200
        
        # Cache miss — call LLM
        print(f"[API] Topic cache MISS: {concept}, calling LLM")
        exploration = learning_service.explore_concept(concept, context)
        
        # Save to global topics cache
        user_id = None
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            try:
                token = auth_header.split(' ')[1]
                decoded = auth_service.verify_token(token)
                if decoded:
                    user_id = decoded.get('user_id')
            except:
                pass
        auth_service.db.save_topic(concept, exploration, explored_by=user_id)
        
        return jsonify(exploration), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/topics', methods=['GET'])
def get_topics():
    """
    Get topics for dashboard. Returns user's explored topics if authenticated,
    otherwise returns globally popular topics. Falls back to defaults for new users.
    """
    DEFAULT_TOPICS = [
        {'concept': 'Arrays', 'explore_count': 0, 'data': {'definition': 'Contiguous memory storage for elements of the same type.'}},
        {'concept': 'Hash Maps', 'explore_count': 0, 'data': {'definition': 'Key-value pairs with O(1) average lookup time.'}},
        {'concept': 'Two Pointers', 'explore_count': 0, 'data': {'definition': 'Use two indices to traverse data efficiently.'}},
        {'concept': 'Binary Search', 'explore_count': 0, 'data': {'definition': 'Divide and conquer on sorted data for O(log n) search.'}},
        {'concept': 'Linked Lists', 'explore_count': 0, 'data': {'definition': 'Sequential nodes connected via pointers.'}},
        {'concept': 'Dynamic Programming', 'explore_count': 0, 'data': {'definition': 'Break problems into overlapping subproblems and cache results.'}},
    ]
    try:
        limit = request.args.get('limit', 6, type=int)
        topics = []
        
        # Try user-specific topics first
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            try:
                token = auth_header.split(' ')[1]
                decoded = auth_service.verify_token(token)
                if decoded:
                    topics = auth_service.db.get_user_topics(decoded['user_id'], limit)
            except:
                pass
        
        # Fall back to popular global topics
        if not topics:
            topics = auth_service.db.get_popular_topics(limit)
        
        # Fall back to hardcoded defaults for brand new platforms
        if not topics:
            topics = DEFAULT_TOPICS[:limit]
        
        return jsonify({"success": True, "topics": topics}), 200
    except Exception as e:
        return jsonify({"success": False, "topics": DEFAULT_TOPICS, "message": str(e)}), 200


@app.route('/api/learning/practice-questions', methods=['POST'])
def get_practice_questions():
    """
    Get practice questions for a concept (basic to advanced)
    Request body: { "concept": "Binary Search", "difficulty": "easy" }
    """
    try:
        data = request.json
        concept = data.get('concept')
        difficulty = data.get('difficulty', 'easy')
        
        if not concept:
            return jsonify({"error": "concept is required"}), 400
        
        questions = learning_service.get_practice_questions(concept, difficulty)
        
        return jsonify(questions), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/learning/explain-code', methods=['POST'])
def explain_code():
    """
    Explain a specific part of the code
    Request body: { "code": "...", "line_range": [1, 5], "question_context": {...} }
    """
    try:
        data = request.json
        code = data.get('code')
        line_range = data.get('line_range')
        question_context = data.get('question_context', {})
        
        if not code:
            return jsonify({"error": "code is required"}), 400
        
        explanation = learning_service.explain_code_section(code, line_range, question_context)
        
        return jsonify(explanation), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500



@app.route('/api/learning/generate-system-design', methods=['POST'])
def generate_system_design():
    """
    Generate a complete System Design case study.
    Request body: { "topic": "Design Twitter", "force": false }
    Set force=true to skip the broadness check (e.g. when user already
    picked a clarification option — prevents infinite clarification loops).
    """
    try:
        data = request.json
        topic = data.get('topic')
        force = bool(data.get('force', False))

        if not topic:
            return jsonify({"error": "topic is required"}), 400

        design = learning_service.generate_system_design(topic, force=force)

        return jsonify(design), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# --- Community Marketplace (shared system designs) ---

@app.route('/api/community/designs', methods=['GET'])
def list_community_designs():
    """List published community designs. Query: ?sort=recent|popular"""
    try:
        sort = request.args.get('sort', 'recent')
        designs = auth_service.db.get_community_designs(sort=sort)
        return jsonify({"designs": designs}), 200
    except Exception as e:
        print(f"[API] list community designs error: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/community/designs/<design_id>', methods=['GET'])
def get_community_design(design_id):
    """Fetch one full community design (increments view count)."""
    try:
        design = auth_service.db.get_community_design(design_id)
        if not design:
            return jsonify({"error": "Design not found"}), 404
        return jsonify(design), 200
    except Exception as e:
        print(f"[API] get community design error: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/community/publish', methods=['POST'])
@token_required
def publish_community_design(user_data):
    """Publish a design to the marketplace. Body: { design: {...} }"""
    try:
        data = request.json or {}
        design = data.get('design')
        if not design or not design.get('architecture'):
            return jsonify({"error": "A valid design with architecture is required"}), 400

        design_id = auth_service.db.publish_community_design(
            design,
            author_id=user_data['user_id'],
            author_name=user_data.get('username', 'Anonymous'),
        )
        if not design_id:
            return jsonify({"success": False, "message": "Failed to publish"}), 500
        return jsonify({"success": True, "design_id": design_id}), 201
    except Exception as e:
        print(f"[API] publish community design error: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/community/designs/<design_id>/like', methods=['POST'])
@token_required
def like_community_design(user_data, design_id):
    """Toggle a like on a community design."""
    try:
        result = auth_service.db.like_community_design(design_id, user_data['user_id'])
        return jsonify({"success": True, **result}), 200
    except Exception as e:
        print(f"[API] like community design error: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/run-code', methods=['POST'])
def run_code():
    """
    Execute user code safely-ish locally.
    Request body: { "code": "...", "language": "python", "input": "" }
    """
    try:
        data = request.json
        code = data.get('code')
        # Map frontend language names to internal identifiers
        lang_map = {
            'c++': 'cpp',
            'c': 'c',
            'java': 'java',
            'javascript': 'javascript',
            'typescript': 'typescript',
            'go': 'go',
            'python': 'python'
        }
        raw_lang = data.get('language', 'python').lower()
        language = lang_map.get(raw_lang, raw_lang)
        user_input = data.get('input', '')
        
        if not code:
            return jsonify({"error": "No code provided"}), 400
            
        # Define extensions and commands
        config = {
            'python': {'ext': '.py', 'cmd': ['python']},
            'javascript': {'ext': '.js', 'cmd': ['node']},
            'typescript': {'ext': '.ts', 'cmd': ['ts-node']}, # Requires ts-node
            'go': {'ext': '.go', 'cmd': ['go', 'run']},
            'cpp': {'ext': '.cpp', 'compile': ['g++', '-o'], 'compiled': True},
            'c': {'ext': '.c', 'compile': ['gcc', '-o'], 'compiled': True},
            'java': {'ext': '.java', 'compiled': True, 'class': 'Main'} # Special handling
        }
        
        if language not in config:
            return jsonify({"error": f"Language '{language}' execution not supported locally yet."}), 400
            
        conf = config[language]
        
        # Create temp directory to avoid messy file handling
        with tempfile.TemporaryDirectory() as temp_dir:
            # Determine filename
            filename = 'Main' + conf['ext'] if language == 'java' else f'script{conf["ext"]}'
            script_path = os.path.join(temp_dir, filename)
            
            with open(script_path, 'w', encoding='utf-8') as f:
                f.write(code)
            
            # Execution logic
            try:
                if language == 'java':
                    # javac Main.java && java -cp . Main
                    compile_proc = subprocess.run(
                        ['javac', filename],
                        cwd=temp_dir,
                        capture_output=True,
                        text=True,
                        timeout=10
                    )
                    if compile_proc.returncode != 0:
                        return jsonify({
                            "stdout": compile_proc.stdout,
                            "stderr": compile_proc.stderr,
                            "exit_code": compile_proc.returncode,
                            "error": "Compilation Failed"
                        }), 200
                        
                    run_cmd = ['java', '-cp', '.', 'Main']
                    
                elif conf.get('compiled'):
                    # Compile first
                    exe_name = 'script.exe' if os.name == 'nt' else 'script'
                    exe_path = os.path.join(temp_dir, exe_name)
                    compile_cmd = conf['compile'] + [exe_path, script_path]
                    
                    compile_proc = subprocess.run(
                        compile_cmd,
                        cwd=temp_dir,
                        capture_output=True,
                        text=True,
                        timeout=10
                    )
                    if compile_proc.returncode != 0:
                        return jsonify({
                            "stdout": compile_proc.stdout,
                            "stderr": compile_proc.stderr,
                            "exit_code": compile_proc.returncode,
                            "error": "Compilation Failed"
                        }), 200
                        
                    run_cmd = [exe_path]
                else:
                    # Interpreted
                    run_cmd = conf['cmd'] + [script_path]
                
                # Run the code
                result = subprocess.run(
                    run_cmd,
                    cwd=temp_dir,
                    input=user_input,
                    capture_output=True,
                    text=True,
                    timeout=5
                )
                
                output = {
                    "stdout": result.stdout,
                    "stderr": result.stderr,
                    "exit_code": result.returncode
                }
                return jsonify(output), 200
                
            except subprocess.TimeoutExpired:
                return jsonify({"error": "Execution timed out (5s limit)"}), 408
            except FileNotFoundError:
                return jsonify({"error": "Compiler/Interpreter not found. Please ensure it is installed and in PATH."}), 500
            except Exception as exec_err:
                return jsonify({"error": str(exec_err)}), 500
                
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/')
def root():
    """API info endpoint"""
    return jsonify({
        "message": "DSA-Pathway API",
        "status": "running",
        "endpoints": {
            "health": "/api/health",
            "auth": "/api/auth/*",
            "questions": "/api/questions/*",
            "learning": "/api/learning/*",
            "user": "/api/user/*"
        }
    })


if __name__ == '__main__':
    port = int(os.getenv('FLASK_PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    print(f"\n{'='*60}")
    print(f"  DSA-Pathway API Server")
    print(f"  Port: {port} | Debug: {debug}")
    db_status = "Local File Fallback (EPHEMERAL - data will be lost on container restart)" if auth_service.db.is_local else f"Connected to '{os.getenv('MONGODB_DB_NAME', 'dsa_pathway')}'"
    print(f"  MongoDB: {db_status}")
    print(f"{'='*60}\n")
    app.run(debug=debug, port=port, host='0.0.0.0')
