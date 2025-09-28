import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { studentsService } from '../services/api'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  UserCheck, 
  UserX,
  Mail,
  Phone,
  Users,
  Camera,
  Eye,
  XCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import FaceCapture from '../components/FaceCapture'
import StudentForm from '../components/StudentForm'

const StudentsPage = () => {
  const { isStaff } = useAuth()
  const [students, setStudents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({ grade: '', section: '', active: '' })
  const [showFilters, setShowFilters] = useState(false)
  const [showFaceCapture, setShowFaceCapture] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [showStudentForm, setShowStudentForm] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [typingTimeout, setTypingTimeout] = useState(null) // ⬅️ Para debounce
  const [isTyping, setIsTyping] = useState(false) // ⬅️ Saber si está escribiendo

  // 🔍 Carga estudiantes
  const loadStudents = useCallback(async () => {
    try {
      setIsLoading(true)
      const params = {
        search: searchTerm || undefined,
        ...filters
      }
      const res = await studentsService.getAll(params)
      const studentsArray = Array.isArray(res) ? res : res?.data || []
      setStudents(studentsArray)
    } catch (error) {
      console.error('Error cargando estudiantes:', error)
      toast.error('Error cargando estudiantes')
    } finally {
      setIsLoading(false)
    }
  }, [searchTerm, filters])

  // ⌨️ Ejecutar búsqueda con debounce
  useEffect(() => {
    setIsTyping(true)
    if (typingTimeout) clearTimeout(typingTimeout)
    const timeout = setTimeout(() => {
      setIsTyping(false)
      loadStudents()
    }, 500) // ⬅️ Espera 500ms después de escribir
    setTypingTimeout(timeout)
    return () => clearTimeout(timeout)
  }, [searchTerm, filters, loadStudents])

  // 🔁 Cargar datos iniciales
  useEffect(() => {
    loadStudents()
  }, [])

  // 🔘 Toggle activo/inactivo
  const handleToggleActive = async (studentId) => {
    try {
      await studentsService.toggleActive(studentId)
      toast.success('Estado del estudiante actualizado')
      loadStudents()
    } catch {
      toast.error('Error actualizando estado del estudiante')
    }
  }

  // 🗑 Eliminar estudiante
  const handleDelete = async (studentId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este estudiante?')) return
    try {
      await studentsService.delete(studentId)
      toast.success('Estudiante eliminado correctamente')
      loadStudents()
    } catch {
      toast.error('Error eliminando estudiante')
    }
  }

  // 📸 Capturar rostro
  const handleCaptureFace = (student) => {
    setSelectedStudent(student)
    setShowFaceCapture(true)
  }

  // ❌ Borrar descriptor facial
  const handleDeleteFaceDescriptor = async (studentId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar el descriptor facial?')) return
    try {
      await studentsService.deleteFaceDescriptor(studentId)
      toast.success('Descriptor facial eliminado')
      loadStudents()
    } catch {
      toast.error('Error eliminando descriptor facial')
    }
  }

  const handleNewStudent = () => {
    setEditingStudent(null)
    setShowStudentForm(true)
  }

  const handleEditStudent = (student) => {
    setEditingStudent(student)
    setShowStudentForm(true)
  }

  const clearFilters = () => {
    setFilters({ grade: '', section: '', active: '' })
    setSearchTerm('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Estudiantes</h1>
          <p className="text-gray-600">Administra la información de los estudiantes</p>
        </div>
        {isStaff && (
          <button onClick={handleNewStudent} className="btn-primary">
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Estudiante
          </button>
        )}
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar estudiantes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center"
          >
            <Filter className="h-5 w-5 mr-2" />
            Filtros
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Grado</label>
                <select
                  value={filters.grade}
                  onChange={(e) => setFilters({ ...filters, grade: e.target.value })}
                  className="input"
                >
                  <option value="">Todos los grados</option>
                  {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => <option key={g} value={g}>{g}°</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sección</label>
                <select
                  value={filters.section}
                  onChange={(e) => setFilters({ ...filters, section: e.target.value })}
                  className="input"
                >
                  <option value="">Todas las secciones</option>
                  {['A','B','C','D'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <select
                  value={filters.active}
                  onChange={(e) => setFilters({ ...filters, active: e.target.value })}
                  className="input"
                >
                  <option value="">Todos</option>
                  <option value="true">Activos</option>
                  <option value="false">Inactivos</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button onClick={clearFilters} className="btn-secondary">Limpiar Filtros</button>
            </div>
          </div>
        )}
      </div>

      {/* Lista de estudiantes */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Estudiantes ({students.length})
          </h3>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="loading-spinner h-8 w-8"></div>
          </div>
        ) : students.length === 0 && !isTyping ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No se encontraron estudiantes</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th>Estudiante</th>
                  <th>Grado</th>
                  <th>Contacto</th>
                  <th>Reconocimiento</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {students.map((student) => (
                  <tr key={student.id} className="table-row">
                    <td className="table-cell">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{student.name}</div>
                        <div className="text-sm text-gray-500">{student.email || 'Sin email'}</div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">{student.grade}° {student.section}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-500">
                        <div className="flex items-center mb-1">
                          <Mail className="h-4 w-4 mr-1" />
                          {student.parentEmail}
                        </div>
                        {student.parentPhone && (
                          <div className="flex items-center">
                            <Phone className="h-4 w-4 mr-1" />
                            {student.parentPhone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        {student.faceDescriptor ? (
                          <>
                            <span className="badge badge-success">
                              <Eye className="h-3 w-3 mr-1" />
                              Configurado
                            </span>
                            {isStaff && (
                              <button
                                onClick={() => handleDeleteFaceDescriptor(student.id)}
                                className="text-danger-500 hover:text-danger-700"
                                title="Eliminar descriptor"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="badge badge-warning">
                            <Camera className="h-3 w-3 mr-1" />
                            Pendiente
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${student.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {student.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center space-x-2">
                        {isStaff && (
                          <>
                            <button
                              onClick={() => handleCaptureFace(student)}
                              className={`${student.faceDescriptor ? 'text-primary-600 hover:text-primary-800' : 'text-warning-600 hover:text-warning-800'}`}
                              title={student.faceDescriptor ? 'Actualizar rostro' : 'Capturar rostro'}
                            >
                              <Camera className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleToggleActive(student.id)}
                              className="text-gray-400 hover:text-gray-600"
                              title={student.isActive ? 'Desactivar' : 'Activar'}
                            >
                              {student.isActive ? <UserCheck className="h-5 w-5" /> : <UserX className="h-5 w-5" />}
                            </button>
                            <button 
                              onClick={() => handleEditStudent(student)}
                              className="text-primary-600 hover:text-primary-800" 
                              title="Editar"
                            >
                              <Edit className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(student.id)}
                              className="text-danger-600 hover:text-danger-800"
                              title="Eliminar"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal FaceCapture */}
      {showFaceCapture && selectedStudent && (
        <FaceCapture
          student={selectedStudent}
          onClose={() => {
            setShowFaceCapture(false)
            setSelectedStudent(null)
          }}
          onSuccess={() => {
            setShowFaceCapture(false)
            setSelectedStudent(null)
            loadStudents()
          }}
        />
      )}

      {/* Modal StudentForm */}
      {showStudentForm && (
        <StudentForm
          student={editingStudent}
          onClose={() => {
            setShowStudentForm(false)
            setEditingStudent(null)
          }}
          onSuccess={() => {
            setShowStudentForm(false)
            setEditingStudent(null)
            loadStudents()
          }}
        />
      )}
    </div>
  )
}

export default StudentsPage
