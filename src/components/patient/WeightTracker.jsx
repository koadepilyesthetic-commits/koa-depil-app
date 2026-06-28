import { useState, useEffect } from 'react'
import { storage, todayStr } from '../../utils/storage'

export default function WeightTracker({ patientId }) {
  const [log, setLog] = useState([])
  const [input, setInput] = useState('')
  const [saved, setSaved] = useState(false)
  const today = todayStr()

  useEffect(() => {
    const data = storage.getWeightLog(patientId)
    setLog(data)
    const todayEntry = data.find(e => e.date === today)
    if (todayEntry) setInput(String(todayEntry.kg))
  }, [patientId, today])

  const handleSave = () => {
    const kg = parseFloat(input)
    if (isNaN(kg) || kg <= 0) return
    storage.addWeightEntry(patientId, { kg, date: today })
    setLog(storage.getWeightLog(patientId))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const last7 = log.slice(-7)
  const firstKg = log[0]?.kg
  const lastKg = log[log.length - 1]?.kg
  const diff = firstKg && lastKg ? (lastKg - firstKg).toFixed(1) : null

  return (
    <div className="card">
      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '12px' }}>⚖️ Peso</div>

      <div className="flex gap-3 items-center mb-3">
        <input
          type="number"
          step="0.1"
          min="20"
          max="300"
          placeholder="kg de hoy"
          value={input}
          onChange={e => setInput(e.target.value)}
          style={{ flex: 1 }}
        />
        <button className="btn-primary" onClick={handleSave} style={{ width: 'auto', padding: '12px 18px' }}>
          {saved ? '✓' : 'Guardar'}
        </button>
      </div>

      {diff !== null && (
        <div style={{
          padding: '8px 12px',
          borderRadius: '8px',
          background: parseFloat(diff) < 0 ? '#e8f5e9' : parseFloat(diff) > 0 ? '#ffeaea' : 'var(--purple-bg)',
          color: parseFloat(diff) < 0 ? '#2e7d32' : parseFloat(diff) > 0 ? 'var(--danger)' : 'var(--purple)',
          fontSize: '0.85rem',
          fontWeight: 600,
          marginBottom: '12px',
        }}>
          {parseFloat(diff) < 0 ? '📉' : parseFloat(diff) > 0 ? '📈' : '➡️'} {parseFloat(diff) > 0 ? '+' : ''}{diff} kg desde el inicio
        </div>
      )}

      {last7.length > 1 && (
        <div>
          <div className="text-sm text-muted mb-2">Últimos registros</div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', height: '60px' }}>
            {last7.map((e, i) => {
              const maxKg = Math.max(...last7.map(x => x.kg))
              const minKg = Math.min(...last7.map(x => x.kg))
              const range = maxKg - minKg || 1
              const h = Math.max(8, Math.round(((e.kg - minKg) / range) * 44) + 8)
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '0.6rem', color: 'var(--gray-400)' }}>{e.kg}</span>
                  <div style={{ width: '100%', height: `${h}px`, background: i === last7.length - 1 ? 'var(--purple)' : 'var(--purple-bg)', borderRadius: '4px 4px 0 0' }} />
                  <span style={{ fontSize: '0.55rem', color: 'var(--gray-400)' }}>{e.date.slice(5)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
