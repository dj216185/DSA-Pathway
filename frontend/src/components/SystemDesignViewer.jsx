import React, { useState } from 'react';
import {
    Box, Typography, IconButton, Paper, Chip, Divider, Grid,
    Accordion, AccordionSummary, AccordionDetails, Tooltip, Tabs, Tab
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import StorageIcon from '@mui/icons-material/Storage';
import SpeedIcon from '@mui/icons-material/Speed';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import BalanceIcon from '@mui/icons-material/Balance';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SchoolIcon from '@mui/icons-material/School';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import BoltIcon from '@mui/icons-material/Bolt';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import QuizIcon from '@mui/icons-material/Quiz';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AssignmentIcon from '@mui/icons-material/Assignment';
import GavelIcon from '@mui/icons-material/Gavel';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import Mermaid from './Mermaid';
import InterviewSimulator from './InterviewSimulator';
import BottleneckExplorer from './BottleneckExplorer';
import ScalingEvolution from './ScalingEvolution';
import { useDarkMode } from '../App';
import { getRequirements, getCurveballs, getCostData } from '../data/systemDesignHelpers';
import { EXTENDED_REQUIREMENTS, EXTENDED_CURVEBALLS, EXTENDED_COSTS } from '../data/systemDesignHelpersExtended';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getModuleIcon = (id = '') => {
    if (id.includes('hld')) return <AccountTreeIcon sx={{ color: '#FFC50F' }} />;
    if (id.includes('db') || id.includes('schema')) return <StorageIcon sx={{ color: '#63A361' }} />;
    return <SpeedIcon sx={{ color: '#a78bfa' }} />;
};

const getSmartTechStack = (module, design) => {
    const ctx = `${module.id} ${module.name} ${module.description} ${(design.tags || []).join(' ')}`.toLowerCase();
    const picks = [];
    if (ctx.includes('hld') || ctx.includes('load')) picks.push({ label: 'NGINX', note: 'Load Balancing' });
    if (ctx.includes('websocket') || ctx.includes('chat') || ctx.includes('real-time')) picks.push({ label: 'Socket.io / ws', note: 'WebSocket Layer' });
    if (ctx.includes('cache') || ctx.includes('redis')) picks.push({ label: 'Redis', note: 'In-Memory Cache' });
    if (ctx.includes('pub/sub') || ctx.includes('kafka') || ctx.includes('queue')) picks.push({ label: 'Apache Kafka', note: 'Event Streaming' });
    if (ctx.includes('schema') || ctx.includes('relational') || ctx.includes('sql')) picks.push({ label: 'PostgreSQL', note: 'Relational Store' });
    if (ctx.includes('cassandra') || ctx.includes('nosql') || ctx.includes('dynamodb')) picks.push({ label: 'Cassandra', note: 'Wide-Column NoSQL' });
    if (ctx.includes('cdn') || ctx.includes('stream') || ctx.includes('video')) picks.push({ label: 'Cloudflare CDN', note: 'Global Edge Delivery' });
    if (ctx.includes('blob') || ctx.includes('s3') || ctx.includes('storage')) picks.push({ label: 'AWS S3', note: 'Object Storage' });
    if (ctx.includes('api') || ctx.includes('flow') || ctx.includes('sequence')) picks.push({ label: 'REST + GraphQL', note: 'API Layer' });
    if (ctx.includes('search') || ctx.includes('elasticsearch')) picks.push({ label: 'Elasticsearch', note: 'Full-Text Search' });
    if (ctx.includes('key') || ctx.includes('hash') || ctx.includes('generat')) picks.push({ label: 'Base62 + UUID v4', note: 'Key Generation' });
    if (ctx.includes('auth') || ctx.includes('presence')) picks.push({ label: 'JWT + OAuth2', note: 'Auth Layer' });
    if (ctx.includes('hld') && !ctx.includes('chat')) picks.push({ label: 'Kubernetes', note: 'Container Orchestration' });
    if (picks.length === 0) picks.push({ label: 'Node.js / Go', note: 'Core Service' }, { label: 'Docker', note: 'Containerization' });
    return picks.slice(0, 4);
};

const getBeginnerPrimer = (moduleName, designTitle) => {
    const name = moduleName.toLowerCase();
    const title = designTitle.toLowerCase();

    // Core components
    if (name.includes('hld') || name.includes('high level') || name.includes('overview') || name.includes('architecture')) {
        return `Imagine you're opening a huge restaurant. Before you buy the stoves, you first draw a simple floor plan: where is the kitchen, where are the tables, and where is the front door. This High-Level Design (HLD) is exactly that floor plan for our app. It shows the main 'rooms' (servers, databases) and how customers (users) walk between them.`;
    }
    if (name.includes('lld') || name.includes('low level') || name.includes('schema') || name.includes('data')) {
        return `Now that we have the floor plan, we need an exact recipe book and a filing cabinet for receipts. This Data Schema shows exactly what information we save (like 'User ID', 'Message Text') and how we connect it together logically, making sure we stay organized even when millions of people show up.`;
    }
    if (name.includes('api') || name.includes('interface')) {
        return `An API is simply the "waiter" in our restaurant. Users give the waiter their order (a request), the waiter takes it to the kitchen (the server), and brings back the food (the response). This module shows exactly what orders the waiter can take.`;
    }
    if (name.includes('scale') || name.includes('bottleneck')) {
        return `What happens if our app gets famous overnight? The single main computer will be overwhelmed. Here, we figure out how to clone our computers (horizontal scaling) and hire a manager (a Load Balancer) to direct traffic efficiently so nobody has to wait in line.`;
    }
    if (name.includes('cache') || name.includes('redis')) {
        return `Reading from a hard drive database is like going to the supermarket every time you want an apple. It's slow! A Cache is like keeping a bowl of apples right on your kitchen counter. It's super fast, temporary memory for things people ask for over and over again.`;
    }
    if (name.includes('queue') || name.includes('pub/sub') || name.includes('kafka')) {
        return `Imagine a busy coffee shop. Instead of the cashier making the coffee while you wait, they take your order, give you a ticket, and put the order on a line (a Message Queue) for the baristas. This lets the app take thousands of requests without freezing up.`;
    }
    if (name.includes('notification') || name.includes('real-time') || name.includes('websocket')) {
        return `Usually, your app asks the server "Any new messages?" every few seconds (polling). A WebSocket is like keeping a live phone call open: the moment the server gets a message, it instantly speaks it through the open line, creating true real-time chat.`;
    }
    if (name.includes('storage') || name.includes('s3') || name.includes('blob') || name.includes('cdn')) {
        return `Databases are great for text, but terrible for massive 4GB video files. We put those huge files in Blob Storage (like an infinite warehouse) and use a CDN (servers scattered all over the world) so your device downloads the video from a computer in your own city, not across the ocean.`;
    }

    // specific designs
    if (title.includes('url shortener') || name.includes('shortener')) {
        return `Think of a URL shortener like a massive coat check. You give them a huge, bulky coat (a long URL), and they give you a tiny, easy-to-carry paper token (a short URL like abc.com/x7). When you hand the token back, they fetch your exact coat.`;
    }

    // Fallback
    return `If you're building this from scratch, start simple: you have an app on a phone, and it needs to talk to a computer (server) somewhere to get or save data. This module zooms in on one specific piece of that puzzle to make sure it doesn't break when a million people try to use it at the same time.`;
};

const INTERVIEW_TIPS = {
    'url-shortener': [
        '💬 Always clarify scale: "How many URLs shortened per day? 100M? How long are links valid?"',
        '🔑 Propose Base62 encoding early — shows you know about collision-free key generation.',
        '⚡ Discuss caching strategy: 80% of traffic hits 20% of URLs — heavy cache = read latency under 10ms.',
        '📌 Mention 301 vs 302 redirects: 301 caches client-side (saves bandwidth), 302 tracks analytics.',
        '🌍 Talk about geo-sharding: replicate DB near user regions to reduce redirect latency.',
    ],
    'chat-system': [
        '💬 Open with: "Does this need 1-on-1 or group chat? How many concurrent users?"',
        '🔗 Explain why WebSockets beat HTTP polling — latency and server overhead.',
        '📬 Message delivery guarantees: at-least-once vs exactly-once semantics.',
        '⚡ The fan-out problem: celebrity user with 10M followers sending a message is the key challenge.',
        '🗂️ Discuss message partitioning in Cassandra: partition by chat_id for sequential reads.',
    ],
    'netflix-streaming': [
        '💬 Clarify: "Is this upload + stream, or stream-only? Live or on-demand?"',
        '🎬 Open Connect Architecture: Netflix puts servers inside ISPs — explain WHY (backbone cost savings).',
        '📦 Chunked streaming (HLS/DASH): explain adaptive bitrate switching based on bandwidth.',
        '🏭 Transcoding pipeline: FFmpeg clusters produce 1080p, 720p, 480p, HDR variants per title.',
        '🔒 DRM: Widevine/PlayReady licensing — show you know content protection matters at scale.',
    ],
};

const TRADE_OFFS = {
    'url-shortener': [
        { option: 'MD5/SHA-256 Hashing', pro: 'Simple, deterministic', con: 'Collision risk at scale, 128-bit too long' },
        { option: 'Pre-generated Keys (KGS)', pro: 'Guaranteed unique, fast', con: 'KGS becomes a single point of failure' },
        { option: 'SQL (PostgreSQL)', pro: 'ACID guarantees, easy joins', con: 'Harder horizontal scaling' },
        { option: 'NoSQL (Cassandra)', pro: 'Linear horizontal scale, high write throughput', con: 'Eventual consistency, no complex queries' },
        { option: '301 Redirect', pro: 'Client-side cache saves bandwidth', con: 'Breaks click analytics tracking' },
        { option: '302 Redirect', pro: 'Every request passes server for analytics', con: 'Higher latency, more server load' },
    ],
    'chat-system': [
        { option: 'WebSockets', pro: 'True bidirectional, low latency', con: 'Stateful, harder to scale horizontally' },
        { option: 'Long Polling', pro: 'Works through aggressive firewalls', con: 'High server resource usage, latency spikes' },
        { option: 'Redis Pub/Sub', pro: 'Very fast, simple', con: 'Not durable — messages lost if subscriber offline' },
        { option: 'Kafka', pro: 'Durable, replayable event log', con: 'Higher complexity, more latency vs Redis' },
        { option: 'Cassandra for history', pro: 'Optimised for heavy writes, scales globally', con: 'Eventual consistency, no JOINs' },
    ],
    'netflix-streaming': [
        { option: 'CDN (Netflix OCa)', pro: 'Serves 99% of bytes locally, ultra-low latency', con: 'High ISP partnership/deployment cost' },
        { option: 'HLS Streaming', pro: 'Wide device support, adaptive bitrate', con: 'Higher latency than DASH (~30s vs ~3s)' },
        { option: 'DASH Streaming', pro: 'Lower latency, open standard', con: 'Codec compatibility issues across devices' },
        { option: 'Centralized Transcoding', pro: 'Simpler to manage', con: "Doesn't scale for millions of video uploads" },
        { option: 'Distributed Transcoding', pro: 'Parallel encoding = fast processing', con: 'Complex orchestration, cost spikes' },
    ],
};

const DEFAULT_TIPS = [
    '💬 Always start by clarifying requirements: Scale? Users? Read-heavy or write-heavy?',
    '📐 Estimate: QPS, storage, bandwidth. Back-of-envelope math shows structured thinking.',
    "🔀 Identify bottlenecks before proposing solutions — don't jump straight to microservices.",
    "⚖️ Discuss trade-offs explicitly. There's no perfect design, only contextual best choices.",
    '🗺️ Draw top-down: high-level first, drill into components the interviewer asks about.',
];

const DEFAULT_TRADEOFFS = [
    { option: 'SQL Database', pro: 'ACID transactions, strong consistency', con: 'Vertical scaling bottleneck' },
    { option: 'NoSQL Database', pro: 'Horizontal scaling, flexible schema', con: 'Eventual consistency, limited querying' },
    { option: 'Microservices', pro: 'Independent scaling, fault isolation', con: 'Network overhead, operational complexity' },
    { option: 'Monolith', pro: 'Simple to develop and deploy', con: 'Single point of failure, hard to scale parts' },
];

const VIEWER_TABS = ['Diagram', '🌱 Step-by-Step Build', 'Interview Tips', 'Trade-offs', 'Requirements', 'Curveballs', 'Costs', '💥 Bottleneck', '🎯 Simulate'];

// ─── Component Reference List ─────────────────────────────────────────────────

// Derive rich elaborated content from a component's title + text
const elaborateComponent = (title, text, designTitle) => {
    const tl = (title + ' ' + text).toLowerCase();

    // Detect component type and inject elaboration sections
    const sections = [];

    // ── ROLE IN SYSTEM ──
    sections.push({ label: '🎯 Role in System', content: text });

    // ── DEEP DIVE based on component type keywords ──
    if (tl.includes('load balancer') || tl.includes('lb')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'A load balancer sits in front of your application servers and distributes incoming requests across the server fleet using algorithms like Round Robin, Least Connections, or IP Hash. It performs health checks on backend servers and automatically removes unhealthy nodes from the pool. Modern load balancers also terminate SSL, decompress traffic, and can route based on URL paths or HTTP headers.'
        });
        sections.push({
            label: '📐 Design Considerations',
            content: '• Avoid a single LB being a SPOF — use an active-passive or active-active pair with a floating IP (e.g., AWS ALB, HAProxy + Keepalived).\n• Layer 4 LBs operate on TCP (fast, no HTTP awareness). Layer 7 LBs route based on HTTP headers (smarter, slightly more overhead).\n• Sticky sessions (cookie-based affinity) can be used but breaks stateless architecture — avoid unless required.\n• With horizontal scaling, use consistent hashing if you need request affinity per user.'
        });
        sections.push({
            label: '📊 Scale Numbers',
            content: 'A single AWS ALB handles ~100,000 requests/sec with auto-scaling. At Netflix scale, the load balancer tier handles ~500Gbps of traffic across regions. For sub-millisecond routing, hardware LBs (F5) or DPDK-based software LBs are used.'
        });
    } else if (tl.includes('cache') || tl.includes('redis') || tl.includes('memcache')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'An in-memory cache stores frequently accessed data in RAM for sub-millisecond retrieval. Redis stores data as key-value pairs with rich data types (strings, hashes, sets, sorted sets, lists). Data is evicted using policies like LRU (Least Recently Used), LFU (Least Frequently Used), or TTL-based expiration. Redis Cluster shards data across nodes using consistent hashing, making it horizontally scalable.'
        });
        sections.push({
            label: '📐 Design Considerations',
            content: '• Cache-aside (lazy loading): application checks cache first, on miss fetches from DB and writes to cache. Most common pattern.\n• Write-through: every write goes to cache and DB simultaneously. Strong consistency but higher write latency.\n• Write-behind (write-back): writes go to cache immediately, async flush to DB. High throughput, risk of data loss on crash.\n• Cache stampede: when a popular key expires, hundreds of requests hit the DB simultaneously. Mitigate with mutex lock on cache miss or probabilistic early expiration.\n• Memory sizing: cache only your working set (most actively accessed ~20% of data).'
        });
        sections.push({
            label: '😮 Common Pitfalls',
            content: '• Cache invalidation is notoriously hard — "There are only two hard things in computer science"\n• Don\'t cache everything — low-hit-rate keys waste memory and increase eviction pressure on hot keys\n• Cold start problem: after cache restart, all requests hit the DB until the cache warms up\n• Hot keys: a single viral key can overload one Redis shard — use local in-memory L1 cache as a buffer'
        });
    } else if (tl.includes('database') || tl.includes(' db') || tl.includes('postgres') || tl.includes('mysql') || tl.includes('cassandra') || tl.includes('mongo')) {
        const isNoSQL = tl.includes('cassandra') || tl.includes('mongo') || tl.includes('dynamo') || tl.includes('nosql');
        sections.push({
            label: '⚙️ How It Works',
            content: isNoSQL
                ? 'NoSQL databases sacrifice strict ACID guarantees for horizontal scalability and flexible schemas. They excel at write-heavy workloads, time-series data, and scenarios where data access patterns are simple and predictable. Cassandra, for example, optimizes for write throughput by using an append-only storage engine (SSTable + Memtable) and distributing data using consistent hashing across a peer-to-peer ring.'
                : 'Relational databases organize data into tables with strict schemas and enforce ACID properties (Atomicity, Consistency, Isolation, Durability). They excell at complex queries with joins, foreign key constraints, and transactions. Data is stored in B-tree indexes for O(log n) lookups. Write-Ahead Logging (WAL) ensures durability — every write is recorded in a log before being applied to data pages.'
        });
        sections.push({
            label: '📐 Scaling Strategy',
            content: '• Vertical scaling (scale up): upgrade to a bigger machine. Simple but has a ceiling.\n• Read replicas: route read traffic to replicas, writes go to primary only. Common pattern for read-heavy systems.\n• Sharding (horizontal partitioning): split data across multiple database nodes by a partition key (user_id, geography). Eliminates join capability across shards — choose your partition key wisely.\n• CQRS: use separate optimized read models from write models. Read replicas serve as the read model.'
        });
        sections.push({
            label: '⚖️ SQL vs NoSQL Decision',
            content: '• Use SQL when: you need ACID transactions, complex queries, data relationships matter, schema is stable.\n• Use NoSQL when: you need horizontal scale, flexible schema, write-heavy workload, data access is simple and by primary key, you can tolerate eventual consistency.'
        });
    } else if (tl.includes('queue') || tl.includes('kafka') || tl.includes('pubsub') || tl.includes('message')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'A message queue decouples producers from consumers, enabling asynchronous communication. Kafka stores messages as an immutable append-only log partitioned across brokers. Each partition is replicated across N nodes (replication factor). Consumers read at their own pace using an offset pointer, which allows replay of past messages — a powerful feature for event sourcing and debugging. Messages are retained for a configurable time (default 7 days).'
        });
        sections.push({
            label: '📐 Design Considerations',
            content: '• Partitioning: messages with the same partition key always go to the same partition, guaranteeing ordering within a partition. Choose a partition key that distributes load evenly.\n• Consumer groups: multiple consumers in a group share the work — each partition is assigned to one consumer. Scale consumers up to match partition count.\n• At-least-once delivery: the default. Consumers may process a message multiple times on failure. Your consumer must be idempotent.\n• Exactly-once semantics: possible with Kafka transactions (since 0.11) but adds overhead — use only when truly needed.'
        });
        sections.push({
            label: '🆚 Kafka vs Redis Pub/Sub',
            content: '• Redis Pub/Sub: messages are ephemeral (not stored). If a consumer is down, it misses messages. Fast (in-memory), great for real-time event routing.\n• Kafka: messages are persisted on disk. Consumers can replay. Handles TB/day throughputs. Use for critical business events, audit logs, data pipelines.'
        });
    } else if (tl.includes('cdn') || tl.includes('edge') || tl.includes('content delivery')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'A CDN is a globally distributed network of edge servers (Points of Presence — PoPs) that cache static and dynamic content close to end users. When a user requests content, DNS resolves to the nearest edge node. On a cache HIT, the edge serves the response directly. On a MISS, it fetches from the origin server, caches the response, and returns it. Subsequent requests hit the cache. Geographic proximity reduces round-trip time from 200ms+ to 20ms.'
        });
        sections.push({
            label: '📐 Design Considerations',
            content: '• Cache-Control headers control TTL at the CDN edge. Set long TTLs for immutable assets (content-addressed URLs), short for dynamic content.\n• Push CDN: you pre-upload assets to the CDN. Good for large files (videos). Pull CDN: CDN fetches on first miss. Good for web assets.\n• CDN purging: invalidating cached content across all edge nodes takes 30s–5 min. Design around this by using versioned URLs for breaking changes.\n• Dynamic content acceleration: modern CDNs (Cloudflare, AWS CloudFront) can also accelerate API requests using optimized routing, TCP connection reuse, and TLS termination at the edge.'
        });
        sections.push({
            label: '💡 Senior Engineer Insight',
            content: 'Netflix built their own CDN (Open Connect) and placed custom servers inside ISPs. This dramatically reduces backbone transit costs — ISPs benefit because Netflix traffic stays within their network, and Netflix controls the delivery stack end-to-end. At scale, a custom CDN pays for itself vs. paying Akamai/Cloudflare per-byte fees.'
        });
    } else if (tl.includes('api gateway') || tl.includes('gateway')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'An API Gateway acts as the single entry point for all client traffic, sitting between clients and microservices. It handles cross-cutting concerns so individual services don\'t need to. The gateway receives a request, runs it through a chain of middleware (auth, rate limit, log), resolves the target service via service discovery, and proxies the request forward. Response flows back through the same chain.'
        });
        sections.push({
            label: '📐 Key Capabilities',
            content: '• Authentication & Authorization: validate JWT/OAuth tokens, enforce permissions, enrich requests with user identity\n• Rate Limiting: per-user and per-endpoint throttling prevents abuse\n• Request Routing: path-based, header-based, or version-based routing\n• Circuit Breaker: if a backend service is down, return a cached/fallback response instead of cascading failures\n• Request Transformation: translate between REST and gRPC, aggregate multiple service calls into one response (Backend for Frontend pattern)\n• Observability: centralized logging, distributed tracing, and metrics for every request'
        });
    } else if (tl.includes('websocket') || tl.includes('real-time') || tl.includes('socket')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'WebSocket is a persistent, full-duplex TCP connection between client and server. Unlike HTTP (request/response), both sides can send data at any time. The connection starts as an HTTP request and is "upgraded" to WebSocket via the Upgrade header. A single WebSocket server process can maintain tens of thousands of open connections. The server pushes events to connected clients without polling.'
        });
        sections.push({
            label: '📐 Scaling Challenges',
            content: '• Each WS connection is stateful (tied to a specific server process). This breaks horizontal scaling.\n• To scale: use a publish/subscribe broker (Redis Pub/Sub, Kafka) that all WS servers subscribe to. When a message is published, all WS servers receive it and push to their connected clients.\n• Connection limits: a single server can handle ~50K-100K concurrent WS connections (limited by OS file descriptors and memory). Plan node count accordingly.\n• Heartbeat: send ping/pong periodically to detect dead connections and free resources.'
        });
    } else if (tl.includes('search') || tl.includes('elasticsearch') || tl.includes('index')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'Full-text search is powered by an inverted index — a data structure that maps each unique word to a list of documents containing it. When you search "happy birthday", the engine looks up both words, finds the union/intersection of document lists, scores results by relevance (TF-IDF, BM25), and returns the top-k results. Elasticsearch distributes this across shards for parallelism and scales to billions of documents.'
        });
        sections.push({
            label: '📐 Design Considerations',
            content: '• Choose shard count carefully at index creation — resharding is expensive\n• Replicas increase read throughput and provide fault tolerance; at least 1 replica in production\n• Near real-time: documents are searchable ~1 second after indexing (index refresh interval)\n• Use bulk indexing APIs for high write throughput; avoid indexing one document at a time\n• Index lifecycle management: roll old indices to cheaper storage, delete after retention period'
        });
    } else if (tl.includes('notification') || tl.includes('push') || tl.includes('fcm') || tl.includes('apns')) {
        sections.push({
            label: '⚙️ How It Works',
            content: 'Push notifications require a Device Registration Service where each app install registers a device token. This token is sent to Apple Push Notification Service (APNS) or Google Firebase Cloud Messaging (FCM), which maintains a persistent connection to the device. Your backend sends a payload to APNS/FCM with the target device token, and they deliver it to the device. Neither the payload size nor the delivery timing is guaranteed — push is best-effort.'
        });
        sections.push({
            label: '📐 Scale Challenges',
            content: '• Fan-out: sending to 10M users means 10M API calls to APNS/FCM. Use batch APIs (FCM supports 500 tokens/request)\n• Rate limits: APNS limits to 4096 bytes/notification, FCM allows up to 4KB. Use a notification ID and have the app fetch content on receipt for large payloads\n• Deduplication: at-least-once delivery from your queue means the same notification may be sent twice. Add a deduplication ID\n• Opt-outs: track device tokens that receive permission denied (user disabled notifications) and remove from your database'
        });
    } else {
        // Generic elaboration for unlabeled component types
        sections.push({
            label: '⚙️ Technical Deep Dive',
            content: `${title} is a critical infrastructure component in the ${designTitle} architecture. It handles specific responsibilities within the system boundary, ensuring separation of concerns and enabling each layer to scale independently. The design choice to isolate this component reflects a microservices principle: each service should have a single, well-defined responsibility.`
        });
        sections.push({
            label: '📐 Design Considerations',
            content: '• Fault isolation: if this component fails, the blast radius should be contained. Use circuit breakers and fallbacks.\n• Observability: instrument with metrics (request rate, error rate, latency p50/p95/p99), logs, and distributed traces.\n• Horizontal scalability: stateless design enables easy horizontal scaling. Externalize any state to a distributed store.\n• Capacity planning: estimate peak QPS, average request size, and latency requirements before sizing.'
        });
    }

    // ── WHY THIS MATTERS ──
    sections.push({
        label: '🔑 Why This Design Choice Matters',
        content: `In ${designTitle}, this component prevents bottlenecks that would otherwise make the system unable to scale. Removing it or substituting a naive alternative (e.g., a single synchronous call instead of async processing) would cause cascading failures under load. FAANG interviews test whether you understand why each component exists, not just that it exists.`
    });

    return sections;
};

// ─── ComponentReferenceList ───────────────────────────────────────────────────

const SECTION_COLORS = {
    '🎯': '#a78bfa',   // role
    '⚙️': '#60a5fa',   // how it works
    '📐': '#FFC50F',   // design considerations
    '😮': '#E63946',   // pitfalls
    '⚖️': '#f97316',   // tradeoffs
    '🆚': '#f97316',   // comparisons
    '💡': '#63A361',   // insight
    '🔑': '#D49F00',   // why it matters
    '📊': '#60a5fa',   // numbers
};

const getSectionColor = (label) => {
    const emoji = [...label][0];
    return SECTION_COLORS[emoji] || '#999';
};

const ComponentReferenceList = ({ explanations, design, darkMode, onHighlight }) => {
    const [expandedKey, setExpandedKey] = React.useState(null);
    const [activeSection, setActiveSection] = React.useState(null);

    const handleToggle = (key) => {
        if (expandedKey === key) {
            setExpandedKey(null);
            setActiveSection(null);
        } else {
            setExpandedKey(key);
            setActiveSection(null);
        }
    };

    return (
        <Box>
            {Object.entries(explanations).map(([key, val], idx) => {
                const isOpen = expandedKey === key;
                const elaborated = isOpen ? elaborateComponent(val.title, val.text, design.title) : [];

                return (
                    <Box key={key} sx={{ mb: 1.5 }}>
                        {/* ── Component Card Header (clickable) ── */}
                        <Box
                            onClick={() => handleToggle(key)}
                            sx={{
                                display: 'flex', alignItems: 'center', gap: 2,
                                p: 2, borderRadius: isOpen ? '12px 12px 0 0' : 3,
                                cursor: 'pointer',
                                bgcolor: isOpen
                                    ? (darkMode ? 'rgba(255,197,15,0.1)' : 'rgba(255,197,15,0.1)')
                                    : (darkMode ? 'rgba(255,197,15,0.04)' : 'rgba(255,197,15,0.06)'),
                                border: '1px solid',
                                borderBottom: isOpen ? 'none' : '1px solid',
                                borderColor: isOpen ? '#FFC50F' : (darkMode ? 'rgba(255,197,15,0.12)' : 'rgba(255,197,15,0.2)'),
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    bgcolor: darkMode ? 'rgba(255,197,15,0.08)' : 'rgba(255,197,15,0.1)',
                                    borderColor: '#FFC50F'
                                }
                            }}
                        >
                            {/* Index badge */}
                            <Box sx={{
                                width: 30, height: 30, borderRadius: '10px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                bgcolor: isOpen ? '#FFC50F' : (darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.2)'),
                                flexShrink: 0,
                            }}>
                                <Typography variant="caption" sx={{ fontWeight: 800, color: isOpen ? '#1a1025' : '#D49F00', fontSize: '0.75rem' }}>
                                    {idx + 1}
                                </Typography>
                            </Box>

                            {/* Title + preview */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="body2" sx={{ fontWeight: 700, color: isOpen ? '#FFC50F' : '#D49F00', mb: 0.2 }}>
                                    {val.title}
                                </Typography>
                                {!isOpen && (
                                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {val.text.slice(0, 90)}{val.text.length > 90 ? '…' : ''}
                                    </Typography>
                                )}
                            </Box>

                            {/* Action chips */}
                            <Box sx={{ display: 'flex', gap: 1, flexShrink: 0, alignItems: 'center' }}>
                                {isOpen && (
                                    <Chip
                                        label="Highlight in Diagram"
                                        size="small"
                                        onClick={(e) => { e.stopPropagation(); onHighlight(key); }}
                                        sx={{ cursor: 'pointer', bgcolor: 'rgba(99,163,97,0.15)', color: '#63A361', fontWeight: 600, fontSize: '0.68rem' }}
                                    />
                                )}
                                <Box sx={{
                                    width: 24, height: 24, borderRadius: '8px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'transform 0.2s',
                                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                    bgcolor: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                                }}>
                                    <ExpandMoreIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                </Box>
                            </Box>
                        </Box>

                        {/* ── Expanded Detail Panel ── */}
                        {isOpen && (
                            <Box sx={{
                                border: '1px solid', borderTop: 'none',
                                borderColor: '#FFC50F',
                                borderRadius: '0 0 12px 12px',
                                bgcolor: darkMode ? 'rgba(20,12,38,0.8)' : 'rgba(255,255,255,0.95)',
                                overflow: 'hidden',
                            }}>
                                {/* Section Nav Pills */}
                                <Box sx={{ display: 'flex', gap: 0.75, p: 1.5, pb: 0, flexWrap: 'wrap', borderBottom: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}>
                                    {elaborated.map((sec, i) => (
                                        <Chip
                                            key={i}
                                            label={sec.label}
                                            size="small"
                                            onClick={() => setActiveSection(activeSection === i ? null : i)}
                                            sx={{
                                                cursor: 'pointer',
                                                mb: 1,
                                                fontWeight: 600,
                                                fontSize: '0.68rem',
                                                bgcolor: activeSection === i
                                                    ? `${getSectionColor(sec.label)}22`
                                                    : (darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'),
                                                color: activeSection === i ? getSectionColor(sec.label) : 'text.secondary',
                                                border: '1px solid',
                                                borderColor: activeSection === i ? getSectionColor(sec.label) : 'transparent',
                                                transition: 'all 0.15s',
                                            }}
                                        />
                                    ))}
                                </Box>

                                {/* Section Content */}
                                <Box sx={{ p: 2.5 }}>
                                    {(activeSection === null ? elaborated : [elaborated[activeSection]]).map((sec, i) => (
                                        <Box
                                            key={i}
                                            sx={{
                                                mb: activeSection === null && i < elaborated.length - 1 ? 3 : 0,
                                                pb: activeSection === null && i < elaborated.length - 1 ? 3 : 0,
                                                borderBottom: activeSection === null && i < elaborated.length - 1
                                                    ? '1px solid'
                                                    : 'none',
                                                borderColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                                <Box sx={{ width: 3, height: 20, borderRadius: 2, bgcolor: getSectionColor(sec.label) }} />
                                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: getSectionColor(sec.label) }}>
                                                    {sec.label}
                                                </Typography>
                                            </Box>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                component="div"
                                                sx={{
                                                    lineHeight: 1.9,
                                                    whiteSpace: 'pre-line',
                                                    pl: 1.5,
                                                    '& strong': { color: darkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)', fontWeight: 600 }
                                                }}
                                            >
                                                {sec.content}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Box>
                );
            })}
        </Box>
    );
};



const CurveballCard = ({ index, question, hint, darkMode }) => {
    const [showHint, setShowHint] = React.useState(false);
    return (
        <Box sx={{
            p: 2.5, mb: 2, borderRadius: 3,
            bgcolor: darkMode ? 'rgba(230,57,70,0.05)' : 'rgba(230,57,70,0.03)',
            border: '1px solid', borderColor: darkMode ? 'rgba(230,57,70,0.15)' : 'rgba(230,57,70,0.12)',
        }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <Typography variant="body1" sx={{ fontWeight: 800, color: '#E63946', minWidth: 28 }}>{index + 1}.</Typography>
                <Box sx={{ flex: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, lineHeight: 1.6, mb: 1 }} className="text-black">
                        {question}
                    </Typography>
                    <Chip
                        label={showHint ? 'Hide Hint' : 'Reveal Hint'}
                        size="small"
                        onClick={() => setShowHint(!showHint)}
                        sx={{
                            cursor: 'pointer', fontWeight: 600, fontSize: '0.7rem',
                            bgcolor: showHint ? 'rgba(99,163,97,0.15)' : 'rgba(255,197,15,0.12)',
                            color: showHint ? '#63A361' : '#D49F00',
                        }}
                    />
                    {showHint && (
                        <Typography variant="body2" sx={{
                            mt: 1.5, p: 1.5, borderRadius: 2, lineHeight: 1.7,
                            bgcolor: darkMode ? 'rgba(99,163,97,0.08)' : 'rgba(99,163,97,0.05)',
                            color: darkMode ? '#c0e8c0' : '#2D5A2B',
                            border: '1px solid',
                            borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.15)',
                        }}>
                            💡 {hint}
                        </Typography>
                    )}
                </Box>
            </Box>
        </Box>
    );
};

// ─── Component ────────────────────────────────────────────────────────────────

const SystemDesignViewer = ({ design, onBack }) => {
    const [activeModule, setActiveModule] = useState(0);
    const [selectedNode, setSelectedNode] = useState(null);
    const [viewerTab, setViewerTab] = useState(0);
    const [copied, setCopied] = useState(false);
    const { darkMode } = useDarkMode();

    const module = design.architecture[activeModule];
    const techStack = getSmartTechStack(module, design);

    // Deduplicate explanations by (title + text) pair
    const uniqueExplanations = Object.entries(module.explanations || {}).reduce((acc, [key, val]) => {
        const dup = Object.values(acc).some(v => v.title === val.title && v.text === val.text);
        if (!dup) acc[key] = val;
        return acc;
    }, {});

    const handleModuleChange = (index) => {
        setActiveModule(index);
        setSelectedNode(null);
    };

    // Clicking a node → always jump to Diagram tab + show explanation
    const handleNodeClick = (nodeId) => {
        setSelectedNode(nodeId);
        setViewerTab(0);
    };

    const handleCopyMermaid = () => {
        navigator.clipboard.writeText(module.mermaid || '');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const tips = design.interview_tips || INTERVIEW_TIPS[design.id] || DEFAULT_TIPS;
    const tradeoffs = design.tradeoffs || TRADE_OFFS[design.id] || DEFAULT_TRADEOFFS;

    return (
        <Box sx={{ width: '100%', maxWidth: '1300px', mx: 'auto', mt: { xs: 1, sm: 2 } }}>

            {/* ── Header ── */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: { xs: 2, md: 4 }, gap: { xs: 1, sm: 2 } }}>
                <IconButton onClick={onBack} size="small" sx={{ mt: 0.5, bgcolor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', flexShrink: 0 }}>
                    <ArrowBackIcon />
                </IconButton>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis' }} className="text-black">{design.title}</Typography>
                    <Box sx={{ display: 'flex', gap: 0.75, mt: 0.75, flexWrap: 'wrap' }}>
                        <Chip label={design.difficulty} size="small" sx={{ bgcolor: design.difficulty === 'Hard' ? 'rgba(230,57,70,0.15)' : 'rgba(255,197,15,0.15)', color: design.difficulty === 'Hard' ? '#E63946' : '#FFC50F', fontWeight: 700 }} />
                        {(design.tags || []).slice(0, 4).map(tag => <Chip key={tag} label={tag} size="small" variant="outlined" />)}
                    </Box>
                    <Paper elevation={0} sx={{ mt: 1.5, p: { xs: 1.5, sm: 2.5 }, bgcolor: darkMode ? 'rgba(255,197,15,0.06)' : 'rgba(255,197,15,0.08)', border: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.2)' : 'rgba(255,197,15,0.3)', borderRadius: 3 }}>
                        <Typography variant="body2" sx={{ lineHeight: 1.8, color: 'text.secondary' }}>{design.description}</Typography>
                    </Paper>
                </Box>
            </Box>

            <Grid container spacing={{ xs: 2, md: 3 }}>
                {/* ── Left: Module Selector ── */}
                <Grid item xs={12} md={3}>
                    {/* Mobile: horizontal scrolling chips; Desktop: vertical sticky sidebar */}
                    <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 2 }}>
                        <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5, '-webkit-overflow-scrolling': 'touch', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
                            {design.architecture.map((mod, idx) => (
                                <Chip
                                    key={mod.id}
                                    label={mod.name}
                                    onClick={() => handleModuleChange(idx)}
                                    sx={{
                                        flexShrink: 0, cursor: 'pointer', fontWeight: activeModule === idx ? 700 : 500,
                                        bgcolor: activeModule === idx ? 'rgba(255,197,15,0.18)' : 'transparent',
                                        color: activeModule === idx ? '#D49F00' : 'text.secondary',
                                        border: '1px solid',
                                        borderColor: activeModule === idx ? '#FFC50F' : (darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'),
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>
                    <Paper elevation={2} sx={{ p: 2, bgcolor: darkMode ? 'rgba(30,20,50,0.7)' : 'rgba(255,255,255,0.85)', borderRadius: 4, border: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.3)', position: { md: 'sticky' }, top: { md: 80 }, display: { xs: 'none', md: 'block' } }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'text.secondary', mb: 2, display: 'block' }}>
                            Modules
                        </Typography>
                        {design.architecture.map((mod, idx) => (
                            <Box
                                key={mod.id}
                                onClick={() => handleModuleChange(idx)}
                                sx={{
                                    display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, mb: 1,
                                    cursor: 'pointer', borderRadius: 2,
                                    bgcolor: activeModule === idx ? (darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.12)') : 'transparent',
                                    border: '1px solid', borderColor: activeModule === idx ? '#FFC50F' : 'transparent',
                                    transition: 'all 0.2s ease',
                                    '&:hover': { bgcolor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }
                                }}
                            >
                                {getModuleIcon(mod.id)}
                                <Typography variant="body2" sx={{ fontWeight: activeModule === idx ? 700 : 400, color: activeModule === idx ? '#D49F00' : 'text.primary', lineHeight: 1.3, fontSize: '0.85rem' }}>
                                    {mod.name}
                                </Typography>
                            </Box>
                        ))}

                        <Box sx={{ mt: 2, p: 1.5, bgcolor: darkMode ? 'rgba(99,163,97,0.08)' : 'rgba(99,163,97,0.07)', borderRadius: 2, border: '1px solid', borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.25)' }}>
                            <Box sx={{ display: 'flex', gap: 0.8, alignItems: 'center', mb: 0.5 }}>
                                <SchoolIcon sx={{ fontSize: 14, color: '#63A361' }} />
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#63A361' }}>Interview Mode</Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                                Check the "Interview Tips" tab for what to say in your next SD round.
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>

                {/* ── Right: Content ── */}
                <Grid item xs={12} md={9}>
                    {/* Module Intro */}
                    <Box sx={{ mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                            {getModuleIcon(module.id)}
                            <Typography variant="h5" sx={{ fontWeight: 700 }} className="text-black">{module.name}</Typography>
                        </Box>
                        {/* The formal technical description */}
                        <Typography variant="body1" sx={{ lineHeight: 1.8, color: 'text.secondary', mb: 2 }}>{module.description}</Typography>

                        {/* Beginner's Primer - Start with nothing */}
                        <Paper elevation={0} sx={{ p: 2, borderRadius: 3, bgcolor: darkMode ? 'rgba(99,163,97,0.1)' : 'rgba(99,163,97,0.06)', border: '1px dashed', borderColor: 'rgba(99,163,97,0.5)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                <ChildCareIcon sx={{ color: '#63A361', fontSize: 20 }} />
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#63A361', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    ELI5: Starting from Scratch
                                </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, fontWeight: 500 }}>
                                {getBeginnerPrimer(module.name, design.title)}
                            </Typography>
                        </Paper>
                    </Box>

                    {/* ── Tabbed Content Panel ── */}
                    <Paper elevation={2} sx={{ mb: 3, bgcolor: darkMode ? 'rgba(20,12,38,0.8)' : 'rgba(255,255,255,0.9)', borderRadius: 4, border: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.3)', overflow: 'hidden' }}>
                        <Tabs
                            value={viewerTab}
                            onChange={(_, v) => setViewerTab(v)}
                            variant="scrollable"
                            scrollButtons="auto"
                            sx={{ px: 1, borderBottom: '1px solid', borderColor: 'divider', '& .MuiTabs-indicator': { bgcolor: '#FFC50F' }, '& .MuiTabs-scrollButtons': { color: '#D49F00' } }}
                        >
                            {VIEWER_TABS.map((t, i) => (
                                <Tab key={t} label={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                                        {i === 1 && <RocketLaunchIcon sx={{ fontSize: 15 }} />}
                                        {i === 2 && <TipsAndUpdatesIcon sx={{ fontSize: 15 }} />}
                                        {i === 3 && <BalanceIcon sx={{ fontSize: 15 }} />}
                                        {i === 4 && <AssignmentIcon sx={{ fontSize: 15 }} />}
                                        {i === 5 && <QuizIcon sx={{ fontSize: 15 }} />}
                                        {i === 6 && <AttachMoneyIcon sx={{ fontSize: 15 }} />}
                                        {t}
                                    </Box>
                                } sx={{ textTransform: 'none', fontWeight: 600, minWidth: 'auto', px: 2, '&.Mui-selected': { color: '#D49F00' } }} />
                            ))}
                        </Tabs>

                        {/*
                         * IMPORTANT: All 3 tab panels are ALWAYS in the DOM.
                         * We use display:none instead of conditional rendering so the Mermaid
                         * component never unmounts (which would force a re-render / SVG rebuild
                         * and break the click-to-explain panel every time you switch tabs).
                         */}

                        {/* TAB 0 – Diagram + click-to-explain */}
                        <Box sx={{ display: viewerTab === 0 ? 'block' : 'none' }}>
                            <Grid container>
                                {/* Diagram */}
                                <Grid item xs={12} lg={module.explanations ? 7 : 12}>
                                    <Box sx={{ p: { xs: 2, md: 3 }, position: 'relative' }}>
                                        <Tooltip title={copied ? 'Copied!' : 'Copy Mermaid source'} placement="top">
                                            <IconButton
                                                size="small"
                                                onClick={handleCopyMermaid}
                                                sx={{
                                                    position: 'absolute', top: 16, left: 16, zIndex: 5,
                                                    bgcolor: darkMode ? 'rgba(30,20,50,0.8)' : 'rgba(255,255,255,0.9)',
                                                    border: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                                                    '&:hover': { bgcolor: darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.1)' }
                                                }}
                                            >
                                                {copied ? <CheckIcon sx={{ fontSize: 14, color: '#63A361' }} /> : <ContentCopyIcon sx={{ fontSize: 14 }} />}
                                            </IconButton>
                                        </Tooltip>
                                        <Mermaid
                                            chart={module.mermaid}
                                            darkMode={darkMode}
                                            onNodeClick={handleNodeClick}
                                        />
                                    </Box>
                                </Grid>

                                {/* Click-to-explain panel */}
                                {module.explanations && (
                                    <Grid item xs={12} lg={5}>
                                        <Divider orientation="vertical" sx={{ display: { xs: 'none', lg: 'block' } }} />
                                        <Divider sx={{ display: { xs: 'block', lg: 'none' } }} />
                                        <Box sx={{ p: 3, height: '100%', minHeight: 300 }}>
                                            {selectedNode && module.explanations[selectedNode] ? (
                                                <Box>
                                                    <Chip label="Component Info" size="small" sx={{ mb: 1.5, bgcolor: 'rgba(255,197,15,0.15)', color: '#D49F00', fontWeight: 700 }} />
                                                    <Typography variant="h6" sx={{ color: '#D49F00', fontWeight: 700, mb: 1.5 }}>
                                                        {module.explanations[selectedNode].title}
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: darkMode ? '#e8e0f0' : '#5B532C', lineHeight: 1.8 }}>
                                                        {module.explanations[selectedNode].text}
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.55, pt: 4 }}>
                                                    <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>👆</Typography>
                                                    <Typography variant="body2" align="center" color="text.secondary">
                                                        Click any highlighted component in the diagram to see a detailed breakdown here.
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    </Grid>
                                )}
                            </Grid>
                        </Box>

                        {/* TAB 1 – Step-by-Step Build (Scaling) */}
                        <Box sx={{ display: viewerTab === 1 ? 'block' : 'none', p: 3 }}>
                            <ScalingEvolution design={design} darkMode={darkMode} />
                        </Box>

                        {/* TAB 2 – Interview Tips */}
                        <Box sx={{ display: viewerTab === 2 ? 'block' : 'none', p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                                <TipsAndUpdatesIcon sx={{ color: '#FFC50F' }} />
                                <Typography variant="h6" sx={{ fontWeight: 700 }} className="text-black">What to Say in Your Interview</Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
                                Key talking points, gotchas, and clarifying questions a strong candidate would naturally raise when designing <strong>{design.title}</strong>. Lead with these to signal senior-level thinking.
                            </Typography>
                            {tips.map((tip, i) => {
                                // Tips arrive as "💬 First sentence. Rest of detail."
                                // Split leading emoji and emphasise the first sentence.
                                const emojiMatch = tip.match(/^(\p{Emoji_Presentation}|\p{Extended_Pictographic})\s*/u);
                                const emoji = emojiMatch ? emojiMatch[0].trim() : '💡';
                                const body = emojiMatch ? tip.slice(emojiMatch[0].length) : tip;
                                const periodIdx = body.indexOf('. ');
                                const lead = periodIdx > 0 ? body.slice(0, periodIdx + 1) : body;
                                const rest = periodIdx > 0 ? body.slice(periodIdx + 2) : '';
                                return (
                                    <Box key={i} sx={{
                                        display: 'flex', gap: 2, p: 2.5, mb: 1.5, borderRadius: 3,
                                        bgcolor: darkMode ? 'rgba(255,197,15,0.05)' : 'rgba(255,197,15,0.07)',
                                        border: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.2)',
                                        transition: 'transform 0.15s, box-shadow 0.15s',
                                        '&:hover': { transform: 'translateX(4px)', boxShadow: '0 4px 14px rgba(255,197,15,0.12)' }
                                    }}>
                                        <Box sx={{
                                            flexShrink: 0, width: 40, height: 40, borderRadius: '12px', fontSize: '1.3rem',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            bgcolor: darkMode ? 'rgba(255,197,15,0.12)' : 'rgba(255,197,15,0.18)',
                                        }}>{emoji}</Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 700, color: darkMode ? '#FFC50F' : '#5B532C', lineHeight: 1.7, mb: rest ? 0.5 : 0 }}>
                                                {lead}
                                            </Typography>
                                            {rest && (
                                                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.75 }}>
                                                    {rest}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Box>

                        {/* TAB 3 – Trade-offs */}
                        <Box sx={{ display: viewerTab === 3 ? 'block' : 'none', p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                                <BalanceIcon sx={{ color: '#FFC50F' }} />
                                <Typography variant="h6" sx={{ fontWeight: 700 }} className="text-black">Design Trade-offs</Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
                                Every architectural decision has consequences. A great engineer explains <em>why</em> they chose one option over another.
                            </Typography>
                            <Box sx={{ overflowX: 'auto' }}>
                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0, minWidth: 520 }}>
                                    {/* Header row */}
                                    {['Decision / Option', '✅ Pros', '❌ Cons'].map(h => (
                                        <Box key={h} sx={{ p: 1.5, bgcolor: darkMode ? 'rgba(255,197,15,0.12)' : 'rgba(255,197,15,0.15)', borderBottom: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.25)' : 'rgba(255,197,15,0.3)' }}>
                                            <Typography variant="caption" sx={{ fontWeight: 700, color: '#D49F00', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</Typography>
                                        </Box>
                                    ))}
                                    {/* Data rows */}
                                    {tradeoffs.map((row, i) => {
                                        const rowBg = darkMode ? (i % 2 === 0 ? 'rgba(30,20,50,0.6)' : 'rgba(20,12,38,0.5)') : (i % 2 === 0 ? 'rgba(255,255,255,0.7)' : 'rgba(245,245,245,0.7)');
                                        const border = '1px solid';
                                        const bColor = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
                                        return (
                                            <React.Fragment key={i}>
                                                <Box sx={{ p: 1.5, bgcolor: rowBg, borderBottom: border, borderColor: bColor }}>
                                                    <Typography variant="body2" sx={{ fontWeight: 700 }} className="text-black">{row.option}</Typography>
                                                </Box>
                                                <Box sx={{ p: 1.5, bgcolor: rowBg, borderBottom: border, borderLeft: border, borderColor: bColor }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>{row.pro}</Typography>
                                                </Box>
                                                <Box sx={{ p: 1.5, bgcolor: rowBg, borderBottom: border, borderLeft: border, borderColor: bColor }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>{row.con}</Typography>
                                                </Box>
                                            </React.Fragment>
                                        );
                                    })}
                                </Box>
                            </Box>
                        </Box>

                        {/* TAB 4 – Requirements */}
                        <Box sx={{ display: viewerTab === 4 ? 'block' : 'none', p: 3 }}>
                            {(() => {
                                const reqs = design.requirements || (getRequirements(design.id).functional.length > 1 ? getRequirements(design.id) : (EXTENDED_REQUIREMENTS[design.id] || getRequirements(design.id)));
                                return (
                                    <>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                                            <AssignmentIcon sx={{ color: '#FFC50F' }} />
                                            <Typography variant="h6" sx={{ fontWeight: 700 }} className="text-black">Requirement Clarification</Typography>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
                                            A great design starts by clarifying requirements. Here's how a senior engineer would break down <strong>{design.title}</strong>.
                                        </Typography>
                                        <Grid container spacing={3}>
                                            <Grid item xs={12} md={6}>
                                                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, bgcolor: darkMode ? 'rgba(99,163,97,0.06)' : 'rgba(99,163,97,0.05)', border: '1px solid', borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.25)' }}>
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#63A361', mb: 1.5 }}>✅ Functional Requirements</Typography>
                                                    {reqs.functional.map((r, i) => (
                                                        <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'flex-start' }}>
                                                            <Typography variant="body2" sx={{ color: '#63A361', fontWeight: 700, mt: 0.1 }}>•</Typography>
                                                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>{r}</Typography>
                                                        </Box>
                                                    ))}
                                                </Paper>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, bgcolor: darkMode ? 'rgba(255,197,15,0.05)' : 'rgba(255,197,15,0.04)', border: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.2)' }}>
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#D49F00', mb: 1.5 }}>⚡ Non-Functional Requirements</Typography>
                                                    {reqs.nonFunctional.map((r, i) => (
                                                        <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'flex-start' }}>
                                                            <Typography variant="body2" sx={{ color: '#D49F00', fontWeight: 700, mt: 0.1 }}>•</Typography>
                                                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>{r}</Typography>
                                                        </Box>
                                                    ))}
                                                </Paper>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, bgcolor: darkMode ? 'rgba(167,139,250,0.06)' : 'rgba(167,139,250,0.04)', border: '1px solid', borderColor: darkMode ? 'rgba(167,139,250,0.2)' : 'rgba(167,139,250,0.15)' }}>
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#a78bfa', mb: 1.5 }}>📐 Scale Estimation</Typography>
                                                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
                                                        {Object.entries(reqs.scale).map(([key, val]) => (
                                                            <Box key={key}>
                                                                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: '#a78bfa', letterSpacing: 0.5 }}>{key}</Typography>
                                                                <Typography variant="body2" color="text.secondary">{val}</Typography>
                                                            </Box>
                                                        ))}
                                                    </Box>
                                                </Paper>
                                            </Grid>
                                        </Grid>
                                    </>
                                );
                            })()}
                        </Box>

                        {/* TAB 5 – Curveball Questions */}
                        <Box sx={{ display: viewerTab === 5 ? 'block' : 'none', p: 3 }}>
                            {(() => {
                                const curveballs = design.curveballs || (getCurveballs(design.id).length > 1 ? getCurveballs(design.id) : (EXTENDED_CURVEBALLS[design.id] || getCurveballs(design.id)));
                                return (
                                    <>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                                            <QuizIcon sx={{ color: '#E63946' }} />
                                            <Typography variant="h6" sx={{ fontWeight: 700 }} className="text-black">Real Interview Curveballs</Typography>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
                                            These are the follow-up questions that separate top candidates. Can you answer them confidently?
                                        </Typography>
                                        {curveballs.map((cb, i) => (
                                            <CurveballCard key={i} index={i} question={cb.q} hint={cb.hint} darkMode={darkMode} />
                                        ))}
                                    </>
                                );
                            })()}
                        </Box>

                        {/* TAB 6 – Costs */}
                        <Box sx={{ display: viewerTab === 6 ? 'block' : 'none', p: 3 }}>
                            {(() => {
                                const costs = design.costs || (getCostData(design.id).length > 0 ? getCostData(design.id) : (EXTENDED_COSTS[design.id] || []));
                                if (costs.length === 0) return (
                                    <Box sx={{ textAlign: 'center', py: 4, opacity: 0.5 }}>
                                        <Typography variant="body1" color="text.secondary">Cost data for this design coming soon.</Typography>
                                    </Box>
                                );
                                return (
                                    <>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                                            <AttachMoneyIcon sx={{ color: '#63A361' }} />
                                            <Typography variant="h6" sx={{ fontWeight: 700 }} className="text-black">Cost Awareness</Typography>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
                                            Senior engineers think about economics, not just technology. Here's what <strong>{design.title}</strong> costs to run.
                                        </Typography>
                                        <Box sx={{ overflowX: 'auto' }}>
                                            <Box sx={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.7fr 1fr', gap: 0, minWidth: 520 }}>
                                                {['Component', 'Spec', 'Monthly Cost', 'Note'].map(h => (
                                                    <Box key={h} sx={{ p: 1.5, bgcolor: darkMode ? 'rgba(99,163,97,0.12)' : 'rgba(99,163,97,0.1)', borderBottom: '1px solid', borderColor: darkMode ? 'rgba(99,163,97,0.25)' : 'rgba(99,163,97,0.3)' }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#63A361', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</Typography>
                                                    </Box>
                                                ))}
                                                {costs.map((row, i) => {
                                                    const isTotal = row.component.includes('Total');
                                                    const rowBg = isTotal
                                                        ? (darkMode ? 'rgba(99,163,97,0.08)' : 'rgba(99,163,97,0.06)')
                                                        : (darkMode ? (i % 2 === 0 ? 'rgba(30,20,50,0.6)' : 'rgba(20,12,38,0.5)') : (i % 2 === 0 ? 'rgba(255,255,255,0.7)' : 'rgba(245,245,245,0.7)'));
                                                    const bColor = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
                                                    return (
                                                        <React.Fragment key={i}>
                                                            <Box sx={{ p: 1.5, bgcolor: rowBg, borderBottom: '1px solid', borderColor: bColor }}>
                                                                <Typography variant="body2" sx={{ fontWeight: isTotal ? 800 : 600 }} className="text-black">{row.component}</Typography>
                                                            </Box>
                                                            <Box sx={{ p: 1.5, bgcolor: rowBg, borderBottom: '1px solid', borderLeft: '1px solid', borderColor: bColor }}>
                                                                <Typography variant="caption" color="text.secondary">{row.spec}</Typography>
                                                            </Box>
                                                            <Box sx={{ p: 1.5, bgcolor: rowBg, borderBottom: '1px solid', borderLeft: '1px solid', borderColor: bColor }}>
                                                                <Typography variant="body2" sx={{ fontWeight: 700, color: isTotal ? '#63A361' : '#D49F00' }}>{row.monthly}</Typography>
                                                            </Box>
                                                            <Box sx={{ p: 1.5, bgcolor: rowBg, borderBottom: '1px solid', borderLeft: '1px solid', borderColor: bColor }}>
                                                                <Typography variant="caption" color="text.secondary">{row.note}</Typography>
                                                            </Box>
                                                        </React.Fragment>
                                                    );
                                                })}
                                            </Box>
                                        </Box>
                                    </>
                                );
                            })()}
                        </Box>

                        {/* TAB 7 – Bottleneck Explorer */}
                        <Box sx={{ display: viewerTab === 7 ? 'block' : 'none', p: 3 }}>
                            <BottleneckExplorer design={design} darkMode={darkMode} />
                        </Box>

                        {/* TAB 8 – Interview Simulation */}
                        <Box sx={{ display: viewerTab === 8 ? 'block' : 'none', p: 3 }}>
                            <InterviewSimulator
                                design={design}
                                darkMode={darkMode}
                                onComplete={(score) => { setViewerTab(0); }}
                            />
                        </Box>

                    </Paper>

                    {/* ── Tech Stack ── */}
                    <Paper elevation={1} sx={{ mb: 3, p: 3, bgcolor: darkMode ? 'rgba(99,163,97,0.06)' : 'rgba(99,163,97,0.05)', borderRadius: 4, border: '1px solid', borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.25)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <CheckCircleOutlineIcon sx={{ color: '#63A361', fontSize: 20 }} />
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#63A361' }}>
                                Recommended Tech Stack
                                <Typography component="span" variant="caption" sx={{ ml: 1, color: 'text.secondary', fontWeight: 400 }}>
                                    (contextual to this module)
                                </Typography>
                            </Typography>
                        </Box>
                        <Grid container spacing={2}>
                            {techStack.map(tech => (
                                <Grid item xs={12} sm={techStack.length <= 2 ? 6 : 3} key={tech.label}>
                                    <Box sx={{ p: 2, bgcolor: darkMode ? 'rgba(30,20,50,0.6)' : 'rgba(255,255,255,0.7)', borderRadius: 2, border: '1px solid', borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.3)', textAlign: 'center' }}>
                                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#63A361', mb: 0.3 }}>{tech.label}</Typography>
                                        <Typography variant="caption" color="text.secondary">{tech.note}</Typography>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>

                    {/* ── Component Reference Guide (deduped) ── */}
                    {Object.keys(uniqueExplanations).length > 0 && (
                        <Accordion disableGutters elevation={1} defaultExpanded sx={{ borderRadius: '12px !important', border: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', bgcolor: darkMode ? 'rgba(30,20,50,0.5)' : 'rgba(255,255,255,0.7)', '&:before': { display: 'none' } }}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                    <SchoolIcon sx={{ color: '#FFC50F', fontSize: 20 }} />
                                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                        📖 Complete Component Reference Guide
                                    </Typography>
                                    <Chip
                                        label={`${Object.keys(uniqueExplanations).length} components`}
                                        size="small"
                                        sx={{ bgcolor: 'rgba(255,197,15,0.12)', color: '#D49F00', fontWeight: 700, fontSize: '0.7rem' }}
                                    />
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails sx={{ pt: 0 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2, px: 0.5 }}>
                                    Click any component to see an in-depth explanation of its role, design rationale, and tradeoffs.
                                </Typography>
                                <ComponentReferenceList
                                    explanations={uniqueExplanations}
                                    design={design}
                                    darkMode={darkMode}
                                    onHighlight={(key) => { setSelectedNode(key); setViewerTab(0); }}
                                />
                            </AccordionDetails>
                        </Accordion>
                    )}
                </Grid>
            </Grid>
        </Box>
    );
};

export default SystemDesignViewer;
