export const sendWhatsApp = (phone, message) => {
  const clean = phone.replace(/\D/g, '')
  const encoded = encodeURIComponent(message)
  window.open(`https://wa.me/${clean}?text=${encoded}`, '_blank')
}

export const buildWeeklySummary = (patient, foodLog, waterLog, weightLog) => {
  const today = new Date()
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }

  const weekFood = foodLog.filter(e => {
    const d = e.date.split('T')[0]
    return days.includes(d)
  })

  const totalCal = weekFood.reduce((s, e) => s + (e.totalCalorias || 0), 0)
  const avgCal = days.length ? Math.round(totalCal / days.length) : 0

  const waterEntries = days.map(d => waterLog[d] || 0)
  const avgWater = Math.round(waterEntries.reduce((a, b) => a + b, 0) / days.length)

  const weekWeights = weightLog.filter(e => days.includes(e.date))
  const lastWeight = weekWeights.length ? weekWeights[weekWeights.length - 1].kg : null

  const day = Math.floor((new Date() - new Date(patient.createdAt)) / 86400000) + 1

  return `🌸 *Resumen Semanal - Koa Depil* 🌸

👤 Paciente: ${patient.name}
📋 Protocolo: ${patient.protocol}
📅 Día ${day} de ${patient.duration}

📊 *Esta semana:*
🔥 Calorías promedio: ${avgCal} kcal (meta: ${patient.goalCal} kcal)
💧 Agua promedio: ${avgWater} vasos/día
⚖️ Último peso registrado: ${lastWeight ? lastWeight + ' kg' : 'No registrado'}

_"Realizamos tu belleza, no la cambiamos."_
✨ Koa Depil`
}
