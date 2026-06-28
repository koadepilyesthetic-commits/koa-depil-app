import { useState } from 'react'
import Login from './pages/Login'
import AdminLogin from './pages/AdminLogin'
import PatientDashboard from './pages/PatientDashboard'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  const [screen, setScreen] = useState('login') // login | adminLogin | patient | admin
  const [patient, setPatient] = useState(null)

  const handlePatientLogin = (p) => {
    setPatient(p)
    setScreen('patient')
  }

  const handleAdminLogin = () => setScreen('admin')
  const handleLogout = () => { setPatient(null); setScreen('login') }

  if (screen === 'login') {
    return <Login onPatientLogin={handlePatientLogin} onAdminLogin={() => setScreen('adminLogin')} />
  }
  if (screen === 'adminLogin') {
    return <AdminLogin onLogin={handleAdminLogin} onBack={() => setScreen('login')} />
  }
  if (screen === 'patient' && patient) {
    return <PatientDashboard patient={patient} onLogout={handleLogout} />
  }
  if (screen === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />
  }
  return null
}
