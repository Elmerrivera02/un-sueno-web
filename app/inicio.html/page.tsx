'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './inicio.module.css';

const sections = ['Proyecto', 'Transmedia', 'Testimonios', 'Fanzine'] as const;
type Section = (typeof sections)[number];

export default function Inicio() {
  const [active, setActive] = useState<Section>('Proyecto');
  const [introStep, setIntroStep] = useState(0);
  const [sound, setSound] = useState(false);
  const [distorting, setDistorting] = useState(false);
  const [message, setMessage] = useState('Bienvenid@. Soy I-Man, una entidad que contempla los sueños.');

  useEffect(() => {
    let distortionTimeout: number | undefined;
    const distortionInterval = window.setInterval(() => {
      setDistorting(true);
      distortionTimeout = window.setTimeout(() => setDistorting(false), 1250);
    }, 10000);

    return () => {
      window.clearInterval(distortionInterval);
      if (distortionTimeout) window.clearTimeout(distortionTimeout);
    };
  }, []);

  const chooseSection = (section: Section) => {
    const copy: Record<Section, string> = {
      Proyecto: 'Aquí conocerás el origen de este universo y la idea que lo mantiene despierto.',
      Transmedia: 'Historias que se expanden entre imagen, sonido, texto y movimiento.',
      Testimonios: 'Abre una carpeta y descubre aquello que otras personas soñaron.',
      Fanzine: 'Explora el mapa y encuentra fragmentos de una publicación escondida.',
    };
    if (section === active) return;
    setActive(section);
    setMessage(copy[section]);
  };

  return (
    <main className={`${styles.page} ${distorting ? styles.distorting : ''}`}>
      <div className={styles.noise} aria-hidden="true" />
      <div className={styles.glitchLayer} aria-hidden="true" />
      <header className={styles.header}>
        <Link className={styles.logo} href="/" aria-label="Volver a la portada">
          <span className={styles.logoDream} data-text="ensueño.">ensueño.</span><span>com</span>
        </Link>
        <nav className={styles.nav} aria-label="Navegación principal">
          {sections.map((section) => (
            <button key={section} className={active === section ? styles.activeNav : ''} type="button" onClick={() => chooseSection(section)}>{section}</button>
          ))}
        </nav>
        <Link className={styles.backHome} href="/" aria-label="Volver a la pantalla inicial">
          <span aria-hidden="true">←</span> Volver al inicio
        </Link>
      </header>

      <aside className={styles.socials} aria-label="Redes y sonido">
        <button className={styles.socialLink} type="button" aria-label={sound ? 'Desactivar sonido' : 'Activar sonido'} aria-pressed={sound} onClick={() => setSound(!sound)}>
          <svg className={styles.volumeIcon} aria-hidden="true" viewBox="0 0 16 16">
            <path d="M6.72 3.55A.5.5 0 0 1 7 4v8a.5.5 0 0 1-.81.39L3.83 10.5H1.5A.5.5 0 0 1 1 10V6a.5.5 0 0 1 .5-.5h2.33l2.36-1.89a.5.5 0 0 1 .53-.06Z" />
            {sound ? <><path d="M8.7 4.82a4.5 4.5 0 0 1 0 6.36L8 10.48a3.5 3.5 0 0 0 0-4.96l.7-.7Z" /><path d="M10.12 3.4a6.5 6.5 0 0 1 0 9.2l-.71-.71a5.5 5.5 0 0 0 0-7.78l.71-.71Z" /><path d="M11.54 1.99a8.5 8.5 0 0 1 0 12.02l-.71-.71a7.5 7.5 0 0 0 0-10.6l.71-.71Z" /></> : <path d="m9.2 6.25 3.3 3.5m0-3.5-3.3 3.5" className={styles.muteMark} />}
          </svg>
        </button>
        <a className={styles.socialLink} href="#instagram" aria-label="Instagram"><svg className={styles.instagramIcon} aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.25" /><circle className={styles.instagramDot} cx="17.4" cy="6.7" r="1.15" /></svg></a>
        <a className={styles.socialLink} href="#tiktok" aria-label="TikTok"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3z" /></svg></a>
        <a className={styles.socialLink} href="#youtube" aria-label="YouTube"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M8.051 1.999h.089c.822.003 4.987.033 6.11.335a2.01 2.01 0 0 1 1.415 1.42C15.99 5.014 16 7.45 16 7.68c-.001.194-.01 2.766-.335 4.003a2.01 2.01 0 0 1-1.415 1.42c-1.16.312-5.569.334-6.18.335h-.142c-.611-.001-5.02-.023-6.18-.335a2.01 2.01 0 0 1-1.415-1.419C.01 10.46 0 7.893 0 7.68c.002-.215.01-2.666.335-3.926a2.01 2.01 0 0 1 1.415-1.42C2.91 2.022 7.32 2 7.93 2zm-1.65 3.21v4.818l4.156-2.408z" /></svg></a>
      </aside>

      <section className={styles.stage}>
        <div className={styles.contentPanel}>{renderSection(active, setMessage)}</div>
        <Character />
        <div className={styles.speech}>
          <span className={styles.speaker}><i aria-hidden="true" />I-Man dice</span>
          <p>{message}</p>
        </div>
      </section>

      {introStep < 2 && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="intro-title">
          <div className={styles.modal}>
            <div className={styles.modalBar}>Inicio / transmisión 001</div>
            {introStep === 0 ? (
              <div className={styles.modalBody}>
                <span className={styles.modalIndex}>Archivo de bienvenida</span>
                <h2 id="intro-title">Una puerta hacia<br />lo que imaginamos.</h2>
                <p>Ensueño explora las ideas que aparecen cuando la realidad se mezcla con la imaginación. Aquí cada fragmento abre una forma diferente de mirar.</p>
                <button type="button" onClick={() => setIntroStep(1)}>Siguiente</button>
              </div>
            ) : (
              <div className={styles.modalBody}>
                <span className={styles.modalIndex}>Pregunta recurrente</span>
                <h2 id="intro-title">¿Crees tener<br />ensoñación?</h2>
                <p>No existe una respuesta equivocada. Tu elección solo cambia el modo en que I-Man te recibe.</p>
                <div className={styles.modalChoices}>
                  <button type="button" onClick={() => { setMessage('Lo sabía. Tu mirada ya estaba buscando algo detrás de la pantalla.'); setIntroStep(2); }}>Sí</button>
                  <button type="button" onClick={() => { setMessage('No importa. A veces el sueño comienza cuando uno decide explorar.'); setIntroStep(2); }}>No</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function Character() {
  return <div className={styles.character} aria-label="Personaje I-Man"><div className={styles.head}><div className={styles.bigIris}><span /></div></div><div className={styles.neck} /><div className={styles.body}><div className={styles.shirt} /><div className={styles.tie} /><div className={styles.lapelLeft} /><div className={styles.lapelRight} /></div></div>;
}

function renderSection(active: Section, setMessage: (message: string) => void) {
  if (active === 'Proyecto') return <div className={styles.projectView}><span className={styles.index}>01 / Proyecto</span><h1>¿Quiénes<br />somos?</h1><p>Ensueño es una experiencia digital dedicada a observar cómo nacen las ideas, cómo se transforman y qué historias dejan detrás.</p><p>Nuestro objetivo es convertir pensamientos fugaces en relatos visuales que puedan recorrerse.</p></div>;
  if (active === 'Transmedia') return <div className={styles.transmediaView}><span className={styles.index}>02 / Transmedia</span><h1>Historias en<br />movimiento.</h1><div className={styles.mediaGrid}>{['Algo le pasa a Kiara', 'Bitácora de un sueño', 'La habitación violeta'].map((title, index) => <button key={title} type="button" onClick={() => setMessage(`Reproduciendo fragmento ${index + 1}: ${title}.`)}><i aria-hidden="true">▶</i><strong>{title}</strong><span>Experiencia {String(index + 1).padStart(2,'0')}</span></button>)}</div></div>;
  if (active === 'Testimonios') return <div className={styles.testimonialsView}><span className={styles.index}>03 / Testimonios</span><h1>Archivos de<br />otros sueños.</h1><div className={styles.folderGrid}>{Array.from({ length: 9 }, (_, index) => <button key={index} type="button" onClick={() => setMessage(`Archivo ${String(index + 1).padStart(2,'0')}: “Soñé con una ciudad que cambiaba de lugar cada noche”.`)}><i /><span>Archivo {String(index + 1).padStart(2,'0')}</span></button>)}</div></div>;
  return <div className={styles.fanzineView}><span className={styles.index}>04 / Fanzine</span><h1>Encuentra el<br />fragmento.</h1><p>Selecciona un punto para revelar una pieza de la edición limitada.</p><div className={styles.map}>{[18,36,52,68,82].map((left,index) => <button key={left} style={{ left: `${left}%`, top: `${28 + (index % 3) * 20}%` }} type="button" aria-label={`Fragmento ${index + 1}`} onClick={() => setMessage(`Encontraste el fragmento ${index + 1} del fanzine.`)} />)}</div></div>;
}
