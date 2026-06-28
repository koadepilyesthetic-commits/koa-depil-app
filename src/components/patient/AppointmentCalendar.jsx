import { useState, useEffect } from 'react'
import { storage } from '../../utils/storage'

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const DAYS = ['Do','Lu','Ma','Mi','Ju','Vi','Sá']

export default function AppointmentCalendar({ patientId }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [appointments, setAppointments] = useState([])

  useEffect(() => {
    setAppointments(storage.getAppointments(patientId))
  }, [patientId])

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayStr = now.toISOString().split('T')[0]

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const toggle = (dateStr) => {
    const updated = storage.toggleAppointment(patientId, dateStr)
    setAppointments([...updated])
  }

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <div className="card">
      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '12px' }}>📅 Citas en clínica</div>

      <div className="flex justify-between items-center mb-3">
        <button className="btn-ghost" onClick={prevMonth} style={{ padding: '6px 10px' }}>‹</button>
        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{MONTHS[month]} {year}</span>
        <button className="btn-ghost" onClick={nextMonth} style={{ padding: '6px 10px' }}>›</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center' }}>
        {DAYS.map(d => (
          <div key={d} style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--gray-400)', padding: '4px 0' }}>{d}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`e${i}`} />
          const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
          const isAppt = appointments.includes(dateStr)
          const isToday = dateStr === todayStr
          return (
            <div
              key={dateStr}
              onClick={() => toggle(dateStr)}
              style={{
                padding: '7px 2px',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: isToday ? 700 : 400,
                cursor: 'pointer',
                background: isAppt ? 'var(--purple)' : isToday ? 'var(--purple-bg)' : 'transparent',
                color: isAppt ? '#fff' : isToday ? 'var(--purple)' : 'var(--gray-800)',
                border: isToday && !isAppt ? '1.5px solid var(--purple)' : '1.5px solid transparent',
                transition: 'all 0.15s',
              }}
            >
              {day}
            </div>
          )
        })}
      </div>

      {appointments.length > 0 && (
        <div className="mt-3">
          <div className="text-sm text-muted mb-2">Próximas citas marcadas:</div>
          {appointments
            .filter(d => d >= todayStr)
            .sort()
            .slice(0, 3)
            .map(d => (
              <div key={d} style={{ fontSize:'0.82rem', padding:'4px 0', color:'var(--purple)', fontWeight:600 }}>
                📌 {new Date(d + 'T12:00:00').toLocaleDateString('es-MX', { weekday:'long', day:'numeric', month:'long' })}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
