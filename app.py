"""
Flask backend for DSA-Pathway Learning Platform
"""
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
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
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "DSA-Pathway is running"}), 200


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
        
        result = auth_service.signup(username, email, password)
        
        if result['success']:
            return jsonify(result), 201
        else:
            return jsonify(result), 400
    except Exception as e:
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
        
        result = auth_service.login(email, password)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 401
    except Exception as e:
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
            return jsonify({
                "success": True,
                "user": {
                    'user_id': user.user_id,
                    'username': user.username,
                    'email': user.email,
                    'visited_questions': user.visited_questions,
                    'completed_questions': user.completed_questions
                }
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
        
        success = auth_service.update_user_progress(user_data['user_id'], question)
        
        if success:
            return jsonify({"success": True, "message": "Progress updated"}), 200
        else:
            return jsonify({"success": False, "message": "Failed to update progress"}), 500
    except Exception as e:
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
        
        if not question or not intuition:
            return jsonify({"error": "Both question and intuition are required"}), 400
        
        # Analyze intuition and provide feedback with code
        result = learning_service.analyze_intuition(question, intuition)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/learning/explore-concept', methods=['POST'])
def explore_concept():
    """
    Explore a specific concept in depth
    Request body: { "concept": "Binary Search", "context": {...} }
    """
    try:
        data = request.json
        concept = data.get('concept')
        context = data.get('context', {})
        
        if not concept:
            return jsonify({"error": "concept is required"}), 400
        
        exploration = learning_service.explore_concept(concept, context)
        
        return jsonify(exploration), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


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
    app.run(debug=debug, port=port, host='0.0.0.0')
