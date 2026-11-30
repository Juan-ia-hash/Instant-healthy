'use client';
import { useSyncExternalStore } from 'react';
import { initialState, type DemoState } from './data';

const key = 'instant-healthy-demo-v1';
const eventName = 'instant-healthy-update';
let last: string | null | undefined;
let snapshot = initialState;
let memoryOnly = false;

function read() {
  if (memoryOnly) return snapshot;
  try {
    const raw = localStorage.getItem(key);
    if (last !== raw) {
      snapshot = raw ? { ...initialState, ...JSON.parse(raw) } : initialState;
      last = raw;
    }
  } catch { /* El estado en memoria sigue disponible. */ }
  return snapshot;
}
function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(eventName, callback);
  };
}
export function changeDemo(update: (state: DemoState) => DemoState) {
  const next = update(read());
  snapshot = next;
  try {
    last = JSON.stringify(next);
    localStorage.setItem(key, last);
  } catch { memoryOnly = true; }
  window.dispatchEvent(new Event(eventName));
}
export const useDemo = () => useSyncExternalStore(subscribe, read, () => initialState);
