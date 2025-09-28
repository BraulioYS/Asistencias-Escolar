import { useState, useEffect } from 'react'
import { X, Save, User, Mail, Phone, Calendar, MapPin, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { studentsService } from '../services/api'

const StudentForm = ({ student, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    parentEmail: '',
    parentPhone: '',
    grade: '',
    section: '',
    dateOfBirth: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    medicalInfo: ''
  })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || '',
        email: student.email || '',
        parentEmail: student.parentEmail || '',
        parentPhone: student.parentPhone || '',
        grade: student.grade || '',
        section: student.section || '',
        dateOfBirth: student.dateOfBirth || '',
        address: student.address || '',
        emergencyContact: student.emergencyContact || '',
        emergencyPhone: student.emergencyPhone || '',
        medicalInfo: student.medicalInfo || ''
      })
    }
  }, [student])

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name || formData.name.length < 2) {
      newErrors.name = 'El nombre debe tener al menos 2 caracteres'
    }
    
    if (!formData.parentEmail) {
      newErrors.parentEmail = 'El email del padre es requerido'
    } else if (!/\S+@\S+\.\S+/.test(formData.parentEmail)) {
      newErrors.parentEmail = 'Email inválido'
    }
    
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido'
    }
    
    if (formData.grade && (formData.grade < 1 || formData.grade > 12)) {
      newErrors.grade = 'El grado debe estar entre 1 y 12'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      toast.error('Por favor corrige los errores en el formulario')
      return
    }
    
    setIsLoading(true)
    try {
      const dataToSend = {
        ...formData,
        grade: formData.grade ? parseInt(formData.grade) : null
      }
      
      if (student) {
        await studentsService.update(student.id, dataToSend)
        toast.success('Estudiante actualizado correctamente')
      } else {
        await studentsService.create(dataToSend)
        toast.success('Estudiante creado correctamente')
      }
      
      if (onSuccess) onSuccess()
      onClose()
    } catch (error) {
      console.error('Error guardando estudiante:', error)
      toast.error(error.response?.data?.error || 'Error al guardar estudiante')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Limpiar error del campo cuando se modifica
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">
            {student ? 'Editar Estudiante' : 'Nuevo Estudiante'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Información del Estudiante */}
            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Información del Estudiante
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre Completo *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`input ${errors.name ? 'border-red-500' : ''}`}
                placeholder="Ej: Juan Pérez García"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email del Estudiante
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input ${errors.email ? 'border-red-500' : ''}`}
                placeholder="estudiante@escuela.edu"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grado
              </label>
              <select
                name="grade"
                value={formData.grade}
                onChange={handleChange}
                className={`input ${errors.grade ? 'border-red-500' : ''}`}
              >
                <option value="">Seleccionar grado</option>
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => (
                  <option key={g} value={g}>{g}°</option>
                ))}
              </select>
              {errors.grade && (
                <p className="text-red-500 text-xs mt-1">{errors.grade}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sección
              </label>
              <select
                name="section"
                value={formData.section}
                onChange={handleChange}
                className="input"
              >
                <option value="">Seleccionar sección</option>
                {['A','B','C','D'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de Nacimiento
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dirección
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="input"
                placeholder="Calle Principal #123"
              />
            </div>

            {/* Información del Padre/Tutor */}
            <div className="md:col-span-2 mt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <Mail className="h-5 w-5 mr-2" />
                Información del Padre/Tutor
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email del Padre/Tutor *
              </label>
              <input
                type="email"
                name="parentEmail"
                value={formData.parentEmail}
                onChange={handleChange}
                className={`input ${errors.parentEmail ? 'border-red-500' : ''}`}
                placeholder="padre@email.com"
              />
              {errors.parentEmail && (
                <p className="text-red-500 text-xs mt-1">{errors.parentEmail}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono del Padre/Tutor
              </label>
              <input
                type="tel"
                name="parentPhone"
                value={formData.parentPhone}
                onChange={handleChange}
                className="input"
                placeholder="+595 991 123456"
              />
            </div>

            {/* Información de Emergencia */}
            <div className="md:col-span-2 mt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                Información de Emergencia
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contacto de Emergencia
              </label>
              <input
                type="text"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
                className="input"
                placeholder="Nombre del contacto"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono de Emergencia
              </label>
              <input
                type="tel"
                name="emergencyPhone"
                value={formData.emergencyPhone}
                onChange={handleChange}
                className="input"
                placeholder="+595 991 123456"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Información Médica
              </label>
              <textarea
                name="medicalInfo"
                value={formData.medicalInfo}
                onChange={handleChange}
                className="input"
                rows="3"
                placeholder="Alergias, condiciones médicas, medicamentos, etc."
              />
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex items-center"
            >
              <Save className="h-5 w-5 mr-2" />
              {isLoading ? 'Guardando...' : (student ? 'Actualizar' : 'Crear Estudiante')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default StudentForm