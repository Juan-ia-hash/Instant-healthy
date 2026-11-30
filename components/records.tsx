'use client';
import { useState } from 'react';
import { Download, FileText, Sparkles, Eye } from 'lucide-react';
import { dateLabel, type RecordItem } from '../lib/data';
import { VerificationService } from '../lib/services';
import { Badge, Empty } from './ui';

export function downloadRecord(item: RecordItem) {
  const file = new Blob([`INSTANT HEALTHY — DOCUMENTO FICTICIO\n${item.title}\n${item.id} · Versión ${item.version}\n${item.institution} · ${item.author}\n${dateLabel(item.date, true)}\n\n${item.body}\n`], {type: 'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = item.id + '-demo.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Records({items, results = false, view, ask}: {
  items: RecordItem[]; results?: boolean; view: (item: RecordItem) => void; ask?: (text: string) => void;
}) {
  const [issuer, setIssuer] = useState('');
  const [type, setType] = useState('');
  const [date, setDate] = useState('');
  const source = results ? items.filter(item => item.result) : items;
  const visible = source.filter(item => (!issuer || issuer === item.institution) && (!type || type === item.type) && item.date.startsWith(date));
  return <div className="stack">
    {results && <div className="card filters">
      <label>Institución<select value={issuer} onChange={e => setIssuer(e.target.value)}><option value="">Todas</option>{[...new Set(source.map(x => x.institution))].map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Tipo de documento<select value={type} onChange={e => setType(e.target.value)}><option value="">Todos</option>{[...new Set(source.map(x => x.type))].map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Mes de emisión<input type="month" value={date} onChange={e => setDate(e.target.value)}/></label>
      <button className="secondary" onClick={() => { setIssuer(''); setType(''); setDate(''); }}>Limpiar filtros</button>
    </div>}
    {!visible.length && <Empty>No hay documentos para mostrar.</Empty>}
    <div className={results ? 'document-grid' : 'timeline'}>{visible.map(item => <article className="card stack record" key={item.id}>
      <div className="row spread wrap"><span className="tile"><FileText size={22}/></span><Badge>{item.type}</Badge></div>
      <h2>{item.title}</h2><p>{item.institution} · {item.author}</p>
      <p>{dateLabel(item.date, true)} · {item.id} · Versión {item.version}</p>
      {results && <div className="row wrap"><Badge tone="green">Disponible</Badge><Badge>{VerificationService.label}</Badge></div>}
      <div className="row wrap"><button className="secondary" onClick={() => view(item)}><Eye size={16}/> Visualizar</button>
      {results && <button className="secondary" onClick={() => downloadRecord(item)}><Download size={16}/> Descargar</button>}
      {ask && <button className="text-button" onClick={() => ask('Quiero entender mis resultados: ' + item.title)}><Sparkles size={16}/> Consultar con Instant AI</button>}</div>
    </article>)}</div>
  </div>;
}
