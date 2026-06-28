import { useState } from 'react'
import { getDayOfProtocol } from '../utils/storage'
import Header from '../components/common/Header'
import FoodCamera from '../components/patient/FoodCamera'
import FoodLog from '../components/patient/FoodLog'
import WaterTracker from '../components/patient/WaterTracker'
import WeightTracker from '../components/patient/WeightTracker'
import AppointmentCalendar from '../components/patient/AppointmentCalendar'
import WeeklySummary from '../components/patient/WeeklySummary'

const TABS = [
  { id: 'home', label: 'Inicio', icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
      <path d="M9 21V12h6v9"/>
    </svg>
  )},
  { id: 'food', label: 'Comidas', icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3"/>
    </svg>
  )},
  { id: 'water', label: 'Agua', icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M12 2C6 9 4 13 4 16a8 8 0 0016 0c0-3-2-7-8-14z"/>
    </svg>
  )},
  { id: 'weight', label: 'Peso', icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M12 3a9 9 0 100 18A9 9 0 0012 3zM8 12h8M12 8v8"/>
    </svg>
  )},
  { id: 'more', label: 'Más', icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="19" r="1" fill="currentColor"/>
    </svg>
  )},
]

export default function PatientDashboard({ patient, onLogout }) {
  const [tab, setTab] = useState('home')
  const [foodRefresh, setFoodRefresh] = useState(0)
  const day = getDayOfProtocol(patient.createdAt)

  const subtitle = `Día ${day} de ${patient.duration} · ${patient.protocol}`

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100dvh' }}>
      <Header
        title={`Hola, ${patient.name.split(' ')[0]} 🌸`}
        subtitle={subtitle}
        action={
          <button onClick={onLogout} style={{ background:'rgba(255,255,255,0.15)', color:'#fff', padding:'6px 12px', borderRadius:'8px', fontSize:'0.78rem', fontWeight:600 }}>
            Salir
          </button>
        }
      />

      <div className="page-content">
        {tab === 'home' && (
          <div>
            <div className="card-purple mb-3" style={{ textAlign:'center', padding:'20px 16px' }}>
              <div style={{ fontSize:'0.8rem', color:'var(--gray-600)', marginBottom:'4px' }}>Tu protocolo</div>
              <div style={{ fontWeight:800, fontSize:'2.2rem', color:'var(--purple)' }}>{day}</div>
              <div style={{ fontSize:'0.85rem', color:'var(--gray-600)' }}>de {patient.duration} días</div>
              <div style={{ marginTop:'10px' }}>
                <div style={{ background:'var(--gray-200)', borderRadius:'99px', height:'8px', overflow:'hidden' }}>
                  <div style={{ width:`${Math.min(100,(day/patient.duration)*100)}%`, height:'100%', background:'linear-gradient(90deg,var(--purple),var(--purple-light))', borderRadius:'99px' }} />
                </div>
              </div>
              <div style={{ marginTop:'8px', fontSize:'0.75rem', color:'var(--gray-400)' }}>
                {patient.duration - day > 0 ? `Faltan ${patient.duration - day} días para completar tu protocolo 💪` : '🎉 ¡Protocolo completado!'}
              </div>
            </div>

            <div style={{ marginBottom:'14px' }}>
              <div style={{ fontWeight:700, marginBottom:'10px' }}>Registrar comida</div>
              <FoodCamera patientId={patient.id} onSaved={() => setFoodRefresh(r => r + 1)} />
            </div>

            <FoodLog patientId={patient.id} goalCal={patient.goalCal} refreshKey={foodRefresh} />
          </div>
        )}

        {tab === 'food' && (
          <div>
            <div style={{ fontWeight:700, marginBottom:'14px' }}>📸 Registrar comida</div>
            <FoodCamera patientId={patient.id} onSaved={() => setFoodRefresh(r => r + 1)} />
            <div style={{ marginTop:'16px' }}>
              <FoodLog patientId={patient.id} goalCal={patient.goalCal} refreshKey={foodRefresh} />
            </div>
          </div>
        )}

        {tab === 'water' && <WaterTracker patientId={patient.id} />}

        {tab === 'weight' && <WeightTracker patientId={patient.id} />}

        {tab === 'more' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            <AppointmentCalendar patientId={patient.id} />
            <WeeklySummary patient={patient} />
          </div>
        )}
      </div>

      {/* Tab bar */}
      <nav className="tab-bar">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-item${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
