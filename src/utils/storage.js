const KEYS = {
  PATIENTS: 'kd_patients',
  FOOD_LOG: 'kd_food_log',
  WATER_LOG: 'kd_water_log',
  WEIGHT_LOG: 'kd_weight_log',
  APPOINTMENTS: 'kd_appointments',
}

export const storage = {
  getPatients: () => JSON.parse(localStorage.getItem(KEYS.PATIENTS) || '[]'),
  savePatients: (patients) => localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients)),

  getPatientByPhone: (phone) => {
    const patients = storage.getPatients()
    return patients.find(p => p.phone === phone) || null
  },

  addPatient: (patient) => {
    const patients = storage.getPatients()
    const newPatient = {
      ...patient,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    patients.push(newPatient)
    storage.savePatients(patients)
    return newPatient
  },

  updatePatient: (id, updates) => {
    const patients = storage.getPatients()
    const idx = patients.findIndex(p => p.id === id)
    if (idx !== -1) {
      patients[idx] = { ...patients[idx], ...updates }
      storage.savePatients(patients)
      return patients[idx]
    }
    return null
  },

  deletePatient: (id) => {
    const patients = storage.getPatients().filter(p => p.id !== id)
    storage.savePatients(patients)
  },

  // Food log: keyed by patientId
  getFoodLog: (patientId) => {
    const all = JSON.parse(localStorage.getItem(KEYS.FOOD_LOG) || '{}')
    return all[patientId] || []
  },
  saveFoodEntry: (patientId, entry) => {
    const all = JSON.parse(localStorage.getItem(KEYS.FOOD_LOG) || '{}')
    if (!all[patientId]) all[patientId] = []
    all[patientId].push({ ...entry, id: Date.now().toString(), date: new Date().toISOString() })
    localStorage.setItem(KEYS.FOOD_LOG, JSON.stringify(all))
  },
  deleteFoodEntry: (patientId, entryId) => {
    const all = JSON.parse(localStorage.getItem(KEYS.FOOD_LOG) || '{}')
    if (all[patientId]) {
      all[patientId] = all[patientId].filter(e => e.id !== entryId)
      localStorage.setItem(KEYS.FOOD_LOG, JSON.stringify(all))
    }
  },

  // Water log: keyed by patientId + date
  getWaterLog: (patientId) => {
    const all = JSON.parse(localStorage.getItem(KEYS.WATER_LOG) || '{}')
    return all[patientId] || {}
  },
  setWaterForDay: (patientId, date, glasses) => {
    const all = JSON.parse(localStorage.getItem(KEYS.WATER_LOG) || '{}')
    if (!all[patientId]) all[patientId] = {}
    all[patientId][date] = glasses
    localStorage.setItem(KEYS.WATER_LOG, JSON.stringify(all))
  },

  // Weight log: keyed by patientId
  getWeightLog: (patientId) => {
    const all = JSON.parse(localStorage.getItem(KEYS.WEIGHT_LOG) || '{}')
    return all[patientId] || []
  },
  addWeightEntry: (patientId, entry) => {
    const all = JSON.parse(localStorage.getItem(KEYS.WEIGHT_LOG) || '{}')
    if (!all[patientId]) all[patientId] = []
    const date = entry.date || new Date().toISOString().split('T')[0]
    // Replace if same day
    const idx = all[patientId].findIndex(e => e.date === date)
    if (idx !== -1) {
      all[patientId][idx] = { ...entry, date }
    } else {
      all[patientId].push({ ...entry, date })
    }
    all[patientId].sort((a, b) => a.date.localeCompare(b.date))
    localStorage.setItem(KEYS.WEIGHT_LOG, JSON.stringify(all))
  },

  // Appointments: keyed by patientId
  getAppointments: (patientId) => {
    const all = JSON.parse(localStorage.getItem(KEYS.APPOINTMENTS) || '{}')
    return all[patientId] || []
  },
  toggleAppointment: (patientId, date) => {
    const all = JSON.parse(localStorage.getItem(KEYS.APPOINTMENTS) || '{}')
    if (!all[patientId]) all[patientId] = []
    const idx = all[patientId].indexOf(date)
    if (idx !== -1) {
      all[patientId].splice(idx, 1)
    } else {
      all[patientId].push(date)
    }
    localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(all))
    return all[patientId]
  },
}

export const todayStr = () => new Date().toISOString().split('T')[0]

export const getDayOfProtocol = (createdAt) => {
  if (!createdAt) return 1
  const start = new Date(createdAt)
  const now = new Date()
  const diff = Math.floor((now - start) / (1000 * 60 * 60 * 24))
  return diff + 1
}
