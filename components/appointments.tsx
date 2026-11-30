'use client';
import { useState, type FormEvent } from 'react';
import { CalendarDays } from 'lucide-react';
import { dateKey, dateLabel, institutions, specialties, slots, type Appointment } from '../lib/data';
import { Badge, Empty } from './ui';

export function Appointments({items, create, cancel, now}: {
  now: number; items: Appointment[]; create: (item: Appointment) => void; cancel: (id: string) => void;
}) {
  const [institution, setInstitution] = useState(institutions[0]);
  const [day, setDay] = useState(() => dateKey(new Date(now)));
  const [time, setTime] = useState('');
  const available = slots.filter(slot => new Date(day + 'T' + slot + ':00-05:00').getTime() > now
    && !items.some(item => item.day === day && item.time === slot && item.institution === institution && item.status !== 'Cancelada'));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available.includes(time)) return;
    const values = new FormData(event.currentTarget);
    const reason = String(values.get('reason')).trim();
    if (!reason) return;
    create({ id: crypto.randomUUID(), institution, specialty: String(values.get('specialty')), day, time, reason, status: 'Solicitada' });
    setTime('');
    event.currentTarget.reset();
  }
  return <div className="split">
    <form className="card stack" onSubmit={submit}>
      <h2>Solicita una cita</h2><p>Selecciona una institución y un horario de demostración.</p>
      <label>Institución<select value={institution} onChange={e => {setInstitution(e.target.value); setTime('');}}>{institutions.map(name => <option key={name}>{name}</option>)}</select></label>
      <label>Especialidad<select name="specialty">{specialties.map(name => <option key={name}>{name}</option>)}</select></label>
      <label>Fecha<input type="date" min={dateKey(new Date(now))} required value={day} onChange={e => {setDay(e.target.value); setTime('');}}/></label>
      <fieldset><legend>Horarios disponibles</legend><div className="row wrap">{available.map(slot => <button key={slot} type="button" className={'chip ' + (time === slot ? 'selected' : '')} aria-pressed={time === slot} onClick={() => setTime(slot)}>{slot}</button>)}</div>{!available.length && <p>Elige otro día para ver más horarios.</p>}</fieldset>
      <label>Motivo de consulta<textarea name="reason" required maxLength={300} placeholder="Ej. Revisión de seguimiento"/></label>
      <button className="primary" disabled={!time}>Confirmar solicitud</button>
    </form>
    <section className="card stack"><h2>Mis citas e historial</h2>
      {!items.length && <Empty>Tus solicitudes aparecerán aquí.</Empty>}
      {items.map(item => <article className="line" key={item.id}>
        <div className="row"><span className="tile"><CalendarDays size={19}/></span><div><strong>{item.specialty}</strong><p>{item.institution}</p></div></div>
        <p>{dateLabel(item.day)} · {item.time}</p>
        <div className="row spread wrap"><Badge tone={item.status === 'Cancelada' ? 'red' : 'green'}>{item.status}</Badge>
        {item.status !== 'Cancelada' && new Date(item.day + 'T' + item.time + ':00-05:00').getTime() > now
          && <button className="text-button danger" onClick={() => cancel(item.id)}>Cancelar cita</button>}</div>
      </article>)}
    </section>
  </div>;
}
