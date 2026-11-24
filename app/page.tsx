'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function Home() {
  const [exploring, setExploring] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!exploring) return;
    const transition = window.setTimeout(() => {
      window.sessionStorage.setItem('ensueno-entry-transition', 'allowed');
      router.push('/inicio.html');
    }, 2850);
    return () => window.clearTimeout(transition);
  }, [exploring, router]);

  return (
    <main className={`experience ${exploring ? 'is-exploring' : ''}`}>
      <section className="intro" aria-label="Portada de Ensueño">
        <div className="grain" aria-hidden="true" />
        <div className="hero-lockup">
          <h1 className="dream-title" aria-label="Ensueño punto com">
            <span className="word-dream" data-text="ensueño.">ensueño.</span>
            <span className="word-com">
              <span>c</span>
              <span className="o-slot">
                <span className="normal-o">o</span>
                <span className="eye" aria-label="o">
                  <Image
                    className="eye-image"
                    src="/images/i-man-iris.png"
                    alt=""
                    width={204}
                    height={211}
                    priority
                  />
                </span>
              </span>
              <span>m</span>
            </span>
          </h1>
          <button className="explore-button" type="button" onClick={() => setExploring(true)} disabled={exploring}>
            <span>{exploring ? 'Entrando' : 'Explorar'}</span><i aria-hidden="true" />
          </button>
        </div>
        <p className="edition">Una experiencia por descubrir · 2026</p>
      </section>
    </main>
  );
}
