import {
  bfsTraversalSteps,
  binarySearchSteps,
  dijkstraSteps,
  knapsack01Steps,
  mergeSortSteps,
  nQueensSteps,
  quickSortSteps,
  slidingWindowMaxSumSteps,
  topologicalSortSteps,
} from '../dsa/algorithms.js';
import { BloomFilter, ConsistentHashRing, DisjointSet, LRUCache, Trie } from '../dsa/structures.js';
import { DSA_CATALOG } from '../sysdesign/curriculum.js';

export function renderDsaLab(container, selectedId = 'binary-search', onSelect) {
  const item = DSA_CATALOG.find((d) => d.id === selectedId) ?? DSA_CATALOG[0];

  container.innerHTML = `
    <div class="card">
      <div class="controls-bar">
        <span class="tag">${item.category}</span>
        <span class="tag">Time: ${item.complexity.time}</span>
        <span class="tag">Space: ${item.complexity.space}</span>
      </div>
      <h3>${item.title}</h3>
      <p class="muted"><strong>System Design Application:</strong> ${item.systemUse}</p>
    </div>
    <div id="dsa-interactive-panel" class="card"></div>
  `;

  const panel = container.querySelector('#dsa-interactive-panel');
  if (['binary-search', 'sliding-window', 'quicksort', 'mergesort'].includes(item.id)) {
    mountArrayLab(panel, item.id);
  } else if (item.id === 'lru-cache') {
    mountLruLab(panel);
  } else if (item.id === 'bloom-filter') {
    mountBloomLab(panel);
  } else if (item.id === 'consistent-hashing') {
    mountConsistentHashLab(panel);
  } else if (item.id === 'trie') {
    mountTrieLab(panel);
  } else if (['bfs', 'dijkstra', 'toposort'].includes(item.id)) {
    mountGraphLab(panel, item.id);
  } else if (item.id === 'union-find') {
    mountUnionFindLab(panel);
  } else if (item.id === 'knapsack-dp') {
    mountKnapsackLab(panel);
  } else if (item.id === 'n-queens') {
    mountNQueensLab(panel);
  }

  if (onSelect) onSelect(item);
}

function mountStepper(panel, steps, renderFrame) {
  let idx = 0;
  let timer = null;

  const paint = () => {
    renderFrame(steps[idx], idx, steps.length);
    const logEl = panel.querySelector('#dsa-trace-log');
    if (logEl) {
      logEl.innerHTML = steps
        .slice(0, idx + 1)
        .map((s, i) => `<div>${i === idx ? '▶ ' : '  '}[Step ${i + 1}] ${s.message}</div>`)
        .join('');
      logEl.scrollTop = logEl.scrollHeight;
    }
  };

  const stopPlay = () => {
    if (timer) { clearInterval(timer); timer = null; }
  };

  panel.querySelector('#step-prev')?.addEventListener('click', () => { stopPlay(); if (idx > 0) idx--; paint(); });
  panel.querySelector('#step-next')?.addEventListener('click', () => { stopPlay(); if (idx < steps.length - 1) idx++; paint(); });
  panel.querySelector('#step-reset')?.addEventListener('click', () => { stopPlay(); idx = 0; paint(); });
  panel.querySelector('#step-play')?.addEventListener('click', () => {
    if (timer) { stopPlay(); return; }
    timer = setInterval(() => {
      if (idx >= steps.length - 1) { stopPlay(); return; }
      idx++;
      paint();
    }, 550);
  });

  paint();
}

function mountArrayLab(panel, algoId) {
  panel.innerHTML = `
    <div class="controls-bar">
      <label>Array: <input id="arr-input" value="14, 3, 27, 8, 42, 19, 5, 31" style="width:240px" /></label>
      ${algoId === 'binary-search' ? '<label>Target: <input id="arr-extra" type="number" value="27" style="width:80px" /></label>' : ''}
      ${algoId === 'sliding-window' ? '<label>Window k: <input id="arr-extra" type="number" value="3" min="1" max="6" style="width:70px" /></label>' : ''}
      <button id="arr-run" class="btn btn-primary">Run</button>
      <button id="step-prev" class="btn">◀ Prev</button>
      <button id="step-play" class="btn">▶ Play</button>
      <button id="step-next" class="btn">Next ▶</button>
      <button id="step-reset" class="btn">Reset</button>
    </div>
    <div id="array-stage" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;

  const run = () => {
    const nums = panel.querySelector('#arr-input').value.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
    const extra = Number(panel.querySelector('#arr-extra')?.value ?? 0);
    let out;
    if (algoId === 'binary-search') out = binarySearchSteps(nums, extra);
    else if (algoId === 'sliding-window') out = slidingWindowMaxSumSteps(nums, Math.max(1, extra));
    else if (algoId === 'quicksort') out = quickSortSteps(nums);
    else out = mergeSortSteps(nums);

    const stage = panel.querySelector('#array-stage');
    mountStepper(panel, out.steps, (frame) => {
      const h = frame.highlights ?? {};
      const win = frame.window;
      stage.innerHTML = frame.array.map((v, i) => {
        let cls = 'cell';
        if (h.found === i || h.sorted === i) cls += ' found';
        else if (h.mid === i || h.pivot === i) cls += ' mid';
        else if (h.compare === i || h.lo === i || h.hi === i) cls += ' compare';
        else if (win && i >= win[0] && i <= win[1]) cls += ' window';
        return `<div class="${cls}"><div>${v}</div><small>idx ${i}</small></div>`;
      }).join('');
    });
  };

  panel.querySelector('#arr-run').addEventListener('click', run);
  run();
}

function mountLruLab(panel) {
  const lru = new LRUCache(4);
  lru.put('post:1', 'Hello');
  lru.put('post:2', 'World');
  const log = [];

  panel.innerHTML = `
    <div class="controls-bar">
      <input id="lru-key" placeholder="Key (e.g. post:3)" value="post:3" style="width:140px" />
      <input id="lru-val" placeholder="Value" value="Cached" style="width:140px" />
      <button id="lru-put" class="btn btn-primary">PUT (Insert/Update)</button>
      <button id="lru-get" class="btn">GET (Promote MRU)</button>
    </div>
    <div id="lru-stage" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;

  const paint = () => {
    panel.querySelector('#lru-stage').innerHTML = lru.entries().map(([k, v], i) =>
      `<div class="cell ${i === 0 ? 'found' : ''}"><small>${i === 0 ? 'MRU' : i === lru.entries().length - 1 ? 'LRU' : ''}</small><strong>${k}</strong><small>${v}</small></div>`
    ).join('') + `<div class="muted" style="margin-left:auto">Hits: ${lru.hits} · Misses: ${lru.misses} · Cap: ${lru.capacity}</div>`;
    panel.querySelector('#dsa-trace-log').innerHTML = log.map((l) => `<div>${l}</div>`).join('');
  };

  panel.querySelector('#lru-put').addEventListener('click', () => {
    const k = panel.querySelector('#lru-key').value.trim();
    const v = panel.querySelector('#lru-val').value.trim();
    if (!k) return;
    const evicted = lru.put(k, v);
    log.push(`PUT(${k}, ${v})${evicted ? ` -> Evicted LRU [${evicted}]` : ''}`);
    paint();
  });
  panel.querySelector('#lru-get').addEventListener('click', () => {
    const k = panel.querySelector('#lru-key').value.trim();
    const res = lru.get(k);
    log.push(`GET(${k}) -> ${res === undefined ? 'CACHE MISS' : `HIT (${res}), promoted to MRU`}`);
    paint();
  });
  paint();
}

function mountBloomLab(panel) {
  const bf = new BloomFilter(32, 3);
  bf.add('malicious.example');
  const log = ['Initialized 32-bit Bloom Filter with k=3 hashes. Added "malicious.example".'];

  panel.innerHTML = `
    <div class="controls-bar">
      <input id="bf-item" value="safe.velora.dev" style="width:200px" />
      <button id="bf-add" class="btn btn-primary">Add to Bitset</button>
      <button id="bf-check" class="btn">Test Membership</button>
    </div>
    <div id="bf-bits" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;

  const paint = (highlight = []) => {
    panel.querySelector('#bf-bits').innerHTML = Array.from(bf.bits).map((b, i) =>
      `<div class="cell ${highlight.includes(i) ? 'mid' : b ? 'found' : ''}" style="min-width:34px;padding:6px"><div>${b}</div><small>${i}</small></div>`
    ).join('');
    panel.querySelector('#dsa-trace-log').innerHTML = log.map((l) => `<div>${l}</div>`).join('');
  };

  panel.querySelector('#bf-add').addEventListener('click', () => {
    const val = panel.querySelector('#bf-item').value.trim();
    if (!val) return;
    const idxs = bf.add(val);
    log.push(`ADD("${val}") -> set bits [${idxs.join(', ')}]`);
    paint(idxs);
  });
  panel.querySelector('#bf-check').addEventListener('click', () => {
    const val = panel.querySelector('#bf-item').value.trim();
    const ok = bf.mightContain(val);
    log.push(`CHECK("${val}") -> ${ok ? 'MAYBE IN SET (check DB)' : 'DEFINITELY NOT IN SET (0 DB reads!)'}`);
    paint();
  });
  paint();
}

function mountConsistentHashLab(panel) {
  const ring = new ConsistentHashRing(3);
  ring.addNode('cache-A');
  ring.addNode('cache-B');
  ring.addNode('cache-C');
  let nodeSeq = 4;

  panel.innerHTML = `
    <div class="controls-bar">
      <input id="ch-key" value="user:42" style="width:160px" />
      <button id="ch-lookup" class="btn btn-primary">Route Key</button>
      <button id="ch-add" class="btn">+ Add Node</button>
      <button id="ch-remove" class="btn">- Remove Last Node</button>
    </div>
    <div id="ch-ring-view" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;

  const log = [];
  const paint = (routeInfo = null) => {
    panel.querySelector('#ch-ring-view').innerHTML = ring.ring.map((entry) =>
      `<div class="cell ${routeInfo?.vnode === entry.vnode ? 'found' : ''}"><strong>${entry.vnode}</strong><small>${entry.pos}°</small></div>`
    ).join('');
    panel.querySelector('#dsa-trace-log').innerHTML = log.map((l) => `<div>${l}</div>`).join('');
  };

  panel.querySelector('#ch-lookup').addEventListener('click', () => {
    const k = panel.querySelector('#ch-key').value.trim();
    const res = ring.getNode(k);
    log.push(`hash("${k}")=${res.keyHash}° -> clockwise next node: ${res.node} (${res.vnode} at ${res.pos}°)`);
    paint(res);
  });
  panel.querySelector('#ch-add').addEventListener('click', () => {
    const name = `cache-${String.fromCharCode(64 + nodeSeq++)}`;
    ring.addNode(name);
    log.push(`Added ${name} (3 virtual nodes) to ring.`);
    paint();
  });
  panel.querySelector('#ch-remove').addEventListener('click', () => {
    const last = Array.from(ring.nodes).pop();
    if (last && ring.nodes.size > 1) {
      ring.removeNode(last);
      log.push(`Removed ${last}; only its keys remap clockwise!`);
    }
    paint();
  });
  paint();
}

function mountTrieLab(panel) {
  const trie = new Trie();
  [['system', 95], ['system-design', 99], ['socket', 70], ['sorting', 85], ['scaling', 92], ['sharding', 88]].forEach(([w, wt]) => trie.insert(w, wt));

  panel.innerHTML = `
    <div class="controls-bar">
      <label>Prefix: <input id="trie-prefix" value="s" style="width:160px" /></label>
      <label>Add Word: <input id="trie-word" placeholder="snowflake" style="width:150px" /></label>
      <button id="trie-add" class="btn btn-primary">Insert</button>
    </div>
    <div id="trie-results" class="array-stage"></div>
  `;

  const paint = () => {
    const p = panel.querySelector('#trie-prefix').value;
    const matches = trie.autocomplete(p, 8);
    panel.querySelector('#trie-results').innerHTML = matches.length
      ? matches.map((w) => `<div class="cell found">${w}</div>`).join('')
      : '<div class="muted">No prefix matches</div>';
  };
  panel.querySelector('#trie-prefix').addEventListener('input', paint);
  panel.querySelector('#trie-add').addEventListener('click', () => {
    const w = panel.querySelector('#trie-word').value.trim();
    if (w) { trie.insert(w, 100); panel.querySelector('#trie-word').value = ''; paint(); }
  });
  paint();
}

function mountGraphLab(panel, algoId) {
  const adj = { A: ['B', 'C'], B: ['D', 'E'], C: ['F'], D: [], E: ['F'], F: [] };
  const weighted = {
    A: [{ to: 'B', w: 4 }, { to: 'C', w: 2 }],
    B: [{ to: 'D', w: 5 }, { to: 'E', w: 2 }],
    C: [{ to: 'B', w: 1 }, { to: 'F', w: 7 }],
    D: [{ to: 'F', w: 3 }],
    E: [{ to: 'F', w: 1 }],
    F: [],
  };
  const dag = { build: ['test', 'lint'], lint: ['package'], test: ['package'], package: ['deploy'], deploy: [] };

  panel.innerHTML = `
    <div class="controls-bar">
      <button id="step-prev" class="btn">◀ Prev</button>
      <button id="step-play" class="btn btn-primary">▶ Play</button>
      <button id="step-next" class="btn">Next ▶</button>
      <button id="step-reset" class="btn">Reset</button>
    </div>
    <div id="graph-stage" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;

  const out = algoId === 'bfs' ? bfsTraversalSteps(adj, 'A')
    : algoId === 'dijkstra' ? dijkstraSteps(weighted, 'A')
    : topologicalSortSteps(dag);

  const nodes = Object.keys(algoId === 'toposort' ? dag : adj);
  mountStepper(panel, out.steps, (frame) => {
    panel.querySelector('#graph-stage').innerHTML = nodes.map((n) => {
      const isAct = frame.active === n;
      const isVis = frame.visited?.includes(n) || frame.order?.includes(n);
      const sub = frame.dist ? `dist=${frame.dist[n] === Infinity ? '∞' : frame.dist[n]}` : '';
      return `<div class="cell ${isAct ? 'mid' : isVis ? 'found' : ''}"><strong>${n}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`;
    }).join('');
  });
}

function mountUnionFindLab(panel) {
  const ds = new DisjointSet(6);
  const log = ['Initialized 6 isolated nodes (0..5). Components = 6.'];

  panel.innerHTML = `
    <div class="controls-bar">
      <input id="uf-a" type="number" min="0" max="5" value="0" style="width:70px" />
      <input id="uf-b" type="number" min="0" max="5" value="1" style="width:70px" />
      <button id="uf-union" class="btn btn-primary">Union(a, b)</button>
      <button id="uf-conn" class="btn">Connected(a, b)?</button>
    </div>
    <div id="uf-stage" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;

  const paint = () => {
    panel.querySelector('#uf-stage').innerHTML = Array.from({ length: 6 }, (_, i) =>
      `<div class="cell"><strong>Node ${i}</strong><small>root=${ds.find(i)}</small></div>`
    ).join('') + `<div class="muted" style="margin-left:auto">Components: ${ds.components}</div>`;
    panel.querySelector('#dsa-trace-log').innerHTML = log.map((l) => `<div>${l}</div>`).join('');
  };

  panel.querySelector('#uf-union').addEventListener('click', () => {
    const a = Number(panel.querySelector('#uf-a').value);
    const b = Number(panel.querySelector('#uf-b').value);
    const merged = ds.union(a, b);
    log.push(`Union(${a}, ${b}) -> ${merged ? `merged! components=${ds.components}` : 'already connected'}`);
    paint();
  });
  panel.querySelector('#uf-conn').addEventListener('click', () => {
    const a = Number(panel.querySelector('#uf-a').value);
    const b = Number(panel.querySelector('#uf-b').value);
    log.push(`Connected(${a}, ${b}) => ${ds.connected(a, b)}`);
    paint();
  });
  paint();
}

function mountKnapsackLab(panel) {
  const out = knapsack01Steps([1, 3, 4, 5], [1, 4, 5, 7], 7);
  panel.innerHTML = `
    <div class="controls-bar">
      <span class="muted">Items: w=[1,3,4,5], v=[1,4,5,7], Capacity=7 -> Optimal Value = <strong>${out.maxValue}</strong></span>
      <button id="step-prev" class="btn">◀ Prev</button>
      <button id="step-play" class="btn btn-primary">▶ Play</button>
      <button id="step-next" class="btn">Next ▶</button>
    </div>
    <div id="dp-stage" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;
  mountStepper(panel, out.steps, (frame) => {
    panel.querySelector('#dp-stage').innerHTML = frame.dpRow.map((val, w) =>
      `<div class="cell ${w === frame.dpRow.length - 1 ? 'found' : ''}"><small>cap ${w}</small><strong>${val}</strong></div>`
    ).join('');
  });
}

function mountNQueensLab(panel) {
  const out = nQueensSteps(4);
  panel.innerHTML = `
    <div class="controls-bar">
      <span class="muted">4-Queens Backtracking (${out.solutions.length} solutions)</span>
      <button id="step-prev" class="btn">◀ Prev</button>
      <button id="step-play" class="btn btn-primary">▶ Play</button>
      <button id="step-next" class="btn">Next ▶</button>
    </div>
    <div id="nq-stage" class="array-stage"></div>
    <div id="dsa-trace-log" class="trace-log"></div>
  `;
  mountStepper(panel, out.steps, (frame) => {
    panel.querySelector('#nq-stage').innerHTML = `<div class="board-grid" style="grid-template-columns:repeat(4,34px)">${
      frame.board.flat().map((c) => `<div class="board-cell ${c === 'Q' ? 'queen' : ''}">${c === 'Q' ? '♛' : ''}</div>`).join('')
    }</div>`;
  });
}
