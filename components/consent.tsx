'use client';
/* eslint-disable @next/next/no-img-element -- El código QR se genera localmente como data URL. */
import { useEffect, useState, type FormEvent } from 'react';
import QRCode from 'qrcode';
import { Fingerprint, ScanLine, ShieldCheck, Stethoscope } from 'lucide-react';
import { dateKey, patient, professional, type DemoState, type Grant, type RecordItem } from '../lib/data';
import { AuditService, ConsentService, MedicalRecordsService, StellarService } from '../lib/services';
import { changeDemo } from '../lib/use-demo';
import { Badge, Empty } from './ui';
import { Records } from './records';

export function grantLabel(grant: Grant, now: number) {
  if (grant.revoked) return 'Revocado';
  if (!ConsentService.active(grant, now)) return 'Expirado';
  return grant.redeemed ? 'En uso' : 'Pendiente';
}
export function revokeGrant(id: string) {
  changeDemo(state => ({
    ...state, grants: state.grants.map(grant => grant.id === id ? {...grant, revoked: true} : grant),
    audit: [AuditService.event('Permiso revocado', professional.name), ...state.audit],
  }));
}
export function Identity({grants, notify, now}: {now: number; grants: Grant[]; notify: (text: string) => void}) {
  const [scope, setScope] = useState<Grant['scope']>('Resultados');
  const [qr, setQr] = useState<{id: string; url: string}>();
  const [qrError, setQrError] = useState('');
  const grant = grants[0];
  const active = grant && ConsentService.active(grant, now);
  useEffect(() => {
    if (!grant || grant.revoked || grant.redeemed) return;
    let current = true;
    QRCode.toDataURL(grant.id, { width: 200, margin: 2 }).then(url => {
      if (current) setQr({id: grant.id, url});
    }).catch(() => { if (current) setQrError(grant.id); });
    return () => { current = false; };
  }, [grant]);
  const seconds = active ? Math.max(0, Math.ceil((grant.expires - now) / 1000)) : 0;
  function issue() {
    changeDemo(state => ({
      ...state,
      grants: [ConsentService.issue(scope, state.grants), ...state.grants],
      audit: [AuditService.event('Permiso creado', scope + ' · ' + professional.name), ...state.audit],
    }));
    notify('Autorización de demostración creada');
  }
  return <div className="split">
    <section className="id-card stack">
      <div className="row spread"><Fingerprint/><Badge tone="green">Identidad de demostración</Badge></div>
      <h2>Instant Healthy ID</h2>
      <div className="row"><span className="avatar big">{patient.initials}</span><div><h3>{patient.name}</h3><p>{patient.id}</p></div></div>
    </section>
    <section className="card stack">
      <h2>Compartir historial</h2><p>Destinatario autorizado · {professional.name}, {professional.institution}</p>
      {grant && <Badge tone={active ? 'green' : ''}>{grantLabel(grant, now)}</Badge>}
      {active ? <>
        <p>Alcance · {grant.scope}</p>
        <p>Tiempo restante · {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>
        {!grant.redeemed && <>
          {qr?.id === grant.id ? <img className="qr" width="200" height="200" src={qr.url} alt="Código QR con token de demostración"/> : qrError === grant.id ? <p role="alert">QR no disponible. Usa el código numérico.</p> : <div className="skeleton" role="status">Generando QR…</div>}
          <p>Código numérico</p><strong className="code">{grant.code}</strong>
        </>}
        <button className="secondary danger" onClick={() => {revokeGrant(grant.id); notify('Permiso revocado');}}>Revocar permiso</button>
      </> : <>
        <label>Alcance<select value={scope} onChange={e => setScope(e.target.value as Grant['scope'])}><option>Resultados</option><option>Historial completo</option></select></label>
        <button className="primary" onClick={issue}><ScanLine size={18}/> Compartir historial</button>
      </>}
    </section>
  </div>;
}
export function AuditLog({audit}: {audit: DemoState['audit']}) {
  return <section className="card stack"><h2>Historial de operaciones</h2>
    {!audit.length && <Empty>Las operaciones registradas aparecerán aquí.</Empty>}
    {audit.map(event => <div className="line" key={event.id}>
      <strong>{event.action}</strong><p>{event.detail}</p>
      <time dateTime={event.at}>{new Intl.DateTimeFormat('es-PE', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima'}).format(new Date(event.at))}</time>
    </div>)}
  </section>;
}
export function Privacy({demo, notify, now}: {now: number; demo: DemoState; notify: (text: string) => void}) {
  return <div className="stack">
    <section className="card stack"><div className="row"><span className="tile"><ShieldCheck/></span><h2>Instituciones y permisos</h2></div>
    {!demo.grants.length && <Empty>Todavía no has compartido tu historial.</Empty>}
    {demo.grants.map(grant => <div className="line row spread wrap" key={grant.id}>
      <div><strong>{professional.institution}</strong><p>{professional.name} · {grant.scope}</p><Badge>{grantLabel(grant, now)}</Badge></div>
      {ConsentService.active(grant, now) && <button className="secondary danger" onClick={() => {revokeGrant(grant.id); notify('Permiso revocado');}}>Revocar permiso</button>}
    </div>)}</section>
    <section className="card stack"><Badge>{StellarService.mode}</Badge><h2>Integridad documental con Stellar</h2><p>Una futura integración usaría Stellar y Soroban para registrar pruebas criptográficas de integridad. La información médica permanecería cifrada fuera de la blockchain. Esta versión registra únicamente operaciones locales.</p></section>
    <AuditLog audit={demo.audit}/>
  </div>;
}
export function Doctor({demo, items, selected, select, view, notify, now}: {
  now: number; demo: DemoState; items: RecordItem[]; selected: string; select: (id: string) => void;
  view: (item: RecordItem) => void; notify: (message: string) => void;
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const grant = demo.grants.find(item => item.id === selected);
  const active = grant && grant.redeemed && ConsentService.active(grant, now);
  function redeem(event: FormEvent) {
    event.preventDefault();
    changeDemo(state => {
      const found = ConsentService.redeem(state.grants, code.trim());
      if (!found) {
        setError('El código es incorrecto, ya se utilizó o el permiso dejó de estar activo.');
        return state;
      }
      select(found.id);
      setCode('');
      setError('');
      return {...state, grants: state.grants.map(item => item.id === found.id ? {...item, redeemed: true} : item),
        audit: [AuditService.event('Permiso utilizado', professional.name + ' · ' + found.scope), ...state.audit]};
    });
  }
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const body = String(values.get('recommendation')).trim();
    const followUp = String(values.get('followUp'));
    if (!body) return;
    let saved = false;
    changeDemo(state => {
      const permission = state.grants.find(item => item.id === selected);
      if (!permission?.redeemed || !ConsentService.active(permission) || permission.scope !== 'Historial completo') return state;
      const recommendation = { id: 'IND-' + crypto.randomUUID().slice(0, 8), title: 'Recomendación de seguimiento', type: 'Indicación',
        date: dateKey(), institution: professional.institution, author: professional.name,
        body: followUp ? body + '\nPróximo control indicado: ' + followUp : body, version: 1 };
      saved = true;
      return {...state, recommendations: [recommendation, ...state.recommendations],
        preventiveFollowUp: followUp ? {date: followUp, author: professional.name} : state.preventiveFollowUp,
        audit: [AuditService.event('Recomendación registrada', recommendation.id), ...state.audit]};
    });
    if (saved) { form.reset(); notify('Recomendación agregada al historial'); }
    else setError('La autorización ya no permite registrar recomendaciones.');
  }
  return <div className="stack">
    <div className="split">
      <section className="card stack"><span className="tile"><Stethoscope/></span><Badge>Perfil profesional ficticio</Badge><h2>{professional.name}</h2><p>{professional.institution} · {professional.id}</p></section>
      <form className="card stack" onSubmit={redeem}><h2>Validar autorización</h2>
        <label>Código del paciente<input required value={code} onChange={e => setCode(e.target.value)} placeholder="Ingresa el código numérico o token" autoComplete="off" maxLength={64}/></label>
        {error && <p className="danger" role="alert">{error}</p>}
        <button className="primary">Validar código</button>
      </form>
    </div>
    {active ? <>
      <div className="card row spread wrap"><div><h2>Historial autorizado</h2><p>{patient.name} · {grant.scope}</p></div><Badge tone="green">Acceso temporal</Badge></div>
      <Records items={MedicalRecordsService.allowed(items, grant, now)} view={view}/>
      {grant.scope === 'Historial completo' && <form className="card stack" onSubmit={add}>
        <h2>Nueva recomendación ficticia</h2>
        <label>Recomendación<textarea name="recommendation" required maxLength={600}/></label>
        <label>Próximo control preventivo (opcional)<input name="followUp" type="date" min={dateKey(new Date(now))}/></label>
        <button className="primary">Registrar recomendación</button>
      </form>}
    </> : <Empty>{selected ? 'El acceso terminó. Solicita una nueva autorización.' : 'Valida un código para consultar documentos autorizados.'}</Empty>}
    <AuditLog audit={demo.audit}/>
  </div>;
}
