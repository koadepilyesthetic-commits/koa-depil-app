import { useState, useEffect } from 'react'
import { storage, todayStr } from '../../utils/storage'

export default function WaterTracker({ patientId }) {
  const today = todayStr()
  const [glasses, setGlasses] = useState(0)
  const goal = 8

  useEffect(() => {
    const log = storage.getWaterLog(patientId)
    setGlasses(log[today] || 0)
  }, [patientId, today])

  const update = (val) => {
    const next = Math.max(0, val)
    setGlasses(next)
    storage.setWaterForDay(patientId, today, next)
  }

  const pct = Math.min(100, Math.round((glasses / goal) * 100))

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-3">
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>💧 Agua</div>
          <div className="text-sm text-muted">Meta: {goal} vasos/día</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--purple)' }}>{glasses}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--gray-400)' }}>/{goal}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' }}>
        {Array.from({ length: goal }).map((_, i) => (
          <div
            key={i}
            onClick={() => update(i < glasses ? i : i + 1)}
            style={{
              width: '32px', height: '40px',
              borderRadius: '6px',
              background: i < glasses ? '#3b82f6' : 'var(--gray-200)',
              cursor: 'pointer',
              transition: 'background 0.2s',
              display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
              paddingBottom: '4px',
            }}
          >
            {i < glasses && <span style={{ fontSize: '14px' }}>💧</span>}
          </div>
        ))}
      </div>

      <div className="flex gap-3 justify-center">
        <button
          className="btn-secondary"
          onClick={() => update(glasses - 1)}
          style={{ flex: 1, fontSize: '1.3rem', padding: '10px' }}
          disabled={glasses === 0}
        >
          −
        </button>
        <button
          className="btn-primary"
          onClick={() => update(glasses + 1)}
          style={{ flex: 1, fontSize: '1.3rem', padding: '10px' }}
          disabled={glasses >= 12}
        >
          + Vaso
        </button>
      </div>

      {glasses >= goal && (
        <div style={{ marginTop: '10px', textAlign: 'center', fontSize: '0.85rem', color: '#3b82f6', fontWeight: 600 }}>
          🎉 ¡Meta de agua alcanzada!
        </div>
      )}
    </div>
  )
}
