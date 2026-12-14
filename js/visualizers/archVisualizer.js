import { ArchitectureSimulator, estimateCapacity, evaluateQuorum } from '../sysdesign/simulators.js';

export function renderArchitectureSimulator(container) {
  const sim = new ArchitectureSimulator();
  const logs = [];

  container.innerHTML = `
    <div class="card">
      <h3>Live End-to-End Distributed Architecture Traffic Simulator</h3>
      <p class="muted">Send live read, static CDN, write, or burst requests through CDN &rarr; API Gateway Rate Limiter &rarr; Redis LRU Cache &rarr; Consistent Hash Ring &rarr; Sharded DB + Async Kafka Queue.</p>
      <div class="controls-bar" style="margin-top:12px">
        <label><input type="checkbox" id="sim-cdn" checked /> Edge CDN</label>
        <label><input type="checkbox" id="sim-cache" checked /> Redis LRU Cache</label>
        <label><input type="checkbox" id="sim-queue" checked /> Async Queue</label>
        <input id="sim-key" value="post:42" style="width:140px" />
        <button id="sim-read" class="btn btn-primary">Send Read</button>
        <button id="sim-static" class="btn">Send Static (CDN)</button>
        <button id="sim-write" class="btn">Send Write</button>
        <button id="sim-burst" class="btn">Send 10x Burst (Rate Limit)</button>
      </div>
      <div class="arch-pipeline">
        <div id="node-cdn" class="arch-node"><strong>1. Edge CDN</strong><span>Static cache</span></div>
        <div id="node-gw" class="arch-node"><strong>2. API Gateway</strong><span>Token Bucket</span></div>
        <div id="node-cache" class="arch-node"><strong>3. Redis LRU</strong><span>O(1) Cache-Aside</span></div>
        <div id="node-db" class="arch-node"><strong>4. Sharded DB</strong><span>Consistent Hash</span></div>
        <div id="node-queue" class="arch-node"><strong>5. Kafka / Queue</strong><span>Async Workers</span></div>
      </div>
      <div id="sim-metrics" class="grid-3"></div>
      <div id="sim-trace" class="trace-log"></div>
    </div>
  `;

  const paint = (lastRes = null) => {
    ['node-cdn', 'node-gw', 'node-cache', 'node-db', 'node-queue'].forEach((id) => {
      container.querySelector(`#${id}`).className = 'arch-node';
    });
    if (lastRes) {
      if (lastRes.status === 429) container.querySelector('#node-gw').classList.add('blocked');
      else if (lastRes.shard === 'edge-cdn') container.querySelector('#node-cdn').classList.add('hit');
      else if (lastRes.shard === 'redis-lru') {
        container.querySelector('#node-gw').classList.add('hit');
        container.querySelector('#node-cache').classList.add('hit');
      } else {
        container.querySelector('#node-gw').classList.add('hit');
        container.querySelector('#node-db').classList.add('hit');
        if (container.querySelector('#sim-queue').checked) container.querySelector('#node-queue').classList.add('hit');
      }
    }

    const s = sim.stats;
    const hitRate = s.cacheHits + s.cacheMisses > 0 ? Math.round((s.cacheHits / (s.cacheHits + s.cacheMisses)) * 100) : 0;
    container.querySelector('#sim-metrics').innerHTML = `
      <div class="metric-box"><div class="muted">Total Requests</div><div class="val">${s.totalRequests}</div></div>
      <div class="metric-box"><div class="muted">Cache Hit Rate</div><div class="val">${hitRate}%</div></div>
      <div class="metric-box"><div class="muted">429 Rate Limited</div><div class="val">${s.rateLimited}</div></div>
    `;
    container.querySelector('#sim-trace').innerHTML = logs.slice(-20).map((l) => `<div>${l}</div>`).join('');
  };

  const fire = (type, keyOverride = null) => {
    const key = keyOverride ?? (container.querySelector('#sim-key').value.trim() || 'post:42');
    const res = sim.simulateRequest({
      type,
      key,
      cdnEnabled: container.querySelector('#sim-cdn').checked,
      cacheEnabled: container.querySelector('#sim-cache').checked,
      asyncQueue: container.querySelector('#sim-queue').checked,
    });
    logs.push(`[${res.status} · ${res.latencyMs}ms] ${res.trace.join(' | ')}`);
    paint(res);
  };

  container.querySelector('#sim-read').addEventListener('click', () => fire('read'));
  container.querySelector('#sim-static').addEventListener('click', () => fire('read', 'static:logo.svg'));
  container.querySelector('#sim-write').addEventListener('click', () => fire('write'));
  container.querySelector('#sim-burst').addEventListener('click', () => {
    for (let i = 0; i < 10; i++) fire('read', `post:${i % 3}`);
  });
  paint();
}

export function renderCapAndCapacityLab(container) {
  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <h3>Replication Quorum &amp; CAP Explorer (W + R &gt; N)</h3>
        <div class="controls-bar">
          <label>Replicas N: <input id="q-n" type="number" min="1" max="9" value="5" style="width:65px" /></label>
          <label>Write W: <input id="q-w" type="number" min="1" max="9" value="3" style="width:65px" /></label>
          <label>Read R: <input id="q-r" type="number" min="1" max="9" value="3" style="width:65px" /></label>
        </div>
        <div id="quorum-out"></div>
      </div>

      <div class="card">
        <h3>Back-of-the-Envelope Capacity Estimator</h3>
        <div class="controls-bar">
          <label>DAU (Millions): <input id="c-dau" type="number" min="1" value="10" style="width:80px" /></label>
          <label>Req/User/Day: <input id="c-req" type="number" min="1" value="20" style="width:80px" /></label>
          <label>Payload (KB): <input id="c-kb" type="number" min="1" value="2" style="width:80px" /></label>
        </div>
        <div id="cap-out" class="grid-2"></div>
      </div>
    </div>
  `;

  const updateQuorum = () => {
    const n = Math.max(1, Number(container.querySelector('#q-n').value));
    const w = Math.min(n, Math.max(1, Number(container.querySelector('#q-w').value)));
    const r = Math.min(n, Math.max(1, Number(container.querySelector('#q-r').value)));
    const res = evaluateQuorum(n, w, r);
    container.querySelector('#quorum-out').innerHTML = `
      <div class="tag">${res.classification}</div>
      <p>${res.explanation}</p>
      <p class="muted">Tolerated write node failures: <strong>${res.maxWriteFailures}</strong> · Tolerated read node failures: <strong>${res.maxReadFailures}</strong></p>
    `;
  };

  const updateCap = () => {
    const est = estimateCapacity({
      dauMillions: Number(container.querySelector('#c-dau').value),
      requestsPerUser: Number(container.querySelector('#c-req').value),
      payloadKb: Number(container.querySelector('#c-kb').value),
    });
    container.querySelector('#cap-out').innerHTML = `
      <div class="metric-box"><div class="muted">Average QPS</div><div class="val">${est.avgQps.toLocaleString()}</div></div>
      <div class="metric-box"><div class="muted">Peak QPS (3x)</div><div class="val">${est.peakQps.toLocaleString()}</div></div>
      <div class="metric-box"><div class="muted">Daily Storage</div><div class="val">${est.dailyStorageGb} GB</div></div>
      <div class="metric-box"><div class="muted">5-Year Storage</div><div class="val">${est.fiveYearStorageTb} TB</div></div>
    `;
  };

  ['#q-n', '#q-w', '#q-r'].forEach((s) => container.querySelector(s).addEventListener('input', updateQuorum));
  ['#c-dau', '#c-req', '#c-kb'].forEach((s) => container.querySelector(s).addEventListener('input', updateCap));
  updateQuorum();
  updateCap();
}
