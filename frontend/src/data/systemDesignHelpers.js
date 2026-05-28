// ─── System Design Helpers ────────────────────────────────────────────────────
// All data is static. Zero API calls. Covers every design in the system.

// ═══════════════════════════════════════════════════════════════════════════════
// 1. REQUIREMENT CLARIFICATION LAYER
// ═══════════════════════════════════════════════════════════════════════════════

export const REQUIREMENTS = {
    'url-shortener': {
        functional: [
            'Given a long URL, generate a shorter unique alias',
            'When users access a short URL, redirect to the original URL',
            'Users can optionally pick a custom short link',
            'Links expire after a default or user-specified timespan',
            'Track analytics: click count, location, device'
        ],
        nonFunctional: [
            'System should be highly available (99.99% uptime)',
            'URL redirection should happen in real-time (<100ms)',
            'Shortened links should not be predictable',
            'System should handle 100M+ URLs created per month'
        ],
        scale: {
            reads: '10B redirects/month',
            writes: '100M new URLs/month',
            ratio: '100:1 read-heavy',
            storage: '~500GB over 5 years',
            bandwidth: 'Read: ~20KB/s, Write: ~200B/s'
        }
    },
    'chat-system': {
        functional: [
            'One-on-one and group messaging',
            'Sent/Delivered/Read receipts',
            'Online/offline status (presence)',
            'Media sharing (images, files)',
            'Push notifications for offline users',
            'Chat history and search'
        ],
        nonFunctional: [
            'Real-time delivery (<200ms latency)',
            'At-least-once message delivery guarantee',
            'Support 50M+ daily active users',
            'End-to-end encryption for 1:1 chats',
            'Messages stored for minimum 5 years'
        ],
        scale: {
            reads: '~500B messages read/day',
            writes: '~60B messages sent/day',
            ratio: '8:1 read-heavy',
            storage: '~15PB over 5 years',
            bandwidth: '~25Gbps peak'
        }
    },
    'netflix-streaming': {
        functional: [
            'Upload and transcode video content',
            'Stream video with adaptive bitrate',
            'Personalized recommendations',
            'Search by title, genre, actor',
            'Resume playback across devices',
            'Multi-profile per account'
        ],
        nonFunctional: [
            'Zero buffering on good connections',
            'Support 200M+ subscribers globally',
            '99.99% availability',
            '<200ms startup time for video playback',
            'DRM content protection'
        ],
        scale: {
            reads: '~1B hours streamed/week',
            writes: '~5K new titles/year',
            ratio: '100000:1 read-heavy',
            storage: '~100PB video content',
            bandwidth: '~15Tbps peak globally'
        }
    }
};

// ═══════════════════════════════════════════════════════════════════════════════
// 2. CURVEBALL / REAL INTERVIEW QUESTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const CURVEBALL_QUESTIONS = {
    'url-shortener': [
        { q: 'How do you prevent hot keys from overloading a single cache shard?', hint: 'Think consistent hashing + local caching + read replicas' },
        { q: 'What happens if the Key Generation Service goes down?', hint: 'Pre-fetch key batches, use fallback UUID-based generation' },
        { q: 'How do you handle a 301 vs 302 redirect decision?', hint: '301 = browser cached (saves server load). 302 = every request hits server (needed for analytics)' },
        { q: 'How do you ensure idempotency for URL creation?', hint: 'Hash the original URL, check if it exists before generating a new key' },
        { q: 'How would you reduce the p99 latency for redirects?', hint: 'Multi-layer caching: CDN edge → Redis cluster → DB. Pre-warm cache for popular URLs' },
    ],
    'chat-system': [
        { q: 'How do you solve the fan-out problem when a celebrity sends a message to a 10M-member group?', hint: 'Hybrid push/pull: push for small groups, pull for large fan-out' },
        { q: 'What happens to undelivered messages when a user is offline for a week?', hint: 'Store in persistent queue per user, deliver on reconnection with pagination' },
        { q: 'How do you handle message ordering in a distributed system?', hint: 'Lamport timestamps or vector clocks + server-assigned sequence IDs per chat' },
        { q: 'How do you implement end-to-end encryption for group chats?', hint: 'Sender encrypts per-recipient using their public key, or use a shared group key with rotation' },
        { q: 'How do you rate-limit a spammer without affecting normal users?', hint: 'Per-user sliding window rate limiter + account reputation scoring' },
    ],
    'netflix-streaming': [
        { q: 'How does adaptive bitrate streaming work under the hood?', hint: 'Client measures bandwidth and requests the next chunk at the appropriate quality level (HLS/DASH)' },
        { q: 'Why does Netflix put servers inside ISPs instead of using a public CDN?', hint: 'Open Connect reduces backbone bandwidth costs by 90%, ISPs benefit from reduced transit costs' },
        { q: 'How do you handle a thundering herd when a popular show drops at midnight?', hint: 'Pre-warm CDN caches, stagger releases, use request coalescing' },
        { q: 'How do you transcode a movie into 100+ formats efficiently?', hint: 'Split video into chunks, parallel-transcode across a worker fleet, reassemble' },
        { q: 'How do you prevent DRM-protected content from being screen-captured?', hint: 'Hardware-level DRM (Widevine L1), restrict output to HDCP-enabled displays' },
    ]
};

// ═══════════════════════════════════════════════════════════════════════════════
// 3. BOTTLENECK / "BREAK THIS SYSTEM" SCENARIOS
// ═══════════════════════════════════════════════════════════════════════════════

export const BOTTLENECK_SCENARIOS = {
    'url-shortener': [
        {
            id: 'traffic-spike',
            label: '🔥 10x Traffic Spike',
            icon: '🔥',
            description: 'A viral tweet causes 10x normal redirect traffic in 5 minutes.',
            whatFails: 'Web servers saturate → load balancer queues back up → cache eviction rate spikes → database gets hammered by cache misses.',
            why: 'Stateless web servers can scale, but cache capacity is finite. When eviction rate exceeds refill rate, cache-miss storm hits the DB.',
            mitigation: 'Auto-scale web tier, add Redis replicas, implement request coalescing for duplicate keys, use CDN for most popular redirects.'
        },
        {
            id: 'kill-redis',
            label: '💀 Redis Down',
            icon: '💀',
            description: 'Your entire Redis cache cluster becomes unavailable.',
            whatFails: 'All URL lookups hit the database directly → DB connection pool exhausts → cascading timeout failures → all redirects fail.',
            why: 'For a 100:1 read-heavy system, the cache absorbs 99% of reads. Without it, the DB gets 100x its normal load instantly.',
            mitigation: 'Redis Sentinel for auto-failover, local in-memory LRU cache as L1, circuit breaker pattern to shed load, return cached 302s from CDN.'
        },
        {
            id: 'kill-db',
            label: '🗄️ Database Crash',
            icon: '🗄️',
            description: 'Primary database goes offline.',
            whatFails: 'New URL creation fails immediately. Reads continue from cache for cached URLs, but cache misses return 404.',
            why: 'Database is the source of truth. Cache is ephemeral. Without DB, new writes are impossible and cache misses are unrecoverable.',
            mitigation: 'Promote a read replica to primary, use write-ahead log for recovery, queue failed writes in Kafka for replay after recovery.'
        },
        {
            id: 'write-heavy',
            label: '📝 Write-Heavy Surge',
            icon: '📝',
            description: 'An API partner starts bulk-creating 10M URLs per hour.',
            whatFails: 'Key Generation Service runs out of pre-generated keys → DB write throughput maxes out → replication lag grows.',
            why: 'KGS generates keys in batches offline. Sudden write spikes exhaust the buffer faster than it can refill. DB replication lag means reads serve stale data.',
            mitigation: 'Rate-limit per API key, increase KGS batch size, use sharded write-ahead queues, implement backpressure signals.'
        },
        {
            id: 'remove-cdn',
            label: '🌐 CDN Removed',
            icon: '🌐',
            description: 'All CDN edge nodes are removed. Every request hits the origin.',
            whatFails: 'Global latency spikes from <50ms to 200-500ms. Origin bandwidth saturates. Users in distant regions experience timeouts.',
            why: 'CDN caches responses geographically close to users. Without it, every request traverses the full network path to origin servers.',
            mitigation: 'Multi-region deployment, anycast routing, aggressive browser caching with long TTL 301 redirects.'
        }
    ],
    'chat-system': [
        {
            id: 'traffic-spike',
            label: '🔥 New Years Eve Spike',
            icon: '🔥',
            description: 'Midnight on New Year\'s — everyone sends messages simultaneously.',
            whatFails: 'WebSocket servers hit connection limits → Pub/Sub broker overwhelmed → message delivery delays spike to 30s+.',
            why: 'Each WS server holds ~64K open TCP connections. Beyond that, new connections are refused. Pub/Sub throughput has an upper bound.',
            mitigation: 'Pre-scale WS fleet before known events, use Kafka instead of Redis Pub/Sub for durability, implement message batching and prioritization.'
        },
        {
            id: 'kill-redis',
            label: '💀 Pub/Sub Down',
            icon: '💀',
            description: 'Redis Pub/Sub broker goes offline.',
            whatFails: 'Messages between users on different chat servers stop being routed. Users on the same server can still chat, but cross-server delivery fails.',
            why: 'Pub/Sub is the routing backbone. WS Server 1 publishes to a channel, WS Server 2 subscribes. Without the broker, the bridge is broken.',
            mitigation: 'Fallback to direct server-to-server gRPC calls using service discovery, queue undelivered messages in persistent storage.'
        },
        {
            id: 'kill-db',
            label: '🗄️ Cassandra Down',
            icon: '🗄️',
            description: 'Cassandra cluster goes offline.',
            whatFails: 'Chat history disappears. New messages are delivered in real-time but not persisted. On reconnection, users see empty history.',
            why: 'Cassandra is the persistent store. Real-time delivery via WS/Pub/Sub doesn\'t depend on it, but durability does.',
            mitigation: 'Write to a local WAL on WS servers, replay to Cassandra on recovery. Use multi-DC replication with tuned consistency levels (CL=LOCAL_QUORUM).'
        },
        {
            id: 'write-heavy',
            label: '📝 Spam Bot Attack',
            icon: '📝',
            description: '100K bot accounts flood groups with spam messages.',
            whatFails: 'Write throughput to DB spikes, legitimate messages get delayed, notification system overwhelmed, storage costs spike.',
            why: 'Without rate limiting, every message is treated equally. Bots generate 1000x normal write volume.',
            mitigation: 'Per-user rate limiting with sliding window, ML-based spam detection, account age/reputation scoring, CAPTCHAs for new accounts.'
        }
    ],
    'netflix-streaming': [
        {
            id: 'traffic-spike',
            label: '🔥 Squid Game Season 2 Drop',
            icon: '🔥',
            description: 'The most anticipated show drops globally at midnight. 100M concurrent viewers.',
            whatFails: 'CDN edge caches haven\'t warmed yet → origin gets hammered → transcoding pipeline is fine (pre-done) but metadata service spikes.',
            why: 'Even with CDN, the first wave of requests causes cache misses at edge. Metadata (episode list, subtitles, DRM tokens) overloads the API.',
            mitigation: 'Pre-warm CDN caches 24h before drop, stagger global release times, use predictive scaling on metadata service.'
        },
        {
            id: 'remove-cdn',
            label: '🌐 CDN Removed',
            icon: '🌐',
            description: 'Remove all Open Connect appliances. Stream directly from S3.',
            whatFails: 'Streaming latency goes from <50ms to 2-5 seconds. Buffering events spike 1000x. ISP backbone congestion. 70% of users abandon.',
            why: 'Netflix OCAs serve 95% of bytes from inside ISPs. Without them, all video bytes traverse the public internet from S3 origin.',
            mitigation: 'Impossible to mitigate fully — this is WHY CDNs exist. Partial fix: multi-region S3 buckets + aggressive client-side buffering.'
        },
        {
            id: 'kill-db',
            label: '🗄️ Metadata DB Down',
            icon: '🗄️',
            description: 'Cassandra metadata cluster goes offline.',
            whatFails: 'Users can\'t browse, search, or get recommendations. Currently-playing streams continue (video chunks are on CDN). No new playback possible.',
            why: 'Metadata DB powers the control plane. The data plane (CDN) is independent. Split-brain: existing sessions work, new sessions fail.',
            mitigation: 'Client-side caching of last browsed content, read replicas in multiple DCs, graceful degradation showing cached homepage.'
        }
    ]
};

// ═══════════════════════════════════════════════════════════════════════════════
// 4. COST AWARENESS LAYER
// ═══════════════════════════════════════════════════════════════════════════════

export const COST_DATA = {
    'url-shortener': [
        { component: 'Redis Cache', spec: '3-node cluster, 64GB each', monthly: '$1,200', note: 'Elasticache r6g.2xlarge' },
        { component: 'PostgreSQL DB', spec: 'Primary + 2 replicas', monthly: '$2,400', note: 'RDS db.r6g.xlarge Multi-AZ' },
        { component: 'Load Balancer', spec: 'Application LB', monthly: '$150', note: 'AWS ALB + 10M requests' },
        { component: 'Web Servers', spec: '6x c6g.large', monthly: '$900', note: 'Auto-scaling group' },
        { component: 'Total Estimated', spec: 'Production setup', monthly: '$4,650/mo', note: '~$56K/year' },
    ],
    'chat-system': [
        { component: 'WebSocket Servers', spec: '20x c6g.2xlarge', monthly: '$8,000', note: '~1M concurrent connections' },
        { component: 'Redis Pub/Sub', spec: '5-node cluster', monthly: '$3,000', note: 'Elasticache r6g.xlarge' },
        { component: 'Cassandra Cluster', spec: '9-node, i3.2xlarge', monthly: '$15,000', note: '~50TB message storage' },
        { component: 'Kafka Cluster', spec: '6 brokers, m6g.xl', monthly: '$4,200', note: 'MSK for durable messaging' },
        { component: 'Total Estimated', spec: 'Production setup', monthly: '$30,200/mo', note: '~$362K/year' },
    ],
    'netflix-streaming': [
        { component: 'S3 Storage', spec: '100PB video files', monthly: '$2,300,000', note: 'S3 Standard' },
        { component: 'CDN (Open Connect)', spec: '15K custom servers', monthly: '$5,000,000', note: 'Netflix custom hardware' },
        { component: 'Transcoding', spec: 'GPU fleet', monthly: '$800,000', note: 'EC2 g5.xlarge spot fleet' },
        { component: 'Metadata (Cassandra)', spec: '500+ nodes global', monthly: '$1,200,000', note: 'Multi-DC deployment' },
        { component: 'Total Estimated', spec: 'Netflix scale', monthly: '$9.3M/mo', note: '~$112M/year' },
    ]
};

// ═══════════════════════════════════════════════════════════════════════════════
// 5. SCALING EVOLUTION STEPS
// ═══════════════════════════════════════════════════════════════════════════════

export const SCALING_STEPS = {
    'url-shortener': [
        {
            step: 1, title: 'Single Server',
            description: 'Everything on one machine: app + DB + cache. Works for <1K users.',
            mermaid: `graph TD
    User((User)) --> Server[Single Server]
    Server --> DB[(SQLite DB)]`,
        },
        {
            step: 2, title: 'Separate Database',
            description: 'Move the database to its own server. App and DB scale independently.',
            mermaid: `graph TD
    User((User)) --> Server[App Server]
    Server --> DB[(PostgreSQL)]`,
        },
        {
            step: 3, title: 'Add Caching',
            description: 'Add Redis to absorb read-heavy traffic. Cache hit ratio >95%.',
            mermaid: `graph TD
    User((User)) --> Server[App Server]
    Server --> Cache[(Redis)]
    Server --> DB[(PostgreSQL)]
    Cache -.-> Server`,
        },
        {
            step: 4, title: 'Load Balancer + Horizontal Scale',
            description: 'Multiple stateless app servers behind a load balancer.',
            mermaid: `graph TD
    User((User)) --> LB[Load Balancer]
    LB --> S1[Server 1]
    LB --> S2[Server 2]
    LB --> S3[Server 3]
    S1 --> Cache[(Redis)]
    S2 --> Cache
    S3 --> Cache
    S1 --> DB[(PostgreSQL)]
    S2 --> DB
    S3 --> DB`,
        },
        {
            step: 5, title: 'Database Replication',
            description: 'Add read replicas. Writes go to primary, reads distributed across replicas.',
            mermaid: `graph TD
    User((User)) --> LB[Load Balancer]
    LB --> S1[Server 1]
    LB --> S2[Server 2]
    S1 --> Cache[(Redis Cluster)]
    S2 --> Cache
    S1 -->|Write| Primary[(Primary DB)]
    S2 -->|Read| Replica1[(Replica 1)]
    S2 -->|Read| Replica2[(Replica 2)]
    Primary -.->|Replication| Replica1
    Primary -.->|Replication| Replica2`,
        },
        {
            step: 6, title: 'CDN + Global Distribution',
            description: 'CDN for static redirects, multi-region deployment, full production architecture.',
            mermaid: `graph TD
    User((User)) --> CDN[CDN Edge]
    CDN -->|Cache Miss| LB[Load Balancer]
    LB --> S1[Server 1]
    LB --> S2[Server n]
    S1 --> Cache[(Redis Cluster)]
    S2 --> Cache
    S1 --> Primary[(Primary DB)]
    Primary -.-> R1[(Replica)]
    Primary -.-> R2[(Replica)]
    KGS[Key Gen Service] --> KeyDB[(Key Pool)]
    S1 -->|Fetch Key| KeyDB`,
        }
    ],
    'chat-system': [
        {
            step: 1, title: 'Single Server + Polling',
            description: 'HTTP polling for messages. Simple but high latency and wasteful.',
            mermaid: `graph TD
    U1((User A)) -->|HTTP Poll| Server[Single Server]
    U2((User B)) -->|HTTP Poll| Server
    Server --> DB[(SQLite)]`,
        },
        {
            step: 2, title: 'WebSocket Upgrade',
            description: 'Replace polling with persistent WebSocket connections. Real-time delivery.',
            mermaid: `graph TD
    U1((User A)) <-->|WebSocket| Server[Chat Server]
    U2((User B)) <-->|WebSocket| Server
    Server --> DB[(PostgreSQL)]`,
        },
        {
            step: 3, title: 'Pub/Sub for Multi-Server',
            description: 'Users on different servers need message routing via a broker.',
            mermaid: `graph TD
    U1((User A)) <-->|WS| WS1[Chat Server 1]
    U2((User B)) <-->|WS| WS2[Chat Server 2]
    WS1 <--> Redis[(Redis Pub/Sub)]
    Redis <--> WS2
    WS1 --> DB[(Database)]
    WS2 --> DB`,
        },
        {
            step: 4, title: 'Cassandra + Kafka',
            description: 'Write-optimized NoSQL DB + durable event streaming for reliability.',
            mermaid: `graph TD
    U1((User A)) <-->|WS| WS1[Chat Server 1]
    U2((User B)) <-->|WS| WS2[Chat Server 2]
    WS1 --> Kafka[(Kafka)]
    WS2 --> Kafka
    Kafka --> WS1
    Kafka --> WS2
    Kafka --> DB[(Cassandra)]
    WS1 --> Presence[(Presence Service)]
    WS2 --> Presence`,
        }
    ],
    'netflix-streaming': [
        {
            step: 1, title: 'Simple File Server',
            description: 'Upload video file, serve directly from disk. Works for 10 users.',
            mermaid: `graph TD
    User((User)) --> Server[Web Server]
    Server --> Disk[(Local Disk)]`,
        },
        {
            step: 2, title: 'Object Storage + Transcoding',
            description: 'Move files to S3, add basic transcoding for multiple formats.',
            mermaid: `graph TD
    User((User)) --> API[API Server]
    API --> S3[(S3 Storage)]
    Upload[Upload Service] --> Transcoder[Transcoder]
    Transcoder --> S3`,
        },
        {
            step: 3, title: 'CDN for Global Delivery',
            description: 'CDN edge servers cache video chunks near users. Dramatic latency reduction.',
            mermaid: `graph TD
    User((User)) -->|Stream| CDN[CDN Edge]
    CDN -.->|Cache Miss| S3[(S3 Origin)]
    User -->|Browse| API[API Gateway]
    API --> Meta[(Metadata DB)]
    Upload[Upload] --> Trans[Transcoder Fleet]
    Trans --> S3`,
        },
        {
            step: 4, title: 'Full Netflix Architecture',
            description: 'Microservices, Open Connect inside ISPs, adaptive bitrate, recommendation engine.',
            mermaid: `graph TD
    User((User)) -->|Stream| OCA[Open Connect ISP]
    User -->|API| Gateway[API Gateway]
    Gateway --> Auth[Auth Service]
    Gateway --> Meta[Metadata Service]
    Gateway --> Rec[Recommendation Engine]
    Meta --> CassDB[(Cassandra)]
    OCA -.-> S3[(S3 Origin)]
    Upload[Studio Upload] --> Pipeline[Transcode Pipeline]
    Pipeline --> S3`,
        }
    ]
};

// ═══════════════════════════════════════════════════════════════════════════════
// 6. INTERVIEW SIMULATION STAGED QUESTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const INTERVIEW_STAGES = {
    'url-shortener': [
        { stage: 'Requirements', time: 120, question: 'What are the core functional and non-functional requirements?', hints: ['URL shortening & redirection', 'Custom aliases?', 'Analytics?', 'Expiration?', 'Read-heavy or write-heavy?'] },
        { stage: 'Scale Estimation', time: 90, question: 'How much traffic, storage, and bandwidth do we need?', hints: ['100M URLs/month', '10B redirects/month', '100:1 read ratio', '~500GB over 5 years'] },
        { stage: 'High-Level Design', time: 180, question: 'Draw the high-level system architecture.', hints: ['Client → LB → App Servers', 'Cache layer (Redis)', 'Database (SQL or NoSQL)', 'Key Generation'] },
        { stage: 'Data Model', time: 120, question: 'What does the database schema look like?', hints: ['URL_MAPPING: short_hash (PK), original_url, created_at, expiry', 'USER table optional', 'Index on short_hash for O(1) lookup'] },
        { stage: 'Deep Dive', time: 150, question: 'How do you generate unique short URLs without collisions?', hints: ['Base62 encoding', 'Pre-generated Key Service (KGS)', 'MD5/SHA truncation risks', 'Counter-based with ranges'] },
        { stage: 'Bottlenecks', time: 120, question: 'What are the main bottlenecks and how do you mitigate them?', hints: ['Cache stampede', 'DB write throughput', 'Hot keys', 'KGS single point of failure'] },
    ],
    'chat-system': [
        { stage: 'Requirements', time: 120, question: 'What kind of chat system? 1:1? Groups? What scale?', hints: ['1:1 + group messaging', 'Sent/delivered/read receipts', 'Online presence', '50M+ DAU'] },
        { stage: 'Scale Estimation', time: 90, question: 'Estimate messages per day, storage, connections.', hints: ['60B messages/day', '~15PB over 5 years', '50M concurrent WS connections'] },
        { stage: 'High-Level Design', time: 180, question: 'Draw the architecture for real-time messaging.', hints: ['WebSocket servers', 'Pub/Sub broker (Redis/Kafka)', 'Persistent storage (Cassandra)', 'Service Discovery'] },
        { stage: 'Data Model', time: 120, question: 'How do you model chat messages in Cassandra?', hints: ['Partition by chat_id', 'Cluster by timestamp', 'Denormalize for read speed', 'Separate table for group membership'] },
        { stage: 'Deep Dive', time: 150, question: 'How does the presence (online/offline) service work?', hints: ['Heartbeat mechanism', 'TTL in Redis KV', 'Background scanner for stale timestamps', 'Fan-out to friends list'] },
        { stage: 'Bottlenecks', time: 120, question: 'How do you handle the fan-out problem for celebrity messages?', hints: ['Push for small groups', 'Pull for large fan-out', 'Hybrid approach', 'Lazy loading for inactive members'] },
    ],
    'netflix-streaming': [
        { stage: 'Requirements', time: 120, question: 'Is this upload + stream or stream-only? Live or on-demand?', hints: ['On-demand streaming', 'Multi-device support', 'Adaptive bitrate', '200M+ subscribers'] },
        { stage: 'Scale Estimation', time: 90, question: 'Estimate bandwidth, storage, and concurrent viewers.', hints: ['100PB content', '~15Tbps peak', '~200M concurrent', '5K new titles/year'] },
        { stage: 'High-Level Design', time: 180, question: 'Separate the control plane from the data plane.', hints: ['Control: API Gateway → Microservices → DB', 'Data: CDN (Open Connect) → S3 origin', 'Transcoding pipeline'] },
        { stage: 'Data Model', time: 120, question: 'How do you model video metadata and user viewing history?', hints: ['Videos table: id, title, genres, segments', 'History: user_id + video_id + progress', 'Cassandra for write-heavy history'] },
        { stage: 'Deep Dive', time: 150, question: 'How does adaptive bitrate streaming (HLS/DASH) work?', hints: ['Video split into 2-10s chunks', 'Each chunk encoded at multiple bitrates', 'Client measures bandwidth and switches', 'Manifest file lists available qualities'] },
        { stage: 'Bottlenecks', time: 120, question: 'How do you handle a thundering herd when a popular show drops?', hints: ['Pre-warm CDN caches', 'Stagger global releases', 'Request coalescing', 'Predictive auto-scaling'] },
    ]
};

// ═══════════════════════════════════════════════════════════════════════════════
// 7. SCORING RUBRIC
// ═══════════════════════════════════════════════════════════════════════════════

export const SCORING_CATEGORIES = [
    { id: 'requirements', label: '📋 Requirement Clarity', weight: 15, description: 'Did you clarify functional and non-functional requirements?' },
    { id: 'estimation', label: '📐 Scale Estimation', weight: 15, description: 'Did you estimate QPS, storage, bandwidth?' },
    { id: 'hld', label: '🏗️ High-Level Design', weight: 20, description: 'Is the architecture well-structured with proper separation?' },
    { id: 'dataModel', label: '🗂️ Data Modeling', weight: 15, description: 'Is the schema appropriate for the access patterns?' },
    { id: 'scalability', label: '⚡ Scalability', weight: 15, description: 'Did you address horizontal scaling, caching, sharding?' },
    { id: 'faultTolerance', label: '🛡️ Fault Tolerance', weight: 10, description: 'Did you consider failures, replication, circuit breakers?' },
    { id: 'tradeoffs', label: '⚖️ Trade-off Awareness', weight: 10, description: 'Did you discuss pros and cons of your choices?' },
];

// Default data for designs that don't have specific entries
export const getRequirements = (designId) => REQUIREMENTS[designId] || {
    functional: ['Core feature 1', 'Core feature 2', 'Core feature 3'],
    nonFunctional: ['High availability', 'Low latency', 'Scalability'],
    scale: { reads: 'TBD', writes: 'TBD', ratio: 'TBD', storage: 'TBD', bandwidth: 'TBD' }
};

export const getCurveballs = (designId) => CURVEBALL_QUESTIONS[designId] || [
    { q: 'How do you handle a single point of failure?', hint: 'Redundancy, failover, replication' },
    { q: 'How do you scale writes?', hint: 'Sharding, partitioning, async writes' },
    { q: 'How do you reduce p99 latency?', hint: 'Caching, CDN, connection pooling, read replicas' },
];

export const getBottleneckScenarios = (designId) => BOTTLENECK_SCENARIOS[designId] || [];
export const getCostData = (designId) => COST_DATA[designId] || [];
export const getScalingSteps = (designId) => SCALING_STEPS[designId] || [];
export const getInterviewStages = (designId) => INTERVIEW_STAGES[designId] || [];

export const PLAYGROUND_LEVELS = {
    'url-shortener': [
        {
            level: 1,
            title: "Level 1: Single Server",
            description: "Establish a basic setup. Connect the Client directly to the Single Server, which reads and writes to a SQLite DB.",
            components: ["Client", "Single Server", "SQLite DB"],
            required_connections: [
                { from: "Client", to: "Single Server" },
                { from: "Single Server", to: "SQLite DB" }
            ]
        },
        {
            level: 2,
            title: "Level 2: Separate Database",
            description: "Decouple the application layer from storage. Connect Client to the App Server, and App Server to PostgreSQL.",
            components: ["Client", "App Server", "PostgreSQL"],
            required_connections: [
                { from: "Client", to: "App Server" },
                { from: "App Server", to: "PostgreSQL" }
            ]
        },
        {
            level: 3,
            title: "Level 3: Add Caching",
            description: "Add a Redis Cache to absorb read traffic. Connect Client to App Server, and link App Server to both Redis Cache and PostgreSQL.",
            components: ["Client", "App Server", "Redis Cache", "PostgreSQL"],
            required_connections: [
                { from: "Client", to: "App Server" },
                { from: "App Server", to: "Redis Cache" },
                { from: "App Server", to: "PostgreSQL" }
            ]
        },
        {
            level: 4,
            title: "Level 4: High Availability & Replication (Tough)",
            description: "Add a Load Balancer to distribute traffic between App Server 1 and App Server 2. Replicate PostgreSQL to Read Replica. Redis Cache remains.",
            components: ["Client", "Load Balancer", "App Server 1", "App Server 2", "Redis Cache", "Primary DB", "Read Replica"],
            required_connections: [
                { from: "Client", to: "Load Balancer" },
                { from: "Load Balancer", to: "App Server 1" },
                { from: "Load Balancer", to: "App Server 2" },
                { from: "App Server 1", to: "Redis Cache" },
                { from: "App Server 2", to: "Redis Cache" },
                { from: "App Server 1", to: "Primary DB" },
                { from: "App Server 2", to: "Primary DB" },
                { from: "Primary DB", to: "Read Replica" }
            ]
        },
        {
            level: 5,
            title: "Level 5: Global Scale with CDN & Key Generation (Very Tough)",
            description: "Scale globally and pre-generate keys. Connect Client to DNS Router. Link DNS Router to CDN Edge (for assets) and Load Balancer (for shortening). Connect Load Balancer to App Server. Connect App Server to Redis Cache, Primary DB, and Key Gen Service.",
            components: ["Client", "DNS Router", "CDN Edge", "Load Balancer", "App Server 1", "App Server 2", "Redis Cache", "Primary DB", "Read Replica", "Key Gen Service"],
            required_connections: [
                { from: "Client", to: "DNS Router" },
                { from: "DNS Router", to: "CDN Edge" },
                { from: "DNS Router", to: "Load Balancer" },
                { from: "Load Balancer", to: "App Server 1" },
                { from: "Load Balancer", to: "App Server 2" },
                { from: "App Server 1", to: "Redis Cache" },
                { from: "App Server 2", to: "Redis Cache" },
                { from: "App Server 1", to: "Key Gen Service" },
                { from: "App Server 2", to: "Key Gen Service" },
                { from: "App Server 1", to: "Primary DB" },
                { from: "App Server 2", to: "Primary DB" },
                { from: "Primary DB", to: "Read Replica" }
            ]
        }
    ],
    'chat-system': [
        {
            level: 1,
            title: "Level 1: Single Server Polling",
            description: "Establish HTTP polling. Connect Client A and Client B to a Single Server, which stores messages in a SQLite DB.",
            components: ["Client A", "Client B", "Single Server", "SQLite DB"],
            required_connections: [
                { from: "Client A", to: "Single Server" },
                { from: "Client B", to: "Single Server" },
                { from: "Single Server", to: "SQLite DB" }
            ]
        },
        {
            level: 2,
            title: "Level 2: Real-time WebSockets",
            description: "Enable persistent WebSockets. Establish bi-directional connections from both Client A and Client B to the Chat Server, and link Chat Server to PostgreSQL.",
            components: ["Client A", "Client B", "Chat Server", "PostgreSQL"],
            required_connections: [
                { from: "Client A", to: "Chat Server" },
                { from: "Client B", to: "Chat Server" },
                { from: "Chat Server", to: "PostgreSQL" }
            ]
        },
        {
            level: 3,
            title: "Level 3: Message Broker Routing",
            description: "Scale to multiple servers. Connect Client A to Chat Server 1 and Client B to Chat Server 2. Link both chat servers to Redis Pub/Sub to route messages between them, and link both to a shared PostgreSQL DB.",
            components: ["Client A", "Client B", "Chat Server 1", "Chat Server 2", "Redis Pub/Sub", "PostgreSQL DB"],
            required_connections: [
                { from: "Client A", to: "Chat Server 1" },
                { from: "Client B", to: "Chat Server 2" },
                { from: "Chat Server 1", to: "Redis Pub/Sub" },
                { from: "Chat Server 2", to: "Redis Pub/Sub" },
                { from: "Chat Server 1", to: "PostgreSQL DB" },
                { from: "Chat Server 2", to: "PostgreSQL DB" }
            ]
        },
        {
            level: 4,
            title: "Level 4: High Availability with Event Bus & Cassandra (Tough)",
            description: "Handle massive message streams. Connect Client A to Chat Server 1 and Client B to Chat Server 2. Link both servers to a Kafka Broker, which writes asynchronously to Cassandra DB. Link both servers to Presence Service.",
            components: ["Client A", "Client B", "Chat Server 1", "Chat Server 2", "Kafka Broker", "Cassandra DB", "Presence Service"],
            required_connections: [
                { from: "Client A", to: "Chat Server 1" },
                { from: "Client B", to: "Chat Server 2" },
                { from: "Chat Server 1", to: "Kafka Broker" },
                { from: "Chat Server 2", to: "Kafka Broker" },
                { from: "Kafka Broker", to: "Cassandra DB" },
                { from: "Chat Server 1", to: "Presence Service" },
                { from: "Chat Server 2", to: "Presence Service" }
            ]
        },
        {
            level: 5,
            title: "Level 5: Global Deployment with Multi-Region Failover (Very Tough)",
            description: "Deploy globally. Connect Client A & B to Geo-DNS. Geo-DNS routes Client A to Region A Gateway, and Client B to Region B Gateway. Connect Region A Gateway to WS Region A, and Region B Gateway to WS Region B. Connect WS Region A to DB Region A, and WS Region B to DB Region B. Establish a bidirectional Sync Connection between DB Region A and DB Region B.",
            components: ["Client A", "Client B", "Geo-DNS", "Region A Gateway", "Region B Gateway", "WS Region A", "WS Region B", "DB Region A", "DB Region B"],
            required_connections: [
                { from: "Client A", to: "Geo-DNS" },
                { from: "Client B", to: "Geo-DNS" },
                { from: "Geo-DNS", to: "Region A Gateway" },
                { from: "Geo-DNS", to: "Region B Gateway" },
                { from: "Region A Gateway", to: "WS Region A" },
                { from: "Region B Gateway", to: "WS Region B" },
                { from: "WS Region A", to: "DB Region A" },
                { from: "WS Region B", to: "DB Region B" },
                { from: "DB Region A", to: "DB Region B" },
                { from: "DB Region B", to: "DB Region A" }
            ]
        }
    ],
    'netflix-streaming': [
        {
            level: 1,
            title: "Level 1: Simple File Server",
            description: "Serve videos from a local disk. Connect the Client to the Web Server, which reads from the Local Disk.",
            components: ["Client", "Web Server", "Local Disk"],
            required_connections: [
                { from: "Client", to: "Web Server" },
                { from: "Web Server", to: "Local Disk" }
            ]
        },
        {
            level: 2,
            title: "Level 2: S3 Storage + Transcoding",
            description: "Move files to S3 blob storage and add transcoding. Connect Client to API Server. Link API Server to AWS S3. Connect Upload service to Transcoder, and Transcoder to AWS S3.",
            components: ["Client", "API Server", "Upload Service", "Transcoder", "AWS S3"],
            required_connections: [
                { from: "Client", to: "API Server" },
                { from: "API Server", to: "AWS S3" },
                { from: "Upload Service", to: "Transcoder" },
                { from: "Transcoder", to: "AWS S3" }
            ]
        },
        {
            level: 3,
            title: "Level 3: CDN + Metadata Cache",
            description: "Add CDN for fast streaming and cache metadata. Connect Client to CDN for video streams, and Client to API Server for browsing. Link CDN to AWS S3. Link API Server to Redis Cache and PostgreSQL.",
            components: ["Client", "CDN Edge", "API Server", "AWS S3", "Redis Cache", "PostgreSQL DB"],
            required_connections: [
                { from: "Client", to: "CDN Edge" },
                { from: "CDN Edge", to: "AWS S3" },
                { from: "Client", to: "API Server" },
                { from: "API Server", to: "Redis Cache" },
                { from: "API Server", to: "PostgreSQL DB" }
            ]
        },
        {
            level: 4,
            title: "Level 4: Resilient Control Plane & Playback Queue (Tough)",
            description: "Build control microservices. Connect Client to API Gateway. Route API Gateway to Recommendation, Auth, and Metadata Services. Connect Metadata Service to Cassandra DB. Connect Client to CDN Edge for streaming, and CDN Edge to Kafka Queue for metrics.",
            components: ["Client", "API Gateway", "Auth Service", "Metadata Service", "Cassandra DB", "Recommendation Service", "CDN Edge", "Kafka Queue"],
            required_connections: [
                { from: "Client", to: "API Gateway" },
                { from: "API Gateway", to: "Auth Service" },
                { from: "API Gateway", to: "Metadata Service" },
                { from: "API Gateway", to: "Recommendation Service" },
                { from: "Metadata Service", to: "Cassandra DB" },
                { from: "Client", to: "CDN Edge" },
                { from: "CDN Edge", to: "Kafka Queue" }
            ]
        },
        {
            level: 5,
            title: "Level 5: Global Edge Streaming & Geo-Redundancy (Very Tough)",
            description: "Implement Open Connect ISP nodes. Connect Client to Geo-DNS. Route Geo-DNS to ISP Edge OCA (for hit) and Cloud Load Balancer (for miss). Connect Load Balancer to Web Server Region A & B. Connect Web Servers to AWS S3 and Cassandra Global DB. Connect ISP Edge OCA to AWS S3. Primary S3 replicates to Backup S3.",
            components: ["Client", "Geo-DNS", "ISP Edge OCA", "Cloud Load Balancer", "Web Server Region A", "Web Server Region B", "Cassandra Global DB", "AWS S3", "Backup S3"],
            required_connections: [
                { from: "Client", to: "Geo-DNS" },
                { from: "Geo-DNS", to: "ISP Edge OCA" },
                { from: "Geo-DNS", to: "Cloud Load Balancer" },
                { from: "Cloud Load Balancer", to: "Web Server Region A" },
                { from: "Cloud Load Balancer", to: "Web Server Region B" },
                { from: "Web Server Region A", to: "Cassandra Global DB" },
                { from: "Web Server Region B", to: "Cassandra Global DB" },
                { from: "Web Server Region A", to: "AWS S3" },
                { from: "Web Server Region B", to: "AWS S3" },
                { from: "ISP Edge OCA", to: "AWS S3" },
                { from: "AWS S3", to: "Backup S3" }
            ]
        }
    ]
};

export const getPlaygroundLevels = (designId) => PLAYGROUND_LEVELS[designId] || [];

