'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import styles from './inicio.module.css';
import TransmediaSection from './TransmediaSection';

const sections = ['Proyecto', 'Archivos', 'Transmedia'] as const;
type Section = (typeof sections)[number];
type PublicArchive = { id: string; title: string; alias: string; sort_order: number; created_at: string };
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
  'No hay una respuesta correcta. Elige el porcentaje que mejor represente tu experiencia.',
  'Tómate un momento. Piensa en lo que ocurre normalmente, no solo en un día particular.',
  'Puedes avanzar a tu ritmo. I-Man guardará cada respuesta dentro de este recorrido.',
  'Observa la pregunta con calma y marca la opción que sientas más cercana.',
] as const;

const archivePositions = [
  { x: 10, y: 16.7, column: 1, row: 1 }, { x: 30, y: 16.7, column: 2, row: 1 },
  { x: 70, y: 16.7, column: 4, row: 1 }, { x: 90, y: 16.7, column: 5, row: 1 },
  { x: 90, y: 50, column: 5, row: 2 }, { x: 90, y: 83.3, column: 5, row: 3 },
  { x: 70, y: 83.3, column: 4, row: 3 }, { x: 30, y: 83.3, column: 2, row: 3 },
  { x: 10, y: 83.3, column: 1, row: 3 }, { x: 10, y: 50, column: 1, row: 2 },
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

const ambientMessages: Record<Section, readonly string[]> = {
  Proyecto: [
    'Cada archivo guarda una pista. Mira despacio; algunas ideas aparecen cuando dejas de buscarlas.',
    'Este universo nació entre recuerdos, imágenes y preguntas que todavía siguen despiertas.',
    'No todo lo que ves tiene una sola lectura. Elige un fragmento y construye la tuya.',
  ],
  Archivos: [
    'Cada carpeta pertenece a una voz distinta. Abre una y escucha lo que soñó.',
    'Los testimonios convierten experiencias privadas en rastros compartidos.',
    'Tal vez una de estas historias se parezca más a la tuya de lo que imaginas.',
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
  const [contentOpen, setContentOpen] = useState(false);
  const [introStep, setIntroStep] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<(number | null)[]>(() => Array(surveyQuestions.length).fill(null));
  const [sound, setSound] = useState(false);
  const [distorting, setDistorting] = useState(false);
  const [transmediaPlaybackOpen, setTransmediaPlaybackOpen] = useState(false);
  const [highlightedFolder, setHighlightedFolder] = useState(0);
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
    const copy: Record<Section, string> = {
      Proyecto: 'Aquí conocerás el origen de este universo y la idea que lo mantiene despierto.',
      Archivos: 'Abre la carpeta y descubre los testimonios protegidos que contiene.',
      Transmedia: 'Historias que se expanden entre imagen, sonido, texto y movimiento.',
    };
    if (section !== active) {
      setActive(section);
      setMessage(copy[section]);
    }
    setSurveyReminderVisible(false);
    setContentOpen(true);
  };

  const turnSurveyPage = (direction: 1 | -1) => {
    setIntroStep((current) => Math.max(1, current + direction));
  };

  if (!entryValidated) return null;

  return (
    <main className={`${styles.page} ${distorting && !introIsOpen && !transmediaPlaybackOpen ? styles.distorting : ''}`}>
      <div className={styles.noise} aria-hidden="true" />
      <div className={styles.glitchLayer} aria-hidden="true" />
      <header className={styles.header}>
        <Link className={styles.logo} href="/" aria-label="Volver a la portada">
          <span className={styles.logoTopline}>
            <span className={styles.logoDream} data-text="ensueñ">ensueñ</span>
            <Image className={styles.logoIris} src="/images/ensueno-pixel-iris-transparent.png" alt="" width={1254} height={1254} priority />
          </span>
          <span className={styles.logoCom}>com</span>
        </Link>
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
        <Link className={styles.backHome} href="/" aria-label="Volver a la pantalla inicial">
          <span aria-hidden="true">←</span> Volver al inicio
        </Link>
        {!contentOpen && (
          <>
            <Image
              className={styles.desktopIrisLarge}
              src="/images/ensueno-pixel-iris-transparent.png"
              alt=""
              aria-hidden="true"
              width={1254}
              height={1254}
              priority
            />
            <div className={styles.desktopWelcomeBubble} aria-hidden="true">
              Selecciona una carpeta para comenzar.
            </div>
          </>
        )}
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

      {contentOpen && (
        <section className={`${styles.stage} ${active === 'Archivos' ? styles.archiveStage : ''}`} role="dialog" aria-modal="true" aria-label={`Carpeta ${active}`}>
          <div className={styles.contentWindowBar}>
            <span>Ensueño / {active}</span>
            <button type="button" onClick={() => setContentOpen(false)} aria-label="Cerrar carpeta">×</button>
          </div>
          {active === 'Archivos' && <button className={styles.archiveStageClose} type="button" onClick={() => setContentOpen(false)}>← Volver a las carpetas</button>}
          <div ref={contentPanelRef} className={styles.contentPanel}>{renderSection(active, setMessage, highlightedFolder, handlePlaybackChange)}</div>
          {active !== 'Archivos' && <Character glitching={distorting && !introIsOpen && !transmediaPlaybackOpen} />}
          {active !== 'Archivos' && <div className={styles.speech}>
            <span className={styles.speaker}><i aria-hidden="true" />I-Man dice</span>
            <p>{message}</p>
          </div>}
        </section>
      )}

      {introStep <= surveyQuestions.length + 2 && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="intro-title">
          <div key={introStep} className={`${styles.modal} ${introStep > 0 ? styles.surveyModal : ''} ${introStep <= 1 ? styles.surveyPromptModal : ''} ${introStep === 0 ? styles.welcomePaperModal : ''} ${introStep >= 2 && introStep <= surveyQuestions.length + 1 ? styles.surveyQuestionModal : ''} ${introStep === surveyQuestions.length + 2 ? styles.surveyFinalModal : ''}`}>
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
                    <div className={styles.surveyCompanionBubble}>
                      <span><i aria-hidden="true" />I-Man dice</span>
                      <p>{surveyCompanionMessages[questionIndex % surveyCompanionMessages.length]}</p>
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
                    <p>Has completado esta transmisión. El recorrido puede continuar cuando estés listo.</p>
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

      {surveyPending && surveyReminderVisible && !introIsOpen && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="survey-invitation-title" onMouseDown={() => setSurveyReminderVisible(false)}>
          <div className={`${styles.modal} ${styles.surveyInvitation} ${styles.surveyPromptModal}`} onMouseDown={(event) => event.stopPropagation()}>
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

    </main>
  );
}

function Character({ glitching }: { glitching: boolean }) {
  return (
    <div className={`${styles.character} ${glitching ? styles.characterGlitching : ''}`}>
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

function TestimonialSection({ onMessage, highlightedFolder }: { onMessage: (message: string) => void; highlightedFolder: number }) {
  const [expanded, setExpanded] = useState(true);
  const [archives, setArchives] = useState<PublicArchive[]>([]);
  const [selectedArchive, setSelectedArchive] = useState<PublicArchive | null>(null);
  const [openArchive, setOpenArchive] = useState<OpenArchive | null>(null);
  const [archivePassword, setArchivePassword] = useState('');
  const [archiveError, setArchiveError] = useState('');
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [archiveImanVisible, setArchiveImanVisible] = useState(false);

  useEffect(() => {
    fetch('/api/archivos').then((response) => response.ok ? response.json() : null).then((result: { archives?: PublicArchive[] } | null) => setArchives(result?.archives ?? [])).catch(() => setArchives([]));
  }, []);

  useEffect(() => {
    let hideTimer = 0;
    const reveal = () => {
      setArchiveImanVisible(true);
      hideTimer = window.setTimeout(() => setArchiveImanVisible(false), 3600);
    };
    const firstReveal = window.setTimeout(reveal, 2200);
    const interval = window.setInterval(reveal, 10500);
    return () => { window.clearTimeout(firstReveal); window.clearTimeout(hideTimer); window.clearInterval(interval); };
  }, []);

  const closeArchive = () => { setSelectedArchive(null); setOpenArchive(null); setArchivePassword(''); setArchiveError(''); };

  const unlockArchive = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedArchive) return;
    setArchiveLoading(true); setArchiveError('');
    const response = await fetch('/api/archivos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: selectedArchive.id, password: archivePassword }) }).catch(() => null);
    const result = await response?.json().catch(() => null) as (OpenArchive & { error?: string }) | null;
    setArchiveLoading(false);
    if (!response?.ok || !result) { setArchiveError(result?.error ?? 'No se pudo abrir el archivo.'); return; }
    setOpenArchive(result);
    setArchivePassword('');
    onMessage(`Acceso concedido: ${result.title}.`);
  };

  return (
    <div className={styles.testimonialsView}>
      <div className={`${styles.archiveConstellation} ${expanded ? styles.archiveConstellationOpen : ''}`}>
        {expanded && <svg className={styles.archiveConnections} viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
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
        {expanded && archives.slice(0, 10).map((archive, index) => (
          <div
            className={styles.archiveSlot}
            key={archive.id}
            style={{ gridColumn: archivePositions[index].column, gridRow: archivePositions[index].row }}
          >
            <button
              className={index === highlightedFolder ? styles.highlightedArchiveNode : ''}
              type="button"
              onClick={() => { setSelectedArchive(archive); setOpenArchive(null); setArchivePassword(''); setArchiveError(''); onMessage(`Archivo protegido: ${archive.title}.`); }}
            >
              <i aria-hidden="true"><b>🔒</b></i>
              <span>{archive.alias}</span>
            </button>
          </div>
        ))}
        {archives.length === 0 && <p className={styles.archiveEmpty}>Aún no hay archivos publicados.</p>}
        <aside className={`${styles.archiveIman} ${archiveImanVisible ? styles.archiveImanVisible : ''}`} aria-hidden={!archiveImanVisible} onClick={() => setArchiveImanVisible(false)}>
          <div className={styles.archiveImanBubble}>Cada documento guarda una voz. Elige uno y descubre su clave.</div>
          <Image src="/images/ensueno-pixel-iris-transparent.png" alt="I-Man" width={1254} height={1254} />
        </aside>
      </div>
      {selectedArchive && (
        <div className={styles.modalLayer} role="dialog" aria-modal="true" aria-labelledby="archive-testimonial-title" onMouseDown={closeArchive}>
          <article className={`${styles.modal} ${styles.archiveModal}`} onMouseDown={(event) => event.stopPropagation()}>
            <div className={styles.testimonialModalBar}>
              <span>Ensueño / archivo protegido</span>
              <button type="button" onClick={closeArchive} aria-label="Cerrar archivo">×</button>
            </div>
            {openArchive ? <div className={styles.archiveContent}>
              <span className={styles.formIndex}>Archivo abierto · {openArchive.alias}</span>
              <h2 id="archive-testimonial-title">{openArchive.title}</h2>
              <blockquote>“{openArchive.testimony}”</blockquote>
              <button type="button" onClick={closeArchive}>Cerrar archivo</button>
            </div> : <form className={styles.archiveUnlockForm} onSubmit={unlockArchive}>
              <span className={styles.formIndex}>Señal protegida</span>
              <h2 id="archive-testimonial-title">{selectedArchive.title}</h2>
              <p>Introduce la contraseña para revelar este testimonio.</p>
              <label>Contraseña<input type="password" autoFocus value={archivePassword} onChange={(event) => { setArchivePassword(event.target.value); setArchiveError(''); }} required /></label>
              <div className={styles.gateError} aria-live="polite">{archiveError}</div>
              <div className={styles.gateActions}><button type="button" onClick={closeArchive}>Cancelar</button><button className={styles.primaryAction} type="submit" disabled={archiveLoading}>{archiveLoading ? 'Validando…' : 'Abrir archivo'}</button></div>
            </form>}
          </article>
        </div>
      )}
    </div>
  );
}

function renderSection(active: Section, setMessage: (message: string) => void, highlightedFolder: number, onPlaybackChange: (playing: boolean) => void) {
  if (active === 'Proyecto') return <div className={styles.projectView}>
    <span className={styles.index}>01 / Proyecto</span>
    <h1>¿Qué es la<br />ensoñación<br />desadaptativa?</h1>
    <p>La ensoñación desadaptativa es un fenómeno psicológico que reconstruye la realidad en sus mentes, creando mundos imaginarios con historias tan elaboradas que pueden resultar difíciles de abandonar. Eli Somer, psicólogo clínico que propuso el término en 2002, estudió cómo estas fantasías sirven como vía de escape de lo que no podemos afrontar hasta que interfiere con nuestra vida cotidiana.</p>
    <p>En un país donde la salud mental aún parece ocupar un segundo plano, ciertos fenómenos continúan existiendo incluso sin ser nombrados. Mientras tanto, hay quienes habitan estos mundos en silencio, sin saber que no son los únicos.</p>
  </div>;
  if (active === 'Archivos') return <TestimonialSection onMessage={setMessage} highlightedFolder={highlightedFolder} />;
  return <TransmediaSection onMessage={setMessage} onPlaybackChange={onPlaybackChange} />;
}
