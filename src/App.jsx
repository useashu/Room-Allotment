import React, { useState, useMemo } from 'react'
import { findBestRooms, travelTimeBetween } from './BookingAlgorithm'
import FloorRow from './components/FloorRow'

function buildInitialRooms() {
  const rooms = []
  for (let f = 1; f <= 9; f++) {
    for (let p = 1; p <= 10; p++) {
      const num = f * 100 + (p < 10 ? '0' + p : p)
      rooms.push({ roomNumber: Number(num), floor: f, pos: p, status: 'available' })
    }
  }
  // floor 10: 1001 - 1007
  for (let p = 1; p <= 7; p++) {
    const num = 1000 + p
    rooms.push({ roomNumber: num, floor: 10, pos: p, status: 'available' })
  }
  return rooms
}

export default function App() {
  const [rooms, setRooms] = useState(() => buildInitialRooms())
  const [requestN, setRequestN] = useState(1)
  const [message, setMessage] = useState('')
  const [lastBooked, setLastBooked] = useState([])
  const [lastTravelTime, setLastTravelTime] = useState(null)

  const floors = useMemo(() => {
    const map = new Map()
    for (const r of rooms) {
      if (!map.has(r.floor)) map.set(r.floor, [])
      map.get(r.floor).push(r)
    }
    // sort positions
    for (const arr of map.values()) arr.sort((a, b) => a.pos - b.pos)
    // floors descending (10 at top)
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0])
  }, [rooms])

  function toggleRoom(room) {
    // toggle between available and occupied for quick testing
    setRooms(prev => prev.map(r => r.roomNumber === room.roomNumber ? { ...r, status: r.status === 'available' ? 'occupied' : 'available' } : r))
  }

  function doRandomize() {
    setRooms(prev => prev.map(r => {
      if (r.status === 'booked') return r
      // 30% chance occupied
      if (Math.random() < 0.3) return { ...r, status: 'occupied' }
      return { ...r, status: 'available' }
    }))
    setMessage('Random occupancy applied (booked rooms preserved)')
  }

  function doReset() {
    setRooms(buildInitialRooms())
    setMessage('All bookings reset')
    setLastBooked([])
    setLastTravelTime(null)
  }

  function doBook() {
    setMessage('')
    setLastBooked([])
    setLastTravelTime(null)
    const N = Number(requestN)
    const res = findBestRooms(rooms, N)
    if (res.error) {
      setMessage(res.error)
      return
    }
    // mark chosen rooms as booked
    setRooms(prev => prev.map(r => res.rooms.some(rr => rr.roomNumber === r.roomNumber) ? { ...r, status: 'booked' } : r))
    setLastBooked(res.rooms.map(r => r.roomNumber))
    setLastTravelTime(res.travelTime)
    setMessage(`Booked ${res.rooms.length} rooms; travel time ${res.travelTime} minutes`)
  }

  function confirmOccupy() {
    setRooms(prev => prev.map(r => r.status === 'booked' ? { ...r, status: 'occupied' } : r))
    setMessage('Booked rooms confirmed as occupied')
    setLastBooked([])
  }

  return (
    <div className="app">
      <h1>Hotel Room Reservation — Room Allotment</h1>
      <div className="controls">
        <label>Number of rooms (1-5):
          <input type="number" min="1" max="5" value={requestN} onChange={e => setRequestN(Math.max(1, Math.min(5, Number(e.target.value) || 1)))} />
        </label>
        <div className="buttons">
          <button onClick={doBook}>Book Rooms</button>
          <button onClick={doRandomize}>Random Occupancy</button>
          <button onClick={doReset}>Reset</button>
          <button onClick={confirmOccupy} disabled={rooms.every(r => r.status !== 'booked')}>Confirm Booked → Occupied</button>
        </div>
      </div>

      <div className="status">
        <div className="message">{message}</div>
        {lastBooked.length > 0 && (
          <div>Last booked: {lastBooked.join(', ')} (travel time: {lastTravelTime} min)</div>
        )}
      </div>

      <div className="building">
        {floors.map(([floorNum, roomList]) => (
          <FloorRow key={floorNum} floor={floorNum} rooms={roomList} onToggle={toggleRoom} />
        ))}
      </div>

      <div className="legend">
        <span className="legend-item"><span className="box available"/> Available</span>
        <span className="legend-item"><span className="box booked"/> Booked</span>
        <span className="legend-item"><span className="box occupied"/> Occupied</span>
      </div>

      <footer>
        <small>Click a room tile to toggle available ↔ occupied (for manual testing). Booked rooms are preserved during randomization.</small>
      </footer>
    </div>
  )
}
