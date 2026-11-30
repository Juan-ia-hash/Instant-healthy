export const patient = { name: 'Valeria Torres', id: 'IH-20481', initials: 'VT' };
export const professional = { name: 'Dra. Lucía Ramos', institution: 'Clínica Horizonte', id: 'DEMO-128' };
export const institutions = [professional.institution, 'Centro Médico Alameda', 'Hospital Valle Claro'];
export const specialties = ['Medicina general', 'Dermatología', 'Medicina preventiva'];
export const slots = ['09:00', '10:30', '14:00', '16:30'];
export const dateKey = (date = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(date);
export function dateLabel(date: string, full = false) {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima', day: 'numeric', month: 'long',
    ...(full ? { weekday: 'long', year: 'numeric' } : {}),
  }).format(new Date(date.length === 10 ? date + 'T12:00:00-05:00' : date));
}
export type RecordItem = {
  id: string; title: string; type: string; institution: string; author: string;
  date: string; body: string; version: number; previousId?: string; result?: boolean;
};
export const records: RecordItem[] = [
  { id: 'LAB-0284', title: 'Hemograma completo', type: 'Laboratorio', date: '2026-11-24', body: 'Informe ficticio emitido para la demostración. Solicita una revisión profesional para interpretar resultados reales.', result: true },
  { id: 'IMG-0162', title: 'Ecografía abdominal', type: 'Imagen', date: '2026-11-18', body: 'Informe de imagen ficticio disponible para revisión en consulta.', result: true },
  { id: 'CON-082', title: 'Consulta de medicina general', type: 'Consulta', date: '2026-11-17', body: 'Seguimiento registrado en el escenario de demostración.' },
  { id: 'CTL-102', title: 'Control preventivo', type: 'Control preventivo', date: '2026-11-14', body: 'Revisión de rutina. Próximo control sugerido para marzo de 2027.' },
  { id: 'IND-031', title: 'Indicaciones de seguimiento', type: 'Indicación', date: '2026-11-12', body: 'Llevar los documentos disponibles a la próxima revisión.' },
  { id: 'CER-029', title: 'Constancia de atención', type: 'Certificado', date: '2026-11-11', body: 'Constancia ficticia sin validez clínica.' },
  { id: 'REF-015', title: 'Referencia a medicina preventiva', type: 'Referencia', date: '2026-11-09', body: 'Referencia ficticia para revisión profesional.' },
].map(item => ({ institution: professional.institution, author: professional.name, version: 1, ...item }));

export type Appointment = {
  id: string; institution: string; specialty: string; day: string; time: string;
  reason: string; status: 'Solicitada' | 'Confirmada' | 'Cancelada';
};
export type Reminder = { id: string; title: string; kind: string; day: string; active: boolean; appointmentId?: string };
export type Grant = {
  id: string; code: string; scope: 'Resultados' | 'Historial completo'; recipientId: string;
  expires: number; redeemed?: boolean; revoked?: boolean;
};
export type Audit = { id: string; at: string; action: string; detail: string };
export type Message = { role: 'patient' | 'assistant'; body: string; appointment?: boolean; results?: boolean };
export type Conversation = { id: string; messages: Message[] };
export type DemoState = {
  appointments: Appointment[]; reminders: Reminder[]; grants: Grant[];
  audit: Audit[]; recommendations: RecordItem[]; conversations: Conversation[];
  preventiveFollowUp?: { date: string; author: string };
};

export const initialState: DemoState = {
  appointments: [{ id: 'demo-cita', institution: professional.institution, specialty: 'Medicina general', day: '2026-12-05', time: '10:30', reason: 'Revisión de seguimiento', status: 'Confirmada' }],
  reminders: [{ id: 'demo-cita', appointmentId: 'demo-cita', title: 'Consulta de medicina general', kind: 'Cita', day: '2026-12-05', active: true }],
  grants: [], audit: [], recommendations: [], conversations: [],
};
