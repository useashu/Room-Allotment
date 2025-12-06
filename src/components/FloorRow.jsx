import React from 'react'
import RoomTile from './RoomTile'

export default function FloorRow({ floor, rooms, onToggle }) {
  return (
    <div className="floor-row">
      <div className="floor-label">Floor {floor}</div>
      <div className="rooms">
        {rooms.map(r => (
          <RoomTile key={r.roomNumber} room={r} onToggle={onToggle} />
        ))}
      </div>
    </div>
  )
}
