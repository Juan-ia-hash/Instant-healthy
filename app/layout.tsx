import type { Metadata } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import './style.css';

export const metadata: Metadata = {
  title: 'Instant Healthy · Menos trámites. Más salud.',
  description: 'Tu espacio de salud digital. Demostración con datos ficticios.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
