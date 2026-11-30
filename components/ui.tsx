'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { Activity, X, Cross, HeartPulse } from 'lucide-react';

export function Brand() {
  return <div className="brand"><span className="brand-icon"><Activity size={21}/></span>Instant<span>Healthy</span></div>;
}
export function Badge({ children, tone = '' }: {children: ReactNode; tone?: string}) {
  return <span className={'badge ' + tone}>{children}</span>;
}
export function Empty({ children }: {children: ReactNode}) {
  return <div className="empty"><Activity size={25}/><p>{children}</p></div>;
}
export function Illustration({ small = false }: {small?: boolean}) {
  return <div className={'illustration ' + (small ? 'small' : '')} aria-hidden="true">
    <div className="orb"/><div className="float-card plus"><Cross/></div>
    <div className="float-card heart"><HeartPulse/></div>
    <div className="art-card"><small>INSTANT HEALTHY</small><Activity/><span/><span/></div>
    <div className="art-dot"/>
  </div>;
}
export function Modal({ title, close, children }: {title: string; close: () => void; children: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={event => {event.preventDefault(); close();}}>
    <div className="row spread"><h2 id="dialog-title">{title}</h2><button className="icon-button" onClick={close} aria-label="Cerrar"><X/></button></div>
    {children}
  </dialog>;
}
