import * as faceapi from 'face-api.js'
import { useState, useRef, useEffect } from 'react'
import { Camera, Save, RotateCcw, X, AlertCircle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { studentsService } from '../services/api'

const FaceCapture = ({ student, onClose, onSuccess }) => {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [capturedDescriptor, setCapturedDescriptor] = useState(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadModels()
    return () => stopStream()
  }, [])

  const loadModels = async () => {
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models')
      ])
      setModelsLoaded(true)
      startStream()
    } catch (error) {
      console.error('Error cargando modelos:', error)
      toast.error('Error cargando modelos de IA')
    }
  }

  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsStreaming(true)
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
  }

  const captureFace = async () => {
    if (!videoRef.current || !modelsLoaded) return

    setIsCapturing(true)
    try {
      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor()

      if (!detections) {
        toast.error('No se detectó ningún rostro. Asegúrate de estar mirando a la cámara.')
        setIsCapturing(false)
        return
      }

      // Guardar descriptor
      setCapturedDescriptor(Array.from(detections.descriptor))
      
      // Dibujar en canvas
      const displaySize = { width: 640, height: 480 }
      faceapi.matchDimensions(canvasRef.current, displaySize)
      const resizedDetections = faceapi.resizeResults(detections, displaySize)
      
      const ctx = canvasRef.current.getContext('2d')
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      faceapi.draw.drawDetections(canvasRef.current, resizedDetections)
      faceapi.draw.drawFaceLandmarks(canvasRef.current, resizedDetections)
      
      toast.success('Rostro capturado correctamente')
    } catch (error) {
      console.error('Error capturando rostro:', error)
      toast.error('Error al capturar rostro')
    } finally {
      setIsCapturing(false)
    }
  }

  const saveDescriptor = async () => {
    if (!capturedDescriptor || !student) return

    setIsSaving(true)
    try {
      await studentsService.updateFaceDescriptor(student.id, capturedDescriptor)
      toast.success('Descriptor facial guardado correctamente')
      if (onSuccess) onSuccess()
      onClose()
    } catch (error) {
      console.error('Error guardando descriptor:', error)
      toast.error('Error al guardar descriptor facial')
    } finally {
      setIsSaving(false)
    }
  }

  const resetCapture = () => {
    setCapturedDescriptor(null)
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Capturar Rostro para Reconocimiento
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Estudiante: {student?.name} - {student?.grade}° {student?.section}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6">
          {/* Video y Canvas */}
          <div className="relative mb-6 bg-gray-100 rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              width="640"
              height="480"
              autoPlay
              muted
              className="w-full"
            />
            <canvas
              ref={canvasRef}
              width="640"
              height="480"
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
            />
            
            {!isStreaming && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                <div className="text-center text-white">
                  <div className="loading-spinner h-12 w-12 mx-auto mb-4"></div>
                  <p>Cargando cámara...</p>
                </div>
              </div>
            )}
          </div>

          {/* Instrucciones */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              Instrucciones para una captura correcta:
            </h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Asegúrate de tener buena iluminación</li>
              <li>• Mira directamente a la cámara</li>
              <li>• Mantén una expresión neutral</li>
              <li>• Evita usar lentes oscuros o gorras</li>
              <li>• Solo debe aparecer un rostro en la imagen</li>
            </ul>
          </div>

          {/* Estado de captura */}
          {capturedDescriptor && (
            <div className="mb-6 p-4 bg-green-50 rounded-lg flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-green-800">
                Rostro capturado exitosamente. Puedes guardar o capturar nuevamente.
              </span>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3">
            {!capturedDescriptor ? (
              <button
                onClick={captureFace}
                disabled={!modelsLoaded || isCapturing}
                className="btn-primary flex items-center"
              >
                <Camera className="h-5 w-5 mr-2" />
                {isCapturing ? 'Capturando...' : 'Capturar Rostro'}
              </button>
            ) : (
              <>
                <button
                  onClick={saveDescriptor}
                  disabled={isSaving}
                  className="btn-success flex items-center"
                >
                  <Save className="h-5 w-5 mr-2" />
                  {isSaving ? 'Guardando...' : 'Guardar Descriptor'}
                </button>
                <button
                  onClick={resetCapture}
                  className="btn-warning flex items-center"
                >
                  <RotateCcw className="h-5 w-5 mr-2" />
                  Capturar de Nuevo
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="btn-secondary"
            >
              Cancelar
            </button>
          </div>

          {!modelsLoaded && (
            <div className="mt-4 text-sm text-gray-600">
              Cargando modelos de IA... Esto puede tomar unos segundos.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FaceCapture