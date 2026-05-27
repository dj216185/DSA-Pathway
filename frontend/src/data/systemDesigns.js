export const systemDesigns = [
    {
        id: "url-shortener",
        title: "URL Shortener (like Bitly)",
        difficulty: "Medium",
        description: "Design a service that creates short aliases for long URLs and redirects users when they visit the short link. Focuses on read-heavy workloads, aggressive caching, and generating unique collision-free aliases.",
        tags: ["Scalability", "Caching", "Database Design", "Hashing"],
        architecture: [
            {
                id: "hld",
                name: "High-Level Design (HLD)",
                description: "A standard highly-scalable layout. Users hit the load balancer, which distributes traffic to stateless API servers. For read and write operations, the API servers first interact with a memory cache layer before hitting the persistent database.",
                mermaid: `
graph TD
    Client[Client Browser / Mobile] -->|HTTP| LB[Load Balancer]
    LB -->|Round Robin| WEB1[Web Server 1]
    LB -->|Round Robin| WEB2[Web Server 2]
    LB -->|Round Robin| WEB3[Web Server n]
    
    subgraph Service Layer ["Service Layer"]
        WEB1
        WEB2
        WEB3
    end
    
    WEB1 -->|Read/Write| Cache[(Redis Cache)]
    WEB2 -->|Read/Write| Cache
    WEB3 -->|Read/Write| Cache
    
    WEB1 -->|Persist| DB[(Primary Database - RDBMS/NoSQL)]
    WEB2 -->|Persist| DB
    WEB3 -->|Persist| DB
    
    DB -.->|Replication| DB_Replica1[(DB Replica 1)]
    DB -.->|Replication| DB_Replica2[(DB Replica 2)]
    
    Cache -.->|Read| WEB1
    Cache -.->|Read| WEB1
    Cache -.->|Read| WEB2
        `,
                explanations: {
                    "Client": {
                        title: "Client Boundary",
                        text: "Mobile apps or desktop browsers. They perform DNS lookups to find the Load Balancer IP and issue standard HTTP GET/POST requests."
                    },
                    "LB": {
                        title: "Load Balancer",
                        text: "A Layer 7 proxy (like NGINX or HAProxy) that distributes incoming traffic across multiple web servers. It terminates SSL/TLS, protecting internal servers."
                    },
                    "WEB1": {
                        title: "Stateless API Server",
                        text: "Node.js, Go, or Python workers. They must be completely stateless so they can be horizontally scaled up (adding WEB4, WEB5) during traffic spikes."
                    },
                    "WEB2": {
                        title: "Stateless API Server",
                        text: "Another instance of our web tier handling incoming requests."
                    },
                    "WEB3": {
                        title: "Stateless API Server",
                        text: "Another instance of our web tier to ensure high availability."
                    },
                    "Cache": {
                        title: "Distributed Cache (Redis/Memcached)",
                        text: "The most critical component for read speed. Because shortened URLs resolve constantly, checking memory is ~1ms vs ~10-20ms for disk. Usually employs an LRU eviction policy."
                    },
                    "DB": {
                        title: "Primary Database",
                        text: "Often a relational DB (PostgreSQL/MySQL) or a document store. Since URL shortening requires few relations but huge volume, many systems use a NoSQL store like Cassandra or DynamoDB for easy global scaling."
                    }
                }
            },
            {
                id: "lld-db",
                name: "Database Schema (LLD)",
                description: "The data model is extremely simple but needs to be optimized for read speed. We store the original URL and the generated short hash.",
                mermaid: `
erDiagram
    URL_MAPPING {
        string short_hash PK "Primary Key (e.g., aBcDeF)"
        string original_url "The long URL to redirect to"
        timestamp created_at "Creation specific time"
        timestamp expiration_date "When the link expires"
        int user_id FK "Optional: User who created it"
    }
    USER {
        int user_id PK
        string email
        string plan_type
    }
    USER ||--o{ URL_MAPPING : creates
        `,
                explanations: {
                    "URL_MAPPING": {
                        title: "URL_MAPPING Table",
                        text: "Stores the core relationship. The short_hash (e.g. 'aBcDeF') is indexed or used as the Primary Key for immediate O(1) lookups."
                    },
                    "USER": {
                        title: "USER Metadata Table",
                        text: "Separated from the core mapping table. This allows fast URL resolutions without loading heavy user profile data."
                    }
                }
            },
            {
                id: "lld-api",
                name: "API Design & Data Flow (LLD)",
                description: "We expose two primary endpoints: POST /api/v1/data/shorten and GET /{short_url}. This sequence diagram illustrates the critical 'Read' (redirect) path.",
                mermaid: `
sequenceDiagram
    participant User
    participant LoadBalancer
    participant WebServer
    participant RedisCache
    participant Database

    User->>LoadBalancer: GET /aBcDeF
    LoadBalancer->>WebServer: Forward Request
    
    WebServer->>RedisCache: Get url for "aBcDeF"
    
    alt Cache Hit
        RedisCache-->>WebServer: Return original_url
        WebServer-->>User: HTTP 301 Redirect (original_url)
    else Cache Miss
        RedisCache-->>WebServer: Null
        WebServer->>Database: SELECT original_url FROM URL_MAPPING WHERE short_hash = 'aBcDeF'
        Database-->>WebServer: Return original_url
        
        opt Update Cache
            WebServer->>RedisCache: SET "aBcDeF" = original_url (TTL: 1 day)
        end
        
        WebServer-->>User: HTTP 301 Redirect (original_url)
    end
        `
            },
            {
                id: "lld-keygen",
                name: "Key Generation Architecture",
                description: "Rather than hashing URLs dynamically (which risks collisions or delays), we use an offline Key Generation Service (KGS) that pre-generates unique 6-character strings and stores them for immediate use.",
                mermaid: `
graph LR
    subgraph Pre-generation "Offline Pre-generation"
        KGS[Key Generation Service] -->|Generate & Store| UDB[(Unused Keys DB)]
    end
    
    subgraph Runtime "Application Runtime"
        API[API Server] -->|Request New Key| UDB
        UDB -->|1. Return Key & Mark Used| API
        API -->|2. Save Mapping| MDB[(URL Mapping DB)]
    end
    
    style Pre-generation fill:#e6f3ff,stroke:#4da6ff
    style Runtime fill:#f9f0ff,stroke:#b366ff
        `
            }
        ]
    },
    {
        id: "chat-system",
        title: "Chat Application (WhatsApp/Discord)",
        difficulty: "Hard",
        description: "Design a real-time chat application handling millions of concurrent persistent connections, message delivery guarantees, and online presence.",
        tags: ["WebSockets", "Pub/Sub", "Real-Time", "Cassandra"],
        architecture: [
            {
                id: "hld",
                name: "High-Level Architecture (HLD)",
                description: "Users maintain persistent WebSocket connections to chat servers. For communication between diverse chat servers, a Pub/Sub system (like Redis Pub/Sub or Kafka) is extremely critical.",
                mermaid: `
graph TD
    U1[User A Mobile] <-->|WebSocket| WS1[Chat Server 1]
    U2[User B Desktop] <-->|WebSocket| WS2[Chat Server 2]
    
    WS1 <-->|Pub/Sub Publish| Redis[(Redis Pub/Sub)]
    Redis <-->|Pub/Sub Subscribe| WS2
    
    WS1 -->|Persist Message| DB[(Cassandra/DynamoDB)]
    WS2 -->|Persist Message| DB
    
    subgraph Connection Management
        WS1
        WS2
        Disco[Service Discovery / ZooKeeper] -.-> WS1
        Disco -.-> WS2
    end
        `,
                explanations: {
                    "U1": {
                        title: "Mobile Client",
                        text: "Connects to the chat server via a persistent WebSocket connection to send and receive messages instantly."
                    },
                    "U2": {
                        title: "Desktop Client",
                        text: "Another user maintaining an active WebSocket. The connection is kept alive via background heartbeats."
                    },
                    "WS1": {
                        title: "Chat Server (WebSocket)",
                        text: "Stateful servers holding millions of open TCP connections. Once a client connects, they are bound to this server."
                    },
                    "WS2": {
                        title: "Chat Server (WebSocket)",
                        text: "Stateful servers holding millions of open TCP connections. Once a client connects, they are bound to this server."
                    },
                    "Redis": {
                        title: "Pub/Sub System",
                        text: "Crucial for routing. If U1 sends to U2, WS1 publishes the message to a fast broker (Redis or Kafka), which routes it to WS2 where U2 is connected."
                    },
                    "DB": {
                        title: "Cassandra / DynamoDB",
                        text: "A highly-scalable NoSQL database designed for heavy write loads, storing chat history in a distributed manner."
                    },
                    "Disco": {
                        title: "Service Discovery (ZooKeeper)",
                        text: "Maintains a live registry of active Chat Servers. Clients query this first to find out which Chat Server they should open a WebSocket with."
                    }
                }
            },
            {
                id: "lld-presence",
                name: "Presence Service (Online Status)",
                description: "Tracking exactly who is online is hard at scale. The Presence Service uses a heart-beating mechanism. If the server doesn't get a heartbeat for 30s, the user is marked offline.",
                mermaid: `
sequenceDiagram
    participant Client
    participant ChatServer
    participant PresenceServer
    participant RedisKV

    Client->>ChatServer: Connect (WebSocket)
    ChatServer->>PresenceServer: User Online Event
    PresenceServer->>RedisKV: SET user_status=online
    
    loop Every 10 seconds
        Client->>ChatServer: Heartbeat (Ping)
        ChatServer->>PresenceServer: Update LastActive Timestamp
    end
    
    Note over Client,ChatServer: Client loses connection
    
    loop Every 30 seconds (Background)
        PresenceServer->>RedisKV: Scan for stale timestamps
        RedisKV-->>PresenceServer: Returns stale user
        PresenceServer->>RedisKV: SET user_status=offline
        PresenceServer->>ChatServer: Broadcast "User Offline" to friends
    end
        `,
                explanations: {
                    "Client": {
                        title: "Client Application",
                        text: "Periodically sends a 'heartbeat' payload (often ping/pong frames over WebSocket) to let the server know it is still alive."
                    },
                    "ChatServer": {
                        title: "WebSocket Chat Server",
                        text: "Receives the heartbeats from thousands of clients and forwards batched activity events to the Presence Service."
                    },
                    "PresenceServer": {
                        title: "Presence Service",
                        text: "A microservice solely dedicated to tracking who is online and when they were last seen."
                    },
                    "RedisKV": {
                        title: "In-Memory KV Store",
                        text: "Stores the volatile state of 'User -> Last Seen Timestamp'. A background cron job constantly scans this to find stale connections and mark users offline."
                    }
                }
            }
        ]
    },
    {
        id: "netflix-streaming",
        title: "Video Streaming (Netflix)",
        description: "Design a global video streaming platform capable of delivering high-definition video with minimal buffering worldwide.",
        difficulty: "Hard",
        tags: ["CDN", "Video Transcoding", "Microservices", "Blob Storage"],
        architecture: [
            {
                id: "hld",
                name: "Global Delivery Architecture",
                description: "The control plane handles user auth and metadata, while the data plane uses a Content Delivery Network (CDN) to stream chunks of video from geographically close edge servers.",
                mermaid: `
graph TD
    User((User)) -->|Search/Auth| API[Netflix API Gateway]
    API --> MetaService[Metadata Service]
    API --> Auth[Auth Service]
    
    MetaService --> MetaDB[(Metadata DB / Cassandra)]
    
    User -->|Stream Video| CDN_Edge[CDN Edge Server (Open Connect)]
    
    subgraph Data Origin
        VideoStore[(S3 Blob Storage)]
        Transcoder[Video Transcoders]
    end
    
    CDN_Edge -.->|Cache Miss / Sync| VideoStore
    Transcoder -->|Upload Multiple Formats| VideoStore
         `,
                explanations: {
                    "User": {
                        title: "Client Application",
                        text: "Netflix app running on a smart TV, mobile phone, or browser."
                    },
                    "API": {
                        title: "API Gateway",
                        text: "Handles routing, rate limiting, and SSL termination. It directs traffic to various microservices."
                    },
                    "MetaService": {
                        title: "Metadata Service",
                        text: "Microservices that provide movie details, user recommendations, and historical watch data."
                    },
                    "Auth": {
                        title: "Authentication Service",
                        text: "Verifies user identity, DRM licenses, and subscription status."
                    },
                    "MetaDB": {
                        title: "Metadata Database",
                        text: "Typically Cassandra, used to store massive volumes of user-viewing history and interaction events globally."
                    },
                    "VideoStore": {
                        title: "Object Storage (S3)",
                        text: "The sheer source of truth for video files. Extremely durable storage, but incredibly slow for high-throughput global streaming. Known as the 'Origin'."
                    },
                    "Transcoder": {
                        title: "Video Transcoding Pipeline",
                        text: "Takes the original master file and encodes it into hundreds of different formats and bitrates so clients can smoothly switch streams based on network speed."
                    },
                    "CDN_Edge": {
                        title: "Open Connect Appliance (CDN)",
                        text: "Netflix's custom CDN nodes physically located inside local ISPs around the world. These serve 99% of the actual video bytes, drastically reducing backbone bandwidth."
                    }
                }
            }
        ]
    }
];
