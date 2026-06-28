import { storage, getDayOfProtocol } from '../../utils/storage'
import { sendWhatsApp, buildWeeklySummary } from '../../utils/whatsapp'
import ProgressBar from '../common/ProgressBar'

export default function PatientDetail({ patient, onBack }) {
  const foodLog = storage.getFoodLog(patient.id)
  const waterLog = storage.getWaterLog(patient.id)
  const weightLog = storage.getWeightLog(patient.id)
  const appointments = storage.getAppointments(patient.id)

  const day = getDayOfProtocol(patient.createdAt)
  const totalCal = foodLog.reduce((s, e) => s + (e.totalCalorias || 0), 0)
  const avgCal = foodLog.length ? Math.round(totalCal / Math.max(day, 1)) : 0

  const allWater = Object.values(waterLog)
  const avgWater = allWater.length ? Math.round(allWater.reduce((a, b) => a + b, 0) / allWater.length) : 0

  const lastWeight = weightLog.length ? weightLog[weightLog.length - 1].kg : null
  const firstWeight = weightLog.length ? weightLog[0].kg : null
  const diffWeight = lastWeight && firstWeight ? (lastWeight - firstWeight).toFixed(1) : null

  const handleShareSummary = () => {
    const msg = buildWeeklySummary(patient, foodLog, waterLog, weightLog)
    sendWhatsApp(patient.phone, msg)
  }

  return (
    <div style={{ padding: '16px', paddingBottom: '32px' }}>
      <button className="btn-ghost" onClick={onBack} style={{ marginBottom: '16px', display:'flex', alignItems:'center', gap:'6px' }}>
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path d="M15 19l-7-7 7-7"/>
        </svg>
        Volver
      </button>

      <div className="card mb-3" style={{ borderLeft: '4px solid var(--purple)' }}>
        <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>{patient.name}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: '2px' }}>📱 {patient.phone}</div>
        <div style={{ marginTop: '6px' }}>
          <span className="chip">{patient.protocol}</span>
          <span style={{ fontSize:'0.75rem', color:'var(--gray-600)', marginLeft:'8px' }}>Meta: {patient.goalCal} kcal/día</span>
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-sm mb-1">
            <span style={{ color:'var(--gray-600)' }}>Día {day} de {patient.duration}</span>
            <span style={{ fontWeight:600, color:'var(--purple)' }}>{Math.min(100, Math.round((day / patient.duration) * 100))}%</span>
          </div>
          <ProgressBar value={day} max={patient.duration} showPercent={false} />
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'16px' }}>
        {[
          { icon:'🔥', label:'Cal. promedio/día', val:`${avgCal} kcal`, sub:`Meta: ${patient.goalCal}` },
          { icon:'💧', label:'Agua promedio', val:`${avgWater} vasos`, sub:'Meta: 8/día' },
          { icon:'⚖️', label:'Último peso', val: lastWeight ? `${lastWeight} kg` : '—', sub: diffWeight ? `${parseFloat(diffWeight) > 0 ? '+' : ''}${diffWeight} kg` : '' },
          { icon:'📅', label:'Citas marcadas', val: appointments.length, sub:'en total' },
        ].map(item => (
          <div key={item.label} style={{ background:'var(--purple-bg)', borderRadius:'10px', padding:'12px', textAlign:'center' }}>
            <div style={{ fontSize:'1.4rem' }}>{item.icon}</div>
            <div style={{ fontWeight:700, color:'var(--purple)', fontSize:'1rem', marginTop:'4px' }}>{item.val}</div>
            <div style={{ fontSize:'0.68rem', color:'var(--gray-600)' }}>{item.label}</div>
            {item.sub && <div style={{ fontSize:'0.65rem', color:'var(--gray-400)' }}>{item.sub}</div>}
          </div>
        ))}
      </div>

      <button className="btn-gold" onClick={handleShareSummary} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'10px' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.112 1.523 5.838L0 24l6.337-1.507A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.903 0-3.68-.524-5.2-1.437l-.373-.222-3.862.919.956-3.762-.243-.386A9.943 9.943 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
        </svg>
        Enviar resumen por WhatsApp
      </button>

      {weightLog.length > 1 && (
        <div className="card mt-3">
          <div style={{ fontWeight:700, marginBottom:'10px' }}>Historial de peso</div>
          {weightLog.slice(-10).map(e => (
            <div key={e.date} className="flex justify-between text-sm" style={{ padding:'6px 0', borderBottom:'1px solid var(--gray-200)' }}>
              <span style={{ color:'var(--gray-600)' }}>{new Date(e.date + 'T12:00:00').toLocaleDateString('es-MX', { day:'numeric', month:'short' })}</span>
              <span style={{ fontWeight:600, color:'var(--purple)' }}>{e.kg} kg</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
