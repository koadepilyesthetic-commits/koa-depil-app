import { storage } from '../../utils/storage'
import { sendWhatsApp, buildWeeklySummary } from '../../utils/whatsapp'

export default function WeeklySummary({ patient }) {
  const foodLog = storage.getFoodLog(patient.id)
  const waterLog = storage.getWaterLog(patient.id)
  const weightLog = storage.getWeightLog(patient.id)

  const today = new Date()
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    return d.toISOString().split('T')[0]
  })

  const weekFood = foodLog.filter(e => days.includes(e.date?.split('T')[0]))
  const totalCal = weekFood.reduce((s, e) => s + (e.totalCalorias || 0), 0)
  const avgCal = weekFood.length ? Math.round(totalCal / 7) : 0

  const waterNums = days.map(d => waterLog[d] || 0)
  const avgWater = Math.round(waterNums.reduce((a, b) => a + b, 0) / 7)

  const weekWeights = weightLog.filter(e => days.includes(e.date))
  const lastWeight = weekWeights.length ? weekWeights[weekWeights.length - 1].kg : null

  const handleShare = () => {
    const msg = buildWeeklySummary(patient, foodLog, waterLog, weightLog)
    sendWhatsApp(patient.phone, msg)
  }

  return (
    <div className="card">
      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '14px' }}>📊 Resumen de la semana</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
        {[
          { icon: '🔥', label: 'Cal. promedio', val: `${avgCal} kcal`, sub: `Meta: ${patient.goalCal}` },
          { icon: '💧', label: 'Agua promedio', val: `${avgWater} vasos`, sub: 'Meta: 8/día' },
          { icon: '⚖️', label: 'Último peso', val: lastWeight ? `${lastWeight} kg` : '—', sub: '' },
          { icon: '🥗', label: 'Comidas reg.', val: weekFood.length, sub: 'esta semana' },
        ].map(item => (
          <div key={item.label} style={{ background: 'var(--purple-bg)', borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem' }}>{item.icon}</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--purple)', marginTop: '4px' }}>{item.val}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--gray-600)' }}>{item.label}</div>
            {item.sub && <div style={{ fontSize: '0.65rem', color: 'var(--gray-400)' }}>{item.sub}</div>}
          </div>
        ))}
      </div>

      <button className="btn-gold" onClick={handleShare} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.112 1.523 5.838L0 24l6.337-1.507A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.903 0-3.68-.524-5.2-1.437l-.373-.222-3.862.919.956-3.762-.243-.386A9.943 9.943 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
        </svg>
        Compartir por WhatsApp
      </button>
    </div>
  )
}
