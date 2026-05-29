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
    ],
    "requirements": {{
        "functional": [
            "Functional requirement 1 tailored to the topic",
            "Functional requirement 2 tailored to the topic",
            "Functional requirement 3 tailored to the topic",
            "Functional requirement 4 tailored to the topic"
        ],
        "nonFunctional": [
            "Non-functional requirement 1 tailored to the topic (availability, SLA, etc.)",
            "Non-functional requirement 2 tailored to the topic (latency bounds, etc.)",
            "Non-functional requirement 3 tailored to the topic (data consistency model, etc.)"
        ],
        "scale": {{
            "reads": "Estimated read throughput / redirects / hits per day or month",
            "writes": "Estimated write throughput / creates per day or month",
            "ratio": "Read-to-write ratio (e.g., 100:1 read-heavy)",
            "storage": "Estimated storage growth over 5 years",
            "bandwidth": "Estimated incoming/outgoing bandwidth requirements"
        }}
    }},
    "curveballs": [
        {{
            "q": "Real interview curveball question 1 specifically relevant to this architecture's trade-offs",
            "hint": "Engineering-focused hint for solving curveball question 1"
        }},
        {{
            "q": "Real interview curveball question 2 specifically relevant to this architecture's trade-offs",
            "hint": "Engineering-focused hint for solving curveball question 2"
        }},
        {{
            "q": "Real interview curveball question 3 specifically relevant to this architecture's trade-offs",
            "hint": "Engineering-focused hint for solving curveball question 3"
        }}
    ],
    "costs": [
        {{
            "component": "Infrastructure component name (e.g. Redis Cache cluster)",
            "spec": "Technical specifications matching scale needs (e.g. 3 nodes, cache size)",
            "monthly": "$1,200",
            "note": "Pricing explanation based on standard cloud costs (AWS/GCP)"
        }},
        {{
            "component": "Infrastructure component name (e.g. Database instances)",
            "spec": "Technical specs (e.g. Primary + Replicas)",
            "monthly": "$2,400",
            "note": "Pricing details"
        }},
        {{
            "component": "Total Estimated",
            "spec": "Production setup total",
            "monthly": "$3,600/mo",
            "note": "Overall estimate"
        }}
    ],
    "bottlenecks": [
        {{
            "id": "traffic-spike",
            "label": "🔥 10x Traffic Spike",
            "icon": "🔥",
            "description": "Topic-specific explanation of what happens during a sudden 10x traffic spike.",
            "whatFails": "Details of which components (e.g. database connections, rate limit buffers) fail first.",
            "why": "The root architectural explanation of why this failure occurs.",
            "mitigation": "Engineering mitigation strategy (e.g. autoscaling, circuit breakers, cache replication)."
        }},
        {{
            "id": "redis-down",
            "label": "💀 Cache Cluster Down",
            "icon": "💀",
            "description": "Topic-specific failure of the caching layer.",
            "whatFails": "Cascading effect on database or origin servers.",
            "why": "Why this happens (e.g., read storm hitting the database).",
            "mitigation": "Mitigation (e.g. cache pre-warming, Sentinel auto-failover, fallback to local memory cache)."
        }},
        {{
            "id": "db-failure",
            "label": "🗄️ Primary DB Crash",
            "icon": "🗄️",
            "description": "Topic-specific failure of the database.",
            "whatFails": "What parts of the system are affected (writes disabled, reads from cache still working).",
            "why": "Single point of failure or replication lag issue.",
            "mitigation": "Mitigation (e.g., failover replica promotion, write queuing using Kafka)."
        }}
    ],
    "interview_tips": [
        "💬 Tip 1 starting with emoji and relevant to this specific system design",
        "⚡ Tip 2 starting with emoji and relevant to this specific system design",
        "🔀 Tip 3 starting with emoji and relevant to this specific system design",
        "⚖️ Tip 4 starting with emoji and relevant to this specific system design"
    ],
    "tradeoffs": [
        {{
            "option": "Architecture Choice 1 (e.g., PostgreSQL vs Cassandra)",
            "pro": "Pro of Choice 1 for this system",
            "con": "Con of Choice 1 for this system"
        }},
        {{
            "option": "Architecture Choice 2 (e.g., Push vs Pull client updates)",
            "pro": "Pro of Choice 2 for this system",
            "con": "Con of Choice 2 for this system"
        }},
        {{
            "option": "Architecture Choice 3 (e.g., Consistent Hashing vs Range Partitioning)",
            "pro": "Pro of Choice 3 for this system",
            "con": "Con of Choice 3 for this system"
        }}
    ],
    "interview_stages": [
        {{
            "stage": "Requirements",
            "time": 120,
            "question": "Ask a question about functional/non-functional requirements for this specific system.",
            "hints": ["Hint 1", "Hint 2", "Hint 3"]
        }},
        {{
            "stage": "Scale Estimation",
            "time": 90,
            "question": "Ask user to estimate the bandwidth, storage, or memory footprint.",
            "hints": ["Estimation hint 1", "Estimation hint 2"]
        }},
        {{
            "stage": "High-Level Design",
            "time": 180,
            "question": "Ask user to design the core component interaction for this system.",
            "hints": ["HLD hint 1", "HLD hint 2"]
        }},
        {{
            "stage": "Deep Dive",
            "time": 150,
            "question": "Ask a deep dive question (e.g. data schema, partitioning, network protocol).",
            "hints": ["Deep dive hint 1", "Deep dive hint 2"]
        }},
        {{
            "stage": "Bottlenecks",
            "time": 120,
            "question": "Ask a follow-up failure or mitigation question.",
            "hints": ["Bottleneck hint 1", "Bottleneck hint 2"]
        }}
    ],
    "playground_levels": [
        {{
            "level": 1,
            "title": "Level 1: Single Server Setup",
            "description": "Establish a basic setup where the Client connects directly to a Single Server which reads/writes to a SQLite Database.",
            "components": ["Client", "Single Server", "SQLite Database"],
            "required_connections": [
                {{"from": "Client", "to": "Single Server"}},
                {{"from": "Single Server", "to": "SQLite Database"}}
            ]
        }},
        {{
            "level": 2,
            "title": "Level 2: Separate Database",
            "description": "Move the database to its own server to scale them independently. Connect the Client to the App Server, and the App Server to PostgreSQL Database.",
            "components": ["Client", "App Server", "PostgreSQL Database"],
            "required_connections": [
                {{"from": "Client", "to": "App Server"}},
                {{"from": "App Server", "to": "PostgreSQL Database"}}
            ]
        }},
        {{
            "level": 3,
            "title": "Level 3: Cache Layer Addition",
            "description": "Add a cache (Redis) to speed up read operations. Connect App Server to Redis Cache and PostgreSQL Database.",
            "components": ["Client", "App Server", "Redis Cache", "PostgreSQL Database"],
            "required_connections": [
                {{"from": "Client", "to": "App Server"}},
                {{"from": "App Server", "to": "Redis Cache"}},
                {{"from": "App Server", "to": "PostgreSQL Database"}}
            ]
        }},
        {{
            "level": 4,
            "title": "Level 4: High Availability (Tough)",
            "description": "Introduce a load balancer to distribute traffic, scale servers horizontally, and add database read replication with synchronization.",
            "components": ["Client", "Load Balancer", "App Server 1", "App Server 2", "Redis Cache", "Primary DB", "Read Replica"],
            "required_connections": [
                {{"from": "Client", "to": "Load Balancer"}},
                {{"from": "Load Balancer", "to": "App Server 1"}},
                {{"from": "Load Balancer", "to": "App Server 2"}},
                {{"from": "App Server 1", "to": "Redis Cache"}},
                {{"from": "App Server 2", "to": "Redis Cache"}},
                {{"from": "App Server 1", "to": "Primary DB"}},
                {{"from": "App Server 2", to: "Primary DB"}},
                {{"from": "Primary DB", "to": "Read Replica"}}
            ]
        }},
        {{
            "level": 5,
            "title": "Level 5: Global Sync & Edge Deployment (Very Tough)",
            "description": "Scale globally with geo-dns routing, asset caching CDN edges, load balancer distribution, and cross-region active database sync.",
            "components": ["Client", "DNS Router", "CDN Edge", "Load Balancer", "App Server 1", "App Server 2", "Redis Cache", "Primary DB", "Read Replica", "Key Gen Service"],
            "required_connections": [
                {{"from": "Client", "to": "DNS Router"}},
                {{"from": "DNS Router", "to": "CDN Edge"}},
                {{"from": "DNS Router", "to": "Load Balancer"}},
                {{"from": "Load Balancer", "to": "App Server 1"}},
                {{"from": "Load Balancer", "to": "App Server 2"}},
                {{"from": "App Server 1", "to": "Redis Cache"}},
                {{"from": "App Server 2", "to": "Redis Cache"}},
                {{"from": "App Server 1", "to": "Key Gen Service"}},
                {{"from": "App Server 2", "to": "Key Gen Service"}},
                {{"from": "App Server 1", "to": "Primary DB"}},
                {{"from": "App Server 2", "to": "Primary DB"}},
                {{"from": "Primary DB", "to": "Read Replica"}}
            ]
        }}
    ]
}}

RULES:
1. The mermaid strings must be valid Mermaid.js syntax escaped for JSON (use \\n for newlines).
2. Use ONLY ASCII node IDs in Mermaid (no spaces, no special characters — e.g. use LB not Load Balancer).
3. Every node ID in the Mermaid chart must have a matching key in the explanations object.
4. Include at least 2 architecture objects.
5. Generate exactly 5 playground levels in the "playground_levels" array, starting with basic scaling and ending with production-grade highly scaled setups.
6. The final 2 levels (Level 4 and Level 5) must be very tough, production-grade scaling layouts (e.g. including global sync, CDNs, messaging brokers, or complex failovers).
7. Return ONLY the raw JSON object, nothing else."""

        try:
            response_text = call_llm(prompt, temperature=0.5, max_output_tokens=16000)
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
