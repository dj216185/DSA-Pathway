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
        """General-purpose JSON LLM call with retry (uses round-robin client)."""
        import time as _time
        last_err = None
        for attempt in range(1, attempts + 1):
            try:
                raw = call_llm(prompt, temperature=0.4, max_output_tokens=max_tokens, json_mode=True)
                if not raw or not raw.strip():
                    raise ValueError("LLM returned empty response")
                return robust_json_loads(raw)
            except Exception as e:
                last_err = e
                print(f"[SystemDesign] attempt {attempt}/{attempts} failed: {e}")
                if attempt < attempts:
                    _time.sleep(2)
        raise last_err

    def _default_analysis(self, topic: str) -> Dict[str, Any]:
        """Hard-coded fallback for Task 1 (analysis) if all models fail."""
        return {
            "requirements": {
                "functional": [
                    f"Users can create, read, update, and delete core {topic} entities",
                    "User authentication with JWT and role-based access control",
                    "Real-time event notifications via WebSocket or Server-Sent Events",
                    f"Search and filter across {topic} data with pagination",
                    "Rate limiting per user to prevent abuse (e.g. 1000 req/min)",
                    "Audit log for all mutating operations",
                ],
                "nonFunctional": [
                    "99.99% availability — max 52 min downtime/year, multi-AZ deployment",
                    "P99 read latency < 100ms; P99 write latency < 200ms",
                    "Horizontally scalable to handle 100x baseline with no code changes",
                    "Eventual consistency for analytics; strong consistency for writes",
                    "Data encrypted at rest (AES-256) and in transit (TLS 1.3)",
                ],
                "scale": {
                    "reads":   "~50M reads/day  (~580 RPS average, ~2500 RPS peak)",
                    "writes":  "~5M writes/day  (~58 WPS average, ~250 WPS peak)",
                    "ratio":   "10:1 read-heavy",
                    "storage": "~2TB over 5 years (accounting for 30% annual growth)",
                    "bandwidth": "~500MB/s inbound + ~2GB/s outbound at peak",
                },
            },
            "curveballs": [
                {"q": f"A viral event causes 50× normal write throughput to {topic} in under 60 seconds. Walk me through exactly what breaks and in what order.",
                 "hint": "Start from the network edge: rate limiter → LB health checks → app server CPU → DB connection pool exhaustion → cascading timeout errors. Discuss circuit breakers and write queuing via Kafka."},
                {"q": "Your primary database disk fills up during peak traffic. You have 10 minutes before total write failure. What do you do?",
                 "hint": "Immediate: shed non-critical writes, redirect to replica, enable compression. Medium-term: live partition expansion, WAL archiving. Long-term: implement storage auto-scaling and proactive alerts."},
                {"q": f"Two engineers simultaneously update the same {topic} record from different data centres. How do you prevent data corruption without sacrificing availability?",
                 "hint": "Discuss optimistic locking (version vectors), CRDTs for specific data types, last-write-wins with vector clocks, and how Cassandra vs PostgreSQL approach this differently."},
                {"q": "Your cache is cold after a full cluster restart and you expect 10× DB load for the next 5 minutes. How do you handle the thundering herd?",
                 "hint": "Cache warming via background job, probabilistic early expiration (PER), request coalescing / singleflight pattern, circuit breaker that returns stale data if DB latency exceeds threshold."},
                {"q": "A downstream microservice you depend on starts returning 5xx errors for 20% of requests. How do you isolate the failure?",
                 "hint": "Bulkhead pattern, Hystrix/Resilience4j circuit breaker, fallback to last known good response, exponential back-off with jitter, timeout < SLA budget, and distributed tracing to pinpoint the root cause."},
            ],
            "costs": [
                {"component": "API Servers (auto-scaled)", "spec": "t3.medium ×2 base, up to ×10 under load", "monthly": "$120–$600", "note": "On-demand EC2; Reserved Instances cut this ~40%"},
                {"component": "Primary Database (RDS)", "spec": "db.r6g.xlarge Multi-AZ + 1 read replica", "monthly": "$480", "note": "4 vCPU / 32GB RAM; IOPS provisioned at 3000"},
                {"component": "Cache (ElastiCache Redis)", "spec": "cache.r6g.large ×2 cluster mode", "monthly": "$180", "note": "2 nodes × 13GB RAM; handles ~200k ops/sec"},
                {"component": "Message Queue (SQS / Kafka)", "spec": "Standard queue, ~50M messages/day", "monthly": "$20", "note": "SQS at $0.40/million; switch to MSK at 500M+/day"},
                {"component": "Object Storage (S3)", "spec": "500GB + 10TB egress/month", "monthly": "$115", "note": "$0.023/GB storage; $0.09/GB egress"},
                {"component": "Total Estimated", "spec": "Production baseline (1× traffic)", "monthly": "$915–$1,395/mo", "note": "Scales ~linearly; Reserved Instances reduce by 35–40%"},
            ],
            "tradeoffs": [
                {"option": "PostgreSQL (SQL) vs DynamoDB (NoSQL)",
                 "pro": "PostgreSQL: ACID transactions, complex joins, mature tooling, flexible schema evolution",
                 "con": "PostgreSQL: vertical scaling ceiling ~32TB; DynamoDB is unlimited horizontal but no joins and eventual consistency"},
                {"option": "Synchronous REST vs Async event-driven (Kafka)",
                 "pro": "REST: simpler mental model, immediate consistency, easier debugging",
                 "con": "REST: tight coupling, cascading failures; Kafka decouples producers/consumers but adds operational complexity"},
                {"option": "Monolith vs Microservices",
                 "pro": "Microservices: independent deploys, fault isolation, per-service tech stack",
                 "con": "Microservices: network latency between services, distributed tracing required, 3× infra cost at small scale"},
                {"option": "Redis (in-memory) vs Memcached",
                 "pro": "Redis: rich data structures, persistence, pub/sub, cluster mode",
                 "con": "Redis: single-threaded for writes (use cluster for throughput); Memcached is simpler and faster for pure key-value"},
                {"option": "CDN for dynamic content vs edge compute (Cloudflare Workers)",
                 "pro": "Edge compute: personalised responses without round-trip to origin, sub-10ms globally",
                 "con": "Edge compute: cold-start latency, limited runtime (CPU/memory), harder to debug"},
            ],
        }

    def _default_interview(self, topic: str) -> Dict[str, Any]:
        """Hard-coded fallback for Task 2 (interview prep) if all models fail."""
        return {
            "bottlenecks": [
                {
                    "id": "traffic-spike", "label": "🔥 Viral Traffic Spike (50×)", "icon": "🔥",
                    "description": f"A viral event drives 50× normal write traffic to {topic} within 60 seconds.",
                    "whatFails": "Rate limiter passes the burst. LB health checks lag 30s. App server CPU spikes to 100%. DB connection pool (max 200) exhausts in 8 seconds. All writes queue up, then time out.",
                    "why": "Connection pools are statically sized; auto-scaling takes 2–3 minutes to provision new instances — far too slow for a 60-second burst.",
                    "mitigation": "Pre-warm capacity with scheduled scaling. Add write queue (SQS/Kafka) in front of DB. Circuit breaker returns 429 instead of timing out. Use connection pooler (PgBouncer) to multiplex thousands of app connections into 200 DB connections.",
                },
                {
                    "id": "cache-down", "label": "💀 Cache Cluster Split-Brain", "icon": "💀",
                    "description": "Network partition causes Redis cluster to split into two halves, both accepting writes.",
                    "whatFails": "Two cache shards diverge. After partition heals, conflicting keys exist. Depending on conflict resolution, 10–30% of cache entries become stale or lost. Downstream reads get inconsistent data for 5–15 minutes.",
                    "why": "Redis Cluster uses gossip protocol; during a partition both sides may elect a primary for the same slot. Without strong coordination (Raft/Paxos), split-brain is possible.",
                    "mitigation": "Use Redis Sentinel (odd number of nodes) or Redis Enterprise with active-active replication. Set `min-replicas-to-write 1` so writes fail rather than diverge. Design cache values to be idempotent/reconstructible from DB.",
                },
                {
                    "id": "db-replication-lag", "label": "⏱️ Replication Lag Spike", "icon": "⏱️",
                    "description": "A large batch job causes primary DB replication lag to grow to 45 seconds on read replicas.",
                    "whatFails": "Read traffic routed to replicas returns stale data. Users see actions they just performed disappear ('read-your-writes' violation). Support tickets spike.",
                    "why": "Replication is asynchronous and single-threaded in PostgreSQL. A long-running write transaction (e.g. bulk update) blocks the WAL sender.",
                    "mitigation": "Route reads requiring freshness to primary. Add `max_replication_lag_ms` health check; remove replica from LB rotation if lag > 5s. Use logical replication slots and monitor `pg_stat_replication.write_lag`.",
                },
                {
                    "id": "db-fail", "label": "🗄️ Primary DB Failover", "icon": "🗄️",
                    "description": f"Primary database instance fails mid-transaction on {topic} writes during peak traffic.",
                    "whatFails": "In-flight writes are lost (uncommitted transactions rolled back). DNS failover to standby takes 30–60s. During failover window, all writes return errors. Application error rate hits 100% for writes.",
                    "why": "DNS TTL + client reconnection + replica promotion takes 30–90s even with Multi-AZ. Applications that cache DNS responses take even longer to reconnect.",
                    "mitigation": "Use RDS Proxy (connection pooler) which handles reconnection transparently. Set `tcp_keepalives_idle=60` to detect dead connections faster. Write idempotency keys so clients can safely retry after failover.",
                },
                {
                    "id": "network-partition", "label": "🌐 AZ Network Partition", "icon": "🌐",
                    "description": "One of your three Availability Zones loses connectivity for 8 minutes.",
                    "whatFails": "LB health checks fail for AZ-C instances. 33% of capacity is removed from rotation. Remaining AZs receive 1.5× normal traffic. DB primary may be in the failed AZ, triggering failover.",
                    "why": "AWS AZ outages happen. Systems not designed for AZ failure concentrate load on remaining capacity, which may itself be undersized.",
                    "mitigation": "Deploy 40%/30%/30% capacity across 3 AZs (not equal thirds) so losing one AZ still leaves 70% capacity. Use cross-AZ read replicas. Test AZ failure quarterly with Chaos Engineering (AWS Fault Injection Simulator).",
                },
            ],
            "interview_tips": [
                f"💬 Open by asking: 'Should I optimise for reads or writes?' — {topic} systems are usually read-heavy (10:1+); this single question shapes every subsequent decision.",
                "⚡ Always do the math: DAU × actions/day → QPS → storage growth/year. Write these numbers on the whiteboard early — they justify every architecture choice.",
                "🔀 Name the consistency model explicitly: 'I'm choosing eventual consistency here because X. If we needed strong consistency, I'd use Y instead.' Interviewers want to see you understand the CAP theorem.",
                "⚖️ Draw the failure boundary first, then fill in components. Ask: 'What is the blast radius if this component fails?' before drawing any box.",
                f"🏗️ Scale in phases: single server → separate DB → add cache → add LB → shard DB → add CDN. Show you know {topic} doesn't need Kafka on day 1.",
                "🔍 End every section with: 'What are we trading off here?' Unprompted trade-off analysis is the single biggest differentiator between senior and staff-level candidates.",
            ],
            "interview_stages": [
                {"stage": "Requirements Gathering", "time": 120,
                 "question": f"What are the top 3 functional requirements for {topic}, and what is the one non-functional requirement you'd refuse to compromise on?",
                 "hints": ["Distinguish must-haves from nice-to-haves", "Ask about read/write ratio", "Clarify consistency requirements", "Ask about geographic distribution"]},
                {"stage": "Capacity Estimation", "time": 90,
                 "question": "Walk me through your back-of-envelope calculation: daily active users, peak QPS, storage per year, and bandwidth requirements.",
                 "hints": ["Start with DAU × actions → QPS", "Factor in 3× peak multiplier", "Don't forget metadata overhead in storage", "Consider CDN offload for bandwidth"]},
                {"stage": "High-Level Design", "time": 180,
                 "question": f"Draw the request path from client to database for a core {topic} write operation, and a core read operation.",
                 "hints": ["Client → DNS → CDN → LB → API Server → Cache → DB", "Show cache-aside pattern for reads", "Show write-through or write-behind for writes", "Label each arrow with the protocol (HTTP/2, TCP, etc.)"]},
                {"stage": "Data Model", "time": 120,
                 "question": "Design the database schema. Which tables/collections, what are the primary and foreign keys, and which fields do you index?",
                 "hints": ["Start with entities and relationships", "Consider query patterns before choosing indexes", "Discuss sharding key if scale demands it", "Mention denormalisation trade-offs"]},
                {"stage": "Deep Dive — Scaling", "time": 150,
                 "question": "Your system needs to handle 100× current traffic in 6 months. Which three bottlenecks do you address first, and how?",
                 "hints": ["DB: read replicas → sharding → caching layer", "App: horizontal scaling → stateless services", "Network: CDN for static assets → edge caching for semi-dynamic"]},
                {"stage": "Failure Modes", "time": 120,
                 "question": "Pick the scariest single point of failure in your design and walk me through exactly how it fails and how you mitigate it.",
                 "hints": ["Primary DB failover with RDS Multi-AZ", "Cache cluster split-brain", "Message queue consumer lag", "Consider cascading failures, not just isolated failures"]},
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

    # ── 3 parallel task generators ─────────────────────────────────────────────

    def _task0_architecture(self, topic: str) -> Dict[str, Any]:
        """
        Task 0 — Architecture diagrams.
        Pinned to client pool[0].  Primary: Qwen3-Coder → Qwen3-80B → Nova-Lite.
        Generates 4 detailed Mermaid diagrams with rich node explanations.
        """
        from services.llm_service import call_llm_for_task
        prompt = f"""You are a principal engineer designing "{topic}" for 10M daily active users.

Generate ONLY the metadata and 4 architecture diagrams.
Return ONLY a raw JSON object (no markdown, no code fences):

{{
  "id": "url-safe-kebab-id-for-{topic}",
  "title": "Detailed title for {topic} at scale",
  "difficulty": "Hard",
  "description": "3-4 sentences: core design challenges, scale targets, key architectural decisions.",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "architecture": [
    {{
      "id": "hld",
      "name": "High-Level System Design",
      "description": "Full end-to-end request path from client to storage with all major components.",
      "mermaid": "graph TD\\n    Client([Client App]) -->|HTTPS/2| CDN[CDN Edge]\\n    CDN -->|cache miss| LB[Load Balancer]\\n    LB --> API1[API Server 1]\\n    LB --> API2[API Server 2]\\n    API1 --> MQ[Message Queue]\\n    API2 --> MQ\\n    API1 --> Cache[(Redis Cluster)]\\n    API2 --> Cache\\n    Cache -->|miss| PrimaryDB[(Primary DB)]\\n    PrimaryDB --> Replica[(Read Replica)]\\n    MQ --> Worker[Background Worker]\\n    Worker --> PrimaryDB",
      "explanations": {{
        "Client": {{"title": "Client Application", "text": "Browser or mobile app. Communicates over HTTPS/2 to minimise latency. Implements retry with exponential back-off and jitter."}},
        "CDN": {{"title": "CDN Edge Layer", "text": "Caches static assets and semi-dynamic responses globally. Reduces origin load by ~60%. Acts as first-line DDoS protection via rate limiting at edge."}},
        "LB": {{"title": "Load Balancer", "text": "Layer-7 application load balancer. Uses least-connections algorithm. Health checks every 10s; auto-removes unhealthy instances. Terminates TLS."}},
        "API1": {{"title": "API Server (Instance 1)", "text": "Stateless application server. Horizontally scaled via auto-scaling group. Runs business logic, validates auth tokens, and orchestrates downstream calls."}},
        "API2": {{"title": "API Server (Instance 2)", "text": "Identical to API1. Deployed across multiple Availability Zones for fault tolerance. Each instance connects via connection pool (PgBouncer) to limit DB connections."}},
        "MQ": {{"title": "Message Queue", "text": "Decouples write-heavy operations from synchronous request path. Producers write and immediately return 202 Accepted. Workers consume at their own pace, providing natural back-pressure."}},
        "Cache": {{"title": "Redis Cluster", "text": "In-memory cache for hot read paths. Cache-aside pattern with TTL-based eviction. Cluster mode shards data across 3 nodes. Handles ~200k ops/sec per node."}},
        "PrimaryDB": {{"title": "Primary Database", "text": "Single-writer, multi-reader database. All writes go here. Configured with WAL-based replication. Auto-failover to standby in <30s via RDS Multi-AZ."}},
        "Replica": {{"title": "Read Replica", "text": "Asynchronous replica serving read traffic. Typically <1s replication lag. Automatically removed from rotation if lag exceeds 5s. Scales horizontally — add replicas for read scale."}},
        "Worker": {{"title": "Background Worker", "text": "Consumes messages from the queue for async processing (emails, analytics, heavy computation). Horizontally scaled independently of API servers."}}
      }}
    }},
    {{
      "id": "data-model",
      "name": "Data Model & Entity Relationships",
      "description": "Core entities, their attributes, and relationships with cardinality for {topic}.",
      "mermaid": "erDiagram\\n    USER {{\\n        uuid id PK\\n        string email UK\\n        string username UK\\n        string password_hash\\n        timestamp created_at\\n        timestamp last_login\\n    }}\\n    SESSION {{\\n        uuid id PK\\n        uuid user_id FK\\n        string token UK\\n        timestamp expires_at\\n        string ip_address\\n    }}\\n    ITEM {{\\n        uuid id PK\\n        uuid owner_id FK\\n        string title\\n        text content\\n        string status\\n        timestamp created_at\\n        timestamp updated_at\\n    }}\\n    AUDIT_LOG {{\\n        uuid id PK\\n        uuid user_id FK\\n        uuid resource_id\\n        string action\\n        jsonb metadata\\n        timestamp occurred_at\\n    }}\\n    USER ||--o{{ SESSION : has\\n    USER ||--o{{ ITEM : owns\\n    USER ||--o{{ AUDIT_LOG : generates",
      "explanations": {{
        "USER": {{"title": "User Entity", "text": "Core authentication entity. Email and username have unique constraints. Passwords stored as bcrypt hashes (cost factor 12). `last_login` enables session management and suspicious activity detection."}},
        "SESSION": {{"title": "Session Entity", "text": "Tracks active sessions for JWT revocation. token field stores the JWT JTI (unique identifier). Expired sessions cleaned up by a daily cron job. Enables forced logout from all devices."}},
        "ITEM": {{"title": "Core Domain Entity", "text": "The primary business object for {topic}. `status` field enables soft-delete pattern. `updated_at` triggers cache invalidation. Indexed on (owner_id, created_at DESC) for efficient user timeline queries."}},
        "AUDIT_LOG": {{"title": "Audit Log Entity", "text": "Append-only table for compliance and debugging. Never updated or deleted. `metadata` JSONB column stores arbitrary context. Partitioned by month for efficient purging of old records."}}
      }}
    }},
    {{
      "id": "api-flow",
      "name": "Write Request Flow (Sequence)",
      "description": "Step-by-step lifecycle of a write request, showing all components involved and failure handling.",
      "mermaid": "sequenceDiagram\\n    participant C as Client\\n    participant LB as LoadBalancer\\n    participant A as APIServer\\n    participant R as Redis\\n    participant Q as MessageQueue\\n    participant D as Database\\n    C->>LB: POST /api/resource (JWT)\\n    LB->>A: Route to healthy instance\\n    A->>A: Validate JWT + rate limit check\\n    A->>D: BEGIN TRANSACTION\\n    A->>D: INSERT resource (idempotency_key)\\n    D-->>A: row_id\\n    A->>Q: Publish ResourceCreated event\\n    A->>D: COMMIT\\n    D-->>A: OK\\n    A->>R: INVALIDATE cache key\\n    A-->>C: 201 Created \\n    Q-->>A: Async: send notification\\n    Q-->>A: Async: update analytics",
      "explanations": {{
        "C": {{"title": "Client", "text": "Sends authenticated request with JWT in Authorization header. Implements retry logic: 3 attempts with exponential back-off (1s, 2s, 4s). Uses idempotency key header to prevent duplicate submissions."}},
        "LB": {{"title": "Load Balancer", "text": "Routes to healthy API server. Sticky sessions NOT used (stateless API). If target returns 5xx, LB retries on different instance once before returning error to client."}},
        "A": {{"title": "API Server", "text": "Validates JWT signature and expiry. Checks rate limit bucket in Redis (token bucket algorithm). Wraps DB writes in a transaction. Publishes event to queue INSIDE the transaction using outbox pattern to guarantee delivery."}},
        "R": {{"title": "Redis Cache", "text": "Cache invalidated synchronously after successful write to maintain consistency. Uses DELETE (not SET) to force re-computation on next read rather than writing potentially stale data."}},
        "Q": {{"title": "Message Queue", "text": "Async fan-out for post-write side effects: email notifications, search index updates, analytics events. Producers write with `at-least-once` semantics; consumers must be idempotent."}},
        "D": {{"title": "Database", "text": "Idempotency key constraint prevents duplicate inserts on retries. Transaction ensures write + event publish are atomic (outbox pattern). WAL replication propagates change to replica within <1s."}}
      }}
    }},
    {{
      "id": "infrastructure",
      "name": "Infrastructure & Deployment",
      "description": "Multi-AZ production deployment across AWS regions with failover and observability.",
      "mermaid": "graph TB\\n    subgraph Region[AWS Region us-east-1]\\n      subgraph AZA[Availability Zone A]\\n        LB1[LB Primary]\\n        API_A[API Servers x3]\\n        DB_P[(Primary DB)]\\n        Redis_A[Redis Primary]\\n      end\\n      subgraph AZB[Availability Zone B]\\n        LB2[LB Secondary]\\n        API_B[API Servers x3]\\n        DB_S[(DB Standby)]\\n        Redis_B[Redis Replica]\\n      end\\n      subgraph AZC[Availability Zone C]\\n        API_C[API Servers x2]\\n        DB_R[(Read Replica)]\\n      end\\n    end\\n    Internet([Internet]) --> R53[Route53]\\n    R53 --> LB1\\n    R53 -.->|failover| LB2\\n    DB_P -->|sync replication| DB_S\\n    DB_P -->|async replication| DB_R\\n    Redis_A -->|async| Redis_B",
      "explanations": {{
        "Region": {{"title": "AWS Region", "text": "Single-region deployment for Phase 1. All data stays within the region for compliance. Multi-region active-active is Phase 2 once traffic justifies the operational complexity."}},
        "AZA": {{"title": "Availability Zone A (Primary)", "text": "Hosts the primary database and Redis primary. Receives ~40% of traffic. If this AZ fails, RDS Multi-AZ promotes the standby in AZ-B within 30s automatically."}},
        "AZB": {{"title": "Availability Zone B (Standby)", "text": "Hosts DB standby (synchronous replication from primary — zero data loss). Redis replica stays in sync. Also serves live traffic — not a cold standby."}},
        "AZC": {{"title": "Availability Zone C (Read Scale)", "text": "Hosts async read replica. Serves read-only queries to offload primary. Losing this AZ only impacts read throughput, not write availability."}},
        "R53": {{"title": "Route53 DNS", "text": "Health-check-based DNS failover. Primary record points to AZ-A LB. If AZ-A health check fails for 30s, Route53 automatically switches traffic to AZ-B LB. TTL set to 60s for fast propagation."}}
      }}
    }}
  ]
}}

STRICT RULES:
1. All mermaid strings: \\n for newlines, ASCII-only node IDs (no spaces, no special chars, no unicode).
2. EVERY node ID in each mermaid string MUST have a matching key in that diagram's explanations object.
3. Make ALL content specific to "{topic}" — replace generic placeholders with domain-specific names.
4. Return ONLY the raw JSON object — nothing before or after it."""

        raw = call_llm_for_task(0, prompt, temperature=0.4, max_output_tokens=4000, json_mode=True)
        result = robust_json_loads(raw)
        if not result.get("architecture"):
            raise ValueError("architecture array missing or empty")
        return result

    def _task1_analysis(self, topic: str) -> Dict[str, Any]:
        """
        Task 1 — Deep analysis: requirements, curveballs, costs, tradeoffs.
        Pinned to client pool[1].  Primary: Qwen3-Next-80B → Nova-Pro → Nova-Lite.
        """
        from services.llm_service import call_llm_for_task
        prompt = f"""You are a Staff Engineer who has built {topic} at FAANG scale.
Generate the deep technical analysis section.
Return ONLY a raw JSON object (no markdown, no code fences):

{{
  "requirements": {{
    "functional": [
      "FR1: specific, measurable functional requirement for {topic}",
      "FR2: specific, measurable functional requirement for {topic}",
      "FR3: specific, measurable functional requirement for {topic}",
      "FR4: specific, measurable functional requirement for {topic}",
      "FR5: specific, measurable functional requirement for {topic}",
      "FR6: specific, measurable functional requirement for {topic}"
    ],
    "nonFunctional": [
      "NFR1: availability SLA with specific uptime % and max downtime for {topic}",
      "NFR2: specific read/write latency targets with percentile (P99) for {topic}",
      "NFR3: scalability target with concrete multiplier for {topic}",
      "NFR4: consistency model with specific guarantees for {topic}",
      "NFR5: security requirements (encryption, compliance) for {topic}"
    ],
    "scale": {{
      "reads":     "exact number with calculation breakdown (DAU × reads/user/day = total; peak = average × 3)",
      "writes":    "exact number with calculation breakdown for {topic}",
      "ratio":     "N:1 with explanation of why",
      "storage":   "GB or TB with 5-year projection and growth rate for {topic}",
      "bandwidth": "MB/s or GB/s with calculation for {topic}"
    }}
  }},
  "curveballs": [
    {{"q": "Specific, hard scenario question 1 for {topic} (2-3 sentences with context)",
      "hint": "3-4 sentence engineering answer covering the root cause, immediate mitigation, and long-term architectural fix"}},
    {{"q": "Specific, hard scenario question 2 for {topic} (2-3 sentences with context)",
      "hint": "3-4 sentence engineering answer covering the root cause, immediate mitigation, and long-term architectural fix"}},
    {{"q": "Specific, hard scenario question 3 for {topic} (2-3 sentences with context)",
      "hint": "3-4 sentence engineering answer covering the root cause, immediate mitigation, and long-term architectural fix"}},
    {{"q": "Specific, hard scenario question 4 for {topic} (2-3 sentences with context)",
      "hint": "3-4 sentence engineering answer covering the root cause, immediate mitigation, and long-term architectural fix"}},
    {{"q": "Specific, hard scenario question 5 for {topic} (2-3 sentences with context)",
      "hint": "3-4 sentence engineering answer covering the root cause, immediate mitigation, and long-term architectural fix"}}
  ],
  "costs": [
    {{"component": "Component 1 name", "spec": "instance type + count + key specs", "monthly": "$X–$Y", "note": "Pricing basis and key driver"}},
    {{"component": "Component 2 name", "spec": "instance type + count + key specs", "monthly": "$X–$Y", "note": "Pricing basis and key driver"}},
    {{"component": "Component 3 name", "spec": "instance type + count + key specs", "monthly": "$X–$Y", "note": "Pricing basis and key driver"}},
    {{"component": "Component 4 name", "spec": "instance type + count + key specs", "monthly": "$X–$Y", "note": "Pricing basis and key driver"}},
    {{"component": "Component 5 name", "spec": "instance type + count + key specs", "monthly": "$X–$Y", "note": "Pricing basis and key driver"}},
    {{"component": "Total Estimated", "spec": "full production stack", "monthly": "$X,XXX–$X,XXX/mo", "note": "Reserved Instances save 35–40%"}}
  ],
  "tradeoffs": [
    {{"option": "Specific technology choice A vs B for {topic}", "pro": "2-sentence advantage of A with quantified impact", "con": "2-sentence disadvantage of A and when to choose B instead"}},
    {{"option": "Specific technology choice C vs D for {topic}", "pro": "2-sentence advantage of C with quantified impact", "con": "2-sentence disadvantage of C and when to choose D instead"}},
    {{"option": "Specific technology choice E vs F for {topic}", "pro": "2-sentence advantage of E with quantified impact", "con": "2-sentence disadvantage of E and when to choose F instead"}},
    {{"option": "Specific technology choice G vs H for {topic}", "pro": "2-sentence advantage of G with quantified impact", "con": "2-sentence disadvantage of G and when to choose H instead"}},
    {{"option": "Specific technology choice I vs J for {topic}", "pro": "2-sentence advantage of I with quantified impact", "con": "2-sentence disadvantage of I and when to choose J instead"}}
  ]
}}

Return ONLY the raw JSON object."""

        raw = call_llm_for_task(1, prompt, temperature=0.4, max_output_tokens=3500, json_mode=True)
        return robust_json_loads(raw)

    def _task2_interview(self, topic: str) -> Dict[str, Any]:
        """
        Task 2 — Interview preparation: bottlenecks, stages, tips.
        Pinned to client pool[2].  Primary: Nova-Lite → Qwen3-Coder → Qwen3-80B.
        """
        from services.llm_service import call_llm_for_task
        prompt = f"""You are an engineering interviewer who has run 500+ system design interviews for {topic} roles.
Generate the interview preparation section.
Return ONLY a raw JSON object (no markdown, no code fences):

{{
  "bottlenecks": [
    {{
      "id": "bottleneck-1-kebab-id",
      "label": "emoji + Short Label",
      "icon": "emoji",
      "description": "2 sentences: what specific failure scenario happens in {topic} and what triggers it.",
      "whatFails": "2 sentences: exact cascade of failures — which component fails first, what it causes, how it propagates.",
      "why": "2 sentences: root architectural reason this happens — the specific design assumption that breaks.",
      "mitigation": "3 sentences: immediate mitigation (stop the bleeding), medium-term fix (reduce likelihood), long-term architectural change (eliminate the risk)."
    }},
    {{
      "id": "bottleneck-2-kebab-id",
      "label": "emoji + Short Label",
      "icon": "emoji",
      "description": "2 sentences specific to {topic}.",
      "whatFails": "2 sentences specific cascade.",
      "why": "2 sentences root cause.",
      "mitigation": "3 sentences layered mitigation."
    }},
    {{
      "id": "bottleneck-3-kebab-id",
      "label": "emoji + Short Label",
      "icon": "emoji",
      "description": "2 sentences specific to {topic}.",
      "whatFails": "2 sentences specific cascade.",
      "why": "2 sentences root cause.",
      "mitigation": "3 sentences layered mitigation."
    }},
    {{
      "id": "bottleneck-4-kebab-id",
      "label": "emoji + Short Label",
      "icon": "emoji",
      "description": "2 sentences specific to {topic}.",
      "whatFails": "2 sentences specific cascade.",
      "why": "2 sentences root cause.",
      "mitigation": "3 sentences layered mitigation."
    }},
    {{
      "id": "bottleneck-5-kebab-id",
      "label": "emoji + Short Label",
      "icon": "emoji",
      "description": "2 sentences specific to {topic}.",
      "whatFails": "2 sentences specific cascade.",
      "why": "2 sentences root cause.",
      "mitigation": "3 sentences layered mitigation."
    }}
  ],
  "interview_stages": [
    {{"stage": "Requirements Gathering", "time": 120,
      "question": "Domain-specific opening question for {topic} interview",
      "hints": ["hint 1 tailored to {topic}", "hint 2 tailored to {topic}", "hint 3 tailored to {topic}", "hint 4 tailored to {topic}"]}},
    {{"stage": "Capacity Estimation", "time": 90,
      "question": "Specific estimation question for {topic} with concrete numbers to derive",
      "hints": ["hint 1", "hint 2", "hint 3"]}},
    {{"stage": "High-Level Design", "time": 180,
      "question": "Core design question specific to the {topic} read and write paths",
      "hints": ["hint 1", "hint 2", "hint 3", "hint 4"]}},
    {{"stage": "Data Model", "time": 120,
      "question": "Schema design question specific to {topic} entities and access patterns",
      "hints": ["hint 1", "hint 2", "hint 3"]}},
    {{"stage": "Deep Dive — Scaling", "time": 150,
      "question": "Specific bottleneck or scaling challenge unique to {topic}",
      "hints": ["hint 1", "hint 2", "hint 3", "hint 4"]}},
    {{"stage": "Failure & Resilience", "time": 120,
      "question": "Failure mode question that is particularly tricky for {topic}",
      "hints": ["hint 1", "hint 2", "hint 3"]}}
  ],
  "interview_tips": [
    "💬 Tip 1: 2 sentences specific to succeeding in a {topic} system design interview",
    "⚡ Tip 2: 2 sentences specific to a common mistake candidates make for {topic}",
    "🔀 Tip 3: 2 sentences on a non-obvious design decision specific to {topic}",
    "⚖️ Tip 4: 2 sentences on how to structure trade-off discussion for {topic}",
    "🏗️ Tip 5: 2 sentences on scaling phases specific to {topic}",
    "🔍 Tip 6: 2 sentences on what distinguishes senior vs staff answer for {topic}"
  ]
}}

Return ONLY the raw JSON object."""

        raw = call_llm_for_task(2, prompt, temperature=0.4, max_output_tokens=3000, json_mode=True)
        return robust_json_loads(raw)

    def generate_system_design(self, topic: str, force: bool = False) -> Dict[str, Any]:
        """
        Generate a complete system design case study.

        force=True skips the broadness check entirely — use this when the
        topic was already selected from a clarification list so we never
        enter a second round of clarification.

        Architecture
        ────────────
        1. Topic validation (broadness check) — skipped when force=True
        2. Three parallel LLM tasks using ThreadPoolExecutor:
             Task 0 (client pool[0]) — detailed architecture diagrams
             Task 1 (client pool[1]) — deep analysis (requirements, curveballs, costs, tradeoffs)
             Task 2 (client pool[2]) — interview prep (bottlenecks, stages, tips)
           Each task has 3 primary + 2 fallback models; all 3 HTTP calls are issued
           concurrently, reducing total wall-clock time from ~90s to ~30s.
        3. Merge results; each task has a hard-coded fallback so generation
           never returns an empty page.
        """
        import concurrent.futures

        # ── Step 0: Topic validation (skipped when force=True) ───────────
        if not force:
            broadness = self.check_topic_broadness(topic)
            if broadness.get("broad"):
                return {
                    "status": "clarification_needed",
                    "message": broadness.get("message", f"'{topic}' is too broad. Which specific system?"),
                    "options": broadness.get("options", []),
                }

        # ── Steps 1-3: Parallel generation ───────────────────────────────
        print(f"[SystemDesign] Starting 3 parallel tasks for '{topic}'")
        arch_result = analysis_result = interview_result = None
        arch_err = analysis_err = interview_err = None

        with concurrent.futures.ThreadPoolExecutor(max_workers=3,
                                                   thread_name_prefix="sd") as pool:
            f_arch     = pool.submit(self._task0_architecture, topic)
            f_analysis = pool.submit(self._task1_analysis,    topic)
            f_interview= pool.submit(self._task2_interview,   topic)

            for label, future in [("architecture", f_arch),
                                   ("analysis",     f_analysis),
                                   ("interview",    f_interview)]:
                try:
                    result = future.result(timeout=120)
                    if label == "architecture":
                        arch_result = result
                    elif label == "analysis":
                        analysis_result = result
                    else:
                        interview_result = result
                    print(f"[SystemDesign] Task '{label}' OK")
                except Exception as e:
                    print(f"[SystemDesign] Task '{label}' FAILED: {e}")
                    if label == "architecture":
                        arch_err = e
                    elif label == "analysis":
                        analysis_err = e
                    else:
                        interview_err = e

        # Architecture must succeed — it's what the UI renders first
        if arch_result is None:
            return {
                "status": "error",
                "id": "error",
                "title": f"Could not generate: {topic}",
                "difficulty": "Hard",
                "description": f"Architecture generation failed: {str(arch_err)[:160]}",
                "tags": ["Error"],
                "architecture": [],
            }

        # Apply fallbacks for non-critical tasks
        if analysis_result is None:
            print("[SystemDesign] Using fallback for analysis")
            analysis_result = self._default_analysis(topic)

        if interview_result is None:
            print("[SystemDesign] Using fallback for interview prep")
            interview_result = self._default_interview(topic)

        return {**arch_result, **analysis_result, **interview_result}
