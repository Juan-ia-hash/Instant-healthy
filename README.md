# Instant Healthy

**Menos trámites. Más salud.**

Instant Healthy reúne solicitudes de citas, documentos clínicos y autorizaciones en un portal de salud. El MVP presenta dos perfiles ficticios para demostrar cómo un paciente puede gestionar su información y compartir temporalmente documentos con un profesional.

## Ejecutar localmente

Requiere Node.js 20.9 o superior y npm.

```bash
npm ci
npm run dev
```

Abre [localhost:3000](http://localhost:3000). Para verificar el proyecto:

```bash
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
npm run e2e
```

En Windows, puedes ejecutar las pruebas con Edge instalado estableciendo `$env:PLAYWRIGHT_CHANNEL = 'msedge'` en PowerShell.

## Qué puedes probar

- **Paciente** — Panel con próxima cita, resultados y notificaciones. Solicitudes de cita, cancelaciones, filtros, descargas de documentos ficticios en texto, historial, controles preventivos y recordatorios locales.
- **Instant AI** — Conversaciones guardadas, sugerencias, avisos de urgencia y acceso a citas o resultados. Las respuestas son reglas simuladas.
- **Identidad y privacidad** — QR con token opaco, código numérico, cinco minutos de vigencia, alcance, revocación y registro de operaciones.
- **Profesional** — Introduce manualmente el código numérico o el token del QR para ver documentos autorizados. El alcance «Historial completo» permite registrar una recomendación visible para el paciente. Revocar el permiso pone fin a las consultas posteriores.

Para demostrar ambos perfiles, entra como paciente, genera el código con el alcance «Historial completo», usa «Cambiar de perfil» y canjéalo como profesional. Vuelve al perfil del paciente para encontrar la recomendación en el historial o revocar el permiso en Privacidad y seguridad.

## Arquitectura

- `app/` — Next.js App Router, React, TypeScript, CSS con variables y Plus Jakarta Sans alojada localmente mediante Fontsource.
- `components/` — Módulos del portal, controles reutilizables, iconos Lucide y QR generados con QRCode.
- `lib/data.ts` y `lib/use-demo.ts` — Tipos, datos ficticios y estado local compartido por los dos perfiles.
- `lib/services.ts` — Identidad, consentimiento, registros, verificación, auditoría, citas, asistente, Stellar y cálculo de raíces Merkle.
- `tests/` — Playwright para el flujo entre perfiles y la navegación móvil.

Las citas, los recordatorios, el QR y los controles de acceso funcionan dentro de la simulación. Los informes, identidades, horarios y estados de verificación son ficticios. Las notificaciones se muestran dentro del portal. El almacenamiento del navegador sirve para una demostración local y cualquier persona con acceso a ese navegador puede modificarlo. Usa exclusivamente datos ficticios.

## Stellar, Soroban y hoja de ruta

1. Crear un backend con autenticación para pacientes y emisores acreditados. Generar tokens temporales de un solo uso, validar destinatario y alcance en el servidor y aplicar revocación y registro de auditoría a cada operación.
2. Guardar documentos clínicos cifrados fuera de la cadena. Incorporar versiones inmutables con referencias a las versiones anteriores y preparar el intercambio de recursos HL7 FHIR.
3. Probar en Stellar Testnet un contrato Soroban para anclar raíces Merkle de evidencias. Las pruebas de inclusión y el material necesario para verificarlas se gestionarían fuera de la cadena con acceso controlado. En la cadena pública se publicarían únicamente compromisos criptográficos auditados, evitando datos e identificadores personales y asociaciones médicas.
4. Integrar agendas hospitalarias y un proveedor de IA con supervisión clínica, gestión de incidentes y evaluación de privacidad y seguridad.

El portal indica «Modo demostración». Actualmente toda la actividad se conserva en el navegador y las verificaciones se etiquetan como simuladas.

[Documentación de Stellar](https://developers.stellar.org/docs) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
