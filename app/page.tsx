'use client';
import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowUpRight, Bell, CalendarDays, ChevronRight, ClipboardList, FileText, Fingerprint, HeartPulse, House, LogOut, Menu, ShieldCheck, Sparkles, Stethoscope, UserRound } from 'lucide-react';
import { Appointments } from '../components/appointments';
import { Chat } from '../components/chat';
import { Doctor, Identity, Privacy } from '../components/consent';
import { Controls, Reminders } from '../components/follow-up';
import { Records } from '../components/records';
import { Badge, Brand, Empty, Illustration, Modal } from '../components/ui';
import { dateKey, dateLabel, patient, records, type Appointment, type RecordItem, type Reminder } from '../lib/data';
import { AppointmentService, AuditService, MedicalRecordsService } from '../lib/services';
import { changeDemo, useDemo } from '../lib/use-demo';

const nav = {
  home: { title: 'Inicio', icon: House, description: 'Tu espacio de salud' },
  ai: { title: 'Instant AI', icon: Sparkles, description: 'Prepara tu próxima consulta' },
  identity: { title: 'Mi identidad médica', icon: Fingerprint, description: 'Identifícate y comparte tu historial' },
  appointments: { title: 'Mis citas', icon: CalendarDays, description: 'Solicita y gestiona tus consultas' },
  results: { title: 'Mis resultados', icon: FileText, description: 'Consulta y descarga tus documentos' },
  history: { title: 'Historial médico', icon: ClipboardList, description: 'Revisa tu línea de tiempo clínica' },
  controls: { title: 'Mis controles', icon: HeartPulse, description: 'Consulta tus revisiones preventivas' },
  reminders: { title: 'Mis recordatorios', icon: Bell, description: 'Organiza tus próximas actividades' },
  privacy: { title: 'Privacidad y seguridad', icon: ShieldCheck, description: 'Gestiona quién puede acceder a tu historial' },
} as const;
type Section = keyof typeof nav;
type Role = 'patient' | 'doctor';
const sections = Object.keys(nav) as Section[];
const mobile: Section[] = ['home', 'appointments', 'results', 'ai'];
const services: Section[] = ['identity', 'appointments', 'results', 'history', 'controls', 'reminders'];

export default function Page() {
  const [role, setRole] = useState<Role>();
  const [section, setSection] = useState<Section>('home');
  const [menu, setMenu] = useState(false);
  const [draft, setDraft] = useState('');
  const [grantId, setGrantId] = useState('');
  const [document, setDocument] = useState<RecordItem>();
  const [cancelId, setCancelId] = useState('');
  const [notifications, setNotifications] = useState(false);
  const [toast, setToast] = useState<{text: string}>();
  const [now, setNow] = useState(() => Date.now());
  const content = useRef<HTMLElement>(null);
  const focusOnTransition = useRef(false);
  const demo = useDemo();
  const items = MedicalRecordsService.all(demo.recommendations);
  const next = AppointmentService.upcoming(demo.appointments, now)[0];
  const permission = demo.grants.find(item => item.id === grantId);
  const doctorDocument = permission && document && MedicalRecordsService.allowed([document], permission, now).length > 0;
  const visibleDocument = role === 'patient' || doctorDocument ? document : undefined;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!role) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [role]);
  useEffect(() => {
    if (focusOnTransition.current) {
      content.current?.focus();
      focusOnTransition.current = false;
    }
  }, [role, section]);
  function notify(text: string) { setToast({text}); }
  function go(destination: Section) {
    setMenu(false);
    if (section === destination) { content.current?.focus(); return; }
    focusOnTransition.current = true;
    setSection(destination);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function enter(nextRole?: Role) {
    focusOnTransition.current = true;
    setNow(Date.now());
    setRole(nextRole);
    setSection('home');
    setMenu(false);
    setDocument(undefined);
    setCancelId('');
    setNotifications(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function view(item: RecordItem) {
    if (role === 'doctor') {
      let allowed = false;
      changeDemo(state => {
        const permission = state.grants.find(grant => grant.id === grantId);
        if (!permission || !MedicalRecordsService.allowed([item], permission).length) return state;
        allowed = true;
        return {...state, audit: [AuditService.event('Documento consultado', item.title + ' · ' + item.id), ...state.audit]};
      });
      if (!allowed) { notify('La autorización ya no permite consultar el documento'); return; }
    }
    setDocument(item);
  }
  function create(item: Appointment) {
    let saved = false;
    changeDemo(state => {
      if (new Date(item.day + 'T' + item.time + ':00-05:00').getTime() <= Date.now()) return state;
      if (state.appointments.some(existing => existing.institution === item.institution && existing.day === item.day && existing.time === item.time && existing.status !== 'Cancelada')) return state;
      saved = true;
      return {...state, appointments: [item, ...state.appointments], reminders: [
        {id: item.id, appointmentId: item.id, title: 'Consulta · ' + item.specialty, kind: 'Cita', day: item.day, active: true},
        ...state.reminders,
      ]};
    });
    notify(saved ? 'Solicitud de cita registrada' : 'Ese horario ya se ocupó. Elige otro.');
  }
  function cancel() {
    changeDemo(state => ({...state, appointments: state.appointments.map(item => item.id === cancelId ? {...item, status: 'Cancelada'} : item),
      reminders: state.reminders.filter(item => item.appointmentId !== cancelId)}));
    setCancelId('');
    notify('Cita cancelada');
  }
  function saveReminder(item: Reminder) {
    changeDemo(state => ({...state, reminders: state.reminders.some(r => r.id === item.id)
      ? state.reminders.map(r => r.id === item.id ? item : r) : [item, ...state.reminders]}));
    notify('Recordatorio actualizado');
  }
  function navigation(destination: Section, compact = false) {
    const item = nav[destination];
    return <button key={destination} className={'nav-link ' + (section === destination ? 'current' : '')} aria-current={section === destination ? 'page' : undefined} onClick={() => go(destination)}>
      <item.icon size={20}/><span>{compact ? ({appointments: 'Citas', results: 'Resultados'} as Partial<Record<Section, string>>)[destination] ?? item.title : item.title}</span>
    </button>;
  }
  if (!role) return <div className="welcome">
    <header className="welcome-header"><Brand/><Badge>Modo demostración</Badge></header>
    <main ref={content} tabIndex={-1} className="welcome-grid">
      <div className="welcome-copy">
        <div className="eyebrow"><Activity size={16}/> PORTAL DE SALUD DIGITAL</div>
        <h1>Menos trámites.<br/><em>Más salud.</em></h1>
        <p>Gestiona tus citas, resultados e identidad médica desde un solo lugar. Tú decides con quién compartir tu historial.</p>
        <div className="welcome-actions">
          <button className="primary" onClick={() => enter('patient')}><UserRound size={20}/> Soy paciente</button>
          <button className="secondary" onClick={() => enter('doctor')}><Stethoscope size={20}/> Soy profesional de salud</button>
        </div>
        <p className="fine"><ShieldCheck size={17}/> Entorno de demostración con datos ficticios.</p>
      </div>
      <div className="welcome-art"><Illustration/><div className="art-caption"><span className="tile"><ShieldCheck size={21}/></span><div><strong>Tu historial, bajo tu control</strong><p>Permisos temporales y revocables</p></div></div></div>
    </main>
    <footer className="welcome-footer">Instant Healthy <span>Salud digital centrada en las personas</span></footer>
  </div>;
  return <div className="shell">
    <a className="skip" href="#main">Ir al contenido</a>
    <aside className="sidebar">
      <Brand/>
      <p className="nav-label">{role === 'patient' ? 'PORTAL DEL PACIENTE' : 'PORTAL PROFESIONAL'}</p>
      <nav aria-label="Navegación principal">{role === 'patient' ? sections.map(key => navigation(key)) : navigation('home')}</nav>
      <div className="sidebar-footer"><Badge>Modo demostración</Badge><button className="nav-link" onClick={() => enter()}><LogOut size={19}/> Cambiar de perfil</button></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="mobile-brand"><Brand/></div>
        <div className="desktop-path">Portal {role === 'patient' ? 'del paciente' : 'profesional'} <ChevronRight size={16}/> <strong>{role === 'patient' ? nav[section].title : 'Inicio'}</strong></div>
        <div className="row">
          {role === 'patient' && <button className="icon-button" onClick={() => setNotifications(true)} aria-label="Notificaciones"><Bell size={20}/></button>}
          <span className="avatar" aria-label={role === 'patient' ? patient.name : 'Dra. Lucía Ramos'}>{role === 'patient' ? patient.initials : 'LR'}</span>
          {role === 'doctor' && <button className="icon-button mobile-brand" onClick={() => enter()} aria-label="Cambiar de perfil"><LogOut size={19}/></button>}
        </div>
      </header>
      <main id="main" ref={content} tabIndex={-1} className="main" key={role + section}>
        <div className="page-heading">
          <p className="eyebrow">{role === 'patient' && section === 'home' ? dateLabel(dateKey(new Date(now)), true) : 'INSTANT HEALTHY'}</p>
          <h1>{role === 'doctor' ? 'Portal profesional' : section === 'home' ? 'Hola, Valeria' : nav[section].title}</h1>
          <p>{role === 'doctor' ? 'Modo demostración · Identidad y permisos simulados' : section === 'home' ? 'Aquí tienes un resumen de tu salud.' : nav[section].description}</p>
        </div>
        {role === 'doctor' ? <Doctor now={now} demo={demo} items={items} selected={grantId} select={setGrantId} view={view} notify={notify}/> : <>
          {section === 'home' && <div className="dashboard">
            <section className="ai-hero"><div className="stack"><span className="hero-label"><Sparkles size={18}/> Instant AI</span><h2>Una consulta empieza<br className="desktop-break"/> con una conversación.</h2><p>Organiza tus dudas, encuentra tus resultados o solicita una cita.</p><button className="primary" onClick={() => go('ai')}>Iniciar conversación <ArrowUpRight size={17}/></button></div><Illustration small/></section>
            <div className="summary">
              <section className="card stack"><div className="row"><span className="tile"><CalendarDays size={20}/></span><h2>Próxima cita</h2></div>
                {next ? <><strong>{next.specialty}</strong><p>{dateLabel(next.day)} · {next.time} · {next.institution}</p><Badge tone="green">{next.status}</Badge></> : <p>Por ahora no tienes citas próximas.</p>}
                <button className="text-button" onClick={() => go('appointments')}>{next ? 'Ver mis citas' : 'Solicitar una cita'} <ChevronRight size={16}/></button>
              </section>
              <section className="card stack"><div className="row"><span className="tile mint"><FileText size={20}/></span><h2>Resultados recientes</h2></div>
                {records.filter(item => item.result).slice(0, 2).map(item => <button key={item.id} className="mini-result row spread" onClick={() => view(item)}><span><strong>{item.title}</strong><small>{dateLabel(item.date)}</small></span><ChevronRight size={17}/></button>)}
                <button className="text-button" onClick={() => go('results')}>Ver todos los resultados <ChevronRight size={16}/></button>
              </section>
            </div>
            <section className="stack"><div><h2>Mis servicios</h2><p>Accede a los servicios de tu portal.</p></div>
              <div className="services">{services.map(key => { const item = nav[key]; return <button className="card service" key={key} onClick={() => go(key)}><span className="tile"><item.icon size={22}/></span><span><strong>{item.title}</strong><small>{item.description}</small></span><ChevronRight size={17}/></button>; })}</div>
            </section>
          </div>}
          {section === 'ai' && <Chat conversations={demo.conversations} draft={draft} setDraft={setDraft} appointment={() => go('appointments')} results={() => go('results')}/>}
          {section === 'identity' && <Identity now={now} grants={demo.grants} notify={notify}/>}
          {section === 'appointments' && <Appointments now={now} items={demo.appointments} create={create} cancel={setCancelId}/>}
          {section === 'results' && <Records items={items} results view={view} ask={text => {setDraft(text); go('ai');}}/>}
          {section === 'history' && <Records items={items} view={view}/>}
          {section === 'controls' && <Controls followUp={demo.preventiveFollowUp} schedule={() => go('appointments')}/>}
          {section === 'reminders' && <Reminders items={demo.reminders} save={saveReminder} remove={id => {
            changeDemo(state => ({...state, reminders: state.reminders.filter(item => item.id !== id)})); notify('Recordatorio eliminado');
          }}/>}
          {section === 'privacy' && <Privacy now={now} demo={demo} notify={notify}/>}
        </>}
      </main>
    </div>
    {role === 'patient' && <nav className="bottom-nav" aria-label="Navegación móvil">
      {mobile.map(key => navigation(key, true))}
      <button className="nav-link" onClick={() => setMenu(true)} aria-expanded={menu}><Menu size={20}/>Más</button>
    </nav>}
    {menu && <Modal title="Más servicios" close={() => setMenu(false)}><nav className="stack" aria-label="Más servicios">{sections.filter(key => !mobile.includes(key)).map(key => navigation(key))}<button className="nav-link" onClick={() => enter()}><LogOut size={18}/> Cambiar de perfil</button></nav></Modal>}
    {visibleDocument && <Modal title={visibleDocument.title} close={() => setDocument(undefined)}><div className="stack"><Badge>Documento ficticio</Badge><p>{visibleDocument.institution} · {visibleDocument.author}</p><p>{visibleDocument.id} · Versión {visibleDocument.version} · {dateLabel(visibleDocument.date, true)}</p><p className="notice">{visibleDocument.body}</p></div></Modal>}
    {document && role === 'doctor' && !doctorDocument && <Modal title="Acceso finalizado" close={() => setDocument(undefined)}><p>La autorización expiró o fue revocada.</p></Modal>}
    {cancelId && <Modal title="Cancelar cita" close={() => setCancelId('')}><p>Esta acción liberará el horario y eliminará el recordatorio asociado.</p><div className="row wrap modal-actions"><button className="secondary" onClick={() => setCancelId('')}>Conservar cita</button><button className="primary destructive" onClick={cancel}>Confirmar cancelación</button></div></Modal>}
    {notifications && <Modal title="Notificaciones" close={() => setNotifications(false)}>
      {demo.reminders.some(item => item.active) ? <div className="stack">{demo.reminders.filter(item => item.active).map(item => <div className="line" key={item.id}><strong>{item.title}</strong><p>{dateLabel(item.day)}</p></div>)}<button className="secondary" onClick={() => {setNotifications(false); go('reminders');}}>Gestionar recordatorios</button></div> : <Empty>No tienes notificaciones pendientes.</Empty>}
    </Modal>}
    <div className="toast-region" role="status">{toast && <div className="toast">{toast.text}</div>}</div>
  </div>;
}
