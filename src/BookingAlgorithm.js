// BookingAlgorithm.js
// Implements exact algorithm described: same-floor short-circuit + binary-search on diameter

export function roomToCoords(room) {
  // x = 2 * floor, y = pos
  const x = 2 * room.floor
  const y = room.pos
  return { x, y, u: x + y, v: x - y }
}

export function travelTimeBetween(a, b) {
  return 2 * Math.abs(a.floor - b.floor) + Math.abs(a.pos - b.pos)
}

// Compute diameter (travel time) for a set of rooms using u/v transform
export function diameterOfRooms(rooms) {
  if (rooms.length === 0) return 0
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity
  for (const r of rooms) {
    const { u, v } = roomToCoords(r)
    if (u < minU) minU = u
    if (u > maxU) maxU = u
    if (v < minV) minV = v
    if (v > maxV) maxV = v
  }
  return Math.max(maxU - minU, maxV - minV)
}

// Same-floor selection: for each floor with >= N available rooms, pick the N rooms that minimize horizontal span
function findBestSameFloor(available, N) {
  const byFloor = new Map()
  for (const r of available) {
    if (!byFloor.has(r.floor)) byFloor.set(r.floor, [])
    byFloor.get(r.floor).push(r)
  }

  let best = null
  for (const [floor, list] of byFloor.entries()) {
    if (list.length < N) continue
    // sort by pos
    list.sort((a, b) => a.pos - b.pos)
    // sliding window of size N minimizes pos_max - pos_min
    for (let i = 0; i + N - 1 < list.length; i++) {
      const window = list.slice(i, i + N)
      const span = window[N - 1].pos - window[0].pos
      if (!best || span < best.span || (span === best.span && (floor < best.floor || (floor === best.floor && window[0].pos < best.leftPos)))) {
        best = { rooms: window, span, floor, leftPos: window[0].pos }
      }
    }
  }
  return best ? {rooms: best.rooms, travelTime: best.span} : null
}

// Decision test: is there a rectangle of size D x D in u/v that contains >= N points? If yes, return {found:true, points: [...]}
function decisionAtD(points, N, D) {
  // points: array of {room, u, v}
  const pts = points.slice().sort((a, b) => a.u - b.u)
  const M = pts.length
  let right = 0
  for (let left = 0; left < M; left++) {
    while (right < M && pts[right].u - pts[left].u <= D) right++
    // window is [left, right-1]
    if (right - left < N) continue
    const window = pts.slice(left, right)
    // extract v values with indices
    const vlist = window.map((p, idx) => ({ v: p.v, idx }))
    vlist.sort((a, b) => a.v - b.v)
    // sweep on v
    let r2 = 0
    for (let l2 = 0; l2 < vlist.length; l2++) {
      while (r2 < vlist.length && vlist[r2].v - vlist[l2].v <= D) r2++
      if (r2 - l2 >= N) {
        // collect the actual room objects for the first N in this v-window
        const selected = []
        for (let k = l2; k < l2 + N; k++) {
          const idxInWindow = vlist[k].idx
          selected.push(window[idxInWindow].room)
        }
        return { found: true, roomsInRect: window.map(w => w.room), selected }
      }
    }
  }
  return { found: false }
}

// Global search: binary search on D, decision via rectangle test
function findGlobalOptimal(available, N) {
  const points = available.map(r => ({ room: r, ...roomToCoords(r) }))
  if (points.length < N) return null
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity
  for (const p of points) {
    if (p.u < minU) minU = p.u
    if (p.u > maxU) maxU = p.u
    if (p.v < minV) minV = p.v
    if (p.v > maxV) maxV = p.v
  }
  let low = 0
  let high = Math.max(maxU - minU, maxV - minV)
  let bestRects = null
  while (low < high) {
    const mid = Math.floor((low + high) / 2)
    const res = decisionAtD(points, N, mid)
    if (res.found) {
      high = mid
      bestRects = res
    } else {
      low = mid + 1
    }
  }
  // final decision at low
  const finalRes = decisionAtD(points, N, low)
  if (!finalRes.found) return null
  // from roomsInRect pick N rooms using tie-breaker: floor asc, pos asc
  const chosen = finalRes.roomsInRect.slice().sort((a, b) => a.floor - b.floor || a.pos - b.pos).slice(0, N)
  return { rooms: chosen, travelTime: low }
}

export function findBestRooms(allRooms, N) {
  if (N < 1 || N > 5) return { error: 'N must be between 1 and 5' }
  const available = allRooms.filter(r => r.status === 'available')
  if (available.length < N) return { error: 'Not enough available rooms' }

  // 1) check same-floor candidates
  const same = findBestSameFloor(available, N)
  if (same) {
    return { rooms: same.rooms, travelTime: same.travelTime }
  }

  // 2) global optimal (exact)
  const global = findGlobalOptimal(available, N)
  if (global) return global
  return { error: 'No suitable rooms found' }
}
