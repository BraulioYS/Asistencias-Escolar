import * as faceapi from 'face-api.js'
import { useState, useRef, useEffect } from 'react'
import { Camera, Eye, UserCheck, AlertCircle, AlertTriangle, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { attendanceService } from '../services/api'

const FaceRecognition = ({ onAttendanceMarked, students = [] }) => {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [isRecognizing, setIsRecognizing] = useState(false)
  const [currentStudent, setCurrentStudent] = useState(null)
  const [recognitionStatus, setRecognitionStatus] = useState('idle')
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [faceDescriptors, setFaceDescriptors] = useState([])
  const [confidence, setConfidence] = useState(0)

  useEffect(() => {
    loadModels()
    return () => stopStream()
  }, [])

  useEffect(() => {
    if (students.length > 0) {
      loadFaceDescriptors()
    }
  }, [students])

  useEffect(() => {
    let interval
    if (isStreaming && modelsLoaded && isRecognizing && faceDescriptors.length > 0) {
      interval = setInterval(() => {
        recognizeFace()
      }, 2000)
    }
    return () => clearInterval(interval)
  }, [isStreaming, modelsLoaded, isRecognizing, faceDescriptors])

  const loadModels = async () => {
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models')
      ])
      setModelsLoaded(true)
      console.log('✅ Modelos de IA cargados correctamente')
      startStream()
    } catch (error) {
      console.error('Error cargando modelos:', error)
      toast.error('Error cargando modelos de IA')
    }
  }

  const loadFaceDescriptors = () => {
    const descriptors = students
      .filter(s => s.faceDescriptor && s.isActive)
      .map(s => {
        try {
          const descriptor = JSON.parse(s.faceDescriptor)
          return {
            id: s.id,
            name: s.name,
            grade: s.grade,
            section: s.section,
            descriptor: new Float32Array(descriptor)
          }
        } catch (error) {
          console.error(`Error parseando descriptor de ${s.name}:`, error)
          return null
        }
      })
      .filter(d => d !== null)
    
    setFaceDescriptors(descriptors)
    console.log(`✅ Cargados ${descriptors.length} descriptores faciales`)
    
    if (descriptors.length === 0 && students.length > 0) {
      // Usar toast() con icono personalizado en lugar de toast.warning()
      toast('No hay estudiantes con descriptores faciales configurados', {
        icon: '⚠️',
        style: {
          background: '#FEF3C7',
          color: '#92400E',
        },
      })
    }
  }

  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' }
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsStreaming(true)
        setIsRecognizing(true)
      }
    } catch (error) {
      console.error('Error accediendo a la cámara:', error)
      toast.error('Error accediendo a la cámara. Verifica los permisos.')
    }
  }

  const stopStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
    setIsStreaming(false)
    setIsRecognizing(false)
    setRecognitionStatus('idle')
    setCurrentStudent(null)
  }

  const recognizeFace = async () => {
    if (!videoRef.current || !canvasRef.current || !isStreaming) return
    
    try {
      setRecognitionStatus('detecting')
      
      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors()

      if (detections.length > 0) {
        setRecognitionStatus('face_detected')
        
        // RECONOCIMIENTO REAL - Comparar con descriptores almacenados
        const faceDescriptor = detections[0].descriptor
        let bestMatch = null
        let bestDistance = 1.0
        
        for (const student of faceDescriptors) {
          try {
            const distance = faceapi.euclideanDistance(faceDescriptor, student.descriptor)
            console.log(`Comparando con ${student.name}: distancia = ${distance.toFixed(3)}`)
            
            if (distance < bestDistance && distance < 0.6) { // 0.6 es el umbral
              bestDistance = distance
              bestMatch = student
            }
          } catch (error) {
            console.error(`Error comparando con ${student.name}:`, error)
          }
        }
        
        if (bestMatch) {
          const calculatedConfidence = Math.max(0, Math.min(1, 1 - bestDistance))
          setConfidence(calculatedConfidence)
          setCurrentStudent(bestMatch)
          setRecognitionStatus('student_recognized')
          setIsRecognizing(false)
          
          // Dibujar detección en canvas
          const displaySize = { width: videoRef.current.width, height: videoRef.current.height }
          faceapi.matchDimensions(canvasRef.current, displaySize)
          const resizedDetections = faceapi.resizeResults(detections, displaySize)
          
          const ctx = canvasRef.current.getContext('2d')
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
          faceapi.draw.drawDetections(canvasRef.current, resizedDetections)
          
          toast.success(`Estudiante reconocido: ${bestMatch.name} (Confianza: ${Math.round(calculatedConfidence * 100)}%)`)
        } else {
          setRecognitionStatus('no_match')
          // Limpiar canvas si no hay match
          const ctx = canvasRef.current.getContext('2d')
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
        }
      } else {
        setRecognitionStatus('no_face')
        // Limpiar canvas si no hay rostro
        const ctx = canvasRef.current.getContext('2d')
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      }
    } catch (error) {
      console.error('Error en reconocimiento facial:', error)
      setRecognitionStatus('error')
    }
  }

  const confirmAttendance = async (type) => {
    if (!currentStudent) return

    const attendanceData = {
      studentId: currentStudent.id,
      type,
      method: 'facial',
      confidence: confidence,
      location: 'Entrada Principal'
    }

    console.log('📤 Enviando datos:', attendanceData)

    try {
      const response = await attendanceService.mark(attendanceData)
      console.log('✅ Respuesta del servidor:', response)
      
      toast.success(`Asistencia de ${type} registrada para ${currentStudent.name}`)
      
      // Resetear estado
      setCurrentStudent(null)
      setRecognitionStatus('idle')
      setIsRecognizing(true)
      setConfidence(0)
      
      // Limpiar canvas
      const ctx = canvasRef.current.getContext('2d')
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      
      if (onAttendanceMarked) {
        onAttendanceMarked()
      }
    } catch (error) {
      console.error('Error registrando asistencia:', error)
      
      if (error.response?.data?.error?.includes('ya tiene')) {
        // Usar toast() con icono personalizado en lugar de toast.warning()
        toast('El estudiante ya tiene asistencia registrada', {
          icon: '⚠️',
          style: {
            background: '#FEF3C7',
            color: '#92400E',
          },
        })
      } else {
        toast.error('Error registrando asistencia')
      }
      
      setCurrentStudent(null)
      setRecognitionStatus('idle')
      setIsRecognizing(true)
      setConfidence(0)
    }
  }

  const getStatusMessage = () => {
    switch (recognitionStatus) {
      case 'idle': return 'Iniciando cámara...'
      case 'detecting': return 'Detectando rostros...'
      case 'face_detected': return 'Rostro detectado, analizando...'
      case 'student_recognized': return `Reconocido: ${currentStudent?.name}`
      case 'no_face': return 'No se detectó ningún rostro'
      case 'no_match': return 'Rostro no reconocido en la base de datos'
      case 'error': return 'Error en el reconocimiento'
      default: return 'Estado desconocido'
    }
  }

  const getStatusIcon = () => {
    switch (recognitionStatus) {
      case 'idle': return <Camera className="h-8 w-8 text-gray-400" />
      case 'detecting': return <Eye className="h-8 w-8 text-primary-500 animate-pulse" />
      case 'face_detected': return <Loader2 className="h-8 w-8 text-warning-500 animate-spin" />
      case 'student_recognized': return <UserCheck className="h-8 w-8 text-success-500" />
      case 'no_face': return <AlertCircle className="h-8 w-8 text-gray-400" />
      case 'no_match': return <AlertTriangle className="h-8 w-8 text-warning-500" />
      case 'error': return <AlertCircle className="h-8 w-8 text-danger-500" />
      default: return <Camera className="h-8 w-8 text-gray-400" />
    }
  }

  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center space-y-4 lg:space-y-0 lg:space-x-6">
      {/* Video/Cámara */}
      <div className="relative w-full lg:w-2/3 h-[480px] bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />
        <canvas 
          ref={canvasRef} 
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
        />

        {!isStreaming && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70">
            <div className="loading-spinner h-12 w-12 mb-4"></div>
            <p className="text-white text-lg font-semibold">Cargando cámara...</p>
          </div>
        )}

        {isStreaming && (
          <>
            <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white px-4 py-2 rounded-lg flex items-center space-x-2">
              {getStatusIcon()}
              <span className="text-sm">{getStatusMessage()}</span>
            </div>
            
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white px-3 py-1 rounded-lg">
              <span className="text-xs">
                {faceDescriptors.length} estudiantes con reconocimiento configurado
              </span>
            </div>
          </>
        )}
      </div>

      {/* Panel de información */}
      <div className="w-full lg:w-1/3">
        {/* Panel cuando se reconoce un estudiante */}
        {currentStudent && recognitionStatus === 'student_recognized' && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 flex flex-col space-y-3">
            <div className="text-center mb-2">
              <UserCheck className="h-12 w-12 text-success-500 mx-auto mb-2" />
              <h4 className="text-lg font-medium text-gray-900">{currentStudent.name}</h4>
              <p className="text-gray-600">{currentStudent.grade}° {currentStudent.section}</p>
              <p className="text-sm text-gray-500 mt-1">
                Confianza: {Math.round(confidence * 100)}%
              </p>
            </div>
            <button 
              onClick={() => confirmAttendance('entrada')} 
              className="btn-success w-full"
            >
              Confirmar Entrada
            </button>
            <button 
              onClick={() => confirmAttendance('salida')} 
              className="btn-warning w-full"
            >
              Confirmar Salida
            </button>
            <button 
              onClick={() => { 
                setCurrentStudent(null)
                setRecognitionStatus('idle')
                setIsRecognizing(true)
                setConfidence(0)
              }} 
              className="btn-secondary w-full"
            >
              Cancelar
            </button>
          </div>
        )}

        {/* Mensaje cuando no hay descriptores */}
        {faceDescriptors.length === 0 && students.length > 0 && !currentStudent && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
            <h4 className="text-lg font-medium text-gray-900 text-center mb-2">
              Configuración Requerida
            </h4>
            <p className="text-sm text-gray-700 text-center">
              No hay estudiantes con reconocimiento facial configurado. 
              Ve a la sección de Estudiantes y captura los rostros para habilitar el reconocimiento automático.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default FaceRecognition