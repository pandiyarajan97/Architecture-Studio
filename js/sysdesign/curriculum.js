/**
 * Complete Scratch-to-Expert System Design & DSA Mapping Curriculum.
 */

export const SYSTEM_DESIGN_TRACKS = [
  {
    id: 'foundations',
    level: 'Level 1 · Scratch',
    title: 'Networking, DNS, HTTP & Single-Server Anatomy',
    summary: 'How a browser request travels from DNS lookup to TCP/TLS handshake, reverse proxy, application thread pool, and disk.',
    dsaConnections: ['Hash Table (DNS cache & routing tables)', 'Queue (TCP backlog & OS thread pool)', 'Trie (HTTP path prefix router)'],
    concepts: [
      {
        name: 'DNS & Anycast Routing',
        detail: 'Resolves domain names via hierarchical caching (Browser -> OS -> Recursive Resolver -> Root/TLD/Authoritative) with TTL invalidation.',
        tradeoff: 'Low TTL enables fast failover; high TTL reduces DNS lookup latency and resolver load.',
      },
      {
        name: 'HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)',
        detail: 'HTTP/2 multiplexes streams over one TCP connection (eliminating HTTP HoL blocking); HTTP/3 moves to UDP/QUIC to remove TCP HoL blocking.',
        tradeoff: 'QUIC speeds up mobile handoffs (0-RTT) but requires UDP firewall traversal.',
      },
      {
        name: 'Vertical vs Horizontal Scaling',
        detail: 'Vertical adds CPU/RAM to one machine (hits physical ceiling & SPOF); horizontal adds stateless nodes behind a Load Balancer.',
        tradeoff: 'Stateless app tiers scale horizontally easily; stateful DBs require partitioning/replication.',
      },
    ],
    quiz: {
      question: 'Why must application servers be stateless for seamless horizontal auto-scaling?',
      options: [
        'So any node behind the Load Balancer can serve any request without sticky session coupling',
        'Because TCP connections cannot keep state',
        'Because stateless servers do not use RAM',
      ],
      answer: 0,
      explanation: 'Externalizing session/auth state to Redis or JWT allows any node to fail or scale in/out safely.',
    },
  },
  {
    id: 'caching-lb',
    level: 'Level 2 · Core Scaling',
    title: 'CDN, Load Balancers, Caching & Consistent Hashing',
    summary: 'Absorb read spikes at the edge, distribute traffic fairly, and prevent cache thundering herds.',
    dsaConnections: ['HashMap + Doubly Linked List (LRU Cache O(1))', 'Sorted Ring + Binary Search (Consistent Hashing O(log N))', 'Bitset + k Hashes (Bloom Filter)'],
    concepts: [
      {
        name: 'Cache-Aside vs Write-Through vs Write-Back',
        detail: 'Cache-Aside loads lazily on miss (resilient to cache failure); Write-Through updates cache+DB synchronously; Write-Back batches async writes.',
        tradeoff: 'Write-Back gives lowest write latency but risks data loss on node crash before flush.',
      },
      {
        name: 'Cache Stampede & Penetration Protection',
        detail: 'Prevent thundering herds with jittered TTLs, singleflight mutex locks per key, and Bloom Filters / null-value caching for missing keys.',
        tradeoff: 'Singleflight adds small wait latency on cold misses to save DB from 10,000x duplicate queries.',
      },
      {
        name: 'Consistent Hashing with Virtual Nodes',
        detail: 'Maps both servers and keys onto a [0..360) hash ring so adding/removing a node only remaps ~1/N keys instead of (N-1)/N.',
        tradeoff: 'More virtual nodes smooth load skew at the cost of slightly larger ring metadata.',
      },
    ],
    quiz: {
      question: 'With N=10 cache shards, roughly what fraction of keys move when 1 shard fails under Consistent Hashing?',
      options: ['~90%', '~10% (1/N)', '100%'],
      answer: 1,
      explanation: 'Only keys owned by the failed shard (and its virtual nodes) remap clockwise to the next live node (~1/N).',
    },
  },
  {
    id: 'databases',
    level: 'Level 3 · Data Layer',
    title: 'Databases, Indexing (B-Tree vs LSM), Sharding & CAP',
    summary: 'Choose storage engines, scale reads with replicas, partition writes with shards, and reason about CAP/PACELC.',
    dsaConnections: ['B+Tree (Range scans & OLTP indexes)', 'LSM-Tree + MemTable + SSTable + Bloom Filter (Write-heavy NoSQL)', 'Consistent Hashing / Range Partitioning'],
    concepts: [
      {
        name: 'B+Tree vs LSM-Tree Storage Engines',
        detail: 'PostgreSQL/InnoDB use B+Trees (in-place 8-16KB page updates, fast point & range reads). Cassandra/RocksDB use LSM-Trees (append-only WAL + MemTable + sorted SSTable compaction, ultra-fast sequential writes).',
        tradeoff: 'LSM optimizes write throughput at the cost of background compaction I/O and read amplification (mitigated by Bloom Filters).',
      },
      {
        name: 'Replication & Quorum Math (W + R > N)',
        detail: 'With N replicas, writing to W nodes and reading from R nodes guarantees strong overlap (at least one latest copy) whenever W + R > N.',
        tradeoff: 'High W+R increases tail latency and reduces write availability during partitions (CP vs AP).',
      },
      {
        name: 'Sharding Strategies & Hotspots',
        detail: 'Range sharding supports range queries but risks temporal hotspots; Hash sharding spreads writes evenly but makes range scans scatter-gather.',
        tradeoff: 'Composite shard keys (e.g., tenant_id + bucket) balance locality and hotspot prevention.',
      },
    ],
    quiz: {
      question: 'In a cluster with N=5 replicas, which (W, R) pair guarantees strong quorum overlap?',
      options: ['W=2, R=2', 'W=3, R=3', 'W=1, R=4'],
      answer: 1,
      explanation: 'W + R > N: 3 + 3 = 6 > 5 guarantees every read sees at least one replica from the latest write.',
    },
  },
  {
    id: 'async-resilience',
    level: 'Level 4 · Async & Reliability',
    title: 'Message Queues, Kafka, Rate Limiting & Circuit Breakers',
    summary: 'Decouple slow workflows, guarantee at-least-once delivery with idempotency, and protect downstream services.',
    dsaConnections: ['Circular Ring Buffer / Append-Only Log (Kafka partitions)', 'Sliding Window / Token Bucket (O(1) Rate Limiting)', 'State Machine (Circuit Breaker)'],
    concepts: [
      {
        name: 'Kafka Partitioned Log vs Traditional Queue',
        detail: 'Kafka retains immutable ordered offsets per partition, enabling consumer groups, replayability, and millions of msgs/sec.',
        tradeoff: 'Strict ordering holds only within a single partition key.',
      },
      {
        name: 'Idempotency Keys & Outbox Pattern',
        detail: 'Network retries require idempotency keys (dedup table/Redis) and Transactional Outbox so DB state and emitted events never diverge.',
        tradeoff: 'Adds outbox poller/CDC infrastructure to eliminate dual-write inconsistency.',
      },
      {
        name: 'Rate Limiting & Circuit Breakers',
        detail: 'Token Bucket allows controlled bursts; Sliding Window Log gives strict boundaries. Circuit Breakers (Closed -> Open -> Half-Open) prevent cascading retries.',
        tradeoff: 'Aggressive tripping protects upstream DBs but can reject recoverable transient blips.',
      },
    ],
    quiz: {
      question: 'What solves the dual-write problem when updating a database row and publishing a Kafka event?',
      options: ['Sending the Kafka event first', 'Transactional Outbox Pattern (or CDC)', 'Disabling retries'],
      answer: 1,
      explanation: 'Writing the event to an outbox table in the same ACID DB transaction guarantees atomicity.',
    },
  },
  {
    id: 'distributed-systems',
    level: 'Level 5 · Distributed Consensus',
    title: 'Raft Consensus, Distributed Locks, Saga & Snowflake IDs',
    summary: 'Coordinate multi-node state without a single point of failure using leader election, fencing tokens, and Sagas.',
    dsaConnections: ['Replicated State Machine + Monotonic Term Log (Raft)', 'Bit-packed 64-bit Integer (Snowflake ID)', 'DAG Topological Execution (Saga Orchestration)'],
    concepts: [
      {
        name: 'Raft Consensus (Leader Election & Log Replication)',
        detail: 'Nodes vote in monotonic terms; a leader replicates AppendEntries to a majority quorum before committing state changes.',
        tradeoff: 'Requires (N/2)+1 live nodes; tolerates up to (N-1)/2 crash failures.',
      },
      {
        name: 'Distributed Locks & Fencing Tokens',
        detail: 'A Redis/etcd lease alone is unsafe across GC pauses! Always issue a monotonically increasing fencing token checked by the storage layer.',
        tradeoff: 'Requires storage server cooperation to reject stale fencing tokens.',
      },
      {
        name: '2PC vs Saga Pattern',
        detail: '2PC blocks participants if coordinator crashes; Saga runs local ACID transactions chained with compensating rollback actions.',
        tradeoff: 'Saga sacrifices strict isolation (dirty reads possible) for high availability across microservices.',
      },
    ],
    quiz: {
      question: 'Why do distributed locks need monotonic fencing tokens?',
      options: [
        'To compress lock keys',
        'To prevent a paused client whose lease expired from overwriting newer data',
        'To replace TLS',
      ],
      answer: 1,
      explanation: 'If Client A pauses in GC past its TTL and Client B acquires the lock with token 34, storage rejects Client A’s stale token 33.',
    },
  },
  {
    id: 'case-studies',
    level: 'Level 6 · Expert Case Studies',
    title: 'End-to-End Architectures (URL Shortener, Feed, Geo, Chat, AI RAG)',
    summary: 'Synthesize every DSA and distributed-systems pattern into production-grade blueprints.',
    dsaConnections: ['Base62 / Snowflake + Bloom Filter (URL Shortener)', 'Fan-out-on-Write vs Celebrity Hybrid + MinHeap K-way Merge (News Feed)', 'Geohash / Quadtree (Uber)', 'HNSW Vector Graph + Inverted Index (AI Search)'],
    concepts: [
      {
        name: 'URL Shortener (100M writes/day, 10B reads/day)',
        detail: '100:1 read/write ratio -> KGS/Snowflake Base62 short code + Redis LRU cache + CDN edge redirect (302 for analytics vs 301 for cache).',
        tradeoff: '301 cuts origin load via browser caching; 302 preserves accurate click-stream analytics.',
      },
      {
        name: 'Twitter/X News Feed (Hybrid Fan-out)',
        detail: 'Push (fan-out-on-write) pre-computes Redis timelines for normal users; Pull (fan-out-on-read + K-way MinHeap merge) for celebrities with millions of followers.',
        tradeoff: 'Hybrid avoids 50M-write storms on celebrity tweets while keeping home timeline reads < 20ms.',
      },
      {
        name: 'AI Gateway & Hybrid RAG Architecture',
        detail: 'Semantic Cache (vector similarity) -> Token-bucket rate limiter per tenant -> Async Queue embedding ingestion -> Hybrid BM25 + HNSW Vector Search -> SSE Token Streaming.',
        tradeoff: 'Semantic caching cuts LLM cost/latency by 30-60% but needs strict tenant & ACL isolation.',
      },
    ],
    quiz: {
      question: 'Why do large social feeds use Hybrid Fan-out instead of pure Fan-out-on-Write?',
      options: [
        'Pure Fan-out-on-Write causes massive write amplification when celebrities with 50M followers post',
        'Redis cannot store lists',
        'Fan-out-on-Read is always faster',
      ],
      answer: 0,
      explanation: 'Normal users fan-out on write for O(1) reads; celebrity posts are merged on read using a K-way MinHeap.',
    },
  },
];

export const DSA_CATALOG = [
  {
    id: 'binary-search',
    category: 'Searching & Arrays',
    title: 'Binary Search',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    systemUse: 'Consistent Hashing Ring lookup, SSTable block index search, Sorted Set ZRANGE',
  },
  {
    id: 'sliding-window',
    category: 'Arrays & Windows',
    title: 'Sliding Window (Max Subarray Sum)',
    complexity: { time: 'O(n)', space: 'O(1)' },
    systemUse: 'API Rate Limiter sliding log, TCP congestion window, streaming anomaly metrics',
  },
  {
    id: 'quicksort',
    category: 'Sorting',
    title: 'QuickSort (In-place Partition)',
    complexity: { time: 'O(n log n) avg', space: 'O(log n)' },
    systemUse: 'In-memory DB query sorting (ORDER BY), general purpose runtime sort',
  },
  {
    id: 'mergesort',
    category: 'Sorting',
    title: 'MergeSort (Divide & Conquer)',
    complexity: { time: 'O(n log n) worst', space: 'O(n)' },
    systemUse: 'External disk sort & LSM-Tree SSTable multi-way compaction merge',
  },
  {
    id: 'lru-cache',
    category: 'Cache Data Structure',
    title: 'LRU Cache (HashMap + Doubly Linked List)',
    complexity: { time: 'O(1) get/put', space: 'O(capacity)' },
    systemUse: 'Redis eviction, CDN edge cache, OS page replacement, DB buffer pool',
  },
  {
    id: 'bloom-filter',
    category: 'Probabilistic',
    title: 'Bloom Filter (Bitset + k Hashes)',
    complexity: { time: 'O(k)', space: 'O(m bits)' },
    systemUse: 'Cassandra/RocksDB avoid-disk-read filter, SafeBrowsing URL check, Cache penetration guard',
  },
  {
    id: 'consistent-hashing',
    category: 'Distributed Hashing',
    title: 'Consistent Hashing Ring',
    complexity: { time: 'O(log V*N)', space: 'O(V*N)' },
    systemUse: 'DynamoDB / Cassandra partitioning, Redis Cluster / Memcached shard routing',
  },
  {
    id: 'trie',
    category: 'Trees',
    title: 'Trie (Prefix Autocomplete)',
    complexity: { time: 'O(L)', space: 'O(alphabet * L)' },
    systemUse: 'Search typeahead, API Gateway route matching, IP longest-prefix routing',
  },
  {
    id: 'bfs',
    category: 'Graphs',
    title: 'Breadth-First Search (BFS)',
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    systemUse: 'Social graph degrees of separation (2nd/3rd connections), web crawler frontier',
  },
  {
    id: 'dijkstra',
    category: 'Weighted Graphs',
    title: 'Dijkstra Shortest Path (MinHeap)',
    complexity: { time: 'O((V+E) log V)', space: 'O(V)' },
    systemUse: 'Maps/Uber ETA routing, OSPF network packet routing, service mesh latency routing',
  },
  {
    id: 'toposort',
    category: 'DAGs',
    title: 'Topological Sort (Kahn’s Algorithm)',
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    systemUse: 'Airflow/CI-CD task DAG scheduling, package dependency resolution, build systems',
  },
  {
    id: 'union-find',
    category: 'Disjoint Sets',
    title: 'Union-Find (Path Compression + Rank)',
    complexity: { time: 'O(α(n)) ≈ O(1)', space: 'O(n)' },
    systemUse: 'Fraud ring cluster detection, network connectivity, Kruskal MST',
  },
  {
    id: 'knapsack-dp',
    category: 'Dynamic Programming',
    title: '0/1 Knapsack Dynamic Programming',
    complexity: { time: 'O(n * W)', space: 'O(n * W)' },
    systemUse: 'Ad-slot budget optimization, bin-packing compute jobs onto Kubernetes nodes',
  },
  {
    id: 'n-queens',
    category: 'Backtracking',
    title: 'N-Queens Backtracking',
    complexity: { time: 'O(N!)', space: 'O(N)' },
    systemUse: 'Constraint solvers, shift/resource scheduling, SAT/CSP planning',
  },
];
