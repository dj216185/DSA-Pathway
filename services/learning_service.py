"""
Learning Service - Core intelligence for DSA-Pathway
"""
import json
from typing import Dict, Any, List
from services.llm_service import call_llm


class LearningService:
    """Service to handle learning flow and concept exploration"""
    
    def analyze_intuition(self, question: Dict[str, Any], intuition: str, code: str = None) -> Dict[str, Any]:
        """
        Analyze user's intuition and code (if provided) and provide detailed feedback
        """
        language = question.get('preferredLanguage', 'python')
        language_display = {
            'python': 'Python',
            'cpp': 'C++',
            'c': 'C',
            'java': 'Java',
            'javascript': 'JavaScript',
            'typescript': 'TypeScript',
            'go': 'Go',
            'rust': 'Rust'
        }.get(language, 'Python')
        
        prompt = f"""You are a DSA mentor. A student is working on this problem:

Problem: {question.get('title', 'Unknown')}
Description: {question.get('description', '')}

The student's intuition/approach:
"{intuition}"

The student's code attempt:
```
{code or "No code provided"}
```

Your task:
1. Review their intuition and code - are they correct? What are the strengths and weaknesses?
2. Provide an optimal solution with well-commented code in {language_display}
3. Break down the code into logical sections (e.g., initialization, main logic, edge cases)
4. For each section, identify the key concepts/algorithms used
5. Rate their intuition/code from 1-10 and provide constructive feedback

Return a JSON object with this structure:
{{
    "review": "Your detailed review of their intuition",
    "rating": 8,
    "optimal_solution": {{
        "code": "complete {language_display} code with comments",
        "time_complexity": "O(...)",
        "space_complexity": "O(...)"
    }},
    "code_sections": [
        {{
            "lines": [1, 5],
            "description": "Initialization phase",
            "concepts": ["Hash Map", "Two Pointers"],
            "explanation": "This section initializes..."
        }}
    ],
    "key_concepts": ["Hash Map", "Two Pointers", "Time-Space Tradeoff"],
    "suggestions": ["Consider edge cases", "Think about optimization"]
}}

Return ONLY valid JSON, no additional text."""

        try:
            response = call_llm(prompt, temperature=0.6)
            # Extract JSON from response
            start = response.find('{')
            end = response.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = response[start:end]
                result = json.loads(json_str)
                return result
        except Exception as e:
            print(f"Error analyzing intuition: {e}")
            # Fallback response
            return {
                "review": "Thank you for sharing your intuition. Let me provide a solution.",
                "rating": 7,
                "optimal_solution": {
                    "code": "# Solution will be generated",
                    "time_complexity": "O(n)",
                    "space_complexity": "O(1)"
                },
                "code_sections": [],
                "key_concepts": ["Problem Solving"],
                "suggestions": ["Keep practicing!"]
            }
    
    def explore_concept(self, concept: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Deep dive into a specific concept
        """
        language = context.get('preferredLanguage', 'python')
        language_display = {
            'python': 'Python',
            'cpp': 'C++',
            'c': 'C',
            'java': 'Java',
            'javascript': 'JavaScript',
            'typescript': 'TypeScript',
            'go': 'Go',
            'rust': 'Rust'
        }.get(language, 'Python')
        
        prompt = f"""You are a DSA educator. Explain the concept of "{concept}" in depth.

Context: {json.dumps(context) if context else 'General learning'}

Provide:
1. Clear definition and explanation
2. When and why to use this concept
3. Visual representation (ASCII art or description)
4. Simple code example in {language_display}
5. Time/space complexity considerations
6. Common pitfalls and tips
7. Related concepts to explore

Return a JSON object:
{{
    "concept": "{concept}",
    "definition": "Clear definition",
    "when_to_use": "Scenarios where this is useful",
    "explanation": "Detailed explanation",
    "visual": "ASCII diagram or description",
    "code_example": "Simple {language_display} code demonstrating the concept",
    "complexity": {{"time": "O(...)", "space": "O(...)"}},
    "pitfalls": ["common mistake 1", "common mistake 2"],
    "tips": ["helpful tip 1", "helpful tip 2"],
    "related_concepts": ["concept1", "concept2"]
}}

Return ONLY valid JSON, no additional text."""

        try:
            response = call_llm(prompt, temperature=0.5)
            start = response.find('{')
            end = response.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = response[start:end]
                result = json.loads(json_str)
                return result
        except Exception as e:
            print(f"Error exploring concept: {e}")
            return {
                "concept": concept,
                "definition": f"Exploring {concept}...",
                "explanation": "Concept explanation will be generated.",
                "related_concepts": []
            }
    
    def get_practice_questions(self, concept: str, difficulty: str) -> Dict[str, Any]:
        """
        Get practice questions for a specific concept, progressively harder
        """
        prompt = f"""Generate 3 practice problems for the concept "{concept}" at {difficulty} difficulty level.

Provide problems that:
1. Start simple and build understanding
2. Progress in complexity
3. Cover different applications of the concept

Return a JSON object:
{{
    "concept": "{concept}",
    "difficulty": "{difficulty}",
    "questions": [
        {{
            "title": "Problem title",
            "description": "Problem description",
            "difficulty": "{difficulty}",
            "hints": ["hint 1", "hint 2"],
            "learning_objective": "What this problem teaches"
        }}
    ],
    "next_level": "medium|hard|expert"
}}

Return ONLY valid JSON, no additional text."""

        try:
            response = call_llm(prompt, temperature=0.7)
            start = response.find('{')
            end = response.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = response[start:end]
                result = json.loads(json_str)
                return result
        except Exception as e:
            print(f"Error getting practice questions: {e}")
            return {
                "concept": concept,
                "difficulty": difficulty,
                "questions": [],
                "next_level": "medium"
            }
    
    def explain_code_section(self, code: str, line_range: List[int], question_context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Explain a specific section of code in detail
        """
        lines = code.split('\n')
        if line_range:
            start, end = line_range
            section = '\n'.join(lines[start-1:end])
        else:
            section = code
        
        prompt = f"""Explain this code section in detail:

```python
{section}
```

Context: {json.dumps(question_context) if question_context else 'General code'}

Provide:
1. What this code does (line by line if needed)
2. Why this approach works
3. Key algorithms/patterns used
4. Edge cases handled
5. Potential improvements

Return a JSON object:
{{
    "summary": "What this section does",
    "line_by_line": [
        {{"line": 1, "code": "line of code", "explanation": "what it does"}}
    ],
    "algorithms_used": ["algorithm1", "algorithm2"],
    "edge_cases": ["edge case 1"],
    "improvements": ["possible improvement"],
    "related_concepts": ["concept to learn more about"]
}}

Return ONLY valid JSON, no additional text."""

        try:
            response = call_llm(prompt, temperature=0.5)
            start = response.find('{')
            end = response.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = response[start:end]
                result = json.loads(json_str)
                return result
        except Exception as e:
            print(f"Error explaining code: {e}")
            return {
                "summary": "Code explanation will be generated.",
                "line_by_line": [],
                "algorithms_used": [],
                "edge_cases": [],
                "improvements": []
            }

    def generate_system_design(self, topic: str) -> Dict[str, Any]:
        """
        Generate a complete System Design case study with Mermaid graphs.
        """
        prompt = f"""You are an expert Staff Software Engineer. Generate a complete system design case study for: "{topic}".

Output a SINGLE valid JSON object (no markdown, no code fences, no explanation text before or after the JSON).

Schema:
{{
    "id": "url-safe-id",
    "title": "Descriptive title string",
    "difficulty": "Medium",
    "description": "2-3 sentences describing the core design challenges.",
    "tags": ["Tag1", "Tag2", "Tag3"],
    "architecture": [
        {{
            "id": "hld",
            "name": "High-Level Design (HLD)",
            "description": "Explanation of the overall system topology.",
            "mermaid": "graph TD\\n    Client[Client App] -->|HTTPS| LB[Load Balancer]\\n    LB --> API[API Server]",
            "explanations": {{
                "LB": {{"title": "Load Balancer", "text": "Distributes incoming traffic across API server instances."}},
                "API": {{"title": "API Server", "text": "Handles request routing and business logic."}},
                "Client": {{"title": "Client App", "text": "Browser or mobile app initiating requests."}}
            }}
        }},
        {{
            "id": "lld-db",
            "name": "Database Schema (LLD)",
            "description": "Describes the data model and storage strategy.",
            "mermaid": "erDiagram\\n    USER {{\\n        int id PK\\n        string email\\n    }}",
            "explanations": {{
                "USER": {{"title": "User Table", "text": "Stores user credentials and profile metadata."}}
            }}
        }}
    ]
}}

RULES:
1. The mermaid strings must be valid Mermaid.js syntax escaped for JSON (use \\n for newlines).
2. Use ONLY ASCII node IDs in Mermaid (no spaces, no special characters — e.g. use LB not Load Balancer).
3. Every node ID in the Mermaid chart must have a matching key in the explanations object.
4. Include at least 2 architecture objects.
5. Return ONLY the raw JSON object, nothing else."""

        try:
            response_text = call_llm(prompt, temperature=0.5, max_tokens=8000)
            # Strip possible markdown fences from LLM output
            response_text = response_text.strip()
            if response_text.startswith('```'):
                response_text = response_text.split('\n', 1)[-1]  # drop first line
                if response_text.endswith('```'):
                    response_text = response_text[:-3].strip()
            
            start = response_text.find('{')
            end = response_text.rfind('}') + 1
            if start >= 0 and end > start:
                json_str = response_text[start:end]
                try:
                    result = json.loads(json_str)
                    # Validate minimum structure
                    if not result.get('architecture') or len(result['architecture']) == 0:
                        raise ValueError("Architecture array is empty")
                    return result
                except (json.JSONDecodeError, ValueError) as e:
                    print(f"Failed to parse LLM JSON: {e}\nRaw output:\n{json_str[:500]}")
                    raise e
            else:
                raise Exception("No JSON object found in LLM response")
        except Exception as e:
            print(f"Error generating system design for '{topic}': {e}")
            return {
                "id": "error",
                "title": f"Could not generate: {topic}",
                "difficulty": "Hard",
                "description": f"There was an error generating this design. Please try again. Error: {str(e)[:100]}",
                "tags": ["Error"],
                "architecture": []
            }
