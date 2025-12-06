import React from 'react'

export default function RoomTile({ room, onToggle }) {
  const cls = room.status === 'occupied' ? 'room occupied' : room.status === 'booked' ? 'room booked' : 'room available'
  return (
    <button className={cls} title={`Room ${room.roomNumber} (Floor ${room.floor}, pos ${room.pos})`} onClick={() => onToggle && onToggle(room)}>
      <div className="num">{room.roomNumber}</div>
    </button>
  )
}
