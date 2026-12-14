import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bfsTraversalSteps,
  binarySearchSteps,
  dfsTraversalSteps,
  dijkstraSteps,
  knapsack01Steps,
  mergeSortSteps,
  nQueensSteps,
  quickSortSteps,
  slidingWindowMaxSumSteps,
  topologicalSortSteps,
} from '../js/dsa/algorithms.js';
import {
  BinarySearchTree,
  BloomFilter,
  ConsistentHashRing,
  DisjointSet,
  DynamicArray,
  HashMap,
  LinkedList,
  LRUCache,
  MinHeap,
  Queue,
  Stack,
  Trie,
} from '../js/dsa/structures.js';
import {
  ArchitectureSimulator,
  estimateCapacity,
  evaluateQuorum,
  TokenBucketLimiter,
} from '../js/sysdesign/simulators.js';

test('Data Structures: DynamicArray, LinkedList, Stack, Queue, HashMap, Heap, Trie, BST, UnionFind, LRU, Bloom, ConsistentHash', () => {
  const dyn = new DynamicArray(2);
  dyn.push(10); dyn.push(20); dyn.push(30);
  assert.equal(dyn.capacity, 4);
  assert.equal(dyn.resizeCount, 1);
  assert.deepEqual(dyn.toArray(), [10, 20, 30]);

  const ll = new LinkedList();
  ll.append(1); ll.append(2); ll.prepend(0); ll.deleteValue(1);
  assert.deepEqual(ll.toArray(), [0, 2]);

  const st = new Stack();
  st.push('a'); st.push('b');
  assert.equal(st.pop(), 'b');

  const q = new Queue();
  q.enqueue(1); q.enqueue(2);
  assert.equal(q.dequeue(), 1);

  const map = new HashMap();
  map.set('k1', 42);
  assert.equal(map.get('k1'), 42);
  assert.equal(map.delete('k1'), true);

  const heap = new MinHeap();
  [9, 2, 7, 1].forEach((x) => heap.push(x));
  assert.equal(heap.pop(), 1);
  assert.equal(heap.pop(), 2);

  const trie = new Trie();
  trie.insert('system', 90);
  trie.insert('system-design', 99);
  assert.deepEqual(trie.autocomplete('sys'), ['system-design', 'system']);

  const bst = new BinarySearchTree();
  [5, 2, 8, 1].forEach((x) => bst.insert(x));
  assert.equal(bst.contains(8), true);
  assert.deepEqual(bst.inOrder(), [1, 2, 5, 8]);

  const ds = new DisjointSet(4);
  assert.equal(ds.union(0, 1), true);
  assert.equal(ds.connected(0, 1), true);
  assert.equal(ds.components, 3);

  const lru = new LRUCache(2);
  lru.put('a', 1); lru.put('b', 2);
  assert.equal(lru.get('a'), 1);
  assert.equal(lru.put('c', 3), 'b');

  const bf = new BloomFilter(64, 3);
  bf.add('bad.example');
  assert.equal(bf.mightContain('bad.example'), true);
  assert.equal(bf.mightContain('never-added-xyz-123'), false);

  const ring = new ConsistentHashRing(3);
  ring.addNode('s1'); ring.addNode('s2');
  assert.ok(['s1', 's2'].includes(ring.getNode('user:1').node));
});

test('Algorithms: BinarySearch, SlidingWindow, QuickSort, MergeSort, BFS, DFS, Dijkstra, TopoSort, DP & N-Queens', () => {
  assert.equal(binarySearchSteps([10, 2, 8, 5], 8).result, 2);
  assert.equal(slidingWindowMaxSumSteps([2, 1, 5, 1, 3, 2], 3).result, 9);
  assert.deepEqual(quickSortSteps([5, 1, 4, 2, 8]).result, [1, 2, 4, 5, 8]);
  assert.deepEqual(mergeSortSteps([5, 1, 4, 2, 8]).result, [1, 2, 4, 5, 8]);

  const adj = { A: ['B', 'C'], B: ['D'], C: [], D: [] };
  assert.deepEqual(bfsTraversalSteps(adj, 'A').result, ['A', 'B', 'C', 'D']);
  assert.deepEqual(dfsTraversalSteps(adj, 'A').result, ['A', 'B', 'D', 'C']);

  const wAdj = { A: [{ to: 'B', w: 4 }, { to: 'C', w: 1 }], C: [{ to: 'B', w: 2 }], B: [] };
  assert.equal(dijkstraSteps(wAdj, 'A').distances.B, 3);

  const dag = { a: ['b'], b: ['c'], c: [] };
  const topo = topologicalSortSteps(dag);
  assert.equal(topo.hasCycle, false);
  assert.deepEqual(topo.result, ['a', 'b', 'c']);

  assert.equal(knapsack01Steps([1, 3, 4, 5], [1, 4, 5, 7], 7).maxValue, 9);
  assert.equal(nQueensSteps(4).solutions.length, 2);
});

test('System Design Simulators: TokenBucket, Quorum W+R>N, Capacity Estimator & E2E Architecture', () => {
  const tb = new TokenBucketLimiter(2, 1);
  assert.equal(tb.allow(1000).allowed, true);
  assert.equal(tb.allow(1000).allowed, true);
  assert.equal(tb.allow(1000).allowed, false);

  assert.equal(evaluateQuorum(5, 3, 3).strongOverlap, true);
  assert.equal(evaluateQuorum(5, 2, 2).strongOverlap, false);

  const cap = estimateCapacity({ dauMillions: 10, requestsPerUser: 20, payloadKb: 2 });
  assert.ok(cap.avgQps > 2000 && cap.peakQps > 6000);

  const sim = new ArchitectureSimulator();
  const cdnHit = sim.simulateRequest({ type: 'read', key: 'static:app.css', nowMs: 1000 });
  assert.equal(cdnHit.shard, 'edge-cdn');

  const miss = sim.simulateRequest({ type: 'read', key: 'post:1', nowMs: 1000 });
  assert.equal(miss.status, 200);
  const hit = sim.simulateRequest({ type: 'read', key: 'post:1', nowMs: 1000 });
  assert.equal(hit.shard, 'redis-lru');
});
