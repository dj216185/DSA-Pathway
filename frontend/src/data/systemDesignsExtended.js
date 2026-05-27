// ═══════════════════════════════════════════════════════════════════════════════
// 10 New System Design Case Studies
// All static data — zero API calls needed.
// ═══════════════════════════════════════════════════════════════════════════════

export const extendedSystemDesigns = [
    // ────────────────── 1. Twitter / Social Feed ──────────────────
    {
        id: 'twitter-feed',
        title: 'Twitter / Social Feed',
        difficulty: 'Hard',
        description: 'Design a social media feed with millions of users posting tweets, following others, and viewing a personalized timeline. Key challenge: the fan-out problem.',
        tags: ['Fan-out', 'Timeline', 'Pub/Sub', 'Caching'],
        architecture: [
            {
                id: 'hld',
                name: 'High-Level Design (HLD)',
                description: 'Separate the write path (posting) from the read path (timeline). Use fan-out-on-write for normal users and fan-out-on-read for celebrities.',
                mermaid: `graph TD
    User((User)) -->|Post/Read| LB[Load Balancer]
    LB --> WriteAPI[Write Service]
    LB --> ReadAPI[Read Service]
    WriteAPI --> Fanout[Fan-out Service]
    Fanout --> Cache[(Redis Timeline Cache)]
    Fanout --> MQ[(Kafka)]
    ReadAPI --> Cache
    ReadAPI --> DB[(Tweet DB)]
    MQ --> Search[Search Indexer]
    MQ --> Notify[Notification Service]`,
                explanations: {
                    'User': { title: 'Client App', text: 'Mobile or web client. Posts tweets and reads the home timeline.' },
                    'LB': { title: 'Load Balancer', text: 'Routes requests to appropriate microservices — write vs read path.' },
                    'WriteAPI': { title: 'Write Service', text: 'Handles tweet creation. Validates content, stores in DB, and triggers fan-out.' },
                    'ReadAPI': { title: 'Read Service', text: 'Serves the home timeline. Reads from pre-computed cache for speed.' },
                    'Fanout': { title: 'Fan-out Service', text: 'Pushes new tweets into followers\' timeline caches. Skips fan-out for celebrity accounts (>100K followers).' },
                    'Cache': { title: 'Redis Timeline Cache', text: 'Pre-computed home timelines stored as sorted sets. Each user has a list of tweet IDs ordered by time.' },
                    'MQ': { title: 'Kafka Event Bus', text: 'Decouples write processing from downstream consumers (search indexing, notifications, analytics).' },
                    'DB': { title: 'Tweet Database', text: 'Stores raw tweets. Partitioned by user_id for write locality. Read replicas for the read path.' },
                    'Search': { title: 'Search Indexer', text: 'Elasticsearch consumer that indexes tweets for full-text search.' },
                    'Notify': { title: 'Notification Service', text: 'Sends push notifications for mentions, replies, and followed user activity.' }
                }
            },
            {
                id: 'lld-db',
                name: 'Database Schema (LLD)',
                description: 'Core tables: tweets, users, followers. Denormalized timeline cache in Redis.',
                mermaid: `erDiagram
    TWEET {
        bigint tweet_id PK
        int user_id FK
        text content
        timestamp created_at
        int like_count
        int retweet_count
    }
    USER {
        int user_id PK
        string username
        string display_name
        int follower_count
        boolean is_celebrity
    }
    FOLLOW {
        int follower_id FK
        int followee_id FK
        timestamp followed_at
    }
    USER ||--o{ TWEET : posts
    USER ||--o{ FOLLOW : follows`,
                explanations: {
                    'TWEET': { title: 'Tweet Table', text: 'Partitioned by user_id. Stores raw tweet data. Counters (likes, retweets) may use a separate counter table for atomicity.' },
                    'USER': { title: 'User Table', text: 'is_celebrity flag determines fan-out strategy (push vs pull). follower_count is denormalized for fast access.' },
                    'FOLLOW': { title: 'Follow Graph', text: 'Stores the social graph. Used by fan-out service to determine whose timeline cache to update on new tweets.' }
                }
            }
        ]
    },

    // ────────────────── 2. Uber / Ride Sharing ──────────────────
    {
        id: 'uber-ridesharing',
        title: 'Uber / Ride-Sharing Platform',
        difficulty: 'Hard',
        description: 'Design a ride-sharing service that matches riders with nearby drivers in real-time, tracks live locations, calculates ETAs, and handles surge pricing.',
        tags: ['Geospatial', 'Real-Time', 'Matching', 'WebSockets'],
        architecture: [
            {
                id: 'hld',
                name: 'High-Level Architecture (HLD)',
                description: 'Location updates via persistent connections, geospatial matching engine, trip management, and pricing service.',
                mermaid: `graph TD
    Rider((Rider App)) -->|Request Ride| API[API Gateway]
    Driver((Driver App)) -->|Location Updates| LocService[Location Service]
    API --> Matching[Matching Engine]
    Matching --> LocService
    Matching --> PriceSrv[Pricing Service]
    LocService --> GeoDB[(Geospatial DB / Redis)]
    API --> TripSrv[Trip Service]
    TripSrv --> TripDB[(Trip Database)]
    Driver <-->|WebSocket| LocService
    API --> PaySrv[Payment Service]`,
                explanations: {
                    'Rider': { title: 'Rider Application', text: 'Sends ride requests with pickup/dropoff locations. Receives driver ETA and live tracking.' },
                    'Driver': { title: 'Driver Application', text: 'Sends GPS location every 3-5 seconds via WebSocket. Receives ride match notifications.' },
                    'API': { title: 'API Gateway', text: 'Entry point for rider-initiated actions: request ride, cancel, rate driver. Rate-limited per user.' },
                    'Matching': { title: 'Matching Engine', text: 'Core algorithm: finds available drivers within radius using geospatial queries, ranks by ETA, and broadcasts offers.' },
                    'LocService': { title: 'Location Service', text: 'Ingests millions of driver location updates/sec. Stores in geospatial index (Geohash or S2 cells).' },
                    'GeoDB': { title: 'Geospatial DB (Redis)', text: 'Redis with GEOADD/GEORADIUS commands for O(log N) proximity queries. Partitioned by city/region.' },
                    'TripSrv': { title: 'Trip Service', text: 'Manages trip lifecycle: requested → matched → in-progress → completed. Stores trip history.' },
                    'TripDB': { title: 'Trip Database', text: 'PostgreSQL for transactional trip data. Includes route, fare, timestamps, ratings.' },
                    'PriceSrv': { title: 'Pricing Service', text: 'Dynamic pricing: base fare + distance + time + surge multiplier (based on demand/supply ratio in a geohash cell).' },
                    'PaySrv': { title: 'Payment Service', text: 'Handles fare calculation, payment processing, driver payouts. Integrates with Stripe/PayPal.' }
                }
            },
            {
                id: 'lld-matching',
                name: 'Driver Matching Algorithm (LLD)',
                description: 'The sequence of finding and assigning the closest available driver to a rider request.',
                mermaid: `sequenceDiagram
    participant Rider
    participant API
    participant Matching
    participant LocationDB
    participant Driver

    Rider->>API: Request Ride (pickup, dropoff)
    API->>Matching: Find Driver
    Matching->>LocationDB: GEORADIUS pickup 5km
    LocationDB-->>Matching: Available drivers list
    Matching->>Matching: Rank by ETA + rating
    Matching->>Driver: Ride Offer (15s timeout)
    
    alt Driver Accepts
        Driver-->>Matching: Accept
        Matching-->>API: Match confirmed
        API-->>Rider: Driver assigned + ETA
    else Driver Declines / Timeout
        Matching->>Matching: Try next driver
    end`,
                explanations: {
                    'Rider': { title: 'Rider', text: 'Initiates the ride request with pickup and dropoff coordinates.' },
                    'API': { title: 'API Gateway', text: 'Validates the request and forwards to the matching engine.' },
                    'Matching': { title: 'Matching Engine', text: 'Queries nearby drivers, ranks them, and sends offers one-by-one with timeouts.' },
                    'LocationDB': { title: 'Geospatial Index', text: 'Redis GEORADIUS returns all drivers within the specified radius, sorted by distance.' },
                    'Driver': { title: 'Driver App', text: 'Receives the ride offer with a 15-second countdown. Can accept or decline.' }
                }
            }
        ]
    },

    // ────────────────── 3. Rate Limiter ──────────────────
    {
        id: 'rate-limiter',
        title: 'Distributed Rate Limiter',
        difficulty: 'Medium',
        description: 'Design a rate limiter that throttles API requests per user/IP across a distributed system. Core to API gateways and DDoS protection.',
        tags: ['Distributed Systems', 'Redis', 'Algorithms', 'API Gateway'],
        architecture: [
            {
                id: 'hld',
                name: 'High-Level Design (HLD)',
                description: 'Rate limiter sits between the client and the API servers. Uses a centralized Redis store for counter state, with local approximate counters as fallback.',
                mermaid: `graph TD
    Client((Client)) --> LB[Load Balancer]
    LB --> RL[Rate Limiter Middleware]
    RL -->|Check Counter| Redis[(Redis Counter Store)]
    RL -->|Pass| API[API Server]
    RL -->|Reject 429| Client
    API --> DB[(Database)]
    Rules[(Rules Config DB)] -.-> RL`,
                explanations: {
                    'Client': { title: 'Client', text: 'Any API consumer. Identified by API key, user ID, or IP address.' },
                    'LB': { title: 'Load Balancer', text: 'Distributes traffic but does NOT enforce rate limits. That\'s the middleware\'s job.' },
                    'RL': { title: 'Rate Limiter Middleware', text: 'Intercepts every request. Checks the counter in Redis. If under limit, passes through. If over, returns HTTP 429.' },
                    'Redis': { title: 'Redis Counter Store', text: 'Stores per-user request counts with TTL. Supports atomic INCR + EXPIRE. Sub-millisecond latency.' },
                    'API': { title: 'API Server', text: 'Only receives requests that passed rate limiting. Processes normally.' },
                    'Rules': { title: 'Rules Configuration', text: 'Defines limits per endpoint: e.g., /api/search → 100 req/min, /api/post → 10 req/min. Hot-reloadable.' }
                }
            },
            {
                id: 'lld-algorithms',
                name: 'Rate Limiting Algorithms (LLD)',
                description: 'Four common algorithms and when to use each one.',
                mermaid: `graph LR
    subgraph Algorithms
        A[Token Bucket] --- B[Leaky Bucket]
        C[Fixed Window] --- D[Sliding Window Log]
    end
    
    A -->|Best for| Burst[Bursty traffic allowed]
    B -->|Best for| Smooth[Smooth constant rate]
    C -->|Best for| Simple[Simple implementation]
    D -->|Best for| Precise[Precise rate limiting]`,
                explanations: {
                    'A': { title: 'Token Bucket', text: 'Tokens added at fixed rate. Each request consumes a token. Allows bursts up to bucket capacity. Used by AWS and Stripe.' },
                    'B': { title: 'Leaky Bucket', text: 'Requests enter a queue (bucket) and are processed at a fixed rate. Smooths out bursts. Used for traffic shaping.' },
                    'C': { title: 'Fixed Window Counter', text: 'Count requests in fixed time windows (e.g., per minute). Simple but has boundary spike issue.' },
                    'D': { title: 'Sliding Window Log', text: 'Tracks timestamp of each request. Most accurate but memory-heavy. Use for critical APIs.' }
                }
            }
        ]
    },

    // ────────────────── 4. Distributed Cache ──────────────────
    {
        id: 'distributed-cache',
        title: 'Distributed Cache (Redis/Memcached)',
        difficulty: 'Medium',
        description: 'Design a distributed in-memory cache that handles millions of reads/sec with consistent hashing, eviction policies, and cache invalidation strategies.',
        tags: ['Caching', 'Consistent Hashing', 'Eviction', 'Distributed Systems'],
        architecture: [
            {
                id: 'hld',
                name: 'Cache Architecture (HLD)',
                description: 'Clients route to the correct cache shard using consistent hashing. Each shard holds a portion of the keyspace.',
                mermaid: `graph TD
    App1[App Server 1] --> Router[Cache Router / Client Lib]
    App2[App Server 2] --> Router
    Router -->|Hash Key| Shard1[(Cache Shard 1)]
    Router -->|Hash Key| Shard2[(Cache Shard 2)]
    Router -->|Hash Key| Shard3[(Cache Shard 3)]
    Shard1 -.->|Replication| Replica1[(Replica 1)]
    Shard2 -.->|Replication| Replica2[(Replica 2)]
    App1 --> DB[(Source of Truth DB)]`,
                explanations: {
                    'App1': { title: 'Application Server', text: 'First checks cache. On cache miss, fetches from DB and populates cache (cache-aside pattern).' },
                    'Router': { title: 'Cache Router', text: 'Uses consistent hashing to determine which shard a key belongs to. Handles node addition/removal with minimal key redistribution.' },
                    'Shard1': { title: 'Cache Shard', text: 'In-memory key-value store holding a portion of the total keyspace. Uses LRU eviction when memory is full.' },
                    'Replica1': { title: 'Shard Replica', text: 'Async replicated copy for high availability. Promoted to primary on node failure.' },
                    'DB': { title: 'Source of Truth', text: 'The persistent database. Cache is a performance layer in front of it.' }
                }
            }
        ]
    },

    // ────────────────── 5. Notification System ──────────────────
    {
        id: 'notification-system',
        title: 'Notification System',
        difficulty: 'Medium',
        description: 'Design a multi-channel notification system supporting push notifications, SMS, email, and in-app alerts at scale with delivery guarantees.',
        tags: ['Pub/Sub', 'Queue', 'Multi-Channel', 'Delivery Guarantee'],
        architecture: [
            {
                id: 'hld',
                name: 'High-Level Design (HLD)',
                description: 'Event-driven architecture with a central queue that fans out to channel-specific workers.',
                mermaid: `graph TD
    Trigger[Trigger Service] -->|Event| Queue[(Kafka Queue)]
    Queue --> Router[Notification Router]
    Router --> PushWorker[Push Worker]
    Router --> EmailWorker[Email Worker]
    Router --> SMSWorker[SMS Worker]
    PushWorker --> APNS[Apple APNS]
    PushWorker --> FCM[Google FCM]
    EmailWorker --> SES[AWS SES]
    SMSWorker --> Twilio[Twilio API]
    Router --> PrefsDB[(User Preferences DB)]
    Queue --> DLQ[(Dead Letter Queue)]`,
                explanations: {
                    'Trigger': { title: 'Trigger Service', text: 'Any service can emit notification events: new follower, order shipped, payment received, etc.' },
                    'Queue': { title: 'Kafka Queue', text: 'Durable event stream. Ensures no notification is lost even if workers are temporarily down.' },
                    'Router': { title: 'Notification Router', text: 'Reads user preferences to determine which channels (push, email, SMS) to use. Handles deduplication.' },
                    'PushWorker': { title: 'Push Notification Worker', text: 'Sends to Apple (APNS) and Google (FCM) push services. Handles device token management.' },
                    'EmailWorker': { title: 'Email Worker', text: 'Renders email templates and sends via AWS SES or SendGrid.' },
                    'SMSWorker': { title: 'SMS Worker', text: 'Sends SMS via Twilio. Rate-limited due to cost.' },
                    'PrefsDB': { title: 'User Preferences', text: 'Stores per-user notification settings: channels enabled, quiet hours, frequency limits.' },
                    'DLQ': { title: 'Dead Letter Queue', text: 'Failed notifications land here for retry or manual investigation. Prevents message loss.' }
                }
            }
        ]
    },

    // ────────────────── 6. Search Engine ──────────────────
    {
        id: 'search-engine',
        title: 'Search Engine (Google-lite)',
        difficulty: 'Hard',
        description: 'Design a web-scale search engine with crawling, indexing, ranking, and query serving. Covers inverted indexes, PageRank, and distributed crawling.',
        tags: ['Inverted Index', 'Crawling', 'Ranking', 'MapReduce'],
        architecture: [
            {
                id: 'hld',
                name: 'Search Engine Architecture (HLD)',
                description: 'Three main pipelines: crawling (discover pages), indexing (build inverted index), and serving (answer queries).',
                mermaid: `graph TD
    User((User)) -->|Query| Frontend[Query Frontend]
    Frontend --> QuerySrv[Query Service]
    QuerySrv --> Index[(Inverted Index Shards)]
    QuerySrv --> Ranker[Ranking Service]
    Ranker --> PageRank[(PageRank Scores)]
    
    subgraph Offline Pipeline
        Crawler[Web Crawler] --> URLFrontier[(URL Frontier Queue)]
        Crawler --> DocStore[(Document Store)]
        Indexer[Indexer] --> Index
        DocStore --> Indexer
    end`,
                explanations: {
                    'User': { title: 'Search User', text: 'Enters a query like "how to design a URL shortener". Expects ranked results in <200ms.' },
                    'Frontend': { title: 'Query Frontend', text: 'Handles autocomplete, spell correction, query expansion. Parses the query into tokens.' },
                    'QuerySrv': { title: 'Query Service', text: 'Looks up tokens in the inverted index to find matching documents. Aggregates results from multiple shards.' },
                    'Index': { title: 'Inverted Index', text: 'Maps each word to a sorted list of document IDs that contain it. Sharded by term hash for parallelism.' },
                    'Ranker': { title: 'Ranking Service', text: 'Scores results using TF-IDF, PageRank, freshness, and user signals. Returns top-K results.' },
                    'PageRank': { title: 'PageRank Scores', text: 'Pre-computed importance scores for every page. Based on the link graph of the web.' },
                    'Crawler': { title: 'Web Crawler', text: 'BFS traversal of the web. Respects robots.txt. Politeness delay per domain. Distributed across thousands of workers.' },
                    'URLFrontier': { title: 'URL Frontier', text: 'Priority queue of URLs to crawl. Prioritizes by page importance and freshness.' },
                    'DocStore': { title: 'Document Store', text: 'Raw HTML content of crawled pages. Used by the indexer to extract text and links.' },
                    'Indexer': { title: 'Indexer', text: 'Tokenizes documents, builds the inverted index, extracts link graph for PageRank computation.' }
                }
            }
        ]
    },

    // ────────────────── 7. API Gateway ──────────────────
    {
        id: 'api-gateway',
        title: 'API Gateway',
        difficulty: 'Medium',
        description: 'Design an API Gateway that handles routing, authentication, rate limiting, load balancing, and request transformation for a microservices architecture.',
        tags: ['Microservices', 'Routing', 'Auth', 'Rate Limiting'],
        architecture: [
            {
                id: 'hld',
                name: 'Gateway Architecture (HLD)',
                description: 'Single entry point for all clients. Chains middleware for auth, rate limiting, and routing before forwarding to backend services.',
                mermaid: `graph TD
    Mobile((Mobile)) --> GW[API Gateway]
    Web((Web)) --> GW
    Partner((Partner API)) --> GW
    
    GW --> Auth[Auth Middleware]
    Auth --> RateLimit[Rate Limiter]
    RateLimit --> Router[Route Resolver]
    
    Router --> UserSrv[User Service]
    Router --> OrderSrv[Order Service]
    Router --> PaySrv[Payment Service]
    Router --> SearchSrv[Search Service]
    
    GW --> Cache[(Response Cache)]
    GW --> Logs[(Logging / Metrics)]`,
                explanations: {
                    'Mobile': { title: 'Mobile Client', text: 'iOS/Android app. May use a different API contract (BFF pattern) than web clients.' },
                    'Web': { title: 'Web Client', text: 'Browser-based SPA. Uses REST or GraphQL endpoints.' },
                    'Partner': { title: 'Partner API', text: 'Third-party integrations using API keys with specific rate limits and permissions.' },
                    'GW': { title: 'API Gateway', text: 'Central proxy. Handles SSL termination, request/response transformation, and protocol translation.' },
                    'Auth': { title: 'Auth Middleware', text: 'Validates JWT tokens, checks permissions, enriches request with user context.' },
                    'RateLimit': { title: 'Rate Limiter', text: 'Per-user and per-endpoint throttling. Uses token bucket algorithm backed by Redis.' },
                    'Router': { title: 'Route Resolver', text: 'Maps incoming paths to backend microservices. Handles versioning (v1, v2).' },
                    'Cache': { title: 'Response Cache', text: 'Caches GET responses for cacheable endpoints. Reduces load on backend services.' },
                    'Logs': { title: 'Observability', text: 'Centralized request logging, distributed tracing (Jaeger), and metrics (Prometheus + Grafana).' }
                }
            }
        ]
    },

    // ────────────────── 8. Payment System ──────────────────
    {
        id: 'payment-system',
        title: 'Payment System (Stripe-like)',
        difficulty: 'Hard',
        description: 'Design a payment processing system handling millions of transactions with exactly-once semantics, PCI compliance, and multi-currency support.',
        tags: ['Transactions', 'Idempotency', 'Ledger', 'PCI Compliance'],
        architecture: [
            {
                id: 'hld',
                name: 'Payment Architecture (HLD)',
                description: 'Double-entry ledger system with idempotent payment processing and integration with external payment processors.',
                mermaid: `graph TD
    Merchant((Merchant)) -->|Charge Request| API[Payment API]
    API --> IdempCheck[Idempotency Layer]
    IdempCheck --> PayEngine[Payment Engine]
    PayEngine --> Ledger[(Double-Entry Ledger)]
    PayEngine --> PSP[Payment Processor]
    PSP --> Visa[Visa/Mastercard]
    PayEngine --> FraudDetect[Fraud Detection]
    Ledger --> ReconcileSrv[Reconciliation Service]
    API --> Webhook[Webhook Dispatcher]`,
                explanations: {
                    'Merchant': { title: 'Merchant', text: 'Business integrating with the payment API. Sends charge requests with an idempotency key.' },
                    'API': { title: 'Payment API', text: 'REST API with strong consistency guarantees. Every mutation returns a deterministic state.' },
                    'IdempCheck': { title: 'Idempotency Layer', text: 'Stores idempotency keys to prevent duplicate charges. If a key is seen again, returns the cached response.' },
                    'PayEngine': { title: 'Payment Engine', text: 'Core state machine: pending → processing → succeeded/failed. Handles retries and timeouts.' },
                    'Ledger': { title: 'Double-Entry Ledger', text: 'Every transaction creates two entries: debit + credit. Ensures books always balance. Append-only for auditability.' },
                    'PSP': { title: 'Payment Service Provider', text: 'External processor (Stripe, Adyen) that communicates with card networks.' },
                    'FraudDetect': { title: 'Fraud Detection', text: 'ML model scoring transactions in real-time. Blocks suspicious patterns before processing.' },
                    'ReconcileSrv': { title: 'Reconciliation', text: 'Daily batch job comparing internal ledger with PSP settlement reports. Flags discrepancies.' },
                    'Webhook': { title: 'Webhook Dispatcher', text: 'Notifies merchants of payment status changes asynchronously. Implements exponential backoff retries.' }
                }
            }
        ]
    },

    // ────────────────── 9. Google Docs (Realtime Collab) ──────────────────
    {
        id: 'google-docs',
        title: 'Google Docs (Realtime Collaboration)',
        difficulty: 'Hard',
        description: 'Design a collaborative document editor supporting multiple simultaneous editors with conflict resolution, operational transformation, and offline editing.',
        tags: ['CRDT', 'WebSockets', 'OT', 'Conflict Resolution'],
        architecture: [
            {
                id: 'hld',
                name: 'Collaboration Architecture (HLD)',
                description: 'WebSocket-based real-time sync using Operational Transformation (OT) or CRDTs for conflict-free concurrent editing.',
                mermaid: `graph TD
    UserA((Editor A)) <-->|WebSocket| Collab[Collaboration Server]
    UserB((Editor B)) <-->|WebSocket| Collab
    UserC((Editor C)) <-->|WebSocket| Collab
    
    Collab --> OTEngine[OT / CRDT Engine]
    OTEngine --> DocStore[(Document Store)]
    Collab --> Presence[Presence Service]
    DocStore --> VersionDB[(Version History)]
    Collab --> PubSub[(Redis Pub/Sub)]`,
                explanations: {
                    'UserA': { title: 'Editor A', text: 'Types in the document. Each keystroke generates an operation (insert, delete) sent to the server.' },
                    'Collab': { title: 'Collaboration Server', text: 'Receives operations from all editors, transforms them to resolve conflicts, and broadcasts the merged result.' },
                    'OTEngine': { title: 'OT/CRDT Engine', text: 'Operational Transformation: transforms concurrent operations so they can be applied in any order with the same result.' },
                    'DocStore': { title: 'Document Store', text: 'Persists the current document state. Snapshots taken periodically for fast loading.' },
                    'Presence': { title: 'Presence Service', text: 'Shows cursor positions and selections of other editors in real-time.' },
                    'VersionDB': { title: 'Version History', text: 'Stores every operation for undo/redo and version comparison. Google Docs stores billions of operations.' },
                    'PubSub': { title: 'Redis Pub/Sub', text: 'Routes operations between Collaboration Servers when editors are on different servers.' }
                }
            }
        ]
    },

    // ────────────────── 10. Stock Trading System ──────────────────
    {
        id: 'stock-trading',
        title: 'Stock Trading System',
        difficulty: 'Hard',
        description: 'Design a stock trading platform with real-time order matching, market data streaming, portfolio management, and regulatory compliance.',
        tags: ['Low Latency', 'Order Matching', 'Event Sourcing', 'CQRS'],
        architecture: [
            {
                id: 'hld',
                name: 'Trading Platform Architecture (HLD)',
                description: 'Ultra-low latency order matching engine with separated read/write paths (CQRS) and event sourcing for auditability.',
                mermaid: `graph TD
    Trader((Trader)) -->|Place Order| GW[Gateway]
    GW --> OrderSrv[Order Service]
    OrderSrv --> MatchEngine[Matching Engine]
    MatchEngine --> OrderBook[(Order Book)]
    MatchEngine --> EventLog[(Event Log)]
    
    EventLog --> MarketData[Market Data Service]
    MarketData -->|WebSocket Stream| Trader
    
    OrderSrv --> RiskCheck[Risk Engine]
    EventLog --> Settlement[Settlement Service]
    Settlement --> Ledger[(Account Ledger)]`,
                explanations: {
                    'Trader': { title: 'Trader', text: 'Places buy/sell orders. Receives real-time market data and order status updates via WebSocket.' },
                    'GW': { title: 'Gateway', text: 'Ultra-low latency entry point. Validates API keys, enforces rate limits. Target: <1ms processing.' },
                    'OrderSrv': { title: 'Order Service', text: 'Validates orders (sufficient balance, valid symbol), then forwards to matching engine.' },
                    'MatchEngine': { title: 'Matching Engine', text: 'Core: price-time priority matching. Maintains an in-memory order book. Processes millions of orders/sec.' },
                    'OrderBook': { title: 'Order Book', text: 'In-memory sorted data structure: buy orders descending by price, sell orders ascending. Match when buy >= sell.' },
                    'EventLog': { title: 'Event Log', text: 'Append-only log of every order and trade. Source of truth for the entire system. Enables replay and audit.' },
                    'MarketData': { title: 'Market Data Service', text: 'Aggregates trade events into real-time price feeds, candlestick charts, and market depth.' },
                    'RiskCheck': { title: 'Risk Engine', text: 'Pre-trade risk checks: margin requirements, position limits, circuit breakers for volatile markets.' },
                    'Settlement': { title: 'Settlement Service', text: 'T+2 settlement: transfers ownership after trade execution. Updates account balances in the ledger.' },
                    'Ledger': { title: 'Account Ledger', text: 'Double-entry bookkeeping for every account. Tracks cash balance, positions, and pending settlements.' }
                }
            }
        ]
    }
];
