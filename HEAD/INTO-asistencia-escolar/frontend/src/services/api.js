import axios from 'axios'
// Configuración base de axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:4000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para agregar token a todas las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor para manejar respuestas y refrescar token
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config
    // Ignorar el interceptor de refresco si es la ruta de login
    if (originalRequest.url.endsWith('/auth/login')) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (!refreshToken) {
          throw new Error('No refresh token available')
        }
        
        const refreshResponse = await axios.post(`${api.defaults.baseURL}/auth/refresh`, { refreshToken })
        const { token: newToken } = refreshResponse.data
        
        localStorage.setItem('token', newToken)
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (err) {
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(err)
      }
    }
    return Promise.reject(error)
  }
)

// Servicio de autenticación
export const authService = {
  login: async (email, password) => {
    try {
      const responseData = await api.post('/auth/login', { email, password });
      return responseData;
    } catch (error) {
      throw error;
    }
  },
  
  logout: async () => {
    const responseData = await api.post('/auth/logout')
    return responseData
  },
  
  getProfile: async () => {
    const responseData = await api.get('/auth/me')
    return responseData.user || responseData
  },
  
  refreshToken: async (refreshToken) => {
    const responseData = await api.post('/auth/refresh', { refreshToken })
    return responseData
  },
  
  changePassword: async (currentPassword, newPassword) => {
    const responseData = await api.post('/auth/change-password', { currentPassword, newPassword })
    return responseData
  },
  
  register: async (userData) => {
    const responseData = await api.post('/auth/register', userData)
    return responseData
  }
}

// Servicio de estudiantes
export const studentsService = {
   getAll: async (data = {}) => {
    return await api.get("/students", { data })
  },
  getById: async (id) => {
    const responseData = await api.get(`/students/${id}`)
    return responseData.data || responseData
  },
  create: async (studentData) => api.post('/students', studentData),
  update: async (id, studentData) => api.put(`/students/${id}`, studentData),
  delete: async (id) => api.delete(`/students/${id}`),
  toggleActive: async (id) => api.patch(`/students/${id}/toggle-active`),
  search: async (term, limit = 10) => api.get(`/students/search/${term}`, { params: { limit } }),
  getByGradeSection: async (grade, section) => api.get(`/students/grade/${grade}/section/${section}`),
  addToken: async (id, token) => api.put(`/students/${id}/token`, { token }),
  updateFaceDescriptor: async (id, descriptor) => api.put(`/students/${id}/face-descriptor`, { descriptor }),
  deleteFaceDescriptor: async (id) => api.delete(`/students/${id}/face-descriptor`)
}

// Servicio de asistencia
export const attendanceService = {
  mark: async (attendanceData) => api.post('/attendance/mark', attendanceData),
  getToday: async () => api.get('/attendance/today'),
  getByDate: async (date) => api.get(`/attendance/date/${date}`),
  getByStudent: async (studentId, startDate, endDate) => api.get(`/attendance/student/${studentId}`, { params: { startDate, endDate } }),
  getStats: async (startDate, endDate) => api.get('/attendance/stats', { params: { startDate, endDate } }),
  verify: async (id, verified, notes) => api.put(`/attendance/${id}/verify`, { verified, notes }),
  delete: async (id) => api.delete(`/attendance/${id}`)
}

// Servicio de sistema
export const systemService = {
  getStatus: async () => api.get('/'),
  getHealth: async () => api.get('/health')
}

// Funciones auxiliares
export const checkApiHealth = async () => {
  try {
    const responseData = await systemService.getHealth()
    return responseData.status === 'healthy'
  } catch (error) {
    console.error('Error verificando salud de la API:', error)
    return false
  }
}

export const getApiBaseUrl = () => import.meta.env.VITE_API_BASE || 'http://localhost:4000/api'
export const setApiBaseUrl = (url) => { api.defaults.baseURL = url }

export default api