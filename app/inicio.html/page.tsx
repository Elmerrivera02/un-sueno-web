'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import styles from './inicio.module.css';
import TransmediaSection from './TransmediaSection';

const sections = ['Proyecto', 'Archivos', 'Ventanas'] as const;
type Section = (typeof sections)[number];
type PublicArchive = { id: string; title: string; alias: string; sort_order: number; created_at: string; protected: boolean };
type OpenArchive = PublicArchive & { testimony: string };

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

const surveyCompanionMessages = [
  'Tómate un momento y responde con sinceridad. No hay respuestas correctas o incorrectas.',
  'Concéntrate. Lee cada pregunta con calma, yo estaré aquí.',
  'Ya casi. Solo quedan unas preguntas más.',
] as const;

const archivePositions = [
  { x: 10, y: 16.7, column: 1, row: 1 }, { x: 30, y: 16.7, column: 2, row: 1 },
  { x: 50, y: 16.7, column: 3, row: 1 },
  { x: 70, y: 16.7, column: 4, row: 1 }, { x: 90, y: 16.7, column: 5, row: 1 },
  { x: 90, y: 50, column: 5, row: 2 }, { x: 90, y: 83.3, column: 5, row: 3 },
  { x: 70, y: 83.3, column: 4, row: 3 }, { x: 30, y: 83.3, column: 2, row: 3 },
  { x: 10, y: 83.3, column: 1, row: 3 },
] as const;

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

const welcomeBubbleMessages = [
  'Tengo un par de preguntas para ti. ¿Te animas a responder?',
  'He encontrado algo más para ti. Responde unas preguntas y explora tu relación con la imaginación.',
  'He estado observando muchos mundos, pero todavía no conozco el tuyo. ¿Te animas a responder unas preguntas?',
  '¿Y si dedicaras unos minutos a explorar tu propia imaginación? Puedes comenzar con el test.',
] as const;

const folderBubbleMessages = [
  'Veo que sigues por aquí. ¿Ya exploraste los otros fragmentos de este universo?',
  'Creo que hay algo más que deberías ver. Date una vuelta por el apartado Ventanas.',
  '¿Crees que eso es todo? Hay otros espacios que podrían interesarte.',
  'Algunos registros se encuentran en otros espacios. Puedes seguir sus rastros desde el apartado Ventanas.',
  'Tengo un par de preguntas para ti. ¿Te animas a responder? Prueba el test.',
  'He encontrado algo más para ti. Responde unas preguntas y explora tu relación con la imaginación.',
  'He estado observando muchos mundos, pero todavía no conozco el tuyo. ¿Te animas a responder unas preguntas?',
  '¿Y si dedicaras unos minutos a explorar tu propia imaginación? Puedes comenzar con el test.',
] as const;

export default function Inicio() {
  const router = useRouter();
  const contentPanelRef = useRef<HTMLDivElement>(null);
  const messageCycleRef = useRef(0);
  const [entryValidated, setEntryValidated] = useState(false);
  const [active, setActive] = useState<Section>('Proyecto');
  const [contentOpen, setContentOpen] = useState(false);
  const [introStep, setIntroStep] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<(number | null)[]>(() => Array(surveyQuestions.length).fill(null));
  const [distorting, setDistorting] = useState(false);
  const [transmediaPlaybackOpen, setTransmediaPlaybackOpen] = useState(false);
  const [sectionImanVisible, setSectionImanVisible] = useState(false);
  const [welcomeBubbleMessageIndex, setWelcomeBubbleMessageIndex] = useState(0);
  const [highlightedFolder, setHighlightedFolder] = useState(0);
  const [surveyPending, setSurveyPending] = useState(false);
  const [surveyReminderVisible, setSurveyReminderVisible] = useState(false);
  const [surveyInvitationIndex, setSurveyInvitationIndex] = useState(0);
  const [surveyCompanionMessageIndex, setSurveyCompanionMessageIndex] = useState(0);
  const [surveyCompanionBubbleVisible, setSurveyCompanionBubbleVisible] = useState(true);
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
    if (!contentOpen || active === 'Archivos') {
      setSectionImanVisible(false);
      return;
    }

    let hideTimer = 0;
    const reveal = () => {
      setSectionImanVisible(true);
      hideTimer = window.setTimeout(() => setSectionImanVisible(false), 6000);
    };
    const firstReveal = window.setTimeout(reveal, 2200);
    const revealInterval = window.setInterval(reveal, 10500);

    return () => {
      window.clearTimeout(firstReveal);
      window.clearTimeout(hideTimer);
      window.clearInterval(revealInterval);
    };
  }, [active, contentOpen]);

  useEffect(() => {
    if (contentOpen) return;
    const messageInterval = window.setInterval(() => {
      setWelcomeBubbleMessageIndex((current) => (current + 1) % welcomeBubbleMessages.length);
    }, 8000);
    return () => window.clearInterval(messageInterval);
  }, [contentOpen]);

  useEffect(() => {
    if (introIsOpen || !contentOpen) return;

    const rotateMessage = () => {
      setMessage((current) => {
        const alternatives = folderBubbleMessages.filter((item) => item !== current);
        return alternatives[Math.floor(Math.random() * alternatives.length)];
      });
      setSurveyReminderVisible(false);
    };

    const messageInterval = window.setInterval(rotateMessage, 10000);
    return () => window.clearInterval(messageInterval);
  }, [active, contentOpen, introIsOpen]);

  useEffect(() => {
    const questionIndex = introStep - 2;
    if (questionIndex < 0 || questionIndex >= surveyQuestions.length) return;

    const finalQuestions = questionIndex >= surveyQuestions.length - 3;
    let hideTimer = 0;
    let showTimer = 0;
    let cancelled = false;

    setSurveyCompanionMessageIndex(finalQuestions ? Math.floor(Math.random() * surveyCompanionMessages.length) : 0);
    setSurveyCompanionBubbleVisible(true);

    const startCycle = () => {
      hideTimer = window.setTimeout(() => {
        setSurveyCompanionBubbleVisible(false);
        showTimer = window.setTimeout(() => {
          if (cancelled) return;
          setSurveyCompanionMessageIndex((current) => {
            if (!finalQuestions) return current === 0 ? 1 : 0;
            const nextOffset = 1 + Math.floor(Math.random() * (surveyCompanionMessages.length - 1));
            return (current + nextOffset) % surveyCompanionMessages.length;
          });
          setSurveyCompanionBubbleVisible(true);
          startCycle();
        }, 5000);
      }, 6000);
    };

    startCycle();
    return () => {
      cancelled = true;
      window.clearTimeout(hideTimer);
      window.clearTimeout(showTimer);
    };
  }, [introStep]);

  const chooseSection = (section: Section) => {
    setActive(section);
    setMessage(folderBubbleMessages[Math.floor(Math.random() * folderBubbleMessages.length)]);
    setSurveyReminderVisible(false);
    setContentOpen(true);
  };

  const turnSurveyPage = (direction: 1 | -1) => {
    if (direction === -1 && introStep <= 2) {
      setSurveyPending(false);
      setSurveyReminderVisible(false);
      setIntroStep(surveyQuestions.length + 3);
      return;
    }
    setIntroStep((current) => current + direction);
  };

  if (!entryValidated) return null;

  return (
    <main className={`${styles.page} ${distorting && !introIsOpen && !transmediaPlaybackOpen ? styles.distorting : ''}`}>
      <div className={styles.noise} aria-hidden="true" />
      <div className={styles.glitchLayer} aria-hidden="true" />
      <header className={styles.header}>
        <div className={styles.logoCluster}>
          <Link className={styles.logo} href="/" aria-label="Volver a la portada">
            <span className={styles.logoTopline}>
              <span className={styles.logoDream} data-text="ensueñ">ensueñ</span>
              <Image className={styles.logoIris} src="/images/ensueno-pixel-iris-transparent.png" alt="" width={1254} height={1254} priority />
            </span>
            <span className={styles.logoCom}>.dev</span>
          </Link>
          {!contentOpen && (
            <button
              className={styles.desktopWelcomeBubble}
              type="button"
              onClick={() => {
                setSurveyAnswers(Array(surveyQuestions.length).fill(null));
                setSurveyPending(false);
                setSurveyReminderVisible(false);
                setDistorting(false);
                setIntroStep(2);
              }}
            >
              <span>{welcomeBubbleMessages[welcomeBubbleMessageIndex]}</span>
              <b>Click aquí</b>
            </button>
          )}
        </div>
        <nav className={styles.nav} aria-label="Navegación principal">
          {sections.map((section) => (
            <button
              key={section}
              className={active === section ? styles.activeNav : ''}
              type="button"
              onClick={() => chooseSection(section)}
              aria-current={active === section ? 'page' : undefined}
            >
              <i className={styles.desktopFolder} aria-hidden="true" />
              <span className={styles.folderLabel}>{section}</span>
            </button>
          ))}
        </nav>
      </header>

      <aside className={styles.socials} aria-label="Redes sociales">
        <a className={styles.socialLink} href="https://www.instagram.com/mundosquenoexisten?dmpr=dmYyM3hmejc2cmxt&utm_source=qr" target="_blank" rel="noreferrer" aria-label="Instagram de Mundos que no existen"><svg className={styles.instagramIcon} aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.25" /><circle className={styles.instagramDot} cx="17.4" cy="6.7" r="1.15" /></svg></a>
        <a className={styles.socialLink} href="https://www.tiktok.com/@www.i_man?_r=1&_t=ZS-9C0tfTRGlfQ" target="_blank" rel="noreferrer" aria-label="TikTok de I-Man"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3z" /></svg></a>
        <a className={styles.socialLink} href="https://youtube.com/@ensueno-00?si=q5wZ1rwCozndeuuB" target="_blank" rel="noreferrer" aria-label="Canal de Ensueño en YouTube"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M8.051 1.999h.089c.822.003 4.987.033 6.11.335a2.01 2.01 0 0 1 1.415 1.42C15.99 5.014 16 7.45 16 7.68c-.001.194-.01 2.766-.335 4.003a2.01 2.01 0 0 1-1.415 1.42c-1.16.312-5.569.334-6.18.335h-.142c-.611-.001-5.02-.023-6.18-.335a2.01 2.01 0 0 1-1.415-1.419C.01 10.46 0 7.893 0 7.68c.002-.215.01-2.666.335-3.926a2.01 2.01 0 0 1 1.415-1.42C2.91 2.022 7.32 2 7.93 2zm-1.65 3.21v4.818l4.156-2.408z" /></svg></a>
        <a className={styles.socialLink} href="https://www.roblox.com/games/119703025177538" target="_blank" rel="noreferrer" aria-label="Experiencia de Ensueño en Roblox"><svg aria-hidden="true" viewBox="0 0 16 16"><path fillRule="evenodd" d="M3.15.85 15.15 3.1 12.9 15.15.85 12.9 3.15.85Zm3.4 4.65-.75 3.95 3.95.75.75-3.95-3.95-.75Z" /></svg></a>
      </aside>

      {contentOpen && (
        <section key={active} className={`${styles.stage} ${active === 'Archivos' ? styles.archiveStage : ''} ${active === 'Proyecto' ? styles.projectStage : ''} ${active === 'Ventanas' ? styles.windowsStage : ''}`} role="dialog" aria-modal="true" aria-label={`Carpeta ${active}`}>
          <div className={styles.contentWindowBar}>
            {active !== 'Proyecto' && <span>Ensueño / {active}</span>}
            <button type="button" onClick={() => setContentOpen(false)} aria-label="Cerrar carpeta">×</button>
          </div>
          {(active === 'Archivos' || active === 'Proyecto' || active === 'Ventanas') && <button className={styles.archiveStageClose} type="button" onClick={() => setContentOpen(false)}>← Volver a las carpetas</button>}
          <div ref={contentPanelRef} className={styles.contentPanel}>{renderSection(active, setMessage, message, highlightedFolder, handlePlaybackChange)}</div>
          {active !== 'Archivos' && <Character glitching={distorting && !introIsOpen && !transmediaPlaybackOpen} visible={sectionImanVisible} />}
          {active !== 'Archivos' && <div className={`${styles.speech} ${styles.sectionImanTransition} ${sectionImanVisible ? styles.sectionImanVisible : styles.sectionImanHidden}`}>
            <span className={styles.speaker}><i aria-hidden="true" />I-Man dice</span>
            <p>{message}</p>
          </div>}
        </section>
      )}

      {introStep <= surveyQuestions.length + 2 && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="intro-title">
          <div key={introStep} className={`${styles.modal} ${introStep >= 2 ? styles.surveyModal : ''} ${introStep === 0 ? styles.surveyPromptModal : ''} ${introStep === 0 ? styles.welcomePaperModal : ''} ${introStep >= 2 && introStep <= surveyQuestions.length + 1 ? styles.surveyQuestionModal : ''} ${introStep === surveyQuestions.length + 2 ? styles.surveyFinalModal : ''}`}>
            <div className={styles.modalBar}>{introStep === 0 ? 'Inicio / transmisión 001' : 'Encuesta / transmisión 002'}</div>
            {introStep === 0 ? (
              <div className={styles.modalBody}>
                <span className={styles.modalIndex}>Hola de Nuevo</span>
                <h2 id="intro-title">BIENVENIDO<br />AL MUNDO DE ENSUEÑO.</h2>
                <p>Ensueño explora las ideas que aparecen cuando la realidad se mezcla con la imaginación. Aquí cada fragmento abre una forma diferente de mirar.</p>
                <button type="button" onClick={() => {
                  setDistorting(false);
                  setSurveyPending(false);
                  setSurveyReminderVisible(false);
                  setIntroStep(surveyQuestions.length + 3);
                }}>Siguiente</button>
              </div>
            ) : introStep >= 2 && introStep <= surveyQuestions.length + 1 ? (() => {
              const questionIndex = introStep - 2;
              const question = surveyQuestions[questionIndex];
              const answer = surveyAnswers[questionIndex];

              const renderQuestion = (
                index: number,
                currentQuestion: (typeof surveyQuestions)[number],
                currentAnswer: number | null,
              ) => {
                const number = index + 1;
                return (
                  <div className={`${styles.modalBody} ${styles.surveyBody} ${styles.surveyPaperBody}`}>
                    <div className={styles.surveyProgress} aria-label={`Pregunta ${number} de ${surveyQuestions.length}`}>
                      <span>Pregunta {number} / {surveyQuestions.length}</span>
                      <i style={{ width: `${(number / surveyQuestions.length) * 100}%` }} />
                    </div>
                    <h2 id="intro-title" className={currentQuestion.text.length > 82 ? styles.surveyQuestionLong : ''}>{currentQuestion.text}</h2>
                    <div className={styles.surveyPaperOptions} role="group" aria-label={`Respuesta a la pregunta ${number}`}>
                      {surveyValues.map((value) => (
                        <button
                          key={value}
                          className={currentAnswer === value ? styles.surveyOptionSelected : ''}
                          type="button"
                          aria-pressed={currentAnswer === value}
                          onClick={() => setSurveyAnswers((current) => current.map((item, answerIndex) => answerIndex === index ? value : item))}
                        >
                          <span aria-hidden="true">{currentAnswer === value ? '✓' : ''}</span>
                          {value}%
                        </button>
                      ))}
                    </div>
                    <div className={styles.surveyPaperActions}>
                      <button type="button" onClick={() => turnSurveyPage(-1)} aria-label="Pregunta anterior">←</button>
                      <button
                        type="button"
                        disabled={currentAnswer === null}
                        onClick={() => turnSurveyPage(1)}
                        aria-label={number === surveyQuestions.length ? 'Finalizar encuesta' : 'Siguiente pregunta'}
                      >
                        {number === surveyQuestions.length ? '✓' : '→'}
                      </button>
                    </div>
                  </div>
                );
              };

              return (
                <>
                  <div className={styles.surveyPageStatic}>
                    {renderQuestion(questionIndex, question, answer)}
                  </div>
                  <aside className={styles.surveyCompanion} aria-label="Mensaje de I-Man">
                    <div className={`${styles.surveyCompanionBubble} ${surveyCompanionBubbleVisible ? '' : styles.surveyCompanionBubbleHidden}`}>
                      <span><i aria-hidden="true" />I-Man dice</span>
                      <p>{surveyCompanionMessages[surveyCompanionMessageIndex]}</p>
                    </div>
                    <Image
                      className={styles.surveyCompanionIris}
                      src="/images/ensueno-pixel-iris-transparent.png"
                      alt="I-Man acompañando la encuesta"
                      width={1254}
                      height={1254}
                    />
                  </aside>
                </>
              );
            })() : (
              <>
                <div className={styles.surveyFinalPaper}>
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
                </div>
                <aside className={`${styles.surveyCompanion} ${styles.surveyFinalCompanion}`} aria-label="Mensaje final de I-Man">
                  <div className={styles.surveyCompanionBubble}>
                    <span><i aria-hidden="true" />I-Man dice</span>
                    <p>Supongo que ahora tienes algunas cosas en qué pensar.</p>
                  </div>
                  <Image
                    className={styles.surveyCompanionIris}
                    src="/images/ensueno-pixel-iris-transparent.png"
                    alt="I-Man al finalizar la encuesta"
                    width={1254}
                    height={1254}
                  />
                </aside>
              </>
            )}
          </div>
        </div>
      )}

    </main>
  );
}

function Character({ glitching, visible }: { glitching: boolean; visible: boolean }) {
  return (
    <div className={`${styles.character} ${styles.sectionImanTransition} ${visible ? styles.sectionImanVisible : styles.sectionImanHidden} ${glitching ? styles.characterGlitching : ''}`}>
      <Image
        className={`${styles.characterImage} ${styles.characterIris}`}
        src="/images/ensueno-pixel-iris-transparent.png"
        alt="I-Man, el iris de Ensueño"
        width={1254}
        height={1254}
        priority
      />
    </div>
  );
}

function TestimonialForm({ onMessage }: { onMessage: (message: string) => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const submitTestimonial = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');
    setErrorMessage('');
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
    const result = await response?.json().catch(() => null) as { error?: string } | null;

    if (response?.ok) {
      form.reset();
      setStatus('success');
      onMessage('Tu testimonio fue enviado. Gracias por compartir una parte de tu sueño.');
      return;
    }

    setStatus('error');
    setErrorMessage(result?.error ?? 'No se pudo enviar. Inténtalo nuevamente en unos minutos.');
    onMessage('No pude enviar tu testimonio. Inténtalo nuevamente en unos minutos.');
  };

  return <form className={styles.testimonialForm} onSubmit={submitTestimonial}>
    <label>Correo electrónico<input name="email" type="email" autoComplete="email" maxLength={160} required placeholder="tu@correo.com" /></label>
    <label>Nombre completo<input name="fullName" type="text" autoComplete="name" minLength={3} maxLength={100} required placeholder="Nombres y apellidos" /></label>
    <label>Testimonio<textarea name="testimony" minLength={20} maxLength={1200} required rows={5} placeholder="Cuéntanos tu experiencia..." /></label>
    <label className={styles.honeypot} aria-hidden="true">Sitio web<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
    <div className={styles.formFooter}>
      <small>Tu correo solo se usará para revisar este testimonio.</small>
      <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Enviando…' : 'Enviar testimonio'}</button>
    </div>
    <div className={styles.formStatus} aria-live="polite">
      {status === 'success' && '✓ Testimonio enviado correctamente.'}
      {status === 'error' && errorMessage}
    </div>
  </form>;
}

function TestimonialSection({ onMessage, bubbleMessage, highlightedFolder }: { onMessage: (message: string) => void; bubbleMessage: string; highlightedFolder: number }) {
  const [expanded, setExpanded] = useState(true);
  const [archives, setArchives] = useState<PublicArchive[]>([]);
  const [selectedArchive, setSelectedArchive] = useState<PublicArchive | null>(null);
  const [openArchive, setOpenArchive] = useState<OpenArchive | null>(null);
  const [archivePassword, setArchivePassword] = useState('');
  const [archiveError, setArchiveError] = useState('');
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [archiveImanVisible, setArchiveImanVisible] = useState(false);
  const [testimonialFormOpen, setTestimonialFormOpen] = useState(false);

  useEffect(() => {
    fetch('/api/archivos').then((response) => response.ok ? response.json() : null).then((result: { archives?: PublicArchive[] } | null) => setArchives(result?.archives ?? [])).catch(() => setArchives([]));
  }, []);

  useEffect(() => {
    let hideTimer = 0;
    const reveal = () => {
      setArchiveImanVisible(true);
      hideTimer = window.setTimeout(() => setArchiveImanVisible(false), 6000);
    };
    const firstReveal = window.setTimeout(reveal, 2200);
    const interval = window.setInterval(reveal, 10500);
    return () => { window.clearTimeout(firstReveal); window.clearTimeout(hideTimer); window.clearInterval(interval); };
  }, []);

  const closeArchive = () => { setSelectedArchive(null); setOpenArchive(null); setArchivePassword(''); setArchiveError(''); };
  const openTestimonialForm = () => {
    closeArchive();
    setTestimonialFormOpen(true);
    onMessage('Este archivo está abierto para ti. Comparte tu experiencia con I-Man.');
  };

  const requestArchive = async (archive: PublicArchive, passwordValue: string) => {
    setArchiveLoading(true); setArchiveError('');
    const response = await fetch('/api/archivos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: archive.id, password: passwordValue }) }).catch(() => null);
    const result = await response?.json().catch(() => null) as (OpenArchive & { error?: string }) | null;
    setArchiveLoading(false);
    if (!response?.ok || !result) { setArchiveError(result?.error ?? 'No se pudo abrir el archivo.'); return; }
    setOpenArchive(result);
    setArchivePassword('');
    onMessage(`Acceso concedido: ${result.title}.`);
  };

  const selectArchive = (archive: PublicArchive) => {
    setSelectedArchive(archive); setOpenArchive(null); setArchivePassword(''); setArchiveError('');
    onMessage(archive.protected ? `Archivo protegido: ${archive.title}.` : `Abriendo archivo: ${archive.title}.`);
    if (!archive.protected) void requestArchive(archive, '');
  };

  const unlockArchive = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedArchive) return;
    await requestArchive(selectedArchive, archivePassword);
  };

  return (
    <div className={styles.testimonialsView}>
      <div className={`${styles.archiveConstellation} ${expanded ? styles.archiveConstellationOpen : ''}`}>
        {expanded && <svg className={styles.archiveConnections} viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
          <line x1="500" y1="310" x2="100" y2="310" stroke="#4d347b" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          {archives.slice(0, 10).map((archive, index) => <line
            key={archive.id}
            x1="500"
            y1="310"
            x2={archivePositions[index].x * 10}
            y2={archivePositions[index].y * 6.2}
            stroke="#4d347b"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />)}
        </svg>}
        <button className={styles.archiveHub} type="button" onClick={() => setExpanded((current) => !current)} aria-expanded={expanded}>
          <i className={styles.desktopFolder} aria-hidden="true" />
          <span>Archivos</span>
        </button>
        {expanded && <div className={`${styles.archiveSlot} ${styles.testimonialArchiveSlot}`}>
          <button type="button" onClick={openTestimonialForm} aria-label="Enviar un testimonio a I-Man">
            <i aria-hidden="true"><b className={styles.archivePlus}>+</b></i>
            <span>Tu testimonio</span>
          </button>
        </div>}
        {expanded && archives.slice(0, 10).map((archive, index) => (
          <div
            className={styles.archiveSlot}
            key={archive.id}
            style={{ gridColumn: archivePositions[index].column, gridRow: archivePositions[index].row }}
          >
            <button
              className={index === highlightedFolder ? styles.highlightedArchiveNode : ''}
              type="button"
              onClick={() => selectArchive(archive)}
            >
              <i aria-hidden="true">{archive.protected && <b>🔒</b>}</i>
              <span>{archive.alias}</span>
            </button>
          </div>
        ))}
        {archives.length === 0 && <p className={styles.archiveEmpty}>Aún no hay archivos publicados.</p>}
        <aside className={`${styles.archiveIman} ${archiveImanVisible ? styles.archiveImanVisible : ''}`} aria-hidden={!archiveImanVisible} onClick={() => setArchiveImanVisible(false)}>
          <div className={styles.archiveImanBubble}>{bubbleMessage}</div>
          <Image src="/images/ensueno-pixel-iris-transparent.png" alt="I-Man" width={1254} height={1254} />
        </aside>
      </div>
      {selectedArchive && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="archive-testimonial-title" onMouseDown={closeArchive}>
          <article className={`${styles.modal} ${styles.archiveModal} ${openArchive ? styles.archiveReadingModal : ''}`} onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.testimonialModalBar}>
              <span>Ensueño / archivo</span>
              <button type="button" onClick={closeArchive} aria-label="Cerrar archivo">×</button>
            </div>
            {openArchive ? <div className={styles.archiveContent}>
              <span className={styles.formIndex}>Archivo abierto · {openArchive.alias}</span>
              <h2 id="archive-testimonial-title">{openArchive.title}</h2>
              <blockquote>“{openArchive.testimony}”</blockquote>
            </div> : selectedArchive.protected ? <form className={styles.archiveUnlockForm} onSubmit={unlockArchive}>
              <span className={styles.formIndex}>Señal protegida</span>
              <h2 id="archive-testimonial-title">{selectedArchive.title}</h2>
              <p>Introduce la contraseña para revelar este testimonio.</p>
              <label>Contraseña<input type="password" autoFocus value={archivePassword} onChange={(event) => { setArchivePassword(event.target.value); setArchiveError(''); }} required /></label>
              <div className={styles.gateError} aria-live="polite">{archiveError}</div>
              <div className={styles.gateActions}><button type="button" onClick={closeArchive}>Cancelar</button><button className={styles.primaryAction} type="submit" disabled={archiveLoading}>{archiveLoading ? 'Validando…' : 'Abrir archivo'}</button></div>
            </form> : <div className={styles.archiveUnlockForm}>
              <span className={styles.formIndex}>Archivo de acceso libre</span>
              <h2 id="archive-testimonial-title">{selectedArchive.title}</h2>
              <p>{archiveLoading ? 'Abriendo archivo…' : archiveError || 'Preparando el contenido…'}</p>
              <div className={styles.gateActions}><button type="button" onClick={closeArchive}>Cerrar</button></div>
            </div>}
          </article>
        </div>
      )}
      {testimonialFormOpen && <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="testimonial-form-title" onMouseDown={() => setTestimonialFormOpen(false)}>
        <article className={`${styles.modal} ${styles.testimonialModal}`} onMouseDown={(event) => event.stopPropagation()}>
          <div className={styles.testimonialModalBar}>
            <span>Ensueño / comparte tu archivo</span>
            <button type="button" onClick={() => setTestimonialFormOpen(false)} aria-label="Cerrar formulario">×</button>
          </div>
          <div className={styles.testimonialModalBody}>
            <div className={styles.testimonialInvite}>
              <span className={styles.formIndex}>Comparte tu archivo</span>
              <h2 id="testimonial-form-title">Déjanos tu experiencia</h2>
              <p>Escribe aquello que soñaste o imaginaste. El mensaje llegará de manera privada al correo de I-Man.</p>
            </div>
            <TestimonialForm onMessage={onMessage} />
          </div>
        </article>
      </div>}
    </div>
  );
}

function renderSection(active: Section, setMessage: (message: string) => void, bubbleMessage: string, highlightedFolder: number, onPlaybackChange: (playing: boolean) => void) {
  if (active === 'Proyecto') return <div className={styles.projectView}>
    <h1>¿Dónde te encuentras?</h1>
    <p>Te encuentras en <strong>ENSUEÑO.DEV</strong>, un espacio donde la realidad y los mundos imaginados se encuentran. Este archivo nace de una necesidad: observar y dar a conocer algo que muchas veces pasa desapercibido, la ensoñación desadaptativa.</p>
    <p>A menudo, imaginar se entiende como una experiencia inofensiva, un refugio al que podemos acudir cuando la realidad no parece suficiente. Pero, ¿qué ocurre cuando ese refugio deja de serlo? Detrás de algunos mundos imaginarios pueden existir situaciones difíciles de afrontar, emociones que no encuentran respuesta y realidades que aún necesitan ser atendidas.</p>
    <p>Por eso, este espacio no busca idealizar los mundos imaginarios, sino acercarse a lo que puede existir detrás de ellos. Aquí encontrarás información sobre la ensoñación desadaptativa, testimonios, un test y fragmentos de este universo ficcional.</p>
    <p>Todo esto forma parte de un universo que conecta lo real con lo onírico y lo digital. Quizás algunas cosas te resulten familiares; otras podrían parecerte completamente ajenas. Yo me encargo de observar y archivar estas manifestaciones. Soy <strong>I-MAN</strong>, y este es el lugar donde reúno aquello que merece ser visto.</p>
    <p className={styles.projectWelcome}>Bienvenid@</p>
  </div>;
  if (active === 'Archivos') return <TestimonialSection onMessage={setMessage} bubbleMessage={bubbleMessage} highlightedFolder={highlightedFolder} />;
  return <TransmediaSection onMessage={setMessage} onPlaybackChange={onPlaybackChange} />;
}
