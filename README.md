# System Design & DSA Studio — Scratch to Expert

An interactive, zero-dependency **HTML + CSS + ES Module JavaScript** platform for mastering **System Design (Level 1 to Staff Architect)** and **Data Structures & Algorithms**, showing exactly how every algorithm powers production distributed systems.

---

## What's Included

1. **System Design Curriculum (Level 1 $\rightarrow$ Level 6)**
   - **L1 Scratch:** DNS, HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC), Vertical vs Horizontal Scaling
   - **L2 Core Scaling:** CDN, Load Balancers, Cache-Aside/Write-Through/Write-Back, Cache Stampede protection, Consistent Hashing with Virtual Nodes
   - **L3 Data Layer:** B+Tree vs LSM-Tree, Replication Quorums (`W + R > N`), Sharding & Hotspots, CAP/PACELC
   - **L4 Async & Reliability:** Kafka Partitioned Logs, Outbox Pattern, Idempotency Keys, Rate Limiting & Circuit Breakers
   - **L5 Distributed Consensus:** Raft Leader Election, Distributed Locks + Fencing Tokens, 2PC vs Saga
   - **L6 Expert Case Studies:** URL Shortener, Hybrid Fan-out News Feed, Geo/Quadtree, AI RAG & Streaming Gateway
   - Includes **architectural trade-offs**, **DSA mappings**, and **interactive checkpoint quizzes** with `localStorage` mastery tracking.
2. **DSA Interactive Lab (14 Live Visualizers)**
   - Play / Pause / Step-by-Step trace execution for: **Binary Search**, **Sliding Window**, **QuickSort**, **MergeSort**, **LRU Cache**, **Bloom Filter**, **Consistent Hashing Ring**, **Trie Autocomplete**, **BFS**, **Dijkstra**, **Topological Sort**, **Union-Find**, **0/1 Knapsack DP**, and **N-Queens Backtracking**.
3. **End-to-End Architecture Traffic Simulator**
   - Toggle **Edge CDN**, **Redis LRU Cache**, and **Async Queue**; fire Read / Static / Write / 10x Burst traffic and inspect live path highlights, hit rate %, and 429 rate limiting.
4. **CAP Quorum & Capacity Estimator Lab**
   - Live `W + R > N` quorum analyzer and back-of-the-envelope QPS / Storage / Bandwidth calculator.

---

## Quick Start

```bash
cd /Users/pandiyarajanss/Documents/system-design-dsa-studio

# Run automated unit tests for all DSA & simulator engines
npm test

# Serve locally in your browser (http://localhost:8080)
npm run serve
```

## Documentation
- [Architecture & DSA Curriculum Reference](docs/architecture-curriculum.md)
