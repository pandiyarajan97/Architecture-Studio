import { ConsistentHashRing, LRUCache } from '../dsa/structures.js';

/**
 * Interactive System Design Simulators (Token Bucket, Quorum/CAP, Capacity Estimator, End-to-End Architecture Traffic).
 */

export class TokenBucketLimiter {
  constructor(capacity = 5, refillPerSec = 2) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.tokens = capacity;
    this.lastTs = Date.now();
  }

  allow(nowMs = Date.now()) {
    const elapsedSec = Math.max(0, (nowMs - this.lastTs) / 1000);
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSec * this.refillPerSec);
    this.lastTs = nowMs;
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return { allowed: true, remaining: Number(this.tokens.toFixed(2)) };
    }
    return { allowed: false, remaining: Number(this.tokens.toFixed(2)) };
  }
}

export function evaluateQuorum(n, w, r) {
  const strongOverlap = w + r > n;
  const maxWriteFailures = n - w;
  const maxReadFailures = n - r;
  return {
    n,
    w,
    r,
    strongOverlap,
    maxWriteFailures,
    maxReadFailures,
    classification: strongOverlap ? 'CP-leaning (Strong Overlap)' : 'AP-leaning (Eventual Consistency)',
    explanation: strongOverlap
      ? `W (${w}) + R (${r}) = ${w + r} > N (${n}): Read quorum always intersects write quorum by at least ${w + r - n} node(s).`
      : `W (${w}) + R (${r}) = ${w + r} <= N (${n}): Read may hit stale replicas; faster writes & higher availability.`,
  };
}

export function estimateCapacity({ dauMillions = 10, requestsPerUser = 20, payloadKb = 2 }) {
  const dau = dauMillions * 1_000_000;
  const totalReqPerDay = dau * requestsPerUser;
  const avgQps = totalReqPerDay / 86400;
  const peakQps = avgQps * 3;
  const dailyStorageGb = (totalReqPerDay * payloadKb) / (1024 * 1024);
  const fiveYearStorageTb = (dailyStorageGb * 365 * 5) / 1024;
  const peakBandwidthMbps = (peakQps * payloadKb * 8) / 1024;

  return {
    avgQps: Math.round(avgQps),
    peakQps: Math.round(peakQps),
    dailyStorageGb: Number(dailyStorageGb.toFixed(2)),
    fiveYearStorageTb: Number(fiveYearStorageTb.toFixed(2)),
    peakBandwidthMbps: Number(peakBandwidthMbps.toFixed(2)),
  };
}

export class ArchitectureSimulator {
  constructor() {
    this.cache = new LRUCache(4);
    this.ring = new ConsistentHashRing(3);
    this.ring.addNode('shard-1');
    this.ring.addNode('shard-2');
    this.ring.addNode('shard-3');
    this.limiter = new TokenBucketLimiter(8, 3);
    this.stats = {
      totalRequests: 0,
      cdnServed: 0,
      rateLimited: 0,
      cacheHits: 0,
      cacheMisses: 0,
      dbWrites: 0,
      queuedJobs: 0,
    };
  }

  simulateRequest({ type = 'read', key = 'post:42', cdnEnabled = true, cacheEnabled = true, asyncQueue = true, nowMs = Date.now() }) {
    this.stats.totalRequests++;
    const trace = [`Client -> ${type.toUpperCase()} /${key}`];

    if (cdnEnabled && type === 'read' && key.startsWith('static:')) {
      this.stats.cdnServed++;
      trace.push('Edge CDN HIT (latency: 8ms) — Origin bypassed!');
      return { status: 200, latencyMs: 8, trace, shard: 'edge-cdn' };
    }

    const lim = this.limiter.allow(nowMs);
    if (!lim.allowed) {
      this.stats.rateLimited++;
      trace.push(`API Gateway Rate Limiter REJECTED (429 Too Many Requests, tokens=${lim.remaining})`);
      return { status: 429, latencyMs: 3, trace, shard: 'gateway' };
    }
    trace.push(`API Gateway Token Bucket OK (remaining=${lim.remaining})`);

    const route = this.ring.getNode(key);
    const shard = route?.node ?? 'shard-1';

    if (type === 'read' && cacheEnabled) {
      const cached = this.cache.get(key);
      if (cached !== undefined) {
        this.stats.cacheHits++;
        trace.push(`Redis LRU Cache HIT on [${key}] (latency: 4ms)`);
        return { status: 200, latencyMs: 12, trace, shard: 'redis-lru' };
      }
      this.stats.cacheMisses++;
      this.cache.put(key, { key, ts: nowMs });
      trace.push(`Redis Cache MISS -> ConsistentHash('${key}') => ${shard} (latency: 38ms) -> Populated LRU`);
      return { status: 200, latencyMs: 38, trace, shard };
    }

    this.stats.dbWrites++;
    if (cacheEnabled) this.cache.put(key, { key, ts: nowMs });
    trace.push(`Primary Write -> ConsistentHash('${key}') => ${shard} (latency: 45ms)`);
    if (asyncQueue) {
      this.stats.queuedJobs++;
      trace.push('Enqueued async job (Search Index / Notification / Analytics) to Kafka/Queue');
    }
    return { status: 201, latencyMs: 45, trace, shard };
  }
}
