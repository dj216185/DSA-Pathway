// ═══════════════════════════════════════════════════════════════════════════════
// Extended helper data for the 10 new system designs
// Imported and merged into the main helpers at runtime.
// ═══════════════════════════════════════════════════════════════════════════════

export const EXTENDED_REQUIREMENTS = {
    'twitter-feed': {
        functional: ['Post tweets (280 chars)', 'Follow/unfollow users', 'Home timeline (feed)', 'Like, retweet, reply', 'Search tweets', 'Trending topics'],
        nonFunctional: ['Timeline load <200ms', '500M tweets/day', '300M+ MAU', 'Eventual consistency acceptable for feed', 'Strong consistency for writes'],
        scale: { reads: '~300B timeline reads/day', writes: '~500M tweets/day', ratio: '600:1 read-heavy', storage: '~30PB over 5 years', bandwidth: '~10Gbps peak' }
    },
    'uber-ridesharing': {
        functional: ['Request a ride', 'Match with nearby driver', 'Real-time GPS tracking', 'Dynamic pricing', 'Payment processing', 'Rating & feedback'],
        nonFunctional: ['Match driver in <10 seconds', 'Location update every 3s', '99.99% availability', '5M+ concurrent drivers', 'Support 50 countries'],
        scale: { reads: '~5B location queries/day', writes: '~50B location updates/day', ratio: '1:10 write-heavy (location)', storage: '~500TB trip data/year', bandwidth: '~5Gbps location stream' }
    },
    'rate-limiter': {
        functional: ['Per-user rate limiting', 'Per-endpoint throttling', 'Return HTTP 429 with retry-after', 'Configurable rules', 'Real-time dashboard'],
        nonFunctional: ['<1ms latency per check', '100K+ checks/sec per node', 'No false negatives (never exceed limit)', 'Minimal false positives', 'Graceful degradation if Redis down'],
        scale: { reads: '~10B checks/day', writes: '~10B counter increments/day', ratio: '1:1', storage: '~10GB (counters are tiny)', bandwidth: 'Negligible' }
    },
    'distributed-cache': {
        functional: ['GET/SET/DELETE operations', 'TTL-based expiration', 'LRU/LFU eviction', 'Consistent hashing for sharding', 'Replication for HA'],
        nonFunctional: ['Sub-millisecond latency', '1M+ ops/sec per shard', '99.999% availability', 'Linear horizontal scaling', 'Minimal cache invalidation latency'],
        scale: { reads: '~100B reads/day', writes: '~10B writes/day', ratio: '10:1 read-heavy', storage: '~1TB in-memory across cluster', bandwidth: '~1Gbps' }
    },
    'notification-system': {
        functional: ['Push notifications (iOS/Android)', 'Email notifications', 'SMS notifications', 'In-app notifications', 'User preference management', 'Delivery tracking'],
        nonFunctional: ['Push delivered in <5 seconds', 'At-least-once delivery', '1B+ notifications/day', 'Support quiet hours', '99.9% delivery rate'],
        scale: { reads: '~500M preference lookups/day', writes: '~1B notifications sent/day', ratio: '1:2 write-heavy', storage: '~2TB notification history/year', bandwidth: '~2Gbps' }
    },
    'search-engine': {
        functional: ['Web crawling', 'Full-text search', 'Autocomplete', 'Spell correction', 'Image search', 'Personalized ranking'],
        nonFunctional: ['Query results in <200ms', 'Index billions of pages', 'Freshness: re-crawl within hours', '99.99% availability', 'Handle 10B+ queries/day'],
        scale: { reads: '~10B queries/day', writes: '~1B pages indexed/day', ratio: '10:1 read-heavy', storage: '~100PB index', bandwidth: '~50Gbps' }
    },
    'api-gateway': {
        functional: ['Request routing', 'Authentication/Authorization', 'Rate limiting', 'Request/response transformation', 'Circuit breaker', 'API versioning'],
        nonFunctional: ['<5ms added latency', '100K+ req/sec throughput', '99.99% availability', 'Zero downtime deployments', 'Real-time monitoring'],
        scale: { reads: '~50B requests/day', writes: '~50B log entries/day', ratio: '1:1', storage: '~5TB logs/month', bandwidth: '~20Gbps' }
    },
    'payment-system': {
        functional: ['Process card payments', 'Refunds and chargebacks', 'Multi-currency support', 'Subscription billing', 'Payout to merchants', 'Transaction history'],
        nonFunctional: ['Exactly-once payment processing', 'PCI DSS Level 1 compliance', '99.999% availability', '<500ms processing time', 'Full audit trail'],
        scale: { reads: '~1B transaction lookups/day', writes: '~100M transactions/day', ratio: '10:1 read-heavy', storage: '~50TB ledger data/year', bandwidth: '~1Gbps' }
    },
    'google-docs': {
        functional: ['Real-time collaborative editing', 'Cursor and selection sharing', 'Version history', 'Comments and suggestions', 'Offline editing with sync', 'Sharing and permissions'],
        nonFunctional: ['<100ms operation latency', 'Support 100+ concurrent editors', 'No data loss on conflict', 'Offline-first with eventual sync', '99.99% availability'],
        scale: { reads: '~5B document loads/day', writes: '~50B operations/day', ratio: '1:10 write-heavy (keystrokes)', storage: '~10PB documents', bandwidth: '~5Gbps' }
    },
    'stock-trading': {
        functional: ['Place market/limit orders', 'Real-time order matching', 'Market data streaming', 'Portfolio management', 'Trade history', 'Risk management'],
        nonFunctional: ['<10μs matching latency', 'Process 1M+ orders/sec', 'Zero data loss (event sourcing)', 'Regulatory compliance (SEC)', 'T+2 settlement'],
        scale: { reads: '~10B market data events/day', writes: '~1B orders/day', ratio: '10:1 read-heavy (market data)', storage: '~5PB event logs/year', bandwidth: '~50Gbps market data' }
    }
};

export const EXTENDED_CURVEBALLS = {
    'twitter-feed': [
        { q: 'How do you handle the fan-out problem for celebrities with 50M followers?', hint: 'Hybrid: fan-out-on-write for normal users, fan-out-on-read for celebrities' },
        { q: 'How do you prevent a trending topic from overloading the system?', hint: 'Rate limit writes per topic, use approximate counters, pre-compute trends' },
        { q: 'How do you rank tweets in the timeline?', hint: 'ML features: engagement prediction, recency, author relationship, content type' },
        { q: 'How do you handle tweet deletion in a fan-out architecture?', hint: 'Soft delete in DB, lazy cleanup in timeline caches, tombstone markers' },
        { q: 'How do you implement real-time search on 500M tweets/day?', hint: 'Elasticsearch with sharded inverted indexes, index partitioned by time window' },
    ],
    'uber-ridesharing': [
        { q: 'How does surge pricing work without being unfair?', hint: 'Supply/demand ratio per geohash cell, price caps, transparency to rider' },
        { q: 'How do you handle driver location updates at 5M concurrent drivers?', hint: 'Batch updates, geohash bucketing, in-memory spatial index' },
        { q: 'What happens if the matching engine goes down mid-ride?', hint: 'Trip state stored in persistent DB, driver/rider can continue, match state recoverable' },
        { q: 'How do you estimate ETA accurately?', hint: 'Historical trip data + real-time traffic + road graph shortest path (Dijkstra/A*)' },
        { q: 'How do you prevent fraud by drivers faking GPS locations?', hint: 'Cross-reference accelerometer data, detect teleportation, compare with expected route' },
    ],
    'rate-limiter': [
        { q: 'What happens when Redis is down? Do you allow all traffic or block all?', hint: 'Fail-open (allow) is safer for user experience. Use local approximate counters as fallback.' },
        { q: 'How do you handle rate limiting across multiple data centers?', hint: 'Local counters per DC with eventual sync, or accept slightly higher global limits' },
        { q: 'How do you prevent a DDoS attack from exhausting your rate limiter itself?', hint: 'IP-level blocking at the network edge (CDN/WAF level) before hitting the application' },
    ],
    'distributed-cache': [
        { q: 'How do you handle cache stampede (thundering herd)?', hint: 'Mutex/lock on cache miss, request coalescing, probabilistic early expiration' },
        { q: 'When should you use write-through vs write-behind vs cache-aside?', hint: 'Cache-aside for most cases. Write-through for strong consistency. Write-behind for write-heavy.' },
        { q: 'How do you invalidate cache across multiple services?', hint: 'Event-driven invalidation via Kafka, or TTL-based eventual consistency' },
    ],
    'notification-system': [
        { q: 'How do you prevent notification fatigue for users?', hint: 'Aggregation (batch similar notifications), frequency caps, user-defined quiet hours' },
        { q: 'How do you guarantee at-least-once delivery without duplicates?', hint: 'Idempotency keys per notification, deduplication window in consumer' },
        { q: 'How do you handle millions of push notifications for a flash sale?', hint: 'Pre-segment users, stagger sends over minutes, use priority queues' },
    ],
    'search-engine': [
        { q: 'How does PageRank work and what are its limitations?', hint: 'Random walk model on link graph. Limited by link farms, new pages with no inlinks' },
        { q: 'How do you handle 100B+ documents in an inverted index?', hint: 'Shard by term hash, replicate shards, use skip lists for fast intersection' },
        { q: 'How do you update the index in real-time for news articles?', hint: 'Dual index: main batch index + small real-time index. Merge periodically.' },
    ],
    'api-gateway': [
        { q: 'How do you handle a backend service that is consistently slow?', hint: 'Circuit breaker pattern: open circuit after N failures, return fallback response' },
        { q: 'How do you support both REST and GraphQL through one gateway?', hint: 'Protocol translation layer. GraphQL resolvers map to underlying REST microservices.' },
        { q: 'How do you deploy gateway updates with zero downtime?', hint: 'Blue-green deployment, canary releases, weighted routing at LB level' },
    ],
    'payment-system': [
        { q: 'How do you achieve exactly-once payment processing?', hint: 'Idempotency keys + distributed transaction with 2PC or Saga pattern' },
        { q: 'How do you handle a payment that times out?', hint: 'Assume unknown state. Query PSP for status. If unknown, mark as pending and reconcile.' },
        { q: 'How do you detect and prevent fraud in real-time?', hint: 'ML model scoring velocity, amount anomalies, geo-inconsistency, device fingerprint' },
    ],
    'google-docs': [
        { q: 'How does Operational Transformation differ from CRDTs?', hint: 'OT requires a central server to order operations. CRDTs are decentralized but use more memory.' },
        { q: 'How do you handle offline editing and re-sync?', hint: 'Queue operations locally, replay against server state on reconnect, resolve conflicts' },
        { q: 'How do you scale to 100 concurrent editors on one document?', hint: 'Shard document into blocks/paragraphs, each handled by a different OT server' },
    ],
    'stock-trading': [
        { q: 'How do you ensure the matching engine has no single point of failure?', hint: 'Primary-backup with synchronous replication. Failover in microseconds using deterministic replay.' },
        { q: 'How do you handle market circuit breakers?', hint: 'Monitor price movements per symbol. Halt trading if price moves >10% in 5 minutes.' },
        { q: 'Why is event sourcing critical for a trading system?', hint: 'Regulatory requirement: full audit trail. Enables replay, debugging, and disaster recovery.' },
    ]
};

export const EXTENDED_COSTS = {
    'twitter-feed': [
        { component: 'Timeline Cache (Redis)', spec: '50-node cluster', monthly: '$30,000', note: 'Pre-computed timelines' },
        { component: 'Tweet DB (MySQL)', spec: 'Sharded 20 nodes', monthly: '$40,000', note: 'Partitioned by user_id' },
        { component: 'Kafka Cluster', spec: '30 brokers', monthly: '$20,000', note: 'Event streaming backbone' },
        { component: 'Elasticsearch', spec: '15-node cluster', monthly: '$15,000', note: 'Tweet search index' },
        { component: 'Total Estimated', spec: 'Twitter-scale', monthly: '$105K/mo', note: '~$1.3M/year' },
    ],
    'uber-ridesharing': [
        { component: 'Location Service', spec: '100 Redis nodes', monthly: '$60,000', note: 'Geospatial queries' },
        { component: 'Matching Engine', spec: '20 compute nodes', monthly: '$15,000', note: 'Low-latency matching' },
        { component: 'Trip Database', spec: 'PostgreSQL HA', monthly: '$8,000', note: 'Multi-AZ deployment' },
        { component: 'Maps/Routing API', spec: 'Google Maps', monthly: '$50,000', note: 'ETA and routing calls' },
        { component: 'Total Estimated', spec: 'City-scale', monthly: '$133K/mo', note: '~$1.6M/year' },
    ],
    'rate-limiter': [
        { component: 'Redis Counter Store', spec: '3-node cluster', monthly: '$800', note: 'Elasticache r6g.large' },
        { component: 'Config Database', spec: 'PostgreSQL small', monthly: '$200', note: 'Rules storage' },
        { component: 'Total Estimated', spec: 'Production setup', monthly: '$1,000/mo', note: '~$12K/year' },
    ],
    'payment-system': [
        { component: 'Ledger Database', spec: 'PostgreSQL HA', monthly: '$12,000', note: 'Multi-AZ, encrypted' },
        { component: 'PSP Fees', spec: 'Per transaction', monthly: '$500,000', note: '2.9% + $0.30 per txn' },
        { component: 'Fraud ML Service', spec: 'GPU inference', monthly: '$8,000', note: 'Real-time scoring' },
        { component: 'PCI Compliance', spec: 'Annual audit', monthly: '$5,000', note: 'Penetration testing, audits' },
        { component: 'Total Estimated', spec: 'Mid-scale', monthly: '$525K/mo', note: '~$6.3M/year' },
    ],
    'stock-trading': [
        { component: 'Matching Engine', spec: 'Bare metal FPGA', monthly: '$100,000', note: 'Ultra-low latency hardware' },
        { component: 'Market Data Feed', spec: 'Exchange data', monthly: '$50,000', note: 'NYSE/NASDAQ direct feeds' },
        { component: 'Event Store', spec: 'Kafka + S3', monthly: '$25,000', note: 'Immutable event log' },
        { component: 'Regulatory Reporting', spec: 'Compliance systems', monthly: '$30,000', note: 'SEC/FINRA reporting' },
        { component: 'Total Estimated', spec: 'Brokerage-scale', monthly: '$205K/mo', note: '~$2.5M/year' },
    ]
};

export const EXTENDED_BOTTLENECK_SCENARIOS = {
    'twitter-feed': [
        { id: 'celebrity-tweet', label: '🌟 Celebrity Tweets', icon: '🌟', description: 'Justin Bieber tweets. 150M followers need timeline updates.', whatFails: 'Fan-out service tries to write to 150M timeline caches → overwhelms Redis cluster → queue backs up → timelines delayed by minutes.', why: 'Fan-out-on-write is O(followers). For celebrities, this is 150M write operations for a single tweet.', mitigation: 'Hybrid approach: skip fan-out for celebrities (!is_celebrity), fetch their tweets at read time. Only fan-out for users with <10K followers.' },
        { id: 'trending-spike', label: '📈 Trending Topic Storm', icon: '📈', description: 'A breaking news event causes 10M tweets/minute with the same hashtag.', whatFails: 'Search indexer overwhelmed, trending computation spikes, timeline fan-out queue grows unbounded.', why: 'Hot partition: all tweets with the same hashtag hit the same index shard.', mitigation: 'Shard trending topics across multiple counters, use approximate algorithms (Count-Min Sketch), rate-limit ingestion per topic.' }
    ],
    'uber-ridesharing': [
        { id: 'concert-surge', label: '🎵 Concert Ends', icon: '🎵', description: '50K people at a stadium all request rides in 2 minutes.', whatFails: 'Matching engine overwhelmed, not enough drivers nearby, surge pricing skyrockets, location service hot-spotted on one geohash.', why: 'Extreme geographic concentration of demand with limited supply.', mitigation: 'Pre-position drivers near event venues, stagger surge pricing, expand matching radius progressively, queue overflow to nearby zones.' },
        { id: 'gps-outage', label: '📡 GPS Service Down', icon: '📡', description: 'GPS signal becomes unreliable in a major city.', whatFails: 'Driver locations become stale → matching engine assigns drivers that are far away → ETAs are wildly wrong → riders cancel.', why: 'System trusts GPS coordinates as ground truth. Stale/incorrect coordinates cascade into every downstream decision.', mitigation: 'Use cell tower triangulation as fallback, detect stale locations (>30s old), increase matching radius, show "approximate" ETA.' }
    ],
    'payment-system': [
        { id: 'double-charge', label: '💳 Double Charge Risk', icon: '💳', description: 'Network timeout during payment processing. Client retries.', whatFails: 'Without idempotency, the payment is processed twice. Customer charged double. Chargebacks and refunds spike.', why: 'The payment was successful on the PSP side, but the response never reached the client. Client retries, creating a duplicate charge.', mitigation: 'Idempotency key on every request. Store the result of the first call. On retry, return the cached result without re-processing.' },
        { id: 'psp-down', label: '🔌 Payment Processor Down', icon: '🔌', description: 'Stripe is experiencing an outage.', whatFails: 'All payment processing fails. Orders can\'t be completed. Revenue stops.', why: 'Single PSP dependency. No fallback payment route.', mitigation: 'Multi-PSP strategy: Stripe primary, fallback to Adyen. Circuit breaker triggers after 3 consecutive failures. Queue payments for retry.' }
    ]
};

export const EXTENDED_INTERVIEW_STAGES = {
    'twitter-feed': [
        { stage: 'Requirements', time: 120, question: 'What features does this social feed need?', hints: ['Tweeting', 'Timeline (home feed)', 'Follow/unfollow', 'Search', 'Trending', 'What scale?'] },
        { stage: 'Scale', time: 90, question: 'How many tweets per day? Timeline reads per day?', hints: ['500M tweets/day', '300B timeline reads', '600:1 read ratio'] },
        { stage: 'HLD', time: 180, question: 'Draw the high-level architecture. Separate read and write paths.', hints: ['Write → Fan-out → Cache', 'Read → Cache → Merge celebrity tweets', 'Kafka for async processing'] },
        { stage: 'Deep Dive', time: 150, question: 'Explain the fan-out problem and your solution.', hints: ['Fan-out-on-write for normal users', 'Fan-out-on-read for celebrities', 'Hybrid approach', 'Timeline cache as sorted set'] },
        { stage: 'Bottlenecks', time: 120, question: 'What are the main failure modes?', hints: ['Celebrity tweet storm', 'Cache stampede', 'Hot partition on trending topic', 'Search indexer lag'] },
    ],
    'uber-ridesharing': [
        { stage: 'Requirements', time: 120, question: 'What are the core features of a ride-sharing platform?', hints: ['Request ride', 'Match driver', 'Real-time tracking', 'Dynamic pricing', 'Payments'] },
        { stage: 'Scale', time: 90, question: 'How many concurrent drivers? Location updates per second?', hints: ['5M drivers', '~1.5M location updates/sec', '20M rides/day'] },
        { stage: 'HLD', time: 180, question: 'Draw the architecture focusing on the matching engine.', hints: ['Location service with geospatial index', 'Matching engine', 'Trip management', 'Payment service'] },
        { stage: 'Deep Dive', time: 150, question: 'How does the driver matching algorithm work?', hints: ['GEORADIUS query', 'Rank by ETA + rating', 'Offer with timeout', 'Cascade to next driver'] },
        { stage: 'Bottlenecks', time: 120, question: 'What happens when 50K people at a concert all request rides?', hints: ['Geographic hot spot', 'Pre-position drivers', 'Expand radius', 'Queue overflow strategy'] },
    ]
};
