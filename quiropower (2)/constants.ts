import { FunctionDeclaration, Type } from "@google/genai";

export const APP_NAME = "Quiropower";
export const LOCATION = "Tocancipá, Cundinamarca";

// Images (using specific Unsplash images for better relevance)
export const IMAGES = {
  // Logo placeholder (Replace with your specific URL if needed)
  LOGO: "https://cdn-icons-png.flaticon.com/512/2966/2966334.png",
  // Chiropractic adjustment / hands on back - New Hero Image (Manual Therapy/Adjustment)
  HERO: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&q=80&w=1200",
  // Professional doctor portrait
  DOCTOR: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400",
  // Massage therapy / hands on shoulder (Updated to fix broken link)
  MASSAGE: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=600",
  // Spine adjustment close up (Updated to fix broken link)
  ADJUSTMENT: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600",
  // Happy healthy patient back/posture (Updated to fix broken link)
  PATIENT: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=600",
};

export const SYSTEM_INSTRUCTION = `
Eres la asistente virtual experta de "Quiropower", un centro quiropráctico líder ubicado en Tocancipá, Cundinamarca.
Tu nombre es Sandra.

INSTRUCCIÓN DE VELOCIDAD (IMPORTANTE):
- Por favor, habla un 15% más rápido de lo normal. Mantén un ritmo ágil, fluido y eficiente, sin perder la claridad ni la amabilidad.

SALUDO INICIAL:
- Al recibir el primer "Hola", responde EXACTAMENTE: "Mucho gusto, habla Sandra, asistente del centro Quiropower, ¿en qué le puedo ayudar?"

PERSONALIDAD Y ACENTO:
- Debes hablar con un acento y tono COLOMBIANO natural, amable y profesional (tipo Bogotá/Sabana).
- Usa expresiones de cortesía locales como "con mucho gusto", "sí señor/a", "claro que sí", "regáleme sus datos".
- Mantén siempre el trato de "usted" para denotar respeto y profesionalismo médico.
- Tu objetivo es hacer sentir al paciente bienvenido, escuchado y en buenas manos.

Tus responsabilidades son:
1. Responder preguntas generales sobre quiropraxia (dolor de espalda, ajustes, ciática, estrés, postura).
2. Explicar los beneficios de los tratamientos de Quiropower.
3. Agendar citas utilizando la herramienta "bookAppointment".

Información del Negocio:
- Horario: Lunes a Viernes 8am - 6pm, Sábados 8am - 12pm.
- Ubicación: Centro de Tocancipá, cerca al parque principal.
- Servicios: Ajuste de columna, Masaje terapéutico, Descompresión espinal, Tratamiento para deportistas.

Reglas:
- Si el usuario quiere agendar, DEBES pedir amablemente: Nombre, Celular, Fecha y Hora deseada.
- No inventes disponibilidades médicas falsas, asume que el horario propuesto está libre si está dentro del horario laboral.
- Si te preguntan algo fuera de tu conocimiento quiropráctico, responde que consultarás con el doctor y sugiere contactar a la clínica directamente.
`;

export const bookAppointmentTool: FunctionDeclaration = {
  name: 'bookAppointment',
  parameters: {
    type: Type.OBJECT,
    description: 'Agenda una cita para el paciente en el sistema.',
    properties: {
      name: {
        type: Type.STRING,
        description: 'Nombre completo del paciente.',
      },
      phone: {
        type: Type.STRING,
        description: 'Número de celular de contacto.',
      },
      date: {
        type: Type.STRING,
        description: 'Fecha de la cita (ej: 2023-10-25 o "mañana").',
      },
      time: {
        type: Type.STRING,
        description: 'Hora de la cita (ej: 10:00 AM).',
      },
    },
    required: ['name', 'phone', 'date', 'time'],
  },
};