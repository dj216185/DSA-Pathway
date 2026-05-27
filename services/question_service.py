"""
Question Service - Handles fetching questions from various platforms
"""
import random
from typing import Dict, Any
from services.llm_service import call_llm


class QuestionService:
    """Service to fetch and manage DSA questions"""
    
    def __init__(self):
        # Sample questions database (can be extended with real API integration)
        self.sample_questions = [
            {
                "id": "1",
                "question_id": "leetcode-1",
                "platform": "leetcode",
                "title": "Two Sum",
                "url_slug": "two-sum",
                "difficulty": "Easy",
                "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
                "examples": [
                    {"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."}
                ]
            },
            {
                "id": "2",
                "question_id": "leetcode-2",
                "platform": "leetcode",
                "title": "Add Two Numbers",
                "url_slug": "add-two-numbers",
                "difficulty": "Medium",
                "description": "You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.",
                "examples": [
                    {"input": "l1 = [2,4,3], l2 = [5,6,4]", "output": "[7,0,8]", "explanation": "342 + 465 = 807."}
                ]
            }
        ]
    
    def fetch_question(self, platform: str, question_id: str) -> Dict[str, Any]:
        """
        Fetch a question from a platform by ID
        In production, this would call the actual platform API
        """
        # For now, use LLM to generate a realistic question based on platform and ID
        prompt = f"""Generate a DSA problem in JSON format for {platform} problem #{question_id}.
Include: id, platform, title, difficulty, description, tags (array of DSA concept tags like "Arrays", "Hash Maps", "Dynamic Programming"), tips (array of 2-3 short hint strings), and examples array.
For LeetCode problems, also include url_slug (lowercase title with hyphens).
Return ONLY valid JSON, no additional text.

Example format:
{{
    "id": "{question_id}",
    "question_id": "{platform}-{question_id}",
    "platform": "{platform}",
    "title": "Problem Title",
    "url_slug": "problem-title",
    "difficulty": "Easy|Medium|Hard",
    "description": "Detailed problem description",
    "tags": ["Arrays", "Hash Maps"],
    "tips": ["Think about using a hash map for O(1) lookup", "Consider the edge case of empty input"],
    "examples": [
        {{"input": "example input", "output": "example output", "explanation": "why"}}
    ]
}}"""
        
        try:
            response = call_llm(prompt, temperature=0.5)
            # Extract JSON from response
            import json
            # Try to find JSON in the response
            start = response.find('{')
            end = response.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = response[start:end]
                question_data = json.loads(json_str)
                return question_data
        except Exception as e:
            print(f"Error fetching question: {e}")
        
        # Fallback to sample question
        for q in self.sample_questions:
            if q['id'] == question_id and q['platform'] == platform:
                return q
        
        return self.sample_questions[0]
    
    def get_random_question(self) -> Dict[str, Any]:
        """Get a truly random DSA question using AI"""
        # Generate a random difficulty and topic
        difficulties = ["Easy", "Medium", "Hard"]
        topics = [
            "Arrays", "Strings", "Hash Maps", "Two Pointers", "Sliding Window",
            "Binary Search", "Sorting", "Linked Lists", "Stacks", "Queues",
            "Trees", "Graphs", "Dynamic Programming", "Backtracking", "Greedy",
            "Bit Manipulation", "Math", "Heap", "Trie", "Union Find"
        ]
        
        difficulty = random.choice(difficulties)
        topic = random.choice(topics)
        question_num = random.randint(1, 999)
        
        prompt = f"""Generate a unique {difficulty} DSA problem about {topic} in JSON format.
Create a realistic coding interview problem with:
- Unique problem title
- Clear problem description
- 2-3 examples with input/output/explanation
- Realistic constraints
- Tags array with relevant DSA concepts
- Tips array with 2-3 short hints

Return ONLY valid JSON in this exact format:
{{
    "id": "{question_num}",
    "question_id": "random-{question_num}",
    "platform": "random",
    "title": "Unique Problem Title",
    "url_slug": "unique-problem-title",
    "difficulty": "{difficulty}",
    "description": "Detailed problem description with constraints",
    "tags": ["{topic}", "relevant-concept"],
    "tips": ["Hint about approach", "Think about edge cases"],
    "examples": [
        {{"input": "example input", "output": "example output", "explanation": "why this output"}}
    ]
}}"""
        
        try:
            response = call_llm(prompt, temperature=0.9)  # Higher temperature for more variety
            # Extract JSON from response
            import json
            start = response.find('{')
            end = response.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = response[start:end]
                question_data = json.loads(json_str)
                return question_data
        except Exception as e:
            print(f"Error generating random question: {e}")
        
        # Fallback to sample if API fails
        return random.choice(self.sample_questions)
