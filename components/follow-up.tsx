'use client';
import { useState, type FormEvent } from 'react';
import { Activity, Bell, Plus, Ruler, Weight, CalendarDays } from 'lucide-react';
import { dateKey, dateLabel, type DemoState, type Reminder } from '../lib/data';
import { Badge, Empty } from './ui';

const reviews = [{ date: '2026-11-14', weight: '62 kg', height: '165 cm', next: 'Marzo de 2027' },
  { date: '2026-05-11', weight: '61,5 kg', height: '165 cm', next: 'Noviembre de 2026' }];
export function Controls({schedule, followUp}: {schedule: () => void; followUp?: DemoState['preventiveFollowUp']}) {
  const latest = reviews[0];
  return <div className="stack">
    <section className="card stack"><div className="row spread wrap"><div><h2>Última revisión</h2><p>{dateLabel(latest.date, true)}</p></div><Badge>Mediciones ficticias</Badge></div>
      <div className="metrics">
        <div><Ruler/><strong>{latest.height}</strong><p>Talla registrada</p></div>
        <div><Weight/><strong>{latest.weight}</strong><p>Peso registrado</p></div>
        <div><CalendarDays/><strong>{followUp ? dateLabel(followUp.date, true) : latest.next}</strong><p>{followUp ? 'Control indicado por ' + followUp.author : 'Fecha indicada por la profesional'}</p></div>
      </div>
      <button className="primary" onClick={schedule}>Solicitar nueva consulta</button>
    </section>
    <section className="card stack"><div className="row"><span className="tile"><Activity/></span><h2>Historial de revisiones</h2></div>
      {reviews.map(item => <div className="line" key={item.date}><strong>{dateLabel(item.date, true)}</strong><p>{item.height} · {item.weight}</p><p>Próximo control registrado · {item.next}</p></div>)}
    </section>
  </div>;
}

const kinds = ['Cita', 'Revisión', 'Indicación prescrita', 'Examen pendiente', 'Seguimiento de tratamiento'];
export function Reminders({items, save, remove}: {items: Reminder[]; save: (item: Reminder) => void; remove: (id: string) => void}) {
  const [editing, setEditing] = useState<Reminder>();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const title = String(values.get('title')).trim();
    if (!title) return;
    save({id: editing?.id ?? crypto.randomUUID(), active: editing?.active ?? true,
      title, day: String(values.get('day')), kind: String(values.get('kind'))});
    setEditing(undefined);
    event.currentTarget.reset();
  }
  return <div className="split">
    <section className="card stack"><h2>Mis recordatorios</h2>
      {!items.length && <Empty>Agrega un recordatorio para verlo aquí.</Empty>}
      {items.map(item => <div key={item.id} className="line stack">
        <div className="row"><span className="tile"><Bell size={18}/></span><div><strong>{item.title}</strong><p>{item.kind} · {dateLabel(item.day)}</p></div></div>
        <div className="row wrap"><button className="secondary" aria-pressed={item.active} onClick={() => save({...item, active: !item.active})}>{item.active ? 'Desactivar' : 'Activar'}</button>
        {!item.appointmentId && <button className="text-button" onClick={() => setEditing(item)}>Editar</button>}
        <button className="text-button danger" onClick={() => {remove(item.id); if (editing?.id === item.id) setEditing(undefined);}}>Eliminar</button></div>
      </div>)}
    </section>
    <form key={editing?.id ?? 'new'} className="card stack" onSubmit={submit}>
      <h2>{editing ? 'Editar recordatorio' : 'Nuevo recordatorio'}</h2>
      <label>Nombre<input name="title" required maxLength={100} defaultValue={editing?.title}/></label>
      <label>Tipo<select name="kind" defaultValue={editing?.kind}>{kinds.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Fecha<input name="day" type="date" required defaultValue={editing?.day ?? dateKey()}/></label>
      <div className="row wrap"><button className="primary"><Plus size={18}/> Guardar recordatorio</button>
      {editing && <button type="button" className="secondary" onClick={() => setEditing(undefined)}>Cancelar edición</button>}</div>
    </form>
  </div>;
}
