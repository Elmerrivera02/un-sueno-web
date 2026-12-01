'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import iManClean from '../../IMAN_SIN_GLITCH.png';
import styles from './inicio.module.css';
import TransmediaSection from './TransmediaSection';

const sections = ['Proyecto', 'Testimonio', 'Fanzine', 'Transmedia'] as const;
type Section = (typeof sections)[number];
type FanzineContent = { description: string; images: string[] };

const surveyQuestions = [
  { text: '¿En qué medida la música activa tu ensoñación?' },
  { text: 'Cuando estás soñando despierto y te interrumpen, ¿qué tan fuerte es el impulso de retomarlo?' },
  { text: '¿Con qué frecuencia haces ruidos o expresiones faciales al soñar despierto?' },
  { text: '¿Qué tan angustiado te sientes si no puedes soñar despierto por tus obligaciones?' },
  { text: '¿Cuánto interfieren tus sueños despierto en tu capacidad para realizar las tareas básicas?' },
  { text: '¿Qué tanta angustia te causa la cantidad de tiempo que pasas soñando despierto?' },
  { text: '¿Qué tan difícil te resulta mantenerte enfocado en una tarea importante sin soñar despierto?' },
  { text: '¿Cuánto interfieren tus sueños despierto en el cumplimiento de tus metas personales?' },
  { text: '¿Qué tan difícil te resulta mantener bajo control tus sueños despierto?' },
  { text: '¿Qué tan molesto te sientes cuando el mundo real interrumpe tu sueño despierto?' },
  { text: '¿Con qué frecuencia tus sueños despierto interfieren en tu éxito académico u ocupacional?' },
  { text: '¿Hasta qué punto prefieres soñar despierto antes que socializar o realizar pasatiempos?' },
  { text: 'Al despertar por la mañana, ¿qué tan fuerte es tu impulso de empezar a soñar despierto?' },
  { text: '¿Con qué frecuencia acompañas tus ensueños con movimientos físicos (caminar, balancearte, agitar las manos, etc.)?' },
  { text: '¿En qué medida te resulta placentero o reconfortante soñar despierto?' },
  { text: '¿En qué medida dependen tus sueños despierto de escuchar música de forma continua?' },
] as const;

const surveyValues = [20, 40, 60, 80, 100] as const;

const surveyInvitations = [
  {
    title: 'Tu experiencia también forma parte del archivo.',
    text: 'I-Man ha encontrado una señal que solo tú puedes completar. Responde la encuesta y deja una huella dentro de Ensueño.',
  },
  {
    title: 'Hay preguntas que todavía siguen despiertas.',
    text: 'La encuesta es breve y nos ayudará a comprender cómo aparecen tus momentos de ensoñación. ¿Quieres continuar?',
  },
  {
    title: 'Antes de seguir, I-Man quiere escucharte.',
    text: 'Dedica unos minutos a observar tu propia experiencia. Tus respuestas completarán otra parte de este recorrido.',
  },
] as const;

const fictionalTestimonials = [
  { alias: 'Luna, 22', title: 'La ciudad que cambiaba de lugar', text: 'Cada noche imaginaba una ciudad distinta antes de dormir. Las calles se movían, las casas cambiaban de color y yo sabía exactamente dónde encontrar a las personas que quería volver a ver.' },
  { alias: 'M., 19', title: 'Una conversación pendiente', text: 'En mi mente continúo conversaciones que nunca ocurrieron. A veces encuentro las palabras que no pude decir y otras veces invento respuestas que me ayudan a comprender lo que sentía.' },
  { alias: 'Nube, 25', title: 'El escenario invisible', text: 'Cuando escucho música aparece un escenario completo. Camino por mi habitación mientras la historia avanza y, durante unos minutos, siento que puedo interpretar cualquier versión de mí.' },
  { alias: 'Sol, 21', title: 'El viaje de regreso', text: 'Imagino que regreso a lugares en los que fui feliz. No son exactamente iguales: tienen puertas nuevas, otros colores y personas que quizá nunca estuvieron allí, pero se sienten como un hogar.' },
  { alias: 'Aster, 24', title: 'Historias entre clases', text: 'Una escena pequeña puede acompañarme durante semanas. Empieza en el transporte o durante una clase y va creciendo hasta convertirse en una historia con personajes, conflictos y finales alternativos.' },
  { alias: 'K., 20', title: 'Cuando todo queda en silencio', text: 'Mis ensoñaciones aparecen cuando el día se queda quieto. Construyo habitaciones enormes y luminosas donde puedo ordenar mis pensamientos sin que nadie me interrumpa.' },
  { alias: 'Mar, 27', title: 'La vida que ensayaba', text: 'Durante mucho tiempo imaginé futuros posibles para sentirme preparada. Algunos nunca sucedieron, pero ensayarlos me permitió reconocer qué decisiones realmente quería tomar.' },
  { alias: 'Cielo, 23', title: 'Un personaje para cada emoción', text: 'Mis emociones se convierten en personajes. La tristeza habla despacio, la ansiedad corre sin detenerse y la esperanza siempre aparece al final para abrir una ventana.' },
  { alias: 'R., 26', title: 'Volver al presente', text: 'A veces pierdo la noción del tiempo dentro de una historia imaginada. He aprendido a reconocer cuándo necesito hacer una pausa, respirar y regresar poco a poco a lo que sucede a mi alrededor.' },
] as const;

const ambientMessages: Record<Section, readonly string[]> = {
  Proyecto: [
    'Cada archivo guarda una pista. Mira despacio; algunas ideas aparecen cuando dejas de buscarlas.',
    'Este universo nació entre recuerdos, imágenes y preguntas que todavía siguen despiertas.',
    'No todo lo que ves tiene una sola lectura. Elige un fragmento y construye la tuya.',
  ],
  Testimonio: [
    'Cada carpeta pertenece a una voz distinta. Abre una y escucha lo que soñó.',
    'Los testimonios convierten experiencias privadas en rastros compartidos.',
    'Tal vez una de estas historias se parezca más a la tuya de lo que imaginas.',
  ],
  Fanzine: [
    'El mapa no revela todo de inmediato. Prueba otro punto y sigue la señal.',
    'Cada fragmento forma parte de una edición que solo existe cuando la recorres.',
    'Observa los detalles: el siguiente hallazgo puede estar donde menos lo esperas.',
  ],
  Transmedia: [
    'Estas historias cambian cuando pasan de la imagen al sonido y al movimiento.',
    'Reproduce otro fragmento. Cada formato abre una entrada diferente al mismo sueño.',
    'Una historia también puede esconderse entre silencios, cortes y repeticiones.',
  ],
};

export default function Inicio() {
  const router = useRouter();
  const contentPanelRef = useRef<HTMLDivElement>(null);
  const messageCycleRef = useRef(0);
  const [entryValidated, setEntryValidated] = useState(false);
  const [active, setActive] = useState<Section>('Proyecto');
  const [introStep, setIntroStep] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<(number | null)[]>(() => Array(surveyQuestions.length).fill(null));
  const [sound, setSound] = useState(false);
  const [distorting, setDistorting] = useState(false);
  const [transmediaPlaybackOpen, setTransmediaPlaybackOpen] = useState(false);
  const [highlightedFolder, setHighlightedFolder] = useState(0);
  const [fanzineUnlocked, setFanzineUnlocked] = useState(false);
  const [fanzineGateOpen, setFanzineGateOpen] = useState(false);
  const [fanzinePassword, setFanzinePassword] = useState('');
  const [fanzineError, setFanzineError] = useState('');
  const [fanzineContent, setFanzineContent] = useState<FanzineContent | null>(null);
  const [fanzineLoading, setFanzineLoading] = useState(false);
  const [surveyPending, setSurveyPending] = useState(false);
  const [surveyReminderVisible, setSurveyReminderVisible] = useState(false);
  const [surveyInvitationIndex, setSurveyInvitationIndex] = useState(0);
  const [message, setMessage] = useState('Bienvenid@. Soy I-Man, una entidad que contempla los sueños.');
  const introIsOpen = introStep <= surveyQuestions.length + 2;

  useEffect(() => {
    const entryAllowed = window.sessionStorage.getItem('ensueno-entry-transition') === 'allowed';
    window.sessionStorage.removeItem('ensueno-entry-transition');

    if (!entryAllowed) {
      router.replace('/');
      return;
    }

    const validationFrame = window.requestAnimationFrame(() => setEntryValidated(true));
    return () => window.cancelAnimationFrame(validationFrame);
  }, [router]);

  useEffect(() => {
    if (introIsOpen || transmediaPlaybackOpen) return;

    let distortionTimeout: number | undefined;
    const distortionInterval = window.setInterval(() => {
      setHighlightedFolder((current) => (current + 4) % 9);
      setDistorting(true);
      distortionTimeout = window.setTimeout(() => setDistorting(false), 1250);
    }, 10000);

    return () => {
      window.clearInterval(distortionInterval);
      if (distortionTimeout) window.clearTimeout(distortionTimeout);
    };
  }, [introIsOpen, transmediaPlaybackOpen]);

  const handlePlaybackChange = (playing: boolean) => {
    if (playing) setDistorting(false);
    setTransmediaPlaybackOpen(playing);
  };

  useEffect(() => {
    if (contentPanelRef.current) {
      contentPanelRef.current.scrollTop = 0;
    }
  }, [active]);

  useEffect(() => {
    if (introIsOpen) return;

    const rotateMessage = () => {
      messageCycleRef.current += 1;
      const shouldInviteToSurvey = surveyPending && messageCycleRef.current % 3 === 0;

      if (shouldInviteToSurvey) {
        setSurveyInvitationIndex((Math.floor(messageCycleRef.current / 3) - 1) % surveyInvitations.length);
        setDistorting(false);
        setSurveyReminderVisible(true);
        return;
      }

      const options = ambientMessages[active];
      setMessage(options[Math.floor(Math.random() * options.length)]);
      setSurveyReminderVisible(false);
    };

    const messageInterval = window.setInterval(rotateMessage, 7000);
    return () => window.clearInterval(messageInterval);
  }, [active, introIsOpen, surveyPending]);

  const chooseSection = (section: Section) => {
    if (section === 'Fanzine' && !fanzineUnlocked) {
      setFanzinePassword('');
      setFanzineError('');
      setFanzineGateOpen(true);
      return;
    }

    const copy: Record<Section, string> = {
      Proyecto: 'Aquí conocerás el origen de este universo y la idea que lo mantiene despierto.',
      Testimonio: 'Abre una carpeta y descubre aquello que otras personas soñaron.',
      Fanzine: 'Explora el mapa y encuentra fragmentos de una publicación escondida.',
      Transmedia: 'Historias que se expanden entre imagen, sonido, texto y movimiento.',
    };
    if (section === active) return;
    setActive(section);
    setMessage(copy[section]);
    setSurveyReminderVisible(false);
  };

  if (!entryValidated) return null;

  return (
    <main className={`${styles.page} ${distorting && !introIsOpen && !transmediaPlaybackOpen ? styles.distorting : ''}`}>
      <div className={styles.noise} aria-hidden="true" />
      <div className={styles.glitchLayer} aria-hidden="true" />
      <header className={styles.header}>
        <Link className={styles.logo} href="/" aria-label="Volver a la portada">
          <span className={styles.logoDream} data-text="ensueño.">ensueño.</span><span>com</span>
        </Link>
        <nav className={styles.nav} aria-label="Navegación principal">
          {sections.map((section) => (
            <button key={section} className={active === section ? styles.activeNav : ''} type="button" onClick={() => chooseSection(section)}>
              <span>{section}</span>
              {section === 'Fanzine' && !fanzineUnlocked ? (
                <svg className={styles.navLock} aria-label="Contenido bloqueado" viewBox="0 0 24 24" role="img">
                  <rect x="5" y="10" width="14" height="10" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  <circle cx="12" cy="15" r="1.2" />
                </svg>
              ) : null}
            </button>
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
        <div ref={contentPanelRef} className={styles.contentPanel}>{renderSection(active, setMessage, highlightedFolder, handlePlaybackChange, fanzineContent)}</div>
        <Character glitching={distorting && !introIsOpen && !transmediaPlaybackOpen} />
        <div className={styles.speech}>
          <span className={styles.speaker}><i aria-hidden="true" />I-Man dice</span>
          <p>{message}</p>
        </div>
      </section>

      {introStep <= surveyQuestions.length + 2 && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="intro-title">
          <div className={`${styles.modal} ${introStep > 0 ? styles.surveyModal : ''}`}>
            <div className={styles.modalBar}>{introStep <= 1 ? 'Inicio / transmisión 001' : 'Encuesta / transmisión 002'}</div>
            {introStep === 0 ? (
              <div className={styles.modalBody}>
                <span className={styles.modalIndex}>Hola de Nuevo</span>
                <h2 id="intro-title">BIENVENIDO<br />AL MUNDO DE ENSUEÑO.</h2>
                <p>Ensueño explora las ideas que aparecen cuando la realidad se mezcla con la imaginación. Aquí cada fragmento abre una forma diferente de mirar.</p>
                <button type="button" onClick={() => { setDistorting(false); setIntroStep(1); }}>Siguiente</button>
              </div>
            ) : introStep === 1 ? (
              <div className={styles.modalBody}>
                <span className={styles.modalIndex}>Encuesta opcional</span>
                <h2 id="intro-title">¿Te animas<br />a responder?</h2>
                <p>Es un cuestionario de 16 preguntas que explora la frecuencia, intensidad y características de la ensoñación desadaptativa. Descubre qué tanto se manifiesta en tu día a día.</p>
                <div className={styles.modalChoices}>
                  <button type="button" onClick={() => setIntroStep(2)}>Sí, comenzar</button>
                  <button type="button" onClick={() => {
                    setDistorting(false);
                    setSurveyPending(true);
                    setSurveyReminderVisible(false);
                    setMessage('Está bien. Recorre los archivos; yo te acompañaré con algunas pistas durante el camino.');
                    setIntroStep(surveyQuestions.length + 3);
                  }}>Ahora no</button>
                </div>
              </div>
            ) : introStep <= surveyQuestions.length + 1 ? (() => {
              const questionIndex = introStep - 2;
              const questionNumber = introStep - 1;
              const question = surveyQuestions[questionIndex];
              const answer = surveyAnswers[questionIndex];

              return (
                <div className={`${styles.modalBody} ${styles.surveyBody}`}>
                  <div className={styles.surveyProgress} aria-label={`Pregunta ${questionNumber} de ${surveyQuestions.length}`}>
                    <span>Pregunta {String(questionNumber).padStart(2, '0')} / {surveyQuestions.length}</span>
                    <i style={{ width: `${(questionNumber / surveyQuestions.length) * 100}%` }} />
                  </div>
                  <span className={styles.modalIndex}>Escala MDS-16 · Último mes</span>
                  <h2 id="intro-title">{question.text}</h2>
                  <div className={styles.surveySlider}>
                    <output htmlFor={`survey-answer-${questionIndex}`} aria-live="polite">
                      {answer === null ? 'Mueve la barra' : `${answer}%`}
                    </output>
                    <input
                      id={`survey-answer-${questionIndex}`}
                      type="range"
                      min="20"
                      max="100"
                      step="20"
                      value={answer ?? 20}
                      aria-label={`Respuesta a la pregunta ${questionNumber}`}
                      aria-valuetext={answer === null ? 'Sin seleccionar' : `${answer} por ciento`}
                      style={{ background: `linear-gradient(to right, #1e5b5c 0%, #1e5b5c ${answer === null ? 0 : ((answer - 20) / 80) * 100}%, #d2dbd7 ${answer === null ? 0 : ((answer - 20) / 80) * 100}%, #d2dbd7 100%)` }}
                      onPointerDown={(event) => {
                        const value = Number(event.currentTarget.value);
                        setSurveyAnswers((current) => current.map((item, index) => index === questionIndex ? value : item));
                      }}
                      onChange={(event) => {
                        const value = Number(event.currentTarget.value);
                        setSurveyAnswers((current) => current.map((item, index) => index === questionIndex ? value : item));
                      }}
                    />
                    <div className={styles.surveyTicks} aria-hidden="true">
                      {surveyValues.map((value) => <span key={value}>{value}%</span>)}
                    </div>
                  </div>
                  <div className={styles.surveyActions}>
                    <button type="button" onClick={() => setIntroStep((current) => Math.max(0, current - 1))}>Anterior</button>
                    <button
                      className={styles.primaryAction}
                      type="button"
                      disabled={answer === null}
                      onClick={() => setIntroStep((current) => current + 1)}
                    >
                      {questionNumber === surveyQuestions.length ? 'Finalizar' : 'Siguiente'}
                    </button>
                  </div>
                </div>
              );
            })() : (
              <div className={`${styles.modalBody} ${styles.surveyComplete}`}>
                <span className={styles.modalIndex}>Transmisión completada</span>
                <h2 id="intro-title">Esto no termina aquí.</h2>
                <p>Si llegaste hasta aquí por curiosidad, has completado el recorrido. Puedes continuar explorando las demás ventanas de Ensueño.</p>
                <p>Pero si alguna de estas preguntas resonó contigo y sospechas que podrías estar experimentando ensoñación desadaptativa, existen otros caminos por recorrer. Te dejamos algunas rutas de orientación y espacios de atención para comprender mejor lo que estás viviendo.</p>
                <aside className={styles.supportRoutes} aria-label="Canales gratuitos de orientación en salud mental">
                  <a className={styles.supportPrimary} href="tel:113"><strong>Línea 113, opción 5</strong></a>
                  <span>Orientación gratuita en salud mental, disponible las 24 horas.</span>
                  <div>
                    <a href="https://wa.me/51955557000" target="_blank" rel="noreferrer"><b>WhatsApp:</b> 955 557 000</a>
                    <a href="tg://resolve?phone=51952842623"><b>Telegram:</b> 952 842 623</a>
                  </div>
                </aside>
                <button type="button" onClick={() => {
                  setDistorting(false);
                  setSurveyPending(false);
                  setSurveyReminderVisible(false);
                  setMessage('Gracias por responder. Ahora puedes explorar los archivos de Ensueño.');
                  setIntroStep(surveyQuestions.length + 3);
                }}>Entrar a Ensueño</button>
              </div>
            )}
          </div>
        </div>
      )}

      {surveyPending && surveyReminderVisible && !introIsOpen && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="survey-invitation-title" onMouseDown={() => setSurveyReminderVisible(false)}>
          <div className={`${styles.modal} ${styles.surveyInvitation}`} onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.modalBar}>I-Man / señal pendiente</div>
            <div className={styles.modalBody}>
              <span className={styles.modalIndex}>Encuesta opcional</span>
              <h2 id="survey-invitation-title">{surveyInvitations[surveyInvitationIndex].title}</h2>
              <p>{surveyInvitations[surveyInvitationIndex].text}</p>
              <div className={styles.modalChoices}>
                <button type="button" onClick={() => setSurveyReminderVisible(false)}>Seguir explorando</button>
                <button className={styles.primaryAction} type="button" onClick={() => {
                  setSurveyReminderVisible(false);
                  setMessage('Buena decisión. Observa con atención y responde desde tu propia experiencia.');
                  setIntroStep(2);
                }}>Realizar encuesta</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {fanzineGateOpen && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="fanzine-lock-title" onMouseDown={() => setFanzineGateOpen(false)}>
          <div className={`${styles.modal} ${styles.fanzineGate}`} onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.modalBar}>Fanzine / archivo restringido</div>
            <form className={styles.fanzineGateBody} onSubmit={async (event) => {
              event.preventDefault();
              setFanzineLoading(true);
              setFanzineError('');
              const response = await fetch('/api/fanzine/unlock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: fanzinePassword }) }).catch(() => null);
              const result = await response?.json().catch(() => null) as (FanzineContent & { error?: string }) | null;
              setFanzineLoading(false);
              if (!response?.ok || !result) { setFanzineError(result?.error ?? 'No se pudo validar el acceso.'); return; }
              setFanzineContent({ description: result.description, images: result.images });
              setFanzineUnlocked(true); setFanzineGateOpen(false); setFanzinePassword(''); setActive('Fanzine');
              setMessage('Acceso concedido. Los fragmentos del Fanzine acaban de revelarse.');
            }}>
              <div className={styles.gateLock} aria-hidden="true">
                <svg viewBox="0 0 64 64"><rect x="12" y="27" width="40" height="29" rx="6" /><path d="M21 27v-8a11 11 0 0 1 22 0v8" /><circle cx="32" cy="40" r="4" /><path d="M32 44v5" /></svg>
              </div>
              <span className={styles.modalIndex}>Señal protegida</span>
              <h2 id="fanzine-lock-title">Hay algo oculto<br />detrás de este archivo.</h2>
              <p>Introduce la contraseña para revelar la imagen y recorrer el mapa del fanzine.</p>
              <label htmlFor="fanzine-password">Contraseña</label>
              <input
                id="fanzine-password"
                type="password"
                autoComplete="off"
                autoFocus
                value={fanzinePassword}
                onChange={(event) => { setFanzinePassword(event.target.value); setFanzineError(''); }}
                placeholder="Contraseña"
              />
              <div className={styles.gateError} aria-live="polite">{fanzineError}</div>
              <div className={styles.gateActions}>
                <button type="button" onClick={() => setFanzineGateOpen(false)}>Cancelar</button>
                <button className={styles.primaryAction} type="submit" disabled={!fanzinePassword.trim() || fanzineLoading}>{fanzineLoading ? 'Validando…' : 'Desbloquear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function Character({ glitching }: { glitching: boolean }) {
  return (
    <div className={`${styles.character} ${glitching ? styles.characterGlitching : ''}`}>
      <Image
        className={`${styles.characterImage} ${styles.characterImageClean}`}
        src={iManClean}
        alt="I-Man, personaje de Ensueño"
        priority
      />
      <Image
        className={`${styles.characterImage} ${styles.characterImageGlitch}`}
        src="/images/i-man-transparent.png"
        alt=""
        aria-hidden="true"
        width={948}
        height={1957}
      />
    </div>
  );
}

function TestimonialForm({ onMessage }: { onMessage: (message: string) => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const submitTestimonial = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');

    const form = event.currentTarget;
    const formData = new FormData(form);
    const response = await fetch('/api/testimonios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: formData.get('email'),
        fullName: formData.get('fullName'),
        testimony: formData.get('testimony'),
        website: formData.get('website'),
      }),
    }).catch(() => null);

    if (response?.ok) {
      form.reset();
      setStatus('success');
      onMessage('Tu testimonio fue enviado. Gracias por compartir una parte de tu sueño.');
      return;
    }

    setStatus('error');
    onMessage('No pude enviar tu testimonio. Inténtalo nuevamente en unos minutos.');
  };

  return (
    <form className={styles.testimonialForm} onSubmit={submitTestimonial}>
      <label>
        Correo electrónico
        <input name="email" type="email" autoComplete="email" maxLength={160} required placeholder="tu@correo.com" />
      </label>
      <label>
        Apodo
        <input name="fullName" type="text" autoComplete="name" minLength={3} maxLength={100} required placeholder="Apodo" />
      </label>
      <label>
        Testimonio
        <textarea name="testimony" minLength={20} maxLength={1200} required rows={5} placeholder="Cuéntanos tu experiencia..." />
      </label>
      <label className={styles.honeypot} aria-hidden="true">
        Sitio web
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>
      <div className={styles.formFooter}>
        <small>Tu correo solo se usará para revisar este testimonio.</small>
        <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Enviando…' : 'Enviar testimonio'}</button>
      </div>
      <div className={styles.formStatus} aria-live="polite">
        {status === 'success' && '✓ Testimonio enviado correctamente.'}
        {status === 'error' && 'No se pudo enviar. Revisa la configuración o vuelve a intentarlo.'}
      </div>
    </form>
  );
}

function TestimonialSection({ onMessage, highlightedFolder }: { onMessage: (message: string) => void; highlightedFolder: number }) {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState<number | null>(null);

  return (
    <div className={styles.testimonialsView}>
      <span className={styles.index}>02 / Testimonio</span>
      <h1>Archivos de<br />otros sueños.</h1>
      <div className={styles.testimonialCta}>
        <div>
          <span>Archivo abierto</span>
          <strong>¿Quieres compartir tu sueño?</strong>
        </div>
        <button
          className={styles.testimonialToggle}
          type="button"
          aria-expanded={formOpen}
          onClick={() => setFormOpen((current) => !current)}
        >
          <span aria-hidden="true">{formOpen ? '×' : '+'}</span>
          {formOpen ? 'Cerrar formulario' : 'Déjanos tu testimonio'}
        </button>
      </div>
      <div className={styles.folderGrid}>
        {fictionalTestimonials.map((testimonial, index) => (
          <button className={index === highlightedFolder ? styles.highlightedFolder : ''} key={testimonial.title} type="button" onClick={() => {
            setFormOpen(false);
            setSelectedTestimonial(index);
            onMessage(`Archivo ${String(index + 1).padStart(2,'0')}: ${testimonial.title}.`);
          }}>
            <i />
            <span>Archivo {String(index + 1).padStart(2,'0')}</span>
          </button>
        ))}
      </div>
      {selectedTestimonial !== null && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="archive-testimonial-title" onMouseDown={() => setSelectedTestimonial(null)}>
          <article className={`${styles.modal} ${styles.archiveModal}`} onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.testimonialModalBar}>
              <span>Testimonio / archivo {String(selectedTestimonial + 1).padStart(2, '0')}</span>
              <button type="button" onClick={() => setSelectedTestimonial(null)} aria-label="Cerrar testimonio">×</button>
            </div>
            <div className={styles.archiveContent}>
              <span className={styles.formIndex}>Relato ficticio · {fictionalTestimonials[selectedTestimonial].alias}</span>
              <h2 id="archive-testimonial-title">{fictionalTestimonials[selectedTestimonial].title}</h2>
              <blockquote>“{fictionalTestimonials[selectedTestimonial].text}”</blockquote>
              <button type="button" onClick={() => setSelectedTestimonial(null)}>Cerrar archivo</button>
            </div>
          </article>
        </div>
      )}
      {formOpen && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="testimonial-title" onMouseDown={() => setFormOpen(false)}>
          <div className={`${styles.modal} ${styles.testimonialModal}`} onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.testimonialModalBar}>
              <span>Testimonio / archivo nuevo</span>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Cerrar formulario">×</button>
            </div>
            <div className={styles.testimonialModalBody}>
              <div className={styles.testimonialInvite}>
                <span className={styles.formIndex}>Comparte tu archivo</span>
                <h2 id="testimonial-title">¿Has ensoñado?</h2>
                <p>Comparte tu ensoñación con nosotros. El mensaje llegará de manera privada. Si lo deseas, tu experiencia podrá ser leída por otros visitantes de Ensueño.</p>
              </div>
              <TestimonialForm onMessage={onMessage} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function renderSection(active: Section, setMessage: (message: string) => void, highlightedFolder: number, onPlaybackChange: (playing: boolean) => void, fanzineContent: FanzineContent | null) {
  if (active === 'Proyecto') return <div className={styles.projectView}>
    <span className={styles.index}>01 / Proyecto</span>
    <h1>¿Qué es la<br />ensoñación<br />desadaptativa?</h1>
    <p>La ensoñación desadaptativa es un fenómeno psicológico que reconstruye la realidad en sus mentes, creando mundos imaginarios con historias tan elaboradas que pueden resultar difíciles de abandonar. Eli Somer, psicólogo clínico que propuso el término en 2002, estudió cómo estas fantasías sirven como vía de escape de lo que no podemos afrontar hasta que interfiere con nuestra vida cotidiana.</p>
    <p>En un país donde la salud mental aún parece ocupar un segundo plano, ciertos fenómenos continúan existiendo incluso sin ser nombrados. Mientras tanto, hay quienes habitan estos mundos en silencio, sin saber que no son los únicos.</p>
  </div>;
  if (active === 'Testimonio') return <TestimonialSection onMessage={setMessage} highlightedFolder={highlightedFolder} />;
  if (active === 'Fanzine') return <div className={styles.fanzineView}><span className={styles.index}>03 / Fanzine</span><h1>Encuentra el<br />fragmento.</h1><p>{fanzineContent?.description ?? 'Selecciona un punto para revelar una pieza de la edición limitada.'}</p><div className={styles.fanzineArchive}><div className={styles.fanzineGallery}>{(fanzineContent?.images ?? []).map((src, index) => <figure className={styles.fanzineImage} key={src}><Image src={src} alt={`Fragmento visual ${index + 1} del Fanzine`} width={720} height={480} unoptimized /><figcaption>Imagen / fragmento {String(index + 1).padStart(3, '0')}</figcaption></figure>)}</div><div className={styles.map} aria-label="Mapa interactivo del fanzine">{[18,36,52,68,82].map((left,index) => <button key={left} style={{ left: `${left}%`, top: `${28 + (index % 3) * 20}%` }} type="button" aria-label={`Fragmento ${index + 1}`} onClick={() => setMessage(`Encontraste el fragmento ${index + 1} del fanzine.`)} />)}</div></div></div>;
  return <TransmediaSection onMessage={setMessage} onPlaybackChange={onPlaybackChange} />;
}
