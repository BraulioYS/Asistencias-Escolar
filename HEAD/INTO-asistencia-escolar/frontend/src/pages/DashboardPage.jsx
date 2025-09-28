import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  Calendar, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  UserCheck,
  Activity
} from 'lucide-react'
import { attendanceService, studentsService } from '../services/api'
import toast from 'react-hot-toast'

const DashboardPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    todayAttendance: 0,
    pendingAttendance: 0
  })
  const [recentAttendance, setRecentAttendance] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)
      const [studentsResponse, attendanceResponse] = await Promise.all([
        studentsService.getAll({ limit: 1000, active: true }),
        attendanceService.getToday()
      ])

      const totalStudents = studentsResponse.data?.length || 0
      const todayAttendance = attendanceResponse.data?.length || 0
      const pendingAttendance = totalStudents - todayAttendance

      setStats({
        totalStudents,
        activeStudents: totalStudents,
        todayAttendance,
        pendingAttendance: Math.max(0, pendingAttendance)
      })

      setRecentAttendance(attendanceResponse.data?.slice(0, 5) || [])
    } catch (error) {
      console.error('Error cargando datos del dashboard:', error)
      toast.error('Error cargando datos del dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Buenos días'
    if (hour < 18) return 'Buenas tardes'
    return 'Buenas noches'
  }

  const getRoleDisplay = (role) => {
    const roleMap = {
      admin: 'Administrador',
      teacher: 'Profesor',
      staff: 'Personal'
    }
    return roleMap[role] || role
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner h-8 w-8"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header del dashboard */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {getGreeting()}, {user?.name} 👋
            </h1>
            <p className="text-gray-600 mt-1">
              {getRoleDisplay(user?.role)} • Último acceso: {new Date().toLocaleDateString()}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Fecha actual</p>
            <p className="text-lg font-semibold text-gray-900">
              {new Date().toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Estudiantes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <UserCheck className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Estudiantes Activos</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Asistencia Hoy</p>
              <p className="text-2xl font-bold text-gray-900">{stats.todayAttendance}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pendientes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingAttendance}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico de asistencia y actividad reciente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Asistencia de la Semana
          </h3>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center text-gray-500">
              <TrendingUp className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p>Gráfico de asistencia</p>
              <p className="text-sm">Implementar con Recharts</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Asistencia Reciente
          </h3>
          <div className="space-y-3">
            {recentAttendance.length > 0 ? (
              recentAttendance.map((attendance) => (
                <div key={attendance.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full ${
                      attendance.type === 'entrada' ? 'bg-success-500' : 'bg-warning-500'
                    }`}></div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        {attendance.student?.name || 'Estudiante'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {attendance.type === 'entrada' ? 'Entrada' : 'Salida'} • {attendance.time}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {attendance.method === 'facial' ? '👁️ IA' : '✋ Manual'}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Activity className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>No hay asistencia registrada hoy</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Acciones Rápidas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/attendance')}
            className="btn-primary flex items-center justify-center"
          >
            <Calendar className="h-5 w-5 mr-2" />
            Registrar Asistencia
          </button>

          <button
            onClick={() => navigate('/students')}
            className="btn-secondary flex items-center justify-center"
          >
            <Users className="h-5 w-5 mr-2" />
            Gestionar Estudiantes
          </button>

          <button
            onClick={() => navigate('/reports')}
            className="btn-secondary flex items-center justify-center"
          >
            <TrendingUp className="h-5 w-5 mr-2" />
            Ver Reportes
          </button>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
