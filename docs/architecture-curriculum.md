# Architecture & DSA Mapping Curriculum

| System Design Component | Underlying DSA | Why It Matters at Scale |
| :--- | :--- | :--- |
| **Redis / CDN Eviction** | HashMap + Doubly Linked List (`LRUCache`) | `O(1)` lookup and `O(1)` eviction of least-recently-used keys |
| **Shard Routing (DynamoDB/Redis)** | Sorted Ring + Binary Search (`ConsistentHashRing`) | Only `~1/N` keys move when nodes join or fail |
| **Cassandra / SafeBrowsing** | Bitset + k Hash Functions (`BloomFilter`) | Avoids expensive disk/DB reads for non-existent keys |
| **Search Typeahead & API Router** | Prefix Tree (`Trie`) | `O(L)` prefix matching independent of dictionary size |
| **Maps / Service Mesh Routing** | Priority Queue (`MinHeap`) + `Dijkstra` | Shortest weighted latency or travel-time path |
| **Workflow & CI/CD Orchestrator** | Kahn's `Topological Sort` | Executes DAG stages respecting dependencies and detecting cycles |
| **API Rate Limiter** | `TokenBucketLimiter` / `Sliding Window` | Smooth burst handling or strict per-window quotas in `O(1)` |
