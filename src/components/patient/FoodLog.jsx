import { useState, useEffect, useCallback } from 'react'
import { storage, todayStr } from '../../utils/storage'
import ProgressBar from '../common/ProgressBar'

export default function FoodLog({ patientId, goalCal, refreshKey }) {
  const [entries, setEntries] = useState([])
  const today = todayStr()

  const load = useCallback(() => {
    const log = storage.getFoodLog(patientId)
    setEntries(log.filter(e => e.date?.startsWith(today)))
  }, [patientId, today])

  useEffect(() => { load() }, [load, refreshKey])

  const totals = entries.reduce(
    (acc, e) => ({
      cal: acc.cal + (e.totalCalorias || 0),
      prot: acc.prot + (e.totalProteinas || 0),
      carbs: acc.carbs + (e.totalCarbohidratos || 0),
      fat: acc.fat + (e.totalGrasas || 0),
    }),
    { cal: 0, prot: 0, carbs: 0, fat: 0 }
  )

  const handleDelete = (id) => {
    storage.deleteFoodEntry(patientId, id)
    load()
  }

  return (
    <div>
      <div className="card mb-3">
        <div className="flex justify-between items-center mb-2">
          <span style={{ fontWeight: 700 }}>🔥 Calorías hoy</span>
          <span style={{ fontWeight: 700, color: 'var(--purple)', fontSize: '1.1rem' }}>
            {Math.round(totals.cal)} <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--gray-400)' }}>/ {goalCal} kcal</span>
          </span>
        </div>
        <ProgressBar value={totals.cal} max={goalCal} showPercent={false} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px', marginTop: '12px' }}>
          {[
            { label: 'Proteínas', val: Math.round(totals.prot), unit: 'g', color: '#43A047' },
            { label: 'Carbos', val: Math.round(totals.carbs), unit: 'g', color: '#FB8C00' },
            { label: 'Grasas', val: Math.round(totals.fat), unit: 'g', color: '#E53935' },
          ].map(m => (
            <div key={m.label} style={{ textAlign: 'center', background: 'var(--purple-bg)', borderRadius: '8px', padding: '8px 4px' }}>
              <div style={{ fontWeight: 700, color: m.color, fontSize: '1rem' }}>{m.val}<span style={{ fontSize: '0.65rem' }}>{m.unit}</span></div>
              <div style={{ fontSize: '0.65rem', color: 'var(--gray-600)' }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {entries.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--gray-400)', fontSize: '0.9rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🥗</div>
          Sin comidas registradas hoy
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {entries.map(entry => (
            <div key={entry.id} className="card" style={{ padding: '12px' }}>
              <div className="flex justify-between items-center">
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--gray-600)', marginBottom: '4px' }}>
                    {new Date(entry.date).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {(entry.alimentos || []).slice(0, 3).map((f, i) => (
                      <span key={i} className="chip" style={{ fontSize: '0.7rem' }}>{f.nombre}</span>
                    ))}
                    {(entry.alimentos || []).length > 3 && (
                      <span className="chip" style={{ fontSize: '0.7rem' }}>+{entry.alimentos.length - 3} más</span>
                    )}
                  </div>
                </div>
                <div style={{ textAlign: 'right', marginLeft: '12px' }}>
                  <div style={{ fontWeight: 700, color: 'var(--purple)', fontSize: '1rem' }}>{entry.totalCalorias}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--gray-400)' }}>kcal</div>
                </div>
                <button
                  onClick={() => handleDelete(entry.id)}
                  style={{ background: 'transparent', color: 'var(--gray-400)', padding: '4px 6px', marginLeft: '6px', fontSize: '1rem' }}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
