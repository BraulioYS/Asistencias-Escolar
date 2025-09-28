import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { attendanceService, studentsService } from '../services/api'
import {
  Camera,
  Users,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Activity
} from 'lucide-react'
import FaceRecognition from '../components/FaceRecognition'
import toast from 'react-hot-toast'

const AttendancePage = () => {
  const { isStaff } = useAuth()
  const [activeTab, setActiveTab] = useState('facial')
  const [students, setStudents] = useState([])
  const [todayAttendance, setTodayAttendance] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    loadData()
  }, [selectedDate])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [studentsResponse, attendanceResponse] = await Promise.all([
        studentsService.getAll({ limit: 1000 }),
        attendanceService.getByDate(selectedDate)
      ])
      setStudents(studentsResponse.data || [])
      setTodayAttendance(attendanceResponse.data || [])
    } catch (error) {
      console.error('Error cargando datos:', error)
      toast.error('Error cargando datos')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAttendanceMarked = () => {
    console.log("✅ Asistencia registrada, recargando lista...")
    loadData()
  }


  const getAttendanceStats = () => {
    const total = students.length
    const present = todayAttendance.filter(a => a.type === 'entrada').length
    const absent = total - present
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0
    return { total, present, absent, percentage }
  }

  const getStudentAttendance = (studentId) => {
    const attendance = todayAttendance.find(a => a.student_id === studentId)
    const hasEntry = attendance && attendance.type === 'entrada'
    const hasExit = attendance && attendance.type === 'salida'
    return { attendance, hasEntry, hasExit }
  }

  const stats = getAttendanceStats()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Control de Asistencia</h1>
          <p className="text-gray-600">Registra la entrada y salida de estudiantes</p>
        </div>
        <div className="flex items-center space-x-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input"
          />
          <button onClick={loadData} className="btn-secondary flex items-center">
            <Calendar className="h-5 w-5 mr-2" /> Cargar Fecha
          </button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<Users className="h-8 w-8 text-primary-600" />} label="Total Estudiantes" value={stats.total} />
        <StatCard icon={<CheckCircle className="h-8 w-8 text-success-600" />} label="Presentes" value={stats.present} />
        <StatCard icon={<XCircle className="h-8 w-8 text-danger-600" />} label="Ausentes" value={stats.absent} />
        <StatCard icon={<Activity className="h-8 w-8 text-warning-600" />} label="Asistencia" value={`${stats.percentage}%`} />
      </div>

      {/* Tabs de registro */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <TabButton
              icon={<Camera className="h-5 w-5 inline mr-2" />}
              label="Reconocimiento Facial"
              active={activeTab === 'facial'}
              onClick={() => setActiveTab('facial')}
            />
            <TabButton
              icon={<Users className="h-5 w-5 inline mr-2" />}
              label="Registro Manual"
              active={activeTab === 'manual'}
              onClick={() => setActiveTab('manual')}
            />
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'facial' ? (
            <FaceRecognition onAttendanceMarked={handleAttendanceMarked} students={students} />
          ) : (
            <ManualAttendance
              students={students}
              todayAttendance={todayAttendance}
              onAttendanceMarked={handleAttendanceMarked}
            />
          )}
        </div>
      </div>

      {/* Lista de asistencia */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Asistencia del {new Date(selectedDate).toLocaleDateString()}
          </h3>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="loading-spinner h-8 w-8"></div>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No hay estudiantes registrados</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th>Estudiante</th>
                  <th>Grado</th>
                  <th>Entrada</th>
                  <th>Salida</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {students.map((student) => {
                  const { attendance, hasEntry, hasExit } = getStudentAttendance(student.id)
                  return (
                    <tr key={student.id} className="table-row">
                      <td className="table-cell">{student.name}</td>
                      <td className="table-cell">{student.grade}° {student.section}</td>
                      <td className="table-cell">
                        {hasEntry ? (
                          <div className="flex items-center text-success-600">
                            <CheckCircle className="h-4 w-4 mr-1" />
                            <span className="text-sm">{attendance.time}</span>
                          </div>
                        ) : <span className="text-gray-400 text-sm">-</span>}
                      </td>
                      <td className="table-cell">
                        {hasExit ? (
                          <div className="flex items-center text-warning-600">
                            <Clock className="h-4 w-4 mr-1" />
                            <span className="text-sm">{attendance.time}</span>
                          </div>
                        ) : <span className="text-gray-400 text-sm">-</span>}
                      </td>
                      <td className="table-cell">
                        {hasEntry && hasExit ? (
                          <span className="badge badge-success">Completo</span>
                        ) : hasEntry ? (
                          <span className="badge badge-warning">Solo entrada</span>
                        ) : (
                          <span className="badge badge-danger">Ausente</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// Reutilizables
const StatCard = ({ icon, label, value }) => (
  <div className="bg-white rounded-lg shadow p-6 flex items-center">
    <div className="flex-shrink-0">{icon}</div>
    <div className="ml-4">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
)

const TabButton = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`py-4 px-1 border-b-2 font-medium text-sm ${
      active ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }`}
  >
    {icon} {label}
  </button>
)

const ManualAttendance = ({ students, todayAttendance, onAttendanceMarked }) => {
  const [selectedStudent, setSelectedStudent] = useState('')
  const [attendanceType, setAttendanceType] = useState('entrada')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudent) return toast.error('Selecciona un estudiante')
    
    try {
      await attendanceService.mark({
        studentId: parseInt(selectedStudent),  
        type: attendanceType,
        method: 'manual'
      })
      
      toast.success('Asistencia registrada correctamente')
      setSelectedStudent('')
      
      if (onAttendanceMarked) {
        onAttendanceMarked()
      }
    } catch (error) {
      console.error('Error registrando asistencia manual:', error)
      if (error.response?.data?.error?.includes('ya tiene')) {
        toast.warning('El estudiante ya tiene asistencia registrada')
      } else {
        toast.error('Error registrando asistencia')
      }
    }
  }


  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Registro Manual de Asistencia</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estudiante</label>
            <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)} className="input" required>
              <option value="">Selecciona un estudiante</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} - {s.grade}° {s.section}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Asistencia</label>
            <select value={attendanceType} onChange={(e) => setAttendanceType(e.target.value)} className="input">
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
            </select>
          </div>
        </div>
        <button type="submit" className="btn-primary">Registrar Asistencia</button>
      </form>
    </div>
  )
}

export default AttendancePage
