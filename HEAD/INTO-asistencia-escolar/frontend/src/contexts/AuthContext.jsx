import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token')
      console.log('🔍 checkAuth - Token encontrado:', !!token)
      
      if (!token) {
        console.log('❌ No hay token, saliendo de checkAuth')
        setIsLoading(false)
        return
      }

      try {
        console.log('📡 Llamando a authService.getProfile()...')
        const userData = await authService.getProfile()
        console.log('✅ getProfile respuesta:', userData)
        
        if (userData) {
          setUser(userData)
          setIsAuthenticated(true)
          console.log('✅ Usuario autenticado correctamente')
        } else {
          console.log('❌ userData es null/undefined, limpiando sesión')
          localStorage.removeItem('token')
          localStorage.removeItem('refreshToken')
          setUser(null)
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.error('❌ Error en checkAuth:', error)
        console.error('❌ Error details:', error.response?.data)
        
        // Si hay error, limpiar sesión
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        setUser(null)
        setIsAuthenticated(false)
      } finally {
        setIsLoading(false)
        console.log('🏁 checkAuth terminado')
      }
    }
    checkAuth()
  }, [])

  const login = async (email, password) => {
    try {
      console.log('🚪 Iniciando login para:', email)
      // La llamada a authService.login ahora devolverá directamente los datos
      const response = await authService.login(email, password)
      console.log('📡 Respuesta de login:', response)
      
      const { token, refreshToken, user: userData } = response
      
      if (!token) {
        console.error('❌ No se recibió token en la respuesta')
        return {
          success: false,
          error: 'No se recibió token del servidor'
        }
      }

      console.log('💾 Guardando tokens en localStorage...')
      localStorage.setItem('token', token)
      localStorage.setItem('refreshToken', refreshToken)
      
      console.log('👤 Estableciendo usuario y autenticación...')
      setUser(userData)
      setIsAuthenticated(true)
      
      console.log('✅ Login completado exitosamente')
      return { success: true }
    } catch (error) {
      console.error('❌ Error en login:', error)
      console.error('❌ Error response:', error.response?.data)
      
      return {
        success: false,
        error: error.response?.data?.error || 'Error de autenticación'
      }
    }
  }

  const logout = async () => {
    try {
      // Intentar hacer logout en el servidor
      await authService.logout()
    } catch (error) {
      console.error('Error en logout del servidor:', error)
    } finally {
      // Limpiar tokens locales
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      setUser(null)
      setIsAuthenticated(false)
    }
  }

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}