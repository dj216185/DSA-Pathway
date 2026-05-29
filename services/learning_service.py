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

    # ── Internal helpers ──────────────────────────────────────────────────────

    def _llm_json(self, prompt: str, max_tokens: int, attempts: int = 2) -> Dict[str, Any]:
        """Call the LLM in JSON mode (response_mime_type=application/json) and parse result."""
        import time
        last_err = None
        for attempt in range(1, attempts + 1):
            try:
                raw = call_llm(prompt, temperature=0.4, max_output_tokens=max_tokens, json_mode=True)
                if not raw or not raw.strip():
                    raise ValueError("LLM returned empty response")
                return robust_json_loads(raw)
            except Exception as e:
                last_err = e
                print(f"[SystemDesign] LLM attempt {attempt}/{attempts} failed: {e}")
                if attempt < attempts:
                    time.sleep(2)
        raise last_err

    def _default_supporting(self, topic: str) -> Dict[str, Any]:
        """Hard-coded fallback for all non-architecture sections."""
        return {
            "requirements": {
                "functional": [
                    f"Users can perform core {topic} operations",
                    "User authentication and authorization",
                    "Data persistence and retrieval",
                    "Real-time or near-real-time updates",
                ],
                "nonFunctional": [
                    "99.9% availability SLA",
                    "P95 latency under 200ms for read operations",
                    "Horizontally scalable to 10x baseline traffic",
                ],
                "scale": {
                    "reads": "~10M reads/day",
                    "writes": "~1M writes/day",
                    "ratio": "10:1 read-heavy",
                    "storage": "~500GB over 5 years",
                    "bandwidth": "~200MB/s peak",
                },
            },
            "curveballs": [
                {"q": f"How would you handle a sudden 10x traffic spike for {topic}?",
                 "hint": "Autoscaling, circuit breakers, cache pre-warming, and graceful degradation."},
                {"q": "What happens if the primary database goes down mid-write?",
                 "hint": "Write-ahead logging, idempotent retries, replica promotion, and message queue buffering."},
                {"q": "How do you prevent a thundering herd when the cache is cold after a restart?",
                 "hint": "Cache warming, probabilistic early expiration, and request coalescing (mutex/singleflight)."},
            ],
            "costs": [
                {"component": "Application Servers (×2)", "spec": "4 vCPU / 8GB RAM each", "monthly": "$300", "note": "Auto-scaled, ~$150/server on AWS EC2"},
                {"component": "Managed Database", "spec": "Primary + 1 Read Replica", "monthly": "$400", "note": "RDS or equivalent, multi-AZ"},
                {"component": "Cache (Redis)", "spec": "2 nodes, 4GB each", "monthly": "$150", "note": "ElastiCache or equivalent"},
                {"component": "Total Estimated", "spec": "Production baseline", "monthly": "$850/mo", "note": "Scales linearly with traffic"},
            ],
            "bottlenecks": [
                {
                    "id": "traffic-spike", "label": "🔥 10x Traffic Spike", "icon": "🔥",
                    "description": f"Sudden 10x surge overwhelms the {topic} API layer.",
                    "whatFails": "Database connection pool exhausted; queue depth spikes; response times climb.",
                    "why": "Fixed connection pool size can't expand faster than provisioning new instances.",
                    "mitigation": "Horizontal autoscaling, read replicas, aggressive caching, and request rate-limiting.",
                },
                {
                    "id": "cache-down", "label": "💀 Cache Cluster Down", "icon": "💀",
                    "description": "Redis cache becomes unavailable.",
                    "whatFails": "All cache misses hit the database directly — 10–100× increase in DB load.",
                    "why": "Cache stampede: every request simultaneously queries cold storage.",
                    "mitigation": "Cache Sentinel/replication, local in-process fallback cache, and request coalescing.",
                },
                {
                    "id": "db-fail", "label": "🗄️ Primary DB Crash", "icon": "🗄️",
                    "description": "Primary database instance becomes unreachable.",
                    "whatFails": "All writes fail; reads may still work from replicas until DNS propagation.",
                    "why": "Single point of failure if no automated failover is configured.",
                    "mitigation": "Multi-AZ deployment, automatic replica promotion, write buffering via message queue.",
                },
            ],
            "tradeoffs": [
                {"option": "SQL vs NoSQL", "pro": "SQL: strong consistency and rich queries", "con": "SQL: harder to shard horizontally at massive scale"},
                {"option": "Push vs Pull for client updates", "pro": "Push (WebSocket): real-time, low latency", "con": "Push: harder to scale, persistent connections"},
                {"option": "Monolith vs Microservices", "pro": "Microservices: independent scaling and deploys", "con": "Microservices: distributed system complexity and latency"},
            ],
            "interview_tips": [
                "💬 Start by clarifying functional requirements — interviewers want to see you ask the right questions before drawing boxes.",
                "⚡ Always estimate scale early: DAU × actions/day → QPS → storage. Numbers anchor every design decision.",
                "🔀 Discuss trade-offs out loud. 'I chose X over Y because...' shows senior-level thinking.",
                "⚖️ End with failure modes — interviewers love candidates who proactively think about what breaks.",
            ],
        }

    # ── Public API ─────────────────────────────────────────────────────────────

    def check_topic_broadness(self, topic: str) -> Dict[str, Any]:
        """Check if a topic is too broad; returns {broad, message?, options?}."""
        prompt = f"""You are a Staff Software Engineer. Is "{topic}" too broad for a single 45-minute system design interview?

Topics like "Google", "Amazon", "E-commerce", "Database", "Cloud" are TOO BROAD.
Topics like "Twitter Feed", "Rate Limiter", "URL Shortener", "Ride-sharing Dispatch" are SPECIFIC ENOUGH.

Respond with ONLY a JSON object. No other text.

If too broad:
{{"broad": true, "message": "'{topic}' covers many systems. Which specific part would you like to design?", "options": ["Specific system 1", "Specific system 2", "Specific system 3"]}}

If specific enough:
{{"broad": false}}"""

        try:
            return self._llm_json(prompt, max_tokens=300, attempts=2)
        except Exception as e:
            print(f"[SystemDesign] Broadness check failed (treating as specific): {e}")
            return {"broad": False}

    def generate_system_design(self, topic: str) -> Dict[str, Any]:
        """
        Generate a system design case study in two sequential LLM calls:
          Step 1 — Architecture diagrams + metadata  (~2500 tokens, critical)
          Step 2 — Requirements, curveballs, costs, bottlenecks, tradeoffs, tips  (~2500 tokens, has fallback)
        """
        # ── Topic validation ───────────────────────────────────────────────
        broadness = self.check_topic_broadness(topic)
        if broadness.get("broad"):
            return {
                "status": "clarification_needed",
                "message": broadness.get("message", f"'{topic}' is too broad. Which specific system would you like to design?"),
                "options": broadness.get("options", []),
            }

        # ── Step 1: Architecture (critical — no fallback, must succeed) ────
        arch_prompt = f"""You are an expert Staff Software Engineer.
Generate ONLY the metadata and Mermaid architecture diagrams for a system design of: "{topic}".

Return ONLY this JSON (no markdown, no code fences, no extra text):
{{
  "id": "url-safe-kebab-id",
  "title": "Descriptive title for {topic}",
  "difficulty": "Medium",
  "description": "2-3 sentences describing the core design challenges of {topic}.",
  "tags": ["tag1", "tag2", "tag3"],
  "architecture": [
    {{
      "id": "hld",
      "name": "High-Level Design",
      "description": "Overall system topology.",
      "mermaid": "graph TD\\n    Client -->|HTTPS| LB[LoadBalancer]\\n    LB --> API[APIServer]\\n    API --> Cache[Redis]\\n    API --> DB[(Database)]",
      "explanations": {{
        "Client": {{"title": "Client", "text": "Browser or mobile app sending requests."}},
        "LB": {{"title": "Load Balancer", "text": "Distributes requests across API servers."}},
        "API": {{"title": "API Server", "text": "Processes business logic and routes requests."}},
        "Cache": {{"title": "Redis Cache", "text": "In-memory cache for frequently read data."}},
        "DB": {{"title": "Database", "text": "Persistent storage for application data."}}
      }}
    }},
    {{
      "id": "data-model",
      "name": "Data Model",
      "description": "Key entities and relationships for {topic}.",
      "mermaid": "erDiagram\\n    USER {{\\n        string id PK\\n        string email\\n        string name\\n    }}\\n    USER ||--o{{ ITEM : owns",
      "explanations": {{
        "USER": {{"title": "User", "text": "Represents an authenticated user of the system."}},
        "ITEM": {{"title": "Core Entity", "text": "The primary data entity managed by {topic}."}}
      }}
    }}
  ]
}}

RULES (strictly follow):
1. Mermaid strings: use \\n for newlines, ASCII-only node IDs (no spaces or special chars).
2. Every node ID referenced in the mermaid string MUST have a matching key in that diagram's explanations object.
3. Make all diagrams specific to "{topic}" — no generic placeholders.
4. Return ONLY the raw JSON object."""

        try:
            meta = self._llm_json(arch_prompt, max_tokens=2500, attempts=2)
            if not meta.get('architecture') or len(meta['architecture']) == 0:
                raise ValueError("Architecture array is empty")
            print(f"[SystemDesign] Step 1 OK: architecture for '{topic}'")
        except Exception as e:
            print(f"[SystemDesign] Step 1 FAILED for '{topic}': {e}")
            return {
                "status": "error",
                "id": "error",
                "title": f"Could not generate: {topic}",
                "difficulty": "Hard",
                "description": f"Failed to generate architecture diagrams after 2 attempts. Please try again. ({str(e)[:120]})",
                "tags": ["Error"],
                "architecture": [],
            }

        # ── Step 2: Supporting content (graceful fallback if this fails) ───
        support_prompt = f"""You are an expert Staff Software Engineer.
Generate supporting content for a system design of: "{topic}".

Return ONLY this JSON (no markdown, no code fences, no extra text):
{{
  "requirements": {{
    "functional": ["FR1 specific to {topic}", "FR2 specific to {topic}", "FR3 specific to {topic}", "FR4 specific to {topic}"],
    "nonFunctional": ["NFR1: availability/SLA for {topic}", "NFR2: latency target", "NFR3: consistency model"],
    "scale": {{
      "reads": "estimated reads/day for {topic}",
      "writes": "estimated writes/day for {topic}",
      "ratio": "read:write ratio",
      "storage": "storage estimate over 5 years",
      "bandwidth": "bandwidth estimate"
    }}
  }},
  "curveballs": [
    {{"q": "Hard interview question 1 specific to {topic}", "hint": "Engineering hint 1"}},
    {{"q": "Hard interview question 2 specific to {topic}", "hint": "Engineering hint 2"}},
    {{"q": "Hard interview question 3 specific to {topic}", "hint": "Engineering hint 3"}}
  ],
  "costs": [
    {{"component": "Primary infrastructure for {topic}", "spec": "Instance size/count", "monthly": "$X", "note": "Cost basis"}},
    {{"component": "Database tier", "spec": "Primary + replica", "monthly": "$Y", "note": "Cost basis"}},
    {{"component": "Total Estimated", "spec": "Production baseline", "monthly": "$Z/mo", "note": "Scales with traffic"}}
  ],
  "bottlenecks": [
    {{"id": "traffic-spike", "label": "🔥 10x Traffic Spike", "icon": "🔥",
      "description": "{topic}-specific spike scenario",
      "whatFails": "First component to fail",
      "why": "Root cause",
      "mitigation": "Fix strategy"}},
    {{"id": "cache-down", "label": "💀 Cache Down", "icon": "💀",
      "description": "{topic}-specific cache failure",
      "whatFails": "Impact on DB/origin",
      "why": "Root cause",
      "mitigation": "Fix strategy"}},
    {{"id": "db-fail", "label": "🗄️ DB Crash", "icon": "🗄️",
      "description": "{topic}-specific DB failure",
      "whatFails": "Affected write/read paths",
      "why": "Root cause",
      "mitigation": "Fix strategy"}}
  ],
  "tradeoffs": [
    {{"option": "Architecture tradeoff 1 for {topic}", "pro": "Advantage", "con": "Disadvantage"}},
    {{"option": "Architecture tradeoff 2 for {topic}", "pro": "Advantage", "con": "Disadvantage"}},
    {{"option": "Architecture tradeoff 3 for {topic}", "pro": "Advantage", "con": "Disadvantage"}}
  ],
  "interview_tips": [
    "💬 Tip 1 specific to {topic} interview",
    "⚡ Tip 2 specific to {topic} interview",
    "🔀 Tip 3 specific to {topic} interview",
    "⚖️ Tip 4 specific to {topic} interview"
  ]
}}

Return ONLY the raw JSON object."""

        try:
            support = self._llm_json(support_prompt, max_tokens=2500, attempts=2)
            print(f"[SystemDesign] Step 2 OK: supporting content for '{topic}'")
        except Exception as e:
            print(f"[SystemDesign] Step 2 failed, using fallback content: {e}")
            support = self._default_supporting(topic)

        return {**meta, **support}
