import { useState } from 'react'

export default function AdminLogin({ onLogin, onBack }) {
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')

  const handleLogin = () => {
    if (pass === 'koa2024') {
      onLogin()
    } else {
      setError('Contraseña incorrecta.')
    }
  }

  return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', background:'var(--white)' }}>
      <div style={{ background:'var(--purple)', padding:'40px 24px 28px', textAlign:'center' }}>
        <div style={{ width:'64px', height:'64px', background:'rgba(255,255,255,0.15)', borderRadius:'16px', margin:'0 auto 12px', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <span style={{ fontSize:'1.8rem', fontWeight:900, color:'#fff' }}>KD</span>
        </div>
        <div style={{ color:'#fff', fontWeight:800, fontSize:'1.4rem' }}>Panel Admin</div>
        <div style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.8rem', marginTop:'2px' }}>Koa Depil</div>
      </div>

      <div style={{ flex:1, padding:'32px 24px' }}>
        <div className="form-group">
          <label>Contraseña de administrador</label>
          <input
            type="password"
            placeholder="••••••••"
            value={pass}
            onChange={e => { setPass(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            autoFocus
          />
        </div>
        {error && (
          <div style={{ color:'var(--danger)', fontSize:'0.85rem', marginBottom:'12px', padding:'8px 10px', background:'#ffeaea', borderRadius:'8px' }}>
            ⚠️ {error}
          </div>
        )}
        <button className="btn-primary" onClick={handleLogin} style={{ marginBottom:'12px' }}>Ingresar</button>
        <button className="btn-ghost" onClick={onBack} style={{ width:'100%', textAlign:'center', color:'var(--gray-400)' }}>← Volver</button>
      </div>
    </div>
  )
}
