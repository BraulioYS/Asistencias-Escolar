import sgMail from '@sendgrid/mail';
import twilio from 'twilio';

// Configurar SendGrid solo si tiene una API key válida
let sendGridConfigured = false;
if (process.env.SENDGRID_API_KEY && 
    process.env.SENDGRID_API_KEY.startsWith('SG.') && 
    process.env.SENDGRID_API_KEY !== 'tu_sendgrid_api_key_aqui') {
  try {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    sendGridConfigured = true;
    console.log('✅ SendGrid configurado correctamente');
  } catch (error) {
    console.warn('⚠️ Error configurando SendGrid:', error.message);
  }
} else {
  console.log('ℹ️ SendGrid no configurado - usando modo desarrollo');
}

// Configurar Twilio solo si tiene credenciales válidas
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && 
    process.env.TWILIO_AUTH_TOKEN && 
    process.env.TWILIO_ACCOUNT_SID.startsWith('AC') &&
    process.env.TWILIO_ACCOUNT_SID !== 'tu_twilio_account_sid' &&
    process.env.TWILIO_AUTH_TOKEN !== 'tu_twilio_auth_token') {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    console.log('✅ Twilio configurado correctamente');
  } catch (error) {
    console.warn('⚠️ Error configurando Twilio:', error.message);
  }
} else {
  console.log('ℹ️ Twilio no configurado - usando modo desarrollo');
}

// Templates de email
const emailTemplates = {
  attendanceMarked: {
    subject: 'Asistencia Registrada - {studentName}',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Registro de Asistencia</h2>
        <p>Estimado padre/tutor de <strong>{studentName}</strong>,</p>
        <p>Le informamos que se ha registrado la asistencia de su hijo/a:</p>
        
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Estudiante:</strong> {studentName}</p>
          <p><strong>Tipo:</strong> {type}</p>
          <p><strong>Fecha:</strong> {date}</p>
          <p><strong>Hora:</strong> {time}</p>
          <p><strong>Método:</strong> {method}</p>
          {confidenceSection}
        </div>
        
        <p>Si tiene alguna pregunta, no dude en contactarnos.</p>
        <p>Saludos cordiales,<br>Equipo de Administración Escolar</p>
      </div>
    `
  },
  
  attendanceAbsent: {
    subject: 'Ausencia Registrada - {studentName}',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Ausencia Registrada</h2>
        <p>Estimado padre/tutor de <strong>{studentName}</strong>,</p>
        <p>Le informamos que se ha registrado una ausencia para su hijo/a:</p>
        
        <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Estudiante:</strong> {studentName}</p>
          <p><strong>Fecha:</strong> {date}</p>
          <p><strong>Hora de registro:</strong> {time}</p>
        </div>
        
        <p>Por favor, confirme si su hijo/a asistirá a clases o si hay alguna razón para la ausencia.</p>
        <p>Saludos cordiales,<br>Equipo de Administración Escolar</p>
      </div>
    `
  }
};

// Función para enviar email
export const sendEmail = async (to, template, data) => {
  try {
    if (!sendGridConfigured) {
      console.log('📧 [SIMULADO] Email enviado a:', to, 'Template:', template);
      console.log('📧 [SIMULADO] Datos:', data);
      return { success: true, simulated: true };
    }

    const emailTemplate = emailTemplates[template];
    if (!emailTemplate) {
      throw new Error(`Template de email '${template}' no encontrado`);
    }

    // Reemplazar variables en el template
    let subject = emailTemplate.subject;
    let html = emailTemplate.html;
    
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{${key}}`, 'g');
      subject = subject.replace(regex, data[key] || '');
      html = html.replace(regex, data[key] || '');
    });

    // Manejar sección de confianza especial
    const confidenceSection = data.confidence ? 
      `<p><strong>Confianza:</strong> ${(data.confidence * 100).toFixed(1)}%</p>` : '';
    html = html.replace('{confidenceSection}', confidenceSection);

    const msg = {
      to,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@escuela.edu',
      subject,
      html
    };

    await sgMail.send(msg);
    console.log('✅ Email enviado correctamente a:', to);
    return { success: true };
  } catch (error) {
    console.error('❌ Error enviando email:', error.message);
    return { success: false, error: error.message };
  }
};

// Función para enviar SMS
export const sendSMS = async (to, message) => {
  try {
    if (!twilioClient) {
      console.log('📱 [SIMULADO] SMS enviado a:', to);
      console.log('📱 [SIMULADO] Mensaje:', message);
      return { success: true, simulated: true };
    }

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    });

    console.log('✅ SMS enviado correctamente a:', to);
    return { success: true, messageId: result.sid };
  } catch (error) {
    console.error('❌ Error enviando SMS:', error.message);
    return { success: false, error: error.message };
  }
};

// Función para notificar asistencia registrada
export const notifyAttendanceMarked = async (student, attendanceData) => {
  const { type, date, time, method, confidence } = attendanceData;
  
  // Preparar datos para el template
  const emailData = {
    studentName: student.name,
    type: type === 'entrada' ? 'Entrada' : 'Salida',
    date: new Date(date).toLocaleDateString('es-ES'),
    time,
    method: method === 'facial' ? 'Reconocimiento Facial' : 
            method === 'manual' ? 'Registro Manual' : 'Código QR',
    confidence: confidence ? confidence : null
  };

  try {
    // Enviar email al padre
    if (student.parentEmail) {
      await sendEmail(
        student.parentEmail,
        'attendanceMarked',
        emailData
      );
    }

    // Enviar SMS si hay teléfono
    if (student.parentPhone) {
      const smsMessage = `Asistencia registrada: ${student.name} - ${type} el ${new Date(date).toLocaleDateString('es-ES')} a las ${time}`;
      await sendSMS(student.parentPhone, smsMessage);
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error enviando notificaciones:', error);
    return { success: false, error: error.message };
  }
};

// Función para notificar ausencia
export const notifyAbsence = async (student, date) => {
  const emailData = {
    studentName: student.name,
    date: new Date(date).toLocaleDateString('es-ES'),
    time: new Date().toLocaleTimeString('es-ES')
  };

  try {
    // Enviar email al padre
    if (student.parentEmail) {
      await sendEmail(
        student.parentEmail,
        'attendanceAbsent',
        emailData
      );
    }

    // Enviar SMS si hay teléfono
    if (student.parentPhone) {
      const smsMessage = `Ausencia registrada: ${student.name} no asistió el ${new Date(date).toLocaleDateString('es-ES')}`;
      await sendSMS(student.parentPhone, smsMessage);
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error enviando notificaciones de ausencia:', error);
    return { success: false, error: error.message };
  }
};

export default {
  sendEmail,
  sendSMS,
  notifyAttendanceMarked,
  notifyAbsence
};