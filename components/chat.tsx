'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send, Sparkles, Plus } from 'lucide-react';
import { type Conversation } from '../lib/data';
import { AIService } from '../lib/services';
import { changeDemo } from '../lib/use-demo';

const suggestions = ['Quiero solicitar una consulta', 'Tengo una molestia', 'Quiero entender mis resultados', 'Necesito un control preventivo', 'Quiero consultar mis indicaciones médicas'];
export function Chat({ conversations, appointment, results, draft, setDraft }: {
  conversations: Conversation[]; appointment: () => void; results: () => void; draft: string; setDraft: (text: string) => void;
}) {
  const [conversation, setConversation] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const log = useRef<HTMLDivElement>(null);
  const messages = conversations.find(item => item.id === conversation)?.messages ?? [];
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [conversation, messages.length, pending]);
  async function send(raw: string) {
    const body = raw.trim();
    if (!body || busy.current) return;
    const id = conversation || crypto.randomUUID();
    busy.current = true;
    setConversation(id);
    setDraft('');
    setPending(true);
    setError('');
    changeDemo(state => {
      const thread = state.conversations.find(item => item.id === id) ?? {id, messages: []};
      return {...state, conversations: [{...thread, messages: [...thread.messages, {role: 'patient', body}]},
        ...state.conversations.filter(item => item.id !== id)]};
    });
    try {
      const message = await AIService.reply(body);
      changeDemo(state => ({...state, conversations: state.conversations.map(item => item.id === id
        ? {...item, messages: [...item.messages, message]} : item)}));
    } catch {
      setError('No se pudo generar la respuesta. Puedes volver a enviar tu consulta.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return <div className="chat-layout">
    <aside className="card stack"><h2>Conversaciones</h2><button className="secondary" disabled={pending} onClick={() => {setConversation(''); setDraft(''); setError('');}}><Plus size={18}/> Nueva conversación</button>
      {conversations.map(item => <button className={'thread ' + (conversation === item.id ? 'selected' : '')} disabled={pending} aria-pressed={conversation === item.id} key={item.id} onClick={() => {setConversation(item.id); setError('');}}>{item.messages[0]?.body}</button>)}
    </aside>
    <section className="card stack chat">
      <div className="row"><span className="tile"><Sparkles/></span><div><h2>Instant AI</h2><p>Asistente simulado para preparar consultas y navegar por tu portal.</p></div></div>
      <div className="notice">Para problemas de salud, busca evaluación profesional. Si crees que hay una emergencia, contacta a los servicios de emergencia de tu localidad.</div>
      <div ref={log} role="log" aria-label="Mensajes" className="messages" tabIndex={0}>
        <div className="bubble">Hola, soy Instant AI. Puedo ayudarte a organizar una consulta o encontrar tus documentos de ejemplo.</div>
        {messages.map((item, index) => <div key={index} className={'bubble ' + item.role}><p>{item.body}</p>
          {(item.appointment || item.results) && <div className="row wrap">{item.appointment && <button className="secondary" onClick={appointment}>Solicitar cita</button>}{item.results && <button className="secondary" onClick={results}>Ver resultados</button>}</div>}
        </div>)}
        {pending && <div className="bubble loading" role="status">Preparando respuesta…</div>}
      </div>
      {!messages.length && <div className="row wrap">{suggestions.map(item => <button className="chip" disabled={pending} key={item} onClick={() => void send(item)}>{item}</button>)}</div>}
      {error && <p role="alert" className="danger">{error}</p>}
      <form className="row composer" onSubmit={(event: FormEvent) => {event.preventDefault(); void send(draft);}}>
        <input aria-label="Mensaje para Instant AI" placeholder="Escribe una consulta de ejemplo…" value={draft} onChange={e => setDraft(e.target.value)} maxLength={600} required/>
        <button className="primary" aria-label="Enviar mensaje" disabled={pending || !draft.trim()}><Send size={19}/></button>
      </form>
    </section>
  </div>;
}
