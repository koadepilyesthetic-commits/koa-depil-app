import { useState } from 'react'
import { storage } from '../../utils/storage'

const PROTOCOLS = [
  'Reducción de medidas',
  'Tonificación',
  'Celulitis',
  'Control de peso',
  'Otro',
]

export default function PatientForm({ onSaved, onCancel, initial }) {
  const [form, setForm] = useState(initial || {
    name: '',
    phone: '',
    protocol: PROTOCOLS[0],
    goalCal: 1500,
    duration: 60,
  })
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => {
    if (!form.name.trim()) { setError('Ingresa el nombre completo.'); return }
    if (!form.phone.trim() || form.phone.replace(/\D/g,'').length < 7) { setError('Ingresa un número de celular válido.'); return }
    if (!form.goalCal || form.goalCal < 800) { setError('Meta calórica mínima: 800 kcal.'); return }
    setError('')
    if (initial?.id) {
      storage.updatePatient(initial.id, form)
    } else {
      const exists = storage.getPatientByPhone(form.phone.replace(/\D/g,''))
      if (exists) { setError('Ya existe un paciente con ese número.'); return }
      storage.addPatient({ ...form, phone: form.phone.replace(/\D/g,'') })
    }
    onSaved && onSaved()
  }

  return (
    <div>
      <div className="form-group">
        <label>Nombre completo</label>
        <input type="text" placeholder="Ej: Ana García López" value={form.name} onChange={e => set('name', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Número de celular</label>
        <input type="tel" placeholder="Ej: 5512345678" value={form.phone} onChange={e => set('phone', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Protocolo</label>
        <select value={form.protocol} onChange={e => set('protocol', e.target.value)}>
          {PROTOCOLS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label>Meta calórica diaria (kcal)</label>
        <input type="number" min="800" max="4000" value={form.goalCal} onChange={e => set('goalCal', Number(e.target.value))} />
      </div>
      <div className="form-group">
        <label>Duración del protocolo (días)</label>
        <input type="number" min="7" max="365" value={form.duration} onChange={e => set('duration', Number(e.target.value))} />
      </div>
      {error && <div style={{ color:'var(--danger)', fontSize:'0.85rem', marginBottom:'10px', padding:'8px 10px', background:'#ffeaea', borderRadius:'8px' }}>{error}</div>}
      <div className="flex gap-3 mt-4">
        {onCancel && <button className="btn-secondary" onClick={onCancel} style={{ flex:1 }}>Cancelar</button>}
        <button className="btn-primary" onClick={handleSave} style={{ flex:2 }}>{initial ? 'Guardar cambios' : 'Crear paciente'}</button>
      </div>
    </div>
  )
}
