import { useRef, useState } from 'react'
import { useAnthropicAPI } from '../../hooks/useAnthropicAPI'
import { storage } from '../../utils/storage'

export default function FoodCamera({ patientId, onSaved }) {
  const fileRef = useRef()
  const [preview, setPreview] = useState(null)
  const [base64, setBase64] = useState(null)
  const [mimeType, setMimeType] = useState('image/jpeg')
  const [result, setResult] = useState(null)
  const [unknownAnswers, setUnknownAnswers] = useState({})
  const [pendingUnknowns, setPendingUnknowns] = useState([])
  const [resolvedExtras, setResolvedExtras] = useState([])
  const [step, setStep] = useState('idle') // idle | preview | analyzing | questions | summary
  const { analyzeFood, identifyUnknown, loading, error } = useAnthropicAPI()

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const mime = file.type || 'image/jpeg'
    setMimeType(mime)
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target.result
      setPreview(dataUrl)
      const b64 = dataUrl.split(',')[1]
      setBase64(b64)
      setStep('preview')
      setResult(null)
      setResolvedExtras([])
      setPendingUnknowns([])
      setUnknownAnswers({})
    }
    reader.readAsDataURL(file)
  }

  const handleAnalyze = async () => {
    setStep('analyzing')
    const data = await analyzeFood(base64, mimeType)
    if (!data) { setStep('preview'); return }
    setResult(data)
    if (data.desconocidos && data.desconocidos.length > 0) {
      setPendingUnknowns(data.desconocidos)
      setStep('questions')
    } else {
      setStep('summary')
    }
  }

  const handleAnswerChange = (idx, val) => {
    setUnknownAnswers(prev => ({ ...prev, [idx]: val }))
  }

  const handleResolveUnknowns = async () => {
    setStep('analyzing')
    const extras = []
    for (let i = 0; i < pendingUnknowns.length; i++) {
      const answer = unknownAnswers[i]
      if (!answer?.trim()) continue
      const food = await identifyUnknown(answer, `Descripción original: ${pendingUnknowns[i]}`)
      if (food) extras.push(food)
    }
    setResolvedExtras(extras)
    setStep('summary')
  }

  const allFoods = [...(result?.alimentos || []), ...resolvedExtras]
  const totals = allFoods.reduce(
    (acc, f) => ({
      calorias: acc.calorias + (f.calorias || 0),
      proteinas: acc.proteinas + (f.proteinas || 0),
      carbohidratos: acc.carbohidratos + (f.carbohidratos || 0),
      grasas: acc.grasas + (f.grasas || 0),
    }),
    { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }
  )

  const handleSave = () => {
    storage.saveFoodEntry(patientId, {
      alimentos: allFoods,
      totalCalorias: Math.round(totals.calorias),
      totalProteinas: Math.round(totals.proteinas),
      totalCarbohidratos: Math.round(totals.carbohidratos),
      totalGrasas: Math.round(totals.grasas),
      nota: result?.nota || '',
      imagePreview: preview,
    })
    setStep('idle')
    setPreview(null)
    setBase64(null)
    setResult(null)
    if (fileRef.current) fileRef.current.value = ''
    onSaved && onSaved()
  }

  const handleReset = () => {
    setStep('idle')
    setPreview(null)
    setBase64(null)
    setResult(null)
    setResolvedExtras([])
    setPendingUnknowns([])
    setUnknownAnswers({})
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div>
      {step === 'idle' && (
        <button className="btn-primary" onClick={() => fileRef.current.click()} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'10px' }}>
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          Registrar comida con cámara
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFile}
      />

      {step === 'preview' && preview && (
        <div className="card mt-3">
          <img src={preview} alt="Comida" style={{ width:'100%', borderRadius:'10px', maxHeight:'220px', objectFit:'cover' }} />
          <div className="flex gap-3 mt-3">
            <button className="btn-secondary" onClick={handleReset} style={{ flex:1 }}>Cancelar</button>
            <button className="btn-primary" onClick={handleAnalyze} style={{ flex:2, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
              <span>Analizar con IA</span>
            </button>
          </div>
        </div>
      )}

      {step === 'analyzing' && (
        <div className="card mt-3" style={{ textAlign:'center', padding:'32px 16px' }}>
          <div className="spinner" style={{ margin:'0 auto 12px' }} />
          <p style={{ color:'var(--gray-600)', fontSize:'0.9rem' }}>Analizando tu comida...</p>
        </div>
      )}

      {step === 'questions' && (
        <div className="card mt-3">
          <div style={{ fontWeight:700, color:'var(--purple)', marginBottom:'12px' }}>
            No pude identificar algunos alimentos 🤔
          </div>
          {pendingUnknowns.map((desc, i) => (
            <div key={i} className="form-group">
              <label>¿Qué es esto? "{desc}"</label>
              <input
                type="text"
                placeholder="Ej: arroz blanco, pollo asado..."
                value={unknownAnswers[i] || ''}
                onChange={e => handleAnswerChange(i, e.target.value)}
              />
            </div>
          ))}
          <div className="flex gap-3 mt-3">
            <button className="btn-secondary" onClick={() => setStep('summary')} style={{ flex:1 }}>Omitir</button>
            <button className="btn-primary" onClick={handleResolveUnknowns} style={{ flex:2 }}>Recalcular</button>
          </div>
        </div>
      )}

      {step === 'summary' && result && (
        <div className="card mt-3">
          {preview && <img src={preview} alt="Comida" style={{ width:'100%', borderRadius:'10px', maxHeight:'160px', objectFit:'cover', marginBottom:'12px' }} />}

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'12px' }}>
            {[
              { label:'Calorías', val: Math.round(totals.calorias), unit:'kcal', color:'var(--purple)' },
              { label:'Proteínas', val: Math.round(totals.proteinas), unit:'g', color:'#43A047' },
              { label:'Carbos', val: Math.round(totals.carbohidratos), unit:'g', color:'#FB8C00' },
              { label:'Grasas', val: Math.round(totals.grasas), unit:'g', color:'#E53935' },
            ].map(m => (
              <div key={m.label} style={{ background:'var(--purple-bg)', borderRadius:'10px', padding:'10px', textAlign:'center' }}>
                <div style={{ fontSize:'1.3rem', fontWeight:700, color:m.color }}>{m.val}<span style={{ fontSize:'0.7rem' }}> {m.unit}</span></div>
                <div style={{ fontSize:'0.72rem', color:'var(--gray-600)' }}>{m.label}</div>
              </div>
            ))}
          </div>

          <div style={{ marginBottom:'10px' }}>
            {allFoods.map((f, i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid var(--gray-200)' }}>
                <span style={{ fontSize:'0.85rem' }}>
                  {f.nombre} <span style={{ color:'var(--gray-400)', fontSize:'0.75rem' }}>({f.cantidad})</span>
                </span>
                <span style={{ fontSize:'0.85rem', fontWeight:600, color:'var(--purple)' }}>{f.calorias} kcal</span>
              </div>
            ))}
          </div>

          {result.nota && (
            <div style={{ background:'#fffbf0', border:'1px solid #f0e0c0', borderRadius:'8px', padding:'10px', fontSize:'0.82rem', color:'var(--gray-600)', marginBottom:'12px' }}>
              💡 {result.nota}
            </div>
          )}

          {error && <p style={{ color:'var(--danger)', fontSize:'0.82rem', marginBottom:'8px' }}>{error}</p>}

          <div className="flex gap-3">
            <button className="btn-secondary" onClick={handleReset} style={{ flex:1 }}>Descartar</button>
            <button className="btn-primary" onClick={handleSave} style={{ flex:2 }}>Guardar</button>
          </div>
        </div>
      )}

      {error && step !== 'summary' && (
        <div style={{ color:'var(--danger)', fontSize:'0.82rem', marginTop:'8px', padding:'10px', background:'#ffeaea', borderRadius:'8px' }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  )
}
