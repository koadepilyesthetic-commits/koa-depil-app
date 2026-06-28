import { getDayOfProtocol } from '../../utils/storage'
import ProgressBar from '../common/ProgressBar'

export default function PatientList({ patients, onSelect, onDelete }) {
  if (patients.length === 0) {
    return (
      <div style={{ textAlign:'center', padding:'40px 20px', color:'var(--gray-400)' }}>
        <div style={{ fontSize:'2.5rem', marginBottom:'10px' }}>👥</div>
        <div>No hay pacientes registrados aún.</div>
      </div>
    )
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
      {patients.map(p => {
        const day = getDayOfProtocol(p.createdAt)
        const pct = Math.min(100, Math.round((day / p.duration) * 100))
        return (
          <div
            key={p.id}
            className="card"
            style={{ cursor:'pointer', borderLeft:'3px solid var(--purple)' }}
            onClick={() => onSelect(p)}
          >
            <div className="flex justify-between items-center mb-2">
              <div>
                <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{p.name}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--gray-400)' }}>📱 {p.phone}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <span className="chip" style={{ fontSize:'0.68rem' }}>{p.protocol}</span>
              </div>
            </div>
            <div className="flex justify-between items-center mb-1">
              <span style={{ fontSize:'0.75rem', color:'var(--gray-600)' }}>Día {day} de {p.duration}</span>
              <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--purple)' }}>{pct}%</span>
            </div>
            <ProgressBar value={day} max={p.duration} showPercent={false} />
            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:'8px' }}>
              <button
                className="btn-danger"
                style={{ fontSize:'0.75rem', padding:'6px 12px', width:'auto' }}
                onClick={e => { e.stopPropagation(); onDelete(p.id) }}
              >
                Eliminar
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
