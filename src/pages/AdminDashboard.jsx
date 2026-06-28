import { useState, useEffect, useCallback } from 'react'
import { storage } from '../utils/storage'
import Header from '../components/common/Header'
import PatientForm from '../components/admin/PatientForm'
import PatientList from '../components/admin/PatientList'
import PatientDetail from '../components/admin/PatientDetail'

export default function AdminDashboard({ onLogout }) {
  const [patients, setPatients] = useState([])
  const [view, setView] = useState('list') // list | new | detail
  const [selected, setSelected] = useState(null)

  const load = useCallback(() => {
    setPatients(storage.getPatients())
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = (id) => {
    if (!window.confirm('¿Eliminar paciente? Esta acción no se puede deshacer.')) return
    storage.deletePatient(id)
    load()
  }

  if (view === 'detail' && selected) {
    return (
      <div style={{ display:'flex', flexDirection:'column', height:'100dvh', overflow:'auto' }}>
        <Header
          title={selected.name}
          subtitle="Detalle del paciente"
          onBack={() => { setView('list'); setSelected(null) }}
        />
        <div style={{ flex:1, overflow:'auto' }}>
          <PatientDetail patient={selected} onBack={() => { setView('list'); setSelected(null) }} />
        </div>
      </div>
    )
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100dvh' }}>
      <Header
        title="Panel Administrador"
        subtitle={`${patients.length} paciente${patients.length !== 1 ? 's' : ''} registrado${patients.length !== 1 ? 's' : ''}`}
        action={
          <button onClick={onLogout} style={{ background:'rgba(255,255,255,0.15)', color:'#fff', padding:'6px 12px', borderRadius:'8px', fontSize:'0.78rem', fontWeight:600 }}>
            Salir
          </button>
        }
      />

      <div className="page-content">
        {view === 'list' && (
          <>
            <button
              className="btn-primary"
              onClick={() => setView('new')}
              style={{ marginBottom:'16px', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M12 5v14M5 12h14"/>
              </svg>
              Nuevo paciente
            </button>
            <PatientList
              patients={patients}
              onSelect={p => { setSelected(p); setView('detail') }}
              onDelete={handleDelete}
            />
          </>
        )}

        {view === 'new' && (
          <div>
            <div style={{ fontWeight:700, fontSize:'1.1rem', marginBottom:'16px', color:'var(--purple)' }}>
              Crear nuevo paciente
            </div>
            <PatientForm
              onSaved={() => { load(); setView('list') }}
              onCancel={() => setView('list')}
            />
          </div>
        )}
      </div>
    </div>
  )
}
