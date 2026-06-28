import { useState } from 'react'
import { storage } from '../utils/storage'

export default function Login({ onPatientLogin, onAdminLogin }) {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const handleLogin = () => {
    const clean = phone.replace(/\D/g, '')
    if (clean.length < 7) { setError('Ingresa un número válido.'); return }
    setChecking(true)
    setError('')
    setTimeout(() => {
      const patient = storage.getPatientByPhone(clean)
      setChecking(false)
      if (patient) {
        onPatientLogin(patient)
      } else {
        setError('Contacta a Koa Depil para activar tu acceso.')
      }
    }, 400)
  }

  return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', background:'var(--white)' }}>
      {/* Header */}
      <div style={{ background:'var(--purple)', padding:'48px 24px 32px', textAlign:'center' }}>
        <div style={{
          width:'72px', height:'72px', background:'rgba(255,255,255,0.15)',
          borderRadius:'20px', margin:'0 auto 14px',
          display:'flex', alignItems:'center', justifyContent:'center',
          backdropFilter:'blur(8px)',
        }}>
          <span style={{ fontSize:'2rem', fontWeight:900, color:'#fff' }}>KD</span>
        </div>
        <div style={{ color:'#fff', fontWeight:800, fontSize:'1.6rem', letterSpacing:'-0.5px' }}>Koa Depil</div>
        <div style={{ color:'rgba(255,255,255,0.75)', fontSize:'0.85rem', marginTop:'4px', fontStyle:'italic' }}>
          Realizamos tu belleza, no la cambiamos.
        </div>
      </div>

      {/* Form */}
      <div style={{ flex:1, padding:'32px 24px' }}>
        <div style={{ marginBottom:'24px' }}>
          <h2 style={{ fontWeight:700, fontSize:'1.2rem', color:'var(--gray-800)' }}>Ingresa tu número de celular</h2>
          <p style={{ color:'var(--gray-400)', fontSize:'0.85rem', marginTop:'4px' }}>
            Accede a tu panel personalizado de seguimiento.
          </p>
        </div>

        <div className="form-group">
          <label>Número de celular</label>
          <input
            type="tel"
            placeholder="Ej: 5512345678"
            value={phone}
            onChange={e => { setPhone(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            autoFocus
            style={{ fontSize:'1.1rem', padding:'14px' }}
          />
        </div>

        {error && (
          <div style={{
            padding:'12px 14px',
            background: error.includes('Contacta') ? 'var(--purple-bg)' : '#ffeaea',
            border: `1px solid ${error.includes('Contacta') ? 'var(--purple-light)' : '#ffc0c0'}`,
            borderRadius:'10px',
            color: error.includes('Contacta') ? 'var(--purple)' : 'var(--danger)',
            fontSize:'0.85rem',
            marginBottom:'16px',
            lineHeight:'1.4',
          }}>
            {error.includes('Contacta') ? '🌸 ' : '⚠️ '}{error}
          </div>
        )}

        <button className="btn-primary" onClick={handleLogin} disabled={checking} style={{ marginBottom:'16px' }}>
          {checking ? 'Verificando...' : 'Entrar'}
        </button>

        <div style={{ textAlign:'center' }}>
          <button
            className="btn-ghost"
            onClick={onAdminLogin}
            style={{ fontSize:'0.82rem', color:'var(--gray-400)' }}
          >
            Acceso administrador
          </button>
        </div>
      </div>

      <div style={{ padding:'16px', textAlign:'center', fontSize:'0.72rem', color:'var(--gray-400)' }}>
        © 2024 Koa Depil · "Realizamos tu belleza, no la cambiamos."
      </div>
    </div>
  )
}
