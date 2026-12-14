/**
 * Real, testable implementations of core & system-design-critical Data Structures.
 */

export class DynamicArray {
  constructor(initialCapacity = 4) {
    this.capacity = Math.max(1, initialCapacity);
    this.length = 0;
    this.data = new Array(this.capacity);
    this.resizeCount = 0;
  }

  push(val) {
    if (this.length === this.capacity) {
      this.capacity *= 2;
      const next = new Array(this.capacity);
      for (let i = 0; i < this.length; i++) next[i] = this.data[i];
      this.data = next;
      this.resizeCount++;
    }
    this.data[this.length++] = val;
    return this.length;
  }

  get(idx) {
    if (idx < 0 || idx >= this.length) return undefined;
    return this.data[idx];
  }

  toArray() {
    return this.data.slice(0, this.length);
  }
}

export class LinkedListNode {
  constructor(value, next = null, prev = null) {
    this.value = value;
    this.next = next;
    this.prev = prev;
  }
}

export class LinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }

  append(val) {
    const node = new LinkedListNode(val);
    if (!this.head) {
      this.head = this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.size++;
    return node;
  }

  prepend(val) {
    const node = new LinkedListNode(val, this.head);
    if (this.head) this.head.prev = node;
    this.head = node;
    if (!this.tail) this.tail = node;
    this.size++;
    return node;
  }

  deleteValue(val) {
    let curr = this.head;
    while (curr) {
      if (curr.value === val) {
        if (curr.prev) curr.prev.next = curr.next;
        else this.head = curr.next;
        if (curr.next) curr.next.prev = curr.prev;
        else this.tail = curr.prev;
        this.size--;
        return true;
      }
      curr = curr.next;
    }
    return false;
  }

  toArray() {
    const out = [];
    let curr = this.head;
    while (curr) {
      out.push(curr.value);
      curr = curr.next;
    }
    return out;
  }
}

export class Stack {
  constructor() { this.items = []; }
  push(v) { this.items.push(v); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
  isEmpty() { return this.items.length === 0; }
  size() { return this.items.length; }
}

export class Queue {
  constructor() { this.items = []; this.head = 0; }
  enqueue(v) { this.items.push(v); }
  dequeue() {
    if (this.head >= this.items.length) return undefined;
    const val = this.items[this.head++];
    if (this.head * 2 >= this.items.length) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return val;
  }
  size() { return this.items.length - this.head; }
  isEmpty() { return this.size() === 0; }
  toArray() { return this.items.slice(this.head); }
}

export class HashMap {
  constructor(bucketCount = 16) {
    this.buckets = Array.from({ length: bucketCount }, () => []);
    this.count = 0;
  }

  _hash(key) {
    const s = String(key);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h) % this.buckets.length;
  }

  set(key, val) {
    const idx = this._hash(key);
    const bucket = this.buckets[idx];
    for (const entry of bucket) {
      if (entry[0] === key) { entry[1] = val; return; }
    }
    bucket.push([key, val]);
    this.count++;
  }

  get(key) {
    const bucket = this.buckets[this._hash(key)];
    for (const entry of bucket) {
      if (entry[0] === key) return entry[1];
    }
    return undefined;
  }

  delete(key) {
    const bucket = this.buckets[this._hash(key)];
    const i = bucket.findIndex((e) => e[0] === key);
    if (i !== -1) {
      bucket.splice(i, 1);
      this.count--;
      return true;
    }
    return false;
  }
}

export class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.heap = [];
    this.compare = compare;
  }

  size() { return this.heap.length; }
  peek() { return this.heap[0]; }

  push(val) {
    this.heap.push(val);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (!this.heap.length) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.compare(this.heap[i], this.heap[p]) >= 0) break;
      [this.heap[i], this.heap[p]] = [this.heap[p], this.heap[i]];
      i = p;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let best = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.compare(this.heap[l], this.heap[best]) < 0) best = l;
      if (r < n && this.compare(this.heap[r], this.heap[best]) < 0) best = r;
      if (best === i) break;
      [this.heap[i], this.heap[best]] = [this.heap[best], this.heap[i]];
      i = best;
    }
  }
}

export class Trie {
  constructor() {
    this.root = { children: new Map(), isWord: false, weight: 0 };
  }

  insert(word, weight = 1) {
    let curr = this.root;
    for (const ch of word.toLowerCase()) {
      if (!curr.children.has(ch)) {
        curr.children.set(ch, { children: new Map(), isWord: false, weight: 0 });
      }
      curr = curr.children.get(ch);
    }
    curr.isWord = true;
    curr.weight = weight;
  }

  autocomplete(prefix, limit = 5) {
    let curr = this.root;
    for (const ch of prefix.toLowerCase()) {
      if (!curr.children.has(ch)) return [];
      curr = curr.children.get(ch);
    }
    const results = [];
    const dfs = (node, path) => {
      if (node.isWord) results.push({ word: path, weight: node.weight });
      for (const [ch, child] of node.children.entries()) {
        dfs(child, path + ch);
      }
    };
    dfs(curr, prefix.toLowerCase());
    results.sort((a, b) => b.weight - a.weight || a.word.localeCompare(b.word));
    return results.slice(0, limit).map((r) => r.word);
  }
}

export class BinarySearchTree {
  constructor() { this.root = null; }

  insert(val) {
    const node = { val, left: null, right: null };
    if (!this.root) { this.root = node; return; }
    let curr = this.root;
    while (true) {
      if (val < curr.val) {
        if (!curr.left) { curr.left = node; return; }
        curr = curr.left;
      } else {
        if (!curr.right) { curr.right = node; return; }
        curr = curr.right;
      }
    }
  }

  contains(val) {
    let curr = this.root;
    while (curr) {
      if (val === curr.val) return true;
      curr = val < curr.val ? curr.left : curr.right;
    }
    return false;
  }

  inOrder() {
    const out = [];
    const walk = (n) => {
      if (!n) return;
      walk(n.left);
      out.push(n.val);
      walk(n.right);
    };
    walk(this.root);
    return out;
  }
}

export class DisjointSet {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.components = n;
  }

  find(x) {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) this.parent[ra] = rb;
    else if (this.rank[ra] > this.rank[rb]) this.parent[rb] = ra;
    else { this.parent[rb] = ra; this.rank[ra]++; }
    this.components--;
    return true;
  }

  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

export class LRUCache {
  constructor(capacity = 3) {
    this.capacity = Math.max(1, capacity);
    this.map = new Map();
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    if (!this.map.has(key)) {
      this.misses++;
      return undefined;
    }
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    this.hits++;
    return val;
  }

  put(key, val) {
    let evicted = null;
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.capacity) {
      const oldestKey = this.map.keys().next().value;
      evicted = oldestKey;
      this.map.delete(oldestKey);
    }
    this.map.set(key, val);
    return evicted;
  }

  entries() {
    return Array.from(this.map.entries()).reverse();
  }
}

export class BloomFilter {
  constructor(size = 64, hashCount = 3) {
    this.bits = new Uint8Array(size);
    this.size = size;
    this.hashCount = hashCount;
  }

  _hashes(item) {
    const s = String(item);
    const out = [];
    for (let seed = 1; seed <= this.hashCount; seed++) {
      let h = 2166136261 ^ seed;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619 + seed * 2);
      }
      out.push(Math.abs(h) % this.size);
    }
    return out;
  }

  add(item) {
    const indices = this._hashes(item);
    for (const idx of indices) this.bits[idx] = 1;
    return indices;
  }

  mightContain(item) {
    return this._hashes(item).every((idx) => this.bits[idx] === 1);
  }
}

export class ConsistentHashRing {
  constructor(virtualNodes = 3) {
    this.virtualNodes = virtualNodes;
    this.ring = [];
    this.nodes = new Set();
  }

  static hash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  addNode(nodeName) {
    if (this.nodes.has(nodeName)) return;
    this.nodes.add(nodeName);
    for (let v = 0; v < this.virtualNodes; v++) {
      const pos = ConsistentHashRing.hash32(`${nodeName}#v${v}`) % 360;
      this.ring.push({ pos, node: nodeName, vnode: `${nodeName}#${v}` });
    }
    this.ring.sort((a, b) => a.pos - b.pos);
  }

  removeNode(nodeName) {
    this.nodes.delete(nodeName);
    this.ring = this.ring.filter((entry) => entry.node !== nodeName);
  }

  getNode(key) {
    if (!this.ring.length) return null;
    const h = ConsistentHashRing.hash32(String(key)) % 360;
    let lo = 0;
    let hi = this.ring.length - 1;
    let ans = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.ring[mid].pos >= h) {
        ans = mid;
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    }
    return { keyHash: h, ...this.ring[ans] };
  }
}
