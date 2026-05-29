"""
Learning Service - Core intelligence for DSA-Pathway
"""
import json
from typing import Dict, Any, List
from services.llm_service import call_llm

def find_end_quote(json_part: str, start_idx: int, expecting: str, stack: List[str], n: int) -> int:
    j = start_idx + 1
    while j < n:
        if json_part[j] == '"':
            # Count backslashes preceding it
            bs_count = 0
            k = j - 1
            while k >= start_idx and json_part[k] == '\\':
                bs_count += 1
                k -= 1
            if bs_count % 2 == 0:
                # Not escaped!
                # Find the next non-whitespace char
                next_non_ws_idx = j + 1
                while next_non_ws_idx < n and json_part[next_non_ws_idx] in ' \t\n\r':
                    next_non_ws_idx += 1
                    
                if next_non_ws_idx >= n:
                    if expecting in ('value', 'any'):
                        return j
                    j += 1
                    continue
                    
                next_char = json_part[next_non_ws_idx]
                
                # Check delimiter matching
                if next_char == ':':
                    if expecting in ('key', 'any'):
                        val_start_idx = next_non_ws_idx + 1
                        while val_start_idx < n and json_part[val_start_idx] in ' \t\n\r':
                            val_start_idx += 1
                        if val_start_idx < n:
                            val_start_char = json_part[val_start_idx]
                            if val_start_char.isalnum() or val_start_char in ('"', "'", '-', '{', '['):
                                return j
                elif next_char == ',':
                    if expecting in ('value', 'any'):
                        after_comma_idx = next_non_ws_idx + 1
                        while after_comma_idx < n and json_part[after_comma_idx] in ' \t\n\r':
                            after_comma_idx += 1
                        if after_comma_idx < n:
                            after_comma_char = json_part[after_comma_idx]
                            current_container = stack[-1] if stack else '{'
                            if current_container == '{':
                                if after_comma_char in ('"', "'", '}'):
                                    return j
                            else:
                                if after_comma_char.isalnum() or after_comma_char in ('"', "'", '-', '{', '[', ']'):
                                    return j
                        else:
                            return j
                elif next_char in ('}', ']'):
                    if expecting in ('value', 'any'):
                        after_close_idx = next_non_ws_idx + 1
                        while after_close_idx < n and json_part[after_close_idx] in ' \t\n\r':
                            after_close_idx += 1
                        if after_close_idx >= n:
                            return j
                        after_close_char = json_part[after_close_idx]
                        if after_close_char in (',', '}', ']'):
                            return j
        j += 1
    return -1


def sanitize_json_string(json_part: str) -> str:
    result_chars = []
    n = len(json_part)
    i = 0
    stack = []
    expecting = 'value'
    
    while i < n:
        char = json_part[i]
        
        if char in ('{', '['):
            stack.append(char)
            if char == '{':
                expecting = 'key'
            else:
                expecting = 'value'
            result_chars.append(char)
            i += 1
        elif char in ('}', ']'):
            if stack:
                stack.pop()
            result_chars.append(char)
            i += 1
        elif char == ':':
            expecting = 'value'
            result_chars.append(char)
            i += 1
        elif char == ',':
            if stack and stack[-1] == '{':
                expecting = 'key'
            else:
                expecting = 'value'
            result_chars.append(char)
            i += 1
        elif char == '"':
            end_quote_idx = find_end_quote(json_part, i, expecting, stack, n)
            if end_quote_idx == -1:
                end_quote_idx = find_end_quote(json_part, i, 'any', stack, n)
                
            if end_quote_idx != -1:
                str_content = json_part[i+1 : end_quote_idx]
                escaped_content_chars = []
                c_idx = 0
                c_len = len(str_content)
                while c_idx < c_len:
                    c = str_content[c_idx]
                    if c == '\\':
                        if c_idx + 1 < c_len:
                            next_c = str_content[c_idx + 1]
                            if next_c in ('"', '\\', '/', 'b', 'f', 'n', 'r', 't'):
                                escaped_content_chars.append('\\' + next_c)
                                c_idx += 2
                                continue
                            elif next_c == 'u':
                                escaped_content_chars.append(str_content[c_idx : c_idx + 6])
                                c_idx += 6
                                continue
                        escaped_content_chars.append('\\\\')
                        c_idx += 1
                    elif c == '"':
                        escaped_content_chars.append('\\"')
                        c_idx += 1
                    elif ord(c) < 32:
                        if c == '\n':
                            escaped_content_chars.append('\\n')
                        elif c == '\r':
                            pass
                        elif c == '\t':
                            escaped_content_chars.append('\\t')
                        else:
                            escaped_content_chars.append(f"\\u{ord(c):04x}")
                        c_idx += 1
                    else:
                        escaped_content_chars.append(c)
                        c_idx += 1
                
                sanitized_str = '"' + "".join(escaped_content_chars) + '"'
                result_chars.append(sanitized_str)
                i = end_quote_idx + 1
            else:
                result_chars.append(char)
                i += 1
        else:
            result_chars.append(char)
            i += 1
            
    return "".join(result_chars)


def remove_trailing_commas(json_str: str) -> str:
    chars = []
    n = len(json_str)
    i = 0
    while i < n:
        char = json_str[i]
        if char == '"':
            chars.append(char)
            i += 1
            while i < n:
                c = json_str[i]
                chars.append(c)
                if c == '"':
                    bs_count = 0
                    k = i - 1
                    while k >= 0 and json_str[k] == '\\':
                        bs_count += 1
                        k -= 1
                    if bs_count % 2 == 0:
                        i += 1
                        break
                i += 1
        elif char == ',':
            look_i = i + 1
            is_trailing = False
            while look_i < n:
                next_c = json_str[look_i]
                if next_c in ' \t\n\r':
                    look_i += 1
                elif next_c in ('}', ']'):
                    is_trailing = True
                    break
                else:
                    break
            if is_trailing:
                i = look_i
            else:
                chars.append(char)
                i += 1
        else:
            chars.append(char)
            i += 1
    return "".join(chars)


def robust_json_loads(s: str) -> Dict[str, Any]:
    """
    Robustly parses a JSON string, sanitizing common issues like unescaped newlines/control
    characters inside double-quoted strings and trailing commas.
    """
    s = s.strip()
    if s.startswith('```'):
        s = s.split('\n', 1)[-1]  # drop first line
        if s.endswith('```'):
            s = s[:-3].strip()
            
    start = s.find('{')
    end = s.rfind('}') + 1
    if start < 0 or end <= start:
        raise ValueError("No JSON object found in text")
    
    json_str = s[start:end]
    
    # 1. Sanitize string values (internal quotes, control chars)
    sanitized = sanitize_json_string(json_str)
    
    # 2. Strip trailing commas
    cleaned = remove_trailing_commas(sanitized)
    
    # Try parsing
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as e:
        # Fallback: fix duplicate backslashes in front of quotes
        try:
            fixed = cleaned.replace('\\\\"', '\\"')
            return json.loads(fixed)
        except json.JSONDecodeError:
            pass
        raise e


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
            result = robust_json_loads(response)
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
            result = robust_json_loads(response)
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
            result = robust_json_loads(response)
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
            result = robust_json_loads(response)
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

    def check_topic_broadness(self, topic: str) -> Dict[str, Any]:
        """
        Check if a system design topic is too broad, and suggest specific options if it is.
        """
        prompt = f"""You are a Staff Software Engineer. A student wants to design the system for: "{topic}".
Determine if this topic is too broad or generic for a standard 45-minute system design interview (e.g. 'Google', 'Facebook', 'AWS', 'E-commerce', 'Chat', 'Database' are too broad because they comprise dozens of distinct complex systems).

If it is too broad, return a JSON object:
{{
    "broad": true,
    "message": "Topic '{topic}' is very broad. Let's design a specific part of it instead. Which of these would you like to design?",
    "options": [
        "Specific Option 1",
        "Specific Option 2",
        "Specific Option 3"
    ]
}}

If it is specific enough (e.g. "Google Maps", "Distributed Rate Limiter", "Twitter Feed", "Chat System with WebSockets"), return:
{{
    "broad": false
}}

Return ONLY valid JSON."""

        try:
            response = call_llm(prompt, temperature=0.3)
            result = robust_json_loads(response)
            return result
        except Exception as e:
            print(f"Error checking topic broadness: {e}")
            return {"broad": False}

    def generate_system_design(self, topic: str) -> Dict[str, Any]:
        """
        Generate a complete System Design case study with Mermaid graphs.
        """
        # Check topic broadness first
        broadness = self.check_topic_broadness(topic)
        if broadness.get("broad"):
            return {
                "status": "clarification_needed",
                "message": broadness.get("message", "This topic is too broad. Please select a specific system to design:"),
                "options": broadness.get("options", [])
            }

        prompt = f"""You are an expert Staff Software Engineer. Generate a system design case study for: "{topic}".

Return ONLY a raw JSON object — no markdown, no code fences, no text outside the JSON.

{{
    "id": "url-safe-kebab-id",
    "title": "Descriptive Title",
    "difficulty": "Medium",
    "description": "2-3 sentences on the core design challenges.",
    "tags": ["Tag1", "Tag2", "Tag3"],
    "architecture": [
        {{
            "id": "hld",
            "name": "High-Level Design",
            "description": "Overall system topology explanation.",
            "mermaid": "graph TD\\n    Client -->|HTTPS| LB[Load Balancer]\\n    LB --> API[API Server]\\n    API --> DB[(Database)]",
            "explanations": {{
                "LB": {{"title": "Load Balancer", "text": "Distributes traffic across API servers."}},
                "API": {{"title": "API Server", "text": "Handles routing and business logic."}},
                "DB": {{"title": "Database", "text": "Persists application data."}},
                "Client": {{"title": "Client", "text": "Browser or mobile app."}}
            }}
        }},
        {{
            "id": "lld",
            "name": "Data Model",
            "description": "Key entities and their relationships.",
            "mermaid": "erDiagram\\n    USER {{\\n        string id PK\\n        string email\\n    }}\\n    USER ||--o{{ SESSION : has",
            "explanations": {{
                "USER": {{"title": "User", "text": "Core user entity."}},
                "SESSION": {{"title": "Session", "text": "Active user session."}}
            }}
        }}
    ],
    "requirements": {{
        "functional": ["FR1 specific to {topic}", "FR2 specific to {topic}", "FR3 specific to {topic}"],
        "nonFunctional": ["NFR1 (availability/SLA)", "NFR2 (latency)", "NFR3 (consistency model)"],
        "scale": {{
            "reads": "X reads/day",
            "writes": "Y writes/day",
            "ratio": "N:1 read-heavy",
            "storage": "Z GB over 5 years",
            "bandwidth": "W MB/s"
        }}
    }},
    "curveballs": [
        {{"q": "Curveball 1 specific to {topic}", "hint": "Hint 1"}},
        {{"q": "Curveball 2 specific to {topic}", "hint": "Hint 2"}},
        {{"q": "Curveball 3 specific to {topic}", "hint": "Hint 3"}}
    ],
    "costs": [
        {{"component": "Component 1", "spec": "Spec", "monthly": "$X", "note": "Note"}},
        {{"component": "Component 2", "spec": "Spec", "monthly": "$Y", "note": "Note"}},
        {{"component": "Total", "spec": "All services", "monthly": "$Z/mo", "note": "Estimate"}}
    ],
    "bottlenecks": [
        {{"id": "traffic-spike", "label": "🔥 10x Traffic Spike", "icon": "🔥", "description": "What happens", "whatFails": "What fails first", "why": "Root cause", "mitigation": "Fix"}},
        {{"id": "cache-down", "label": "💀 Cache Down", "icon": "💀", "description": "What happens", "whatFails": "What fails", "why": "Root cause", "mitigation": "Fix"}},
        {{"id": "db-fail", "label": "🗄️ DB Crash", "icon": "🗄️", "description": "What happens", "whatFails": "What fails", "why": "Root cause", "mitigation": "Fix"}}
    ],
    "interview_tips": ["💬 Tip 1", "⚡ Tip 2", "🔀 Tip 3", "⚖️ Tip 4"],
    "tradeoffs": [
        {{"option": "Choice A vs B", "pro": "Pro of A", "con": "Con of A"}},
        {{"option": "Choice C vs D", "pro": "Pro of C", "con": "Con of C"}},
        {{"option": "Choice E vs F", "pro": "Pro of E", "con": "Con of E"}}
    ]
}}

RULES:
1. Mermaid strings must use \\n for newlines and ASCII-only node IDs (no spaces).
2. Every Mermaid node ID must have a matching key in that diagram's explanations object.
3. Include at least 2 architecture diagrams.
4. All content must be specific to "{topic}" — no generic placeholders.
5. Return ONLY the raw JSON object."""

        try:
            response_text = call_llm(prompt, temperature=0.5, max_output_tokens=6000)
            try:
                result = robust_json_loads(response_text)
                if not result.get('architecture') or len(result['architecture']) == 0:
                    raise ValueError("Architecture array is empty or missing")
                return result
            except Exception as parse_err:
                # Log enough of the raw response to diagnose truncation vs bad JSON
                preview = response_text[:1500] if response_text else "(empty)"
                print(f"[SystemDesign] JSON parse failed: {parse_err}\nRaw LLM output (first 1500 chars):\n{preview}")
                raise parse_err
        except Exception as e:
            print(f"[SystemDesign] Generation failed for '{topic}': {e}")
            return {
                "status": "error",
                "id": "error",
                "title": f"Could not generate: {topic}",
                "difficulty": "Hard",
                "description": f"Generation failed: {str(e)[:200]}",
                "tags": ["Error"],
                "architecture": []
            }
