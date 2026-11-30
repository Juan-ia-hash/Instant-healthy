import { professional, records, type Appointment, type Grant, type RecordItem, type Message } from './data';

export const IdentityService = { professional };
export const ConsentService = {
  issue(scope: Grant['scope'], existing: Grant[]): Grant {
    let code: string;
    do {
      code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
    } while (existing.some(grant => grant.code === code && ConsentService.active(grant)));
    return { id: crypto.randomUUID(), code, scope, recipientId: professional.id, expires: Date.now() + 300_000 };
  },
  active: (grant: Grant, now = Date.now()) => !grant.revoked && grant.expires > now && grant.recipientId === professional.id,
  redeem(grants: Grant[], code: string) {
    return grants.find(grant => !grant.redeemed && ConsentService.active(grant)
      && (grant.code === code || grant.id === code));
  },
};
export const MedicalRecordsService = {
  all: (recommendations: RecordItem[]) => [...recommendations, ...records].sort((a, b) => b.date.localeCompare(a.date)),
  allowed: (items: RecordItem[], grant: Grant, now = Date.now()) => ConsentService.active(grant, now) && grant.redeemed
    ? items.filter(item => grant.scope === 'Historial completo' || item.result) : [],
};
export const VerificationService = { label: 'Verificación simulada' };
export const AuditService = {
  event: (action: string, detail: string) => ({ id: crypto.randomUUID(), at: new Date().toISOString(), action, detail }),
};
export const AppointmentService = {
  upcoming: (items: Appointment[], now: number) => items.filter(item => item.status !== 'Cancelada' && new Date(item.day + 'T' + item.time + ':00-05:00').getTime() > now)
    .sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time)),
};
export interface AssistantProvider { reply(input: string): Promise<Message> }
export const AIService: AssistantProvider = {
  async reply(input) {
    await new Promise(resolve => setTimeout(resolve, 480));
    const normalized = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const response = (body: string, actions?: Partial<Message>): Message => ({ role: 'assistant', body, ...actions });
    if (/dolor de pecho|no puedo respirar|dificultad para respirar|desmay|sangrado abundante|inconscien|emergencia/.test(normalized)) {
      return response('Si esto está ocurriendo ahora, comunícate de inmediato con emergencias de tu localidad. Pide ayuda a una persona cercana y evita esperar una respuesta por este chat.');
    }
    if (/resultado|examen/.test(normalized)) return response('Puedes revisar el documento original y anotar qué términos o valores quieres consultar con tu profesional.', { results: true, appointment: true });
    if (/cita|consulta|control/.test(normalized)) return response('Puedes elegir la institución, la especialidad y el horario en el formulario de citas.', { appointment: true });
    if (/indicacion|tratamiento|dosis/.test(normalized)) return response('Consulta la indicación registrada en tu historial. Si tienes dudas sobre cómo seguirla, solicita una revisión de tu profesional.', { appointment: true });
    return response('Para preparar una consulta puedes anotar cuándo empezó la molestia y cómo ha cambiado. Un profesional puede evaluar lo que está ocurriendo. Si crees que hay una emergencia, llama a los servicios de emergencia de tu localidad.', { appointment: true });
  },
};
export const StellarService = { mode: 'Modo demostración', network: 'Stellar Testnet' } as const;
export const MerkleService = {
  async root(leaves: Uint8Array<ArrayBuffer>[]): Promise<Uint8Array<ArrayBuffer> | undefined> {
    const hash = async (bytes: Uint8Array<ArrayBuffer>) => new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const prefixed = (prefix: number, ...parts: Uint8Array<ArrayBuffer>[]) =>
      Uint8Array.from([prefix, ...parts.flatMap(part => Array.from(part))]);
    let level = await Promise.all(leaves.map(leaf => hash(prefixed(0, leaf))));
    while (level.length > 1) {
      const pairs = level.filter((_, index) => index % 2 === 0);
      level = await Promise.all(pairs.map((left, index) => hash(prefixed(1, left, level[index * 2 + 1] ?? left))));
    }
    return level[0];
  },
};
