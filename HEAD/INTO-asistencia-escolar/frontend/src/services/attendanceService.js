import api from "./api";

/**
 * Marca la asistencia de un estudiante
 * @param {string|number} studentId - ID del estudiante
 * @param {string} status - Estado de asistencia (por defecto "present")
 * @returns {Promise<Object>} Respuesta del servidor
 */
export const markAttendance = async (studentId, status = "present") => {
  try {
    const response = await api.post("/attendance/mark", {
      studentId,
      status,
    });
    return response.data;
  } catch (error) {
    console.error("❌ Error al marcar asistencia:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Obtiene el historial de asistencia
 * @returns {Promise<Array>} Lista de registros de asistencia
 */
export const getAttendance = async () => {
  try {
    const response = await api.get("/attendance");
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener asistencia:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Obtiene asistencia de un estudiante específico
 * @param {string|number} studentId - ID del estudiante
 * @returns {Promise<Object>} Historial de asistencia del estudiante
 */
export const getAttendanceByStudent = async (studentId) => {
  try {
    const response = await api.get(`/attendance/${studentId}`);
    return response.data;
  } catch (error) {
    console.error("❌ Error al obtener asistencia del estudiante:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Borra un registro de asistencia
 * @param {string|number} attendanceId - ID del registro de asistencia
 * @returns {Promise<Object>} Confirmación de borrado
 */
export const deleteAttendance = async (attendanceId) => {
  try {
    const response = await api.delete(`/attendance/${attendanceId}`);
    return response.data;
  } catch (error) {
    console.error("❌ Error al eliminar asistencia:", error.response?.data || error.message);
    throw error;
  }
};
