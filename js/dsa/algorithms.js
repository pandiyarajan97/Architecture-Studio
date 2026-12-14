import { MinHeap, Queue } from './structures.js';

/**
 * Step-by-step algorithm engines returning trace frames for visualization and testing.
 */

export function binarySearchSteps(arr, target) {
  const sorted = [...arr].sort((a, b) => a - b);
  const steps = [];
  let lo = 0;
  let hi = sorted.length - 1;
  let foundIndex = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    steps.push({
      array: [...sorted],
      highlights: { lo, mid, hi },
      message: `Check mid=${mid} (value=${sorted[mid]}) against target=${target}`,
    });
    if (sorted[mid] === target) {
      foundIndex = mid;
      steps.push({
        array: [...sorted],
        highlights: { found: mid },
        message: `Found target ${target} at index ${mid}!`,
      });
      break;
    }
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  if (foundIndex === -1) {
    steps.push({ array: [...sorted], highlights: {}, message: `Target ${target} not found.` });
  }
  return { result: foundIndex, steps };
}

export function slidingWindowMaxSumSteps(arr, k = 3) {
  const steps = [];
  if (arr.length < k) return { result: 0, steps };
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += arr[i];
  let maxSum = windowSum;
  let bestStart = 0;

  steps.push({
    array: [...arr],
    window: [0, k - 1],
    message: `Initial window [0..${k - 1}] sum = ${windowSum}, max = ${maxSum}`,
  });

  for (let i = k; i < arr.length; i++) {
    windowSum += arr[i] - arr[i - k];
    if (windowSum > maxSum) {
      maxSum = windowSum;
      bestStart = i - k + 1;
    }
    steps.push({
      array: [...arr],
      window: [i - k + 1, i],
      message: `Slide to [${i - k + 1}..${i}] (+${arr[i]}, -${arr[i - k]}): sum=${windowSum}, max=${maxSum}`,
    });
  }
  return { result: maxSum, bestStart, steps };
}

export function quickSortSteps(input) {
  const arr = [...input];
  const steps = [];

  const partition = (lo, hi) => {
    const pivot = arr[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      steps.push({ array: [...arr], highlights: { lo, hi, pivot: hi, compare: j }, message: `Compare arr[${j}]=${arr[j]} <= pivot=${pivot}` });
      if (arr[j] <= pivot) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        i++;
      }
    }
    [arr[i], arr[hi]] = [arr[hi], arr[i]];
    steps.push({ array: [...arr], highlights: { sorted: i }, message: `Place pivot ${pivot} at sorted index ${i}` });
    return i;
  };

  const sort = (lo, hi) => {
    if (lo >= hi) return;
    const p = partition(lo, hi);
    sort(lo, p - 1);
    sort(p + 1, hi);
  };
  sort(0, arr.length - 1);
  steps.push({ array: [...arr], highlights: {}, message: `QuickSort complete: [${arr.join(', ')}]` });
  return { result: arr, steps };
}

export function mergeSortSteps(input) {
  const arr = [...input];
  const steps = [];

  const merge = (l, m, r) => {
    const left = arr.slice(l, m + 1);
    const right = arr.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      arr[k++] = left[i] <= right[j] ? left[i++] : right[j++];
    }
    while (i < left.length) arr[k++] = left[i++];
    while (j < right.length) arr[k++] = right[j++];
    steps.push({ array: [...arr], window: [l, r], message: `Merged range [${l}..${r}] -> [${arr.slice(l, r + 1).join(', ')}]` });
  };

  const split = (l, r) => {
    if (l >= r) return;
    const m = (l + r) >> 1;
    split(l, m);
    split(m + 1, r);
    merge(l, m, r);
  };
  split(0, arr.length - 1);
  return { result: arr, steps };
}

export function bfsTraversalSteps(adj, start) {
  const visited = new Set([start]);
  const q = new Queue();
  q.enqueue(start);
  const order = [];
  const steps = [];

  while (!q.isEmpty()) {
    const node = q.dequeue();
    order.push(node);
    steps.push({
      active: node,
      visited: Array.from(visited),
      order: [...order],
      message: `Visit ${node}; queue=[${q.toArray().join(', ')}]`,
    });
    for (const nbr of adj[node] ?? []) {
      if (!visited.has(nbr)) {
        visited.add(nbr);
        q.enqueue(nbr);
        steps.push({
          active: node,
          discovered: nbr,
          visited: Array.from(visited),
          order: [...order],
          message: `Discover neighbor ${nbr} from ${node}`,
        });
      }
    }
  }
  return { result: order, steps };
}

export function dfsTraversalSteps(adj, start) {
  const visited = new Set();
  const order = [];
  const steps = [];

  const dfs = (node) => {
    visited.add(node);
    order.push(node);
    steps.push({
      active: node,
      visited: Array.from(visited),
      order: [...order],
      message: `DFS enter ${node}`,
    });
    for (const nbr of adj[node] ?? []) {
      if (!visited.has(nbr)) dfs(nbr);
    }
  };
  dfs(start);
  return { result: order, steps };
}

export function dijkstraSteps(weightedAdj, start) {
  const dist = {};
  const prev = {};
  for (const node of Object.keys(weightedAdj)) dist[node] = Infinity;
  dist[start] = 0;

  const pq = new MinHeap((a, b) => a.d - b.d);
  pq.push({ node: start, d: 0 });
  const visited = new Set();
  const steps = [];

  while (pq.size() > 0) {
    const { node, d } = pq.pop();
    if (visited.has(node)) continue;
    visited.add(node);
    steps.push({ active: node, dist: { ...dist }, message: `Settle ${node} with shortest distance ${d}` });

    for (const edge of weightedAdj[node] ?? []) {
      const nd = d + edge.w;
      if (nd < (dist[edge.to] ?? Infinity)) {
        dist[edge.to] = nd;
        prev[edge.to] = node;
        pq.push({ node: edge.to, d: nd });
        steps.push({
          active: node,
          relaxed: edge.to,
          dist: { ...dist },
          message: `Relax ${node} -> ${edge.to} (weight ${edge.w}) => dist[${edge.to}]=${nd}`,
        });
      }
    }
  }
  return { distances: dist, previous: prev, steps };
}

export function topologicalSortSteps(dag) {
  const inDegree = {};
  for (const u of Object.keys(dag)) inDegree[u] = inDegree[u] ?? 0;
  for (const u of Object.keys(dag)) {
    for (const v of dag[u]) inDegree[v] = (inDegree[v] ?? 0) + 1;
  }

  const q = new Queue();
  for (const [u, deg] of Object.entries(inDegree)) {
    if (deg === 0) q.enqueue(u);
  }
  const order = [];
  const steps = [];

  while (!q.isEmpty()) {
    const u = q.dequeue();
    order.push(u);
    steps.push({ active: u, order: [...order], inDegree: { ...inDegree }, message: `Emit ${u} (in-degree 0)` });
    for (const v of dag[u] ?? []) {
      inDegree[v]--;
      if (inDegree[v] === 0) q.enqueue(v);
    }
  }
  return { result: order, hasCycle: order.length !== Object.keys(inDegree).length, steps };
}

export function knapsack01Steps(weights, values, capacity) {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));
  const steps = [];

  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w];
      if (weights[i - 1] <= w) {
        dp[i][w] = Math.max(dp[i][w], values[i - 1] + dp[i - 1][w - weights[i - 1]]);
      }
    }
    steps.push({
      row: i,
      dpRow: [...dp[i]],
      message: `Item ${i} (w=${weights[i - 1]}, v=${values[i - 1]}): best for capacity ${capacity} = ${dp[i][capacity]}`,
    });
  }
  return { maxValue: dp[n][capacity], table: dp, steps };
}

export function nQueensSteps(n = 4) {
  const board = Array.from({ length: n }, () => new Array(n).fill('.'));
  const solutions = [];
  const steps = [];
  const cols = new Set(), diag1 = new Set(), diag2 = new Set();

  const place = (r) => {
    if (r === n) {
      solutions.push(board.map((row) => row.join('')));
      steps.push({ board: board.map((row) => [...row]), message: `Found solution #${solutions.length}` });
      return;
    }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
      cols.add(c); diag1.add(r - c); diag2.add(r + c);
      board[r][c] = 'Q';
      steps.push({ board: board.map((row) => [...row]), message: `Place Queen at (${r}, ${c})` });
      place(r + 1);
      board[r][c] = '.';
      cols.delete(c); diag1.delete(r - c); diag2.delete(r + c);
    }
  };
  place(0);
  return { solutions, steps };
}
