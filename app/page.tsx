'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [starting, setStarting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!starting) return;
    const transition = window.setTimeout(() => {
      window.sessionStorage.setItem('ensueno-entry-transition', 'allowed');
      router.push('/inicio.html');
    }, 1850);
    return () => window.clearTimeout(transition);
  }, [starting, router]);

  return (
    <main className={`start-experience ${starting ? 'is-starting' : ''}`}>
      <section className="start-intro" aria-label="Inicio de la experiencia Ensueño">
        <button className="start-button" type="button" onClick={() => setStarting(true)} disabled={starting}>
          EMPEZAR
        </button>
        <div className="start-glitch" aria-hidden="true">
          <span className="glitch-noise glitch-noise-a" />
          <span className="glitch-noise glitch-noise-b" />
          <span className="glitch-noise glitch-noise-c" />
          <span className="glitch-scanline" />
        </div>
      </section>
    </main>
  );
}
