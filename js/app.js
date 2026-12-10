/* ==========================================================================
   CYBERLAB ASIR EXAM SIMULATOR - INTERACTIVE CORE ENGINE (app.js)
   ========================================================================== */

// --- HELPER FUNCTIONS ---
function getAvatarUrl(url) {
    if (!url) return "images/avatar_1.svg";
    if (url.startsWith("images/") || url.startsWith("http://") || url.startsWith("https://") || url.startsWith("./") || url.includes("/")) {
        return url;
    }
    return `images/${url}`;
}

// --- GLOBAL APPLICATION STATE ---
let state = {
    studentName: "",
    xp: 0,
    level: 0,
    rank: "Junior SysAdmin",
    theme: "dark",
    language: "es", // Default language
    role: "alumno",  // 'alumno' or 'admin'
    dailyStreak: 0,
    activeDates: [],
    avatarUrl: "images/avatar_1.svg",
    activeAdSlide: 0,
    specialties: {
        networking: "locked",
        sysadmin: "locked",
        cybersec: "locked",
        cloud: "locked"
    },
    
    // Performance Statistics
    completedTests: 0,
    totalAnsweredQuestions: 0,
    correctAnsweredQuestions: 0,
    
    // Daily Mission
    dailyMissionCompleted: false,
    dailyMissionClaimed: false,
    currentMissionId: 1,
    lastRerollDate: "",
    lastActiveDate: "",
    missionsList: [
        { id: 1, desc: "Superar 1 test de cualquier módulo con nota de 5.0 o superior.", desc_en: "Pass 1 test from any module with a grade of 5.0 or higher.", check: (score, area, correct, incorrect) => score >= 5.0 },
        { id: 2, desc: "Completar un test de Redes y Protocolos con nota de 6.0 o superior.", desc_en: "Complete a Networking & Protocols test with a grade of 6.0 or higher.", check: (score, area, correct, incorrect) => area === "juridica" && score >= 6.0 },
        { id: 3, desc: "Completar un test de Sistemas Linux & Windows con nota de 6.0 o superior.", desc_en: "Complete a Linux & Windows Systems test with a grade of 6.0 or higher.", check: (score, area, correct, incorrect) => area === "socioprofesional" && score >= 6.0 },
        { id: 4, desc: "Completar un test de Ciberseguridad con nota de 6.0 o superior.", desc_en: "Complete a Cybersecurity test with a grade of 6.0 or higher.", check: (score, area, correct, incorrect) => area === "tecnicoprofesional" && score >= 6.0 },
        { id: 5, desc: "Completar un test de Cloud y Automatización con nota de 6.0 o superior.", desc_en: "Complete a Cloud & Automation test with a grade of 6.0 or higher.", check: (score, area, correct, incorrect) => area === "instrumental" && score >= 6.0 },
        { id: 6, desc: "Responder al menos 7 preguntas correctamente en un solo test.", desc_en: "Answer at least 7 questions correctly in a single test.", check: (score, area, correct, incorrect) => correct >= 7 },
        { id: 7, desc: "Lograr una nota excelente de 8.0 o superior en cualquier test.", desc_en: "Achieve an excellent grade of 8.0 or higher in any test.", check: (score, area, correct, incorrect) => score >= 8.0 },
        { id: 8, desc: "Completar un test con menos de 2 respuestas incorrectas.", desc_en: "Complete a test with fewer than 2 incorrect answers.", check: (score, area, correct, incorrect) => incorrect < 2 },
        { id: 9, desc: "Aprobar un test superando 6.5 aciertos netos.", desc_en: "Pass a test with at least 6.5 net correct answers.", check: (score, area, correct, incorrect) => (correct - incorrect / 2) >= 6.5 },
        { id: 10, desc: "Responder correctamente al menos 9 preguntas en un solo test.", desc_en: "Answer at least 9 questions correctly in a single test.", check: (score, area, correct, incorrect) => correct >= 9 }
    ],
    
    // Test states
    activeArea: "juridica",
    activeTestId: 1,
    questionsDatabase: null,
    activeQuestions: [],
    currentQuestionIndex: 0,
    userAnswers: [],
    flaggedQuestions: [],
    reviewMode: false,
    
    // Timer
    timerSeconds: 600, // 10 minutes countdown for demo tests
    timerInterval: null,
    
    // Audio & Filter state
    muteAudio: localStorage.getItem("cyberlab_muteAudio") === "true",
    reviewFilter: "all"
};

// --- TRANSLATIONS DICTIONARY ---
const i18n = {
    es: {
        "lbl-select-lang": "IDIOMA:",
        "lbl-career-level": "Nivel de Carrera:",
        "lbl-experience": "Experiencia",
        "lbl-help-center": "Centro de Ayuda Rápida",
        "lbl-help-desc": "Bienvenido a CyberLab ASIR. Utiliza el menú lateral para acceder a los módulos de test, rangos, perfil y arquitectura técnica.",
        "lbl-help-card-tests": "Simulador de Tests",
        "lbl-help-card-gamification": "Rangos y XP",
        "lbl-help-card-missions": "Misiones Diarias",
        "lbl-help-card-settings": "Temas y Ajustes",
        "lbl-help-card-install": "Instalar App",
        "lbl-help-card-admin-guide": "Añadir Tests (Admin)",
        "lbl-help-tap-view": "Pulsar para ver",
        "lbl-faq-admin-q1": "Guía Técnica: Cómo ampliar el banco de preguntas con Node.js",
        "lbl-faq-admin-a1": "<p>La base de datos de preguntas se genera automáticamente a partir de <code>scripts/concepts.json</code> mediante el compilador <code>scripts/generate_demo_questions.js</code>:</p><ol style=\"padding-left: 16px; margin: 12px 0;\"><li style=\"margin-bottom: 8px;\"><strong>Añadir conceptos en JSON:</strong> Edita <code>scripts/concepts.json</code> en el bloque del módulo correspondiente (<code>juridica</code>, <code>socioprofesional</code>, <code>tecnicoprofesional</code>, <code>instrumental</code>) con los campos <code>q</code>, <code>q_en</code>, opciones <code>a-d</code>, <code>correct</code> y explicación bilingüe.</li><li style=\"margin-bottom: 8px;\"><strong>Compilar la base de datos:</strong> Ejecuta en terminal:<br><code style=\"background: rgba(0, 0, 0, 0.3); padding: 2px 6px; border-radius: 4px; font-family: monospace; color: #fbbf24; display: inline-block; margin-top: 4px;\">npm run build:questions</code><br>Esto validará el esquema y regenerará <code>data/preguntas.json</code>.</li><li style=\"margin-bottom: 8px;\"><strong>Service Worker:</strong> Incrementa <code>CACHE_NAME</code> en <code>sw.js</code> cuando despliegues cambios importantes.</li></ol>",
        "lbl-faq-install-q1": "¿Cómo instalo esta aplicación en mi dispositivo?",
        "lbl-faq-install-a1": "Puedes instalar esta plataforma como una app nativa (PWA) de la siguiente manera:<br><br><strong>💻 En Ordenador (Chrome/Edge/Brave):</strong> Haz clic en el icono de instalar en la parte derecha de la barra de direcciones superior y pulsa <em>Instalar</em>.<br><br><strong>📱 En Android (Chrome):</strong> Abre el menú de <em>tres puntos</em> arriba a la derecha y selecciona <em>\"Instalar aplicación\"</em>.<br><br><strong>🍎 En iPhone/iPad (Safari):</strong> Pulsa <em>Compartir</em> y selecciona <em>\"Añadir a la pantalla de inicio\"</em>.",
        "lbl-faq-install-q2": "¿Cómo forzar la actualización o limpiar la caché si hay cambios?",
        "lbl-faq-install-a2": "Si has subido cambios nuevos y quieres limpiar la caché local del Service Worker, utiliza el siguiente botón para forzar una recarga limpia.",
        "lbl-faq-tests-q1": "¿Cómo apruebo un test del temario?",
        "lbl-faq-tests-a1": "Para superar un test debes obtener una calificación de 5.0 o superior. Cada acierto suma y cada error penaliza medio punto (0.5).",
        "lbl-faq-tests-q2": "¿Qué es el Simulacro de Examen (Test 4)?",
        "lbl-faq-tests-a2": "Es un examen cronometrado sin feedback inmediato hasta finalizarlo. Al terminar, podrás activar el \"Modo Revisión\" para filtrar aciertos, fallos y preguntas marcadas con su explicación técnica.",
        "lbl-faq-gam-q1": "¿Cómo acumulo puntos de experiencia (XP)?",
        "lbl-faq-gam-a1": "Ganarás XP al completar tests (+XP según aciertos netos) y al reclamar la misión diaria (+100 XP). En modo Administrador también puedes probar la consola de simulación.",
        "lbl-faq-gam-q2": "¿Cómo desbloqueo nuevos Rangos y la Credencial?",
        "lbl-faq-gam-a2": "A medida que acumules XP subirás de Nivel de Carrera (Niveles 4, 7 y 10) ascendiendo de Junior SysAdmin hasta Systems Architect y habilitando tu Credencial Digital en el Perfil.",
        "lbl-faq-miss-q1": "¿Cómo funciona la Misión Diaria?",
        "lbl-faq-miss-a1": "Cada día se te asigna una misión aleatoria (ej. aprobar un test, marcar una pregunta, conseguir una nota perfecta). Completa el objetivo requerido y pulsa el botón \"Reclamar Recompensa\" en tu panel para añadir +100 XP a tu perfil.",
        "lbl-faq-miss-q2": "¿Puedo cambiar una misión si es muy difícil?",
        "lbl-faq-miss-a2": "Sí, puedes pulsar el botón \"Cambiar Misión\" para recibir una nueva misión de forma gratuita. No obstante, solo se permite un cambio por día y este botón se bloqueará automáticamente una vez que la misión haya sido completada o reclamada.",
        "lbl-faq-set-q1": "¿Cómo alterno entre el modo claro y oscuro?",
        "lbl-faq-set-a1": "En la esquina superior derecha de la pantalla dispones del botón de tema (icono de Sol/Luna) para alternar al instante entre el modo táctico oscuro de alta visibilidad y el modo claro.",
        "lbl-faq-set-q2": "¿El simulador está adaptado para otros idiomas?",
        "lbl-faq-set-a2": "Sí, es completamente bilingüe. En el panel superior dispones de los botones \"ES\" y \"EN\" para alternar todo el contenido, la interfaz, los menús y las preguntas de los cuestionarios entre Español e Inglés en tiempo real.",
        
        "lbl-dev-title": "Consola Simuladora",
        "lbl-dev-desc": "Utiliza estos accesos directos para simular respuestas rápidas o forzar el ascenso.",
        "lbl-dev-btn1": " +50 XP (Acierto)",
        "lbl-dev-btn2": " Forzar Nivel 4",
        "lbl-dev-btn3": " Reiniciar Datos",
        
        "lbl-status-title": " Conexión del Simulador",
        "lbl-timeline-title": "Registro de Actividad",
        "lbl-server-status": "Banco de Preguntas:",
        "lbl-connected": "Conectado",
        "lbl-db-status": "Módulos Activos:",
        "lbl-login-subtitle": "SIMULADOR DE EXÁMENES PWA",
        "lbl-username-label": "NOMBRE COMPLETO",
        "lbl-username-placeholder": "Introduce tu nombre",
        "lbl-login-btn": "ENTRAR AL SIMULADOR",
        "lbl-quick-demo-btn": "Acceso Rápido (Modo Demo)",
        "lbl-login-footer": "Entorno Educativo PWA · Offline Ready",
        "lbl-firebase-demo": "Firebase Simulado (Modo Demo)",
        "lbl-auth-mode-login": "Iniciar Sesión",
        "lbl-auth-mode-register": "Registrarse",
        "lbl-toggle-to-register": "¿No tienes cuenta? Regístrate aquí",
        "lbl-toggle-to-login": "¿Ya tienes cuenta? Inicia sesión aquí",
        "lbl-logout-btn": "Cerrar Sesión",
        "lbl-email-label": "CORREO ELECTRÓNICO",
        "lbl-password-label": "CONTRASEÑA",
        "lbl-auth-divider": "O",
        "lbl-google-btn": "Continuar con Google (Simulado)",
        
        "lbl-nav-home": "Inicio",
        "lbl-nav-test": "Tests",
        "lbl-nav-ranks": "Rangos",
        "lbl-nav-profile": "Perfil",
        
        "lbl-welcome-back": "Bienvenido de nuevo,",
        "lbl-home-desc": "Aquí tienes el estado general de tu entrenamiento táctico y tus metas de hoy.",
        "lbl-stats-completed": "Tests Completados",
        "lbl-stats-success": "Porcentaje Aciertos",
        
        "lbl-daily-mission": "MISIÓN DIARIA",
        "lbl-mission-desc": "Superar 1 test de cualquier módulo con una nota aprobatoria (5.0 o superior).",
        "lbl-mission-reward": "Recompensa al reclamar: <strong>+100 XP Extra</strong>",
        "lbl-mission-claim": "Reclamar Recompensa",
        "lbl-mission-claimed": "Reclamado",
        "lbl-mission-incomplete": "Pendiente",
        "lbl-mission-completed": "¡Misión Cumplida!",
        
        "lbl-areas-title": "MÓDULOS DE ENTRENAMIENTO ASIR",
        "lbl-areas-subtitle": "Tests aislados por área técnica y modo examen",
        "lbl-mod-juridica": "Redes y Protocolos",
        "lbl-mod-juridica-desc": "Modelo OSI, TCP/IP, subnetting, DNS, DHCP, VLANs y HTTP.",
        "lbl-mod-socioprof": "Sistemas Linux & Windows",
        "lbl-mod-socioprof-desc": "Permisos, systemd, cron, PowerShell, Active Directory y fstab.",
        "lbl-mod-tecnicoprof": "Ciberseguridad",
        "lbl-mod-tecnicoprof-desc": "Tríada CIA, mínimo privilegio, XSS, MFA, SSH, DMZ y reglas RBAC.",
        "lbl-mod-instrumental": "Cloud, Web y Automatización",
        "lbl-mod-instrumental-desc": "PWA, Service Workers, Netlify, Firebase, Git y scripts Node.js.",
        "lbl-mod-test-info": "4 Tests (10 c/u)",
        "lbl-mod-active": "Activo",
        
        "lbl-back": "Volver",
        "lbl-selector-desc": "Cada test consta de 10 preguntas técnicas con explicación detallada.",
        "lbl-test-card1-title": "Test de Nivel 1: Fundamentos",
        "lbl-test-card1-desc": "10 preguntas de iniciación con corrección instantánea.",
        "lbl-test-card2-title": "Test de Nivel 2: Intermedio",
        "lbl-test-card2-desc": "10 preguntas barajadas para consolidar conceptos clave.",
        "lbl-test-card3-title": "Test de Nivel 3: Avanzado",
        "lbl-test-card3-desc": "10 preguntas técnicas y escenarios de administración.",
        "lbl-test-card4-title": "Simulacro Cronometrado",
        "lbl-test-card4-desc": "Cuestionario sin feedback inmediato ni explicaciones hasta finalizar.",
        "lbl-badge-exam": "MODO EXAMEN",
        "lbl-start-exam": "Iniciar Simulacro",
        "lbl-review-btn": "Revisar Preguntas",
        "lbl-exit-review": "Volver a Resultados",
        "lbl-review-banner": "Modo Revisión — Repasando respuestas del examen",
        "lbl-exit-review-main": "Salir de Revisión",
        
        "lbl-start": "Iniciar Test",
        "lbl-quiz-progress-title": "Progreso del Test",
        "lbl-explanation-title": "Fundamentación Técnica",
        "lbl-prev": "Anterior",
        "lbl-flag": "Marcar",
        "lbl-flagged": "Marcada",
        "lbl-next": "Siguiente",
        "lbl-quiz-grid-title": "Índice de Preguntas",
        "lbl-finish-btn": "Finalizar y Calificar",
        "lbl-legend-empty": "Vacía",
        "lbl-legend-correct": "Correcta",
        "lbl-legend-incorrect": "Incorrecta",
        "lbl-legend-flagged": "Marcada",
        
        "lbl-results-title": "TEST COMPLETADO",
        "lbl-results-official": "Resultados de Evaluación",
        "lbl-score-label": "Nota Final",
        "lbl-correct-label": "Aciertos",
        "lbl-incorrect-label": "Errores",
        "lbl-reward-title": "Recompensa Obtenida",
        "lbl-back-panel": "Volver al Inicio",
        "lbl-back-modules": "Volver a Módulos",
        "lbl-retry": "Reintentar Este Test",
        
        "lbl-ranks-title": "PLAN DE PROGRESIÓN TÉCNICA ASIR",
        "lbl-ranks-subtitle": "Progreso gamificado de tu carrera en sistemas y ciberseguridad",
        "lbl-unlocks-at": "Desbloquea en Nivel",
        "lbl-rank4-title": "Systems Architect",
        "lbl-rank4-desc": "Diseño de infraestructuras seguras, alta disponibilidad, automatización cloud y arquitectura de red.",
        "lbl-rank3-title": "Security Analyst",
        "lbl-rank3-desc": "Hardening de servidores, análisis de vulnerabilidades, reglas de acceso y monitorización.",
        "lbl-rank2-title": "Network Specialist",
        "lbl-rank2-desc": "Gestión de redes LAN/VLAN, servicios DNS/DHCP y administración avanzada Linux/Windows.",
        "lbl-rank1-title": "Junior SysAdmin",
        "lbl-rank1-status": "Nivel 1 - 3 (Activo)",
        "lbl-rank1-desc": "Estudiante de ASIR en fase de consolidación de fundamentos de sistemas, redes y seguridad.",
        
        "lbl-profile-subtitle": "Personaliza tu cuenta, exporta copias JSON o prueba el modo Administrador.",
        "lbl-profile-name": "Editar Datos de Usuario",
        "lbl-profile-avatar": "Selecciona tu Avatar",
        "lbl-mgmt-title": "Gestión de Usuarios (Demo)",
        "lbl-mgmt-desc": "Administra y restablece el progreso de los perfiles almacenados localmente.",
        
        "lbl-promo-title": "¡ASCENSO DE RANGO!",
        "lbl-promo-subtitle": "HAS ALCANZADO UN NUEVO NIVEL TÉCNICO",
        "lbl-new-rank-ofic": "Nuevo Rango Técnico:",
        "lbl-tip-unlocked": "Credencial Digital Habilitada",
        "lbl-unlocks-m3": "Nuevos desafíos técnicos disponibles en tu perfil.",
        "lbl-promo-btn": "CONTINUAR ENTRENAMIENTO",
        
        "rank-alumno": "Junior SysAdmin",
        "rank-vigilante": "Network Specialist",
        "rank-inspector": "Security Analyst",
        "rank-jefe": "Systems Architect",
        
        "log-welcome": "Usuario {name} ingresó correctamente en el simulador.",
        "log-folder-access": "Acceso al módulo: **{area}**.",
        "log-test-started": "Test {testId} de **{area}** INICIADO.",
        "log-correct-ans": "Acierto en pregunta **{num}**: Concepto verificado.",
        "log-wrong-ans": "Error en pregunta **{num}**: Revisando explicación técnica.",
        "log-flagged": "Pregunta **{num}** marcada para revisión.",
        "log-unflagged": "Quitada marca de revisión en pregunta **{num}**.",
        "log-timeout": "Expiró el tiempo límite del simulacro.",
        "log-exam-complete": "Completado Test {testId} de {area}. Aciertos: {correct}/{total}. Nota: {score}.",
        "log-level-up": "¡ASCENSO DE RANGO! Nivel 4 Alcanzado. Nuevo rango: **Network Specialist**.",
        "log-reset": "Progreso restablecido.",
        "log-theme-light": "Modo claro activado en la interfaz.",
        "log-theme-dark": "Modo oscuro activado en la interfaz.",
        
        "lbl-nav-presencial": "Arquitectura",
        "lbl-weekly-streak-title": "Racha Semanal de Estudio",
        "lbl-stats-streak": "Días de Racha",
        "lbl-mission-change": "Cambiar Misión",
        "lbl-results-penalty": "Penalización",
        "lbl-results-net-correct": "Aciertos Netos",
        "lbl-profile-role-mode": "Modo de Acceso",
        "lbl-role-alumno": "Alumno",
        "lbl-role-admin": "Administrador",
        "lbl-presencial-title": "Arquitectura Técnica del Proyecto",
        "lbl-presencial-subtitle": "Stack tecnológico, seguridad y funcionamiento offline implementado en la PWA",
        "lbl-contact-info": "Componentes Principales",
        "lbl-arch-stack-title": "Funcionalidades Implementadas",
        "lbl-tip-card-title": "CREDENCIAL DIGITAL DE ESPECIALISTA",
        "lbl-tip-card-subtitle": "CYBERLAB ASIR · EXAM SIMULATOR PWA",
        "lbl-tip-field-name": "ESTUDIANTE",
        "lbl-tip-field-number": "ID CREDENCIAL",
        "lbl-tip-field-rank": "RANGO",
        "lbl-tip-field-expiry": "EDICIÓN",
        "lbl-tip-status-pending": "EN FORMACIÓN / NIVEL < 4",
        "lbl-tip-status-active": "VERIFICADO / NIVEL >= 4",
        
        "lbl-ad1-badge": "Módulo ASIR",
        "lbl-ad1-title": "Entrena Redes, Linux, Ciberseguridad y Cloud",
        "lbl-ad1-desc": "Pon a prueba tus conocimientos técnicos con simulacros cronometrados, explicaciones detalladas y modo de revisión por filtros.",
        "lbl-ad-btn1": "Ir a los Tests",
        "lbl-ad2-badge": "Gamificación",
        "lbl-ad2-title": "Sube de Nivel y Desbloquea Certificaciones",
        "lbl-ad2-desc": "Completa misiones diarias, mantén tu racha semanal y desbloquea tu Credencial Digital en el panel de perfil.",
        "lbl-ad-btn2": "Ver Plan de Rangos",
        "lbl-ad3-badge": "Arquitectura PWA",
        "lbl-ad3-title": "Modo Offline, Service Worker y Reglas Firebase",
        "lbl-ad3-desc": "Instalable como aplicación nativa con caché Network-First para JSON, reglas de acceso por roles y compilación en Node.js.",
        "lbl-ad-btn3": "Ver Arquitectura",
        "lbl-spec-section-title": "Insignias y Especialidades Técnicas",
        "lbl-spec1-title": "Especialista en Redes",
        "lbl-spec1-desc": "Dominio de direccionamiento IPv4, VLANs, DNS, DHCP, puertos TCP/UDP y enrutamiento.",
        "lbl-challenge-label": "Desafío del Simulador:",
        "lbl-spec1-challenge": "Alcanzar Nivel 2 y aprobar el Test 1 de Redes con nota ≥ 8.0.",
        "lbl-btn-course-info": "Practicar Módulo",
        "lbl-spec2-title": "Administrador Linux & Windows",
        "lbl-spec2-desc": "Gestión de permisos POSIX, systemd, PowerShell, Active Directory y automatización.",
        "lbl-spec2-challenge": "Alcanzar Nivel 3 y aprobar el Test 2 de Sistemas con nota ≥ 8.0.",
        "lbl-spec3-title": "Analista de Ciberseguridad",
        "lbl-spec3-desc": "Hardening SSH, prevención XSS, MFA, DMZ, reglas de acceso Firestore y backups 3-2-1.",
        "lbl-spec3-challenge": "Alcanzar Nivel 4 y aprobar el Test 3 de Ciberseguridad con nota ≥ 8.0.",
        "lbl-spec4-title": "Cloud, PWA & Automatización",
        "lbl-spec4-desc": "Service Workers offline, despliegue estático, Git/GitHub y compilación de datos en Node.js.",
        "lbl-spec4-challenge": "Alcanzar Nivel 5 y aprobar el Test 4 (Simulacro) de cualquier área con nota ≥ 8.0.",
        "lbl-login-disclaimer": "Demostración interactiva (Portfolio PWA). En modo demo las sesiones y el progreso se guardan de forma local en tu navegador sin enviar credenciales externas.",
        "lbl-streak-reward-title": "¡CONSTANCIA DE ÉLITE!",
        "lbl-streak-reward-subtitle": "HAS COMPLETADO 7 DÍAS SEGUIDOS DE ENTRENAMIENTO",
        "lbl-streak-course-title": "¡CONSTANCIA TÉCNICA!",
        "lbl-streak-course-desc": "Has mantenido tu hábito de entrenamiento durante 7 días seguidos. Sigue superando tests para alcanzar el rango máximo.",
        "lbl-streak-btn-close": "SEGUIR ENTRENANDO",
        "lbl-click-to-copy": "Clic para copiar",
        "btn-force-update": "Forzar Actualización de la App"
    },
    en: {
        "lbl-select-lang": "LANGUAGE:",
        "lbl-career-level": "Career Level:",
        "lbl-experience": "Experience",
        "lbl-help-center": "Quick Help Center",
        "lbl-help-desc": "Welcome to CyberLab ASIR. Use the side menu to access test modules, ranks, profile, and technical architecture.",
        "lbl-help-card-tests": "Test Simulator",
        "lbl-help-card-gamification": "Ranks & XP",
        "lbl-help-card-missions": "Daily Missions",
        "lbl-help-card-settings": "Themes & Settings",
        "lbl-help-card-install": "Install App",
        "lbl-help-card-admin-guide": "Add Tests (Admin)",
        "lbl-help-tap-view": "Click to view",
        "lbl-faq-admin-q1": "Technical Guide: How to expand the question bank with Node.js",
        "lbl-faq-admin-a1": "<p>The question database is generated automatically from <code>scripts/concepts.json</code> using the <code>scripts/generate_demo_questions.js</code> compiler:</p><ol style=\"padding-left: 16px; margin: 12px 0;\"><li style=\"margin-bottom: 8px;\"><strong>Add concepts in JSON:</strong> Edit <code>scripts/concepts.json</code> under the corresponding module key (<code>juridica</code>, <code>socioprofesional</code>, <code>tecnicoprofesional</code>, <code>instrumental</code>) with bilingual fields <code>q</code>, <code>q_en</code>, options <code>a-d</code>, <code>correct</code>, and explanations.</li><li style=\"margin-bottom: 8px;\"><strong>Compile the database:</strong> Run in terminal:<br><code style=\"background: rgba(0, 0, 0, 0.3); padding: 2px 6px; border-radius: 4px; font-family: monospace; color: #fbbf24; display: inline-block; margin-top: 4px;\">npm run build:questions</code><br>This validates the schema and rebuilds <code>data/preguntas.json</code>.</li><li style=\"margin-bottom: 8px;\"><strong>Service Worker:</strong> Bump <code>CACHE_NAME</code> in <code>sw.js</code> whenever deploying major updates.</li></ol>",
        "lbl-faq-install-q1": "How do I install this app on my device?",
        "lbl-faq-install-a1": "You can install this platform as a native app (PWA) as follows:<br><br><strong>💻 On Desktop (Chrome/Edge/Brave):</strong> Click the install icon on the right side of the address bar and click <em>Install</em>.<br><br><strong>📱 On Android (Chrome):</strong> Open the <em>three dots</em> menu and select <em>\"Install app\"</em>.<br><br><strong>🍎 On iPhone/iPad (Safari):</strong> Tap <em>Share</em> and choose <em>\"Add to Home Screen\"</em>.",
        "lbl-faq-install-q2": "How do I force updates or clear cache?",
        "lbl-faq-install-a2": "If you deployed an update and want to clear the Service Worker cache, use the button below to force a clean reload.",
        "lbl-faq-tests-q1": "How do I pass a module test?",
        "lbl-faq-tests-a1": "You need a grade of 5.0 or higher to pass. Each correct answer adds points and each wrong answer applies a 0.5 penalty.",
        "lbl-faq-tests-q2": "What is the Timed Mock Exam (Test 4)?",
        "lbl-faq-tests-a2": "It is a timed exam with no immediate feedback until submission. Afterward, enable 'Review Mode' to filter correct, incorrect, and flagged questions with explanations.",
        "lbl-faq-gam-q1": "How do I earn experience points (XP)?",
        "lbl-faq-gam-a1": "You earn XP by completing tests (+XP based on net correct answers) and claiming daily missions (+100 XP). In Admin mode you can also use the simulation console.",
        "lbl-faq-gam-q2": "How do I unlock new Ranks and the Digital Badge?",
        "lbl-faq-gam-a2": "As you gain XP you level up (Levels 4, 7, and 10), promoting from Junior SysAdmin to Systems Architect and activating your Digital Credential in your Profile.",
        "lbl-faq-miss-q1": "How does the Daily Mission work?",
        "lbl-faq-miss-a1": "Each day you get a random mission (e.g. pass a test, achieve a high grade). Complete the goal and click 'Claim Reward' to add +100 XP.",
        "lbl-faq-miss-q2": "Can I reroll a mission if it is too difficult?",
        "lbl-faq-miss-a2": "Yes, click 'Change Mission' once per day before the mission is completed or claimed.",
        "lbl-faq-set-q1": "How do I toggle between light and dark mode?",
        "lbl-faq-set-a1": "Use the Sun/Moon button in the top-right header to switch instantly between tactical dark mode and light mode.",
        "lbl-faq-set-q2": "Is the simulator bilingual?",
        "lbl-faq-set-a2": "Yes, use the 'ES' and 'EN' buttons in the top header to translate the UI and all quiz questions in real time.",
        
        "lbl-dev-title": "Simulator Console",
        "lbl-dev-desc": "Use these shortcuts to simulate quick answers or test rank promotions.",
        "lbl-dev-btn1": " +50 XP (Correct)",
        "lbl-dev-btn2": " Force Level 4",
        "lbl-dev-btn3": " Reset Student Data",
        
        "lbl-status-title": " Simulator Connection",
        "lbl-timeline-title": "Activity Log",
        "lbl-server-status": "Question Bank:",
        "lbl-connected": "Connected",
        "lbl-db-status": "Active Modules:",
        "lbl-login-subtitle": "PWA EXAM SIMULATOR",
        "lbl-username-label": "FULL NAME",
        "lbl-username-placeholder": "Enter your name",
        "lbl-login-btn": "ENTER SIMULATOR",
        "lbl-quick-demo-btn": "Quick Access (Demo Mode)",
        "lbl-login-footer": "Educational PWA · Offline Ready",
        "lbl-firebase-demo": "Simulated Firebase (Demo Mode)",
        "lbl-auth-mode-login": "Login",
        "lbl-auth-mode-register": "Register",
        "lbl-toggle-to-register": "Don't have an account? Register here",
        "lbl-toggle-to-login": "Already have an account? Login here",
        "lbl-logout-btn": "Logout",
        "lbl-email-label": "EMAIL ADDRESS",
        "lbl-password-label": "PASSWORD",
        "lbl-auth-divider": "OR",
        "lbl-google-btn": "Continue with Google (Simulated)",
        
        "lbl-nav-home": "Home",
        "lbl-nav-test": "Tests",
        "lbl-nav-ranks": "Ranks",
        "lbl-nav-profile": "Profile",
        
        "lbl-welcome-back": "Welcome back,",
        "lbl-home-desc": "Here is the overview of your technical training and today's goals.",
        "lbl-stats-completed": "Completed Tests",
        "lbl-stats-success": "Success Rate",
        
        "lbl-daily-mission": "DAILY MISSION",
        "lbl-mission-desc": "Pass 1 test from any module with a grade of 5.0 or higher.",
        "lbl-mission-reward": "Reward upon claiming: <strong>+100 XP Extra</strong>",
        "lbl-mission-claim": "Claim Reward",
        "lbl-mission-claimed": "Claimed",
        "lbl-mission-incomplete": "Pending",
        "lbl-mission-completed": "Mission Completed!",
        
        "lbl-areas-title": "ASIR TRAINING MODULES",
        "lbl-areas-subtitle": "Isolated tests by technical subject and exam mode",
        "lbl-mod-juridica": "Networking & Protocols",
        "lbl-mod-juridica-desc": "OSI model, TCP/IP, subnetting, DNS, DHCP, VLANs, and HTTP.",
        "lbl-mod-socioprof": "Linux & Windows Systems",
        "lbl-mod-socioprof-desc": "Permissions, systemd, cron, PowerShell, Active Directory, and fstab.",
        "lbl-mod-tecnicoprof": "Cybersecurity",
        "lbl-mod-tecnicoprof-desc": "CIA triad, least privilege, XSS, MFA, SSH, DMZ, and RBAC rules.",
        "lbl-mod-instrumental": "Cloud, Web & Automation",
        "lbl-mod-instrumental-desc": "PWA, Service Workers, Netlify, Firebase, Git, and Node.js scripts.",
        "lbl-mod-test-info": "4 Tests (10 each)",
        "lbl-mod-active": "Active",
        
        "lbl-back": "Back",
        "lbl-selector-desc": "Each test includes 10 technical questions with detailed explanations.",
        "lbl-test-card1-title": "Level 1 Test: Fundamentals",
        "lbl-test-card1-desc": "10 introductory questions with instant feedback.",
        "lbl-test-card2-title": "Level 2 Test: Intermediate",
        "lbl-test-card2-desc": "10 shuffled questions to consolidate key concepts.",
        "lbl-test-card3-title": "Level 3 Test: Advanced",
        "lbl-test-card3-desc": "10 technical questions and sysadmin scenarios.",
        "lbl-test-card4-title": "Timed Mock Exam",
        "lbl-test-card4-desc": "Questionnaire with no immediate feedback or explanations until submitted.",
        "lbl-badge-exam": "EXAM MODE",
        "lbl-start-exam": "Start Mock Exam",
        "lbl-review-btn": "Review Questions",
        "lbl-exit-review": "Back to Results",
        "lbl-review-banner": "Review Mode — Reviewing exam answers",
        "lbl-exit-review-main": "Exit Review",
        
        "lbl-start": "Start Test",
        "lbl-quiz-progress-title": "Test Progress",
        "lbl-explanation-title": "Technical Explanation",
        "lbl-prev": "Previous",
        "lbl-flag": "Flag",
        "lbl-flagged": "Flagged",
        "lbl-next": "Next",
        "lbl-quiz-grid-title": "Question Index",
        "lbl-finish-btn": "Finish and Grade",
        "lbl-legend-empty": "Empty",
        "lbl-legend-correct": "Correct",
        "lbl-legend-incorrect": "Incorrect",
        "lbl-legend-flagged": "Flagged",
        
        "lbl-results-title": "TEST COMPLETED",
        "lbl-results-official": "Evaluation Results",
        "lbl-score-label": "Final Grade",
        "lbl-correct-label": "Correct",
        "lbl-incorrect-label": "Errors",
        "lbl-reward-title": "Earned Reward",
        "lbl-back-panel": "Back to Home",
        "lbl-back-modules": "Back to Modules",
        "lbl-retry": "Retry This Test",
        
        "lbl-ranks-title": "ASIR TECHNICAL CAREER PATH",
        "lbl-ranks-subtitle": "Gamified progression across systems and cybersecurity",
        "lbl-unlocks-at": "Unlocks at Level",
        "lbl-rank4-title": "Systems Architect",
        "lbl-rank4-desc": "Secure infrastructure design, high availability, cloud automation, and network architecture.",
        "lbl-rank3-title": "Security Analyst",
        "lbl-rank3-desc": "Server hardening, vulnerability analysis, access rules, and monitoring.",
        "lbl-rank2-title": "Network Specialist",
        "lbl-rank2-desc": "LAN/VLAN management, DNS/DHCP services, and advanced Linux/Windows administration.",
        "lbl-rank1-title": "Junior SysAdmin",
        "lbl-rank1-status": "Level 1 - 3 (Active)",
        "lbl-rank1-desc": "ASIR student consolidating core systems, networking, and security skills.",
        
        "lbl-profile-subtitle": "Customize your account, export JSON backups, or test Admin mode.",
        "lbl-profile-name": "Edit User Details",
        "lbl-profile-avatar": "Select your Avatar",
        "lbl-mgmt-title": "User Management (Demo)",
        "lbl-mgmt-desc": "Manage and reset the progress of locally stored profiles.",
        
        "lbl-promo-title": "RANK PROMOTION!",
        "lbl-promo-subtitle": "YOU HAVE REACHED A NEW TECHNICAL TIER",
        "lbl-new-rank-ofic": "New Technical Rank:",
        "lbl-tip-unlocked": "Digital Badge Enabled",
        "lbl-unlocks-m3": "New technical challenges are now unlocked in your profile.",
        "lbl-promo-btn": "CONTINUE TRAINING",
        
        "rank-alumno": "Junior SysAdmin",
        "rank-vigilante": "Network Specialist",
        "rank-inspector": "Security Analyst",
        "rank-jefe": "Systems Architect",
        
        "log-welcome": "User {name} logged in successfully.",
        "log-folder-access": "Accessed module: **{area}**.",
        "log-test-started": "Test {testId} of **{area}** STARTED.",
        "log-correct-ans": "Correct answer on question **{num}**: Concept verified.",
        "log-wrong-ans": "Incorrect answer on question **{num}**: Reviewing technical explanation.",
        "log-flagged": "Question **{num}** flagged for review.",
        "log-unflagged": "Removed review flag from question **{num}**.",
        "log-timeout": "Mock exam time limit expired.",
        "log-exam-complete": "Completed Test {testId} of {area}. Correct: {correct}/{total}. Grade: {score}.",
        "log-level-up": "RANK PROMOTION! Level 4 reached. New rank: **Network Specialist**.",
        "log-reset": "Progress reset.",
        "log-theme-light": "Light mode enabled.",
        "log-theme-dark": "Dark mode enabled.",
        
        "lbl-nav-presencial": "Architecture",
        "lbl-weekly-streak-title": "Weekly Study Streak",
        "lbl-stats-streak": "Streak Days",
        "lbl-mission-change": "Change Mission",
        "lbl-results-penalty": "Penalty",
        "lbl-results-net-correct": "Net Correct",
        "lbl-profile-role-mode": "Access Mode",
        "lbl-role-alumno": "Student",
        "lbl-role-admin": "Administrator",
        "lbl-presencial-title": "Project Technical Architecture",
        "lbl-presencial-subtitle": "Tech stack, security rules, and offline PWA capabilities",
        "lbl-contact-info": "Core Components",
        "lbl-arch-stack-title": "Implemented Features",
        "lbl-tip-card-title": "DIGITAL SPECIALIST CREDENTIAL",
        "lbl-tip-card-subtitle": "CYBERLAB ASIR · EXAM SIMULATOR PWA",
        "lbl-tip-field-name": "STUDENT",
        "lbl-tip-field-number": "CREDENTIAL ID",
        "lbl-tip-field-rank": "RANK",
        "lbl-tip-field-expiry": "EDITION",
        "lbl-tip-status-pending": "TRAINING / LEVEL < 4",
        "lbl-tip-status-active": "VERIFIED / LEVEL >= 4",
        
        "lbl-ad1-badge": "ASIR Module",
        "lbl-ad1-title": "Train Networking, Linux, Cybersecurity & Cloud",
        "lbl-ad1-desc": "Test your technical skills with timed mock exams, detailed explanations, and filtered review mode.",
        "lbl-ad-btn1": "Go to Tests",
        "lbl-ad2-badge": "Gamification",
        "lbl-ad2-title": "Level Up & Unlock Certifications",
        "lbl-ad2-desc": "Complete daily missions, keep your weekly study streak, and unlock your Digital Credential.",
        "lbl-ad-btn2": "View Rank Path",
        "lbl-ad3-badge": "PWA Architecture",
        "lbl-ad3-title": "Offline Mode, Service Worker & Firebase Rules",
        "lbl-ad3-desc": "Installable web app with Network-First JSON caching, role-based access rules, and Node.js compiler.",
        "lbl-ad-btn3": "View Architecture",
        "lbl-spec-section-title": "Technical Badges & Specializations",
        "lbl-spec1-title": "Networking Specialist",
        "lbl-spec1-desc": "Mastery of IPv4 subnetting, VLANs, DNS, DHCP, TCP/UDP ports, and routing.",
        "lbl-challenge-label": "Simulator Challenge:",
        "lbl-spec1-challenge": "Reach Level 2 and pass Networking Test 1 with a grade ≥ 8.0.",
        "lbl-btn-course-info": "Practice Module",
        "lbl-spec2-title": "Linux & Windows SysAdmin",
        "lbl-spec2-desc": "POSIX permissions, systemd, PowerShell, Active Directory, and system automation.",
        "lbl-spec2-challenge": "Reach Level 3 and pass Systems Test 2 with a grade ≥ 8.0.",
        "lbl-spec3-title": "Cybersecurity Analyst",
        "lbl-spec3-desc": "SSH hardening, XSS mitigation, MFA, DMZ, Firestore security rules, and 3-2-1 backups.",
        "lbl-spec3-challenge": "Reach Level 4 and pass Cybersecurity Test 3 with a grade ≥ 8.0.",
        "lbl-spec4-title": "Cloud, PWA & Automation",
        "lbl-spec4-desc": "Offline Service Workers, static deployment, Git/GitHub, and Node.js data compilers.",
        "lbl-spec4-challenge": "Reach Level 5 and pass Test 4 (Mock Exam) of any Area with a grade ≥ 8.0.",
        "lbl-login-disclaimer": "Interactive portfolio demo (PWA). In demo mode, sessions and progress are stored locally in your browser without sending external credentials.",
        "lbl-streak-reward-title": "ELITE STUDY STREAK!",
        "lbl-streak-reward-subtitle": "YOU HAVE COMPLETED A 7-DAY STUDY STREAK",
        "lbl-streak-course-title": "TECHNICAL CONSISTENCY!",
        "lbl-streak-course-desc": "You kept up your training habit for 7 days in a row. Keep completing tests to reach the top rank.",
        "lbl-streak-btn-close": "KEEP TRAINING",
        "lbl-click-to-copy": "Click to copy",
        "btn-force-update": "Force App Update"
    }
};

// --- MULTI-LANGUAGE TRANSLATOR ENGINE ---
function toggleLanguage() {
    setLanguage(state.language === 'es' ? 'en' : 'es');
}

function setLanguage(lang) {
    state.language = lang;
    
    // Update language buttons active class
    const btnEs = document.getElementById("btn-lang-es");
    const btnEn = document.getElementById("btn-lang-en");
    if (btnEs) btnEs.classList.toggle("active", lang === 'es');
    if (btnEn) btnEn.classList.toggle("active", lang === 'en');
    
    // Set document lang attribute
    document.documentElement.lang = lang;
    
    // Translate static strings with .lbl-translation key class
    const elements = document.querySelectorAll(".lbl-translation");
    elements.forEach(el => {
        const key = el.getAttribute("data-key");
        if (key && i18n[lang] && i18n[lang][key]) {
            const icon = el.querySelector("i");
            if (icon) {
                el.innerHTML = "";
                el.appendChild(icon);
                el.appendChild(document.createTextNode(" " + i18n[lang][key]));
            } else {
                el.innerHTML = i18n[lang][key];
            }
        }
    });
    
    // Update inputs placeholders
    const usernameInput = document.getElementById("username");
    if (usernameInput && i18n[lang]["lbl-username-placeholder"]) {
        usernameInput.placeholder = i18n[lang]["lbl-username-placeholder"];
    }
    
    // Update dynamic texts
    updateBreadcrumbTitle();
    
    if (state.activeArea) {
        const areaTitleKeys = {
            juridica: "lbl-mod-juridica",
            socioprofesional: "lbl-mod-socioprof",
            tecnicoprofesional: "lbl-mod-tecnicoprof",
            instrumental: "lbl-mod-instrumental"
        };
        const titleKey = areaTitleKeys[state.activeArea];
        const translatedTitle = i18n[lang][titleKey] || state.activeArea;
        
        const selectorTitle = document.getElementById("selector-area-title");
        if (selectorTitle) selectorTitle.textContent = translatedTitle;
        
        const quizHeader = document.getElementById("quiz-header-area");
        if (quizHeader && state.activeTestId) {
            quizHeader.textContent = `${translatedTitle} - Test ${state.activeTestId}`;
        }
        
        const resultsAreaLabel = document.getElementById("results-area-label");
        if (resultsAreaLabel && state.activeTestId) {
            resultsAreaLabel.textContent = `${translatedTitle} - Test ${state.activeTestId}`;
        }
    }
    
    // Render current question inside test runner if active
    if (state.activeQuestions && state.activeQuestions.length > 0) {
        renderQuestion();
    }
    
    // Synchronize current dynamically bound elements
    updateUIElements();
    
    // Log the language change in the dashboard timeline
    logActivity(lang === 'es' ? "Idioma cambiado a Español 🇪🇸" : "Language changed to English 🇺🇸", "success");
}

// Update the breadcrumb header title based on active screen
function updateBreadcrumbTitle() {
    const titleEl = document.getElementById("breadcrumb-title");
    if (!titleEl) return;
    
    const activeScreen = document.querySelector(".app-screen.screen-active");
    if (!activeScreen) return;
    
    const screenId = activeScreen.id;
    let label = "Home";
    
    if (screenId === "screen-home") {
        label = state.language === 'es' ? "Inicio" : "Home";
    } else if (screenId === "screen-test") {
        label = state.language === 'es' ? "Módulos de Test" : "Test Modules";
    } else if (screenId === "screen-test-selector") {
        label = state.language === 'es' ? "Seleccionar Test" : "Select Test";
    } else if (screenId === "screen-quiz") {
        label = state.language === 'es' ? "Examen Activo" : "Active Quiz";
    } else if (screenId === "screen-results") {
        label = state.language === 'es' ? "Resultados de Examen" : "Exam Results";
    } else if (screenId === "screen-ranks") {
        label = state.language === 'es' ? "Rango de Carrera" : "Career Ranks";
    } else if (screenId === "screen-profile") {
        label = state.language === 'es' ? "Perfil del Alumno" : "Student Profile";
    } else if (screenId === "screen-presencial") {
        label = state.language === 'es' ? "Arquitectura" : "Architecture";
    }
    
    titleEl.textContent = label;
}

let lastFanfareTime = 0;

// --- AUDIO FX SYNTHESIZER ENGINE ---
function playSynthesizedSound(type) {
    if (state.muteAudio) return;
    
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        const now = ctx.currentTime;
        
        switch (type) {
            case 'click': {
                // High-frequency tactile short tick
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(1200, now);
                gain.gain.setValueAtTime(0.04, now);
                gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.04);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(now + 0.04);
                break;
            }
            case 'correct': {
                // Double rising tone (chime)
                const playTone = (freq, start, duration) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, start);
                    gain.gain.setValueAtTime(0.06, start);
                    gain.gain.exponentialRampToValueAtTime(0.00001, start + duration);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(start);
                    osc.stop(start + duration);
                };
                playTone(523.25, now, 0.1); // C5
                playTone(659.25, now + 0.08, 0.15); // E5
                break;
            }
            case 'incorrect': {
                // Buzzing error tone
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(160, now);
                osc.frequency.linearRampToValueAtTime(100, now + 0.25);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.25);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(now + 0.25);
                break;
            }
            case 'fanfare': {
                // Triumphant level-up / perfect score fanfare (arpeggio)
                if (now - lastFanfareTime < 1.5) return;
                lastFanfareTime = now;
                const playTone = (freq, start, duration, wave = 'triangle', volume = 0.06) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = wave;
                    osc.frequency.setValueAtTime(freq, start);
                    gain.gain.setValueAtTime(volume, start);
                    gain.gain.exponentialRampToValueAtTime(0.00001, start + duration);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(start);
                    osc.stop(start + duration);
                };
                playTone(261.63, now, 0.12, 'triangle'); // C4
                playTone(329.63, now + 0.12, 0.12, 'triangle'); // E4
                playTone(392.00, now + 0.24, 0.12, 'triangle'); // G4
                playTone(523.25, now + 0.36, 0.4, 'sawtooth', 0.04); // C5
                break;
            }
            case 'scan': {
                // Frequency sweeping radar scan sound
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(250, now);
                osc.frequency.linearRampToValueAtTime(550, now + 0.6);
                osc.frequency.linearRampToValueAtTime(250, now + 1.2);
                gain.gain.setValueAtTime(0.015, now);
                gain.gain.exponentialRampToValueAtTime(0.00001, now + 1.2);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(now + 1.2);
                break;
            }
        }
    } catch (e) {
        console.warn("Web Audio API not supported or user gesture needed.", e);
    }
}

// Toggle mute state and sync controls
function toggleAudioMute() {
    state.muteAudio = !state.muteAudio;
    localStorage.setItem("cyberlab_muteAudio", state.muteAudio);
    
    const icon = document.getElementById("audio-toggle-icon");
    const btn = document.getElementById("btn-audio-toggle");
    
    if (icon) {
        icon.className = state.muteAudio ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high";
    }
    
    if (btn) {
        if (state.language === 'es') {
            btn.title = state.muteAudio ? "Activar Sonido" : "Silenciar Sonido";
        } else {
            btn.title = state.muteAudio ? "Unmute Audio" : "Mute Audio";
        }
    }
    
    if (!state.muteAudio) {
        playSynthesizedSound('click');
    }
}

// --- TACTICAL ACCESS SCANNER OVERLAY SYSTEM ---
function triggerTacticalScanner(titleText, subtitleText, durationMs, callback) {
    const overlay = document.getElementById("scanner-overlay");
    const bar = document.getElementById("scanner-progress-bar");
    const title = document.getElementById("scanner-title");
    const subtitle = document.getElementById("scanner-subtitle");
    
    if (!overlay || !bar) {
        if (callback) callback();
        return;
    }
    
    // Set text contents
    title.textContent = titleText || (state.language === 'es' ? "INICIALIZANDO SIMULADOR" : "INITIALIZING SIMULATOR");
    subtitle.textContent = subtitleText || (state.language === 'es' ? "CONEXIÓN CIFRADA SEGURA" : "SECURE ENCRYPTED CONNECTION");
    
    // Reset progress styles
    bar.style.width = "0%";
    overlay.style.display = "flex";
    overlay.style.opacity = "1";
    overlay.style.transition = "none";
    
    // Play radar scanner sweep sound
    playSynthesizedSound('scan');
    
    let startTime = null;
    function animateProgress(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min((elapsed / durationMs) * 100, 100);
        bar.style.width = `${progress}%`;
        
        if (elapsed < durationMs) {
            requestAnimationFrame(animateProgress);
        } else {
            // Hold full bar briefly for visual completion weight
            setTimeout(() => {
                overlay.style.transition = "opacity 0.4s ease";
                overlay.style.opacity = "0";
                
                setTimeout(() => {
                    overlay.style.display = "none";
                    overlay.style.transition = "";
                    if (callback) callback();
                }, 400);
            }, 100);
        }
    }
    requestAnimationFrame(animateProgress);
}

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    // Attempt to load questions dataset
    loadQuestionsDatabase();
    
    // Start sliding ad banner timer
    startAdBannerTimer();
    
    // Set initial mute icon & button title
    const muteIcon = document.getElementById("audio-toggle-icon");
    const muteBtn = document.getElementById("btn-audio-toggle");
    if (muteIcon) {
        muteIcon.className = state.muteAudio ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high";
    }
    if (muteBtn) {
        if (state.language === 'es') {
            muteBtn.title = state.muteAudio ? "Activar Sonido" : "Silenciar Sonido";
        } else {
            muteBtn.title = state.muteAudio ? "Unmute Audio" : "Mute Audio";
        }
    }
    
    // Handle dynamic name syncing from Profile input to Welcome input
    const welcomeInput = document.getElementById("username");
    const profileInput = document.getElementById("profile-username-input");
    
    if (welcomeInput && profileInput) {
        welcomeInput.addEventListener("input", (e) => {
            profileInput.value = e.target.value;
            state.studentName = e.target.value;
        });
    }

    // Show/hide Firebase Demo Badge
    const demoBadge = document.getElementById("demo-badge");
    if (demoBadge) {
        demoBadge.style.display = window.firebaseDemoMode ? "inline-flex" : "none";
    }

    // TIP Card Interactive 3D Tilt Effect
    const tipCard = document.getElementById("tip-card");
    if (tipCard) {
        tipCard.addEventListener("mousemove", (e) => {
            const rect = tipCard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Limit angles to max +/- 12 degrees for an elegant feeling
            const rotateX = -((y - centerY) / centerY) * 12;
            const rotateY = ((x - centerX) / centerX) * 12;
            
            tipCard.style.transition = "none";
            tipCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            tipCard.style.boxShadow = "0 25px 45px rgba(217, 119, 6, 0.2), 0 0 30px rgba(217, 119, 6, 0.1)";
            
            const shine = tipCard.querySelector(".tip-card-shine");
            if (shine) {
                shine.style.transition = "none";
                // Move the shine glare dynamically based on cursor direction
                shine.style.transform = `translate(-50%, -50%) rotate(-30deg) translate(${(x - centerX) * 0.4}px, ${(y - centerY) * 0.4}px)`;
            }
        });
        
        tipCard.addEventListener("mouseleave", () => {
            tipCard.style.transition = "transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)";
            tipCard.style.transform = "";
            tipCard.style.boxShadow = "";
            const shine = tipCard.querySelector(".tip-card-shine");
            if (shine) {
                shine.style.transition = "transform 0.8s cubic-bezier(0.25, 0.8, 0.25, 1)";
                shine.style.transform = "";
            }
        });
    }

    // Initialize Firebase Auth State Observer
    firebase.auth().onAuthStateChanged(user => {
        if (user) {
            // User is logged in
            state.studentName = user.displayName || user.email.split('@')[0];
            
            // Sync name to profile inputs
            const profileInput = document.getElementById("profile-username-input");
            if (profileInput) profileInput.value = state.studentName;
            
            // Load progress
            const loaded = loadProgress(user.uid);
            if (!loaded) {
                initializeNewStudent(state.studentName);
            }
            
            // Sync UI elements
            updateUIElements();
            
            // Route from login to Home
            document.body.classList.remove("body-login");
            const activeScreen = document.querySelector(".app-screen.screen-active");
            if (!activeScreen || activeScreen.id === "screen-login") {
                transitionScreen("screen-login", "screen-home");
            }
            
            logActivity(state.language === 'es' ? `Alumno ${state.studentName} ingresó correctamente en la plataforma.` : `Student ${state.studentName} successfully logged in.`, "success");
        } else {
            // User is logged out
            document.body.classList.add("body-login");
            
            // Reset and clear login form controls
            resetAuthButtonState();
            const emailInput = document.getElementById("email");
            const passwordInput = document.getElementById("password");
            const usernameInput = document.getElementById("username");
            if (emailInput) emailInput.value = "";
            if (passwordInput) passwordInput.value = "";
            if (usernameInput) usernameInput.value = "";
            
            // Reset sidebar tab selection back to home
            const tabs = document.querySelectorAll(".sidebar-nav .nav-tab");
            tabs.forEach(t => t.classList.remove("active"));
            const homeTab = document.getElementById("tab-btn-home");
            if (homeTab) homeTab.classList.add("active");
            
            // Transition back to login screen
            const activeScreen = document.querySelector(".app-screen.screen-active");
            if (activeScreen && activeScreen.id !== "screen-login") {
                transitionScreen(activeScreen.id, "screen-login");
            }
        }
    });
});

// --- DATABASE LOADER ---
async function loadQuestionsDatabase() {
    try {
        logActivity("Cargando base de datos de preguntas...", "info");
        const response = await fetch('data/preguntas.json');
        if (!response.ok) {
            throw new Error(`Failed to fetch: ${response.status}`);
        }
        state.questionsDatabase = await response.json();
        logActivity("¡Banco de preguntas bilingüe cargado con éxito!", "success");
    } catch (e) {
        console.error("Error loading preguntas.json. Using offline fallback templates.", e);
        logActivity("Error al cargar JSON. Inicializando banco de respaldo.", "error");
        initializeFallbackDatabase();
    }
}

function initializeFallbackDatabase() {
    const areas = ["juridica", "socioprofesional", "tecnicoprofesional", "instrumental"];
    state.questionsDatabase = {};

    const sampleQuestions = {
        juridica: [
            {
                q: "¿En qué capa del modelo OSI opera un router principalmente?",
                q_en: "At which layer of the OSI model does a router primarily operate?",
                a: "Capa 2 (Enlace)", a_en: "Layer 2 (Data Link)",
                b: "Capa 3 (Red)", b_en: "Layer 3 (Network)",
                c: "Capa 4 (Transporte)", c_en: "Layer 4 (Transport)",
                d: "Capa 7 (Aplicación)", d_en: "Layer 7 (Application)",
                ans: "B",
                exp: "Los routers reenvían paquetes según direcciones IP en la Capa 3.",
                exp_en: "Routers forward packets using logical IP addresses at Layer 3."
            }
        ],
        socioprofesional: [
            {
                q: "¿Qué comando gestiona servicios en distribuciones Linux con systemd?",
                q_en: "Which command manages services in systemd-based Linux distributions?",
                a: "systemctl", a_en: "systemctl",
                b: "fdisk", b_en: "fdisk",
                c: "tar", c_en: "tar",
                d: "pwd", d_en: "pwd",
                ans: "A",
                exp: "systemctl permite iniciar, detener y habilitar unidades de systemd.",
                exp_en: "systemctl starts, stops, and enables systemd service units."
            }
        ],
        tecnicoprofesional: [
            {
                q: "¿Cuáles son los pilares de la tríada CIA en ciberseguridad?",
                q_en: "What are the three pillars of the cybersecurity CIA triad?",
                a: "Velocidad, Coste, Red", a_en: "Speed, Cost, Network",
                b: "Confidencialidad, Integridad y Disponibilidad", b_en: "Confidentiality, Integrity, and Availability",
                c: "HTML, CSS, JS", c_en: "HTML, CSS, JS",
                d: "NAT, DNS, DHCP", d_en: "NAT, DNS, DHCP",
                ans: "B",
                exp: "La tríada CIA define confidencialidad, integridad y disponibilidad.",
                exp_en: "The CIA triad stands for Confidentiality, Integrity, and Availability."
            }
        ],
        instrumental: [
            {
                q: "¿Qué dos archivos habilitan una PWA instalable con soporte offline?",
                q_en: "Which two files enable an installable offline PWA?",
                a: "manifest.json y Service Worker (sw.js)", a_en: "manifest.json and Service Worker (sw.js)",
                b: "robots.txt y sitemap.xml", b_en: "robots.txt and sitemap.xml",
                c: "README.md y LICENSE", c_en: "README.md and LICENSE",
                d: "Dockerfile y .env", d_en: "Dockerfile and .env",
                ans: "A",
                exp: "manifest.json y el Service Worker proporcionan instalación y caché offline.",
                exp_en: "manifest.json and the Service Worker provide installation and offline caching."
            }
        ]
    };

    areas.forEach(area => {
        state.questionsDatabase[area] = [];
        for (let t = 1; t <= 4; t++) {
            const list = [];
            for (let q = 1; q <= 10; q++) {
                const samples = sampleQuestions[area];
                const base = samples[(q - 1) % samples.length];
                list.push({
                    id: q,
                    question: base.q,
                    question_en: base.q_en,
                    options: { A: base.a, B: base.b, C: base.c, D: base.d },
                    options_en: { A: base.a_en, B: base.b_en, C: base.c_en, D: base.d_en },
                    correct: base.ans,
                    explanation: base.exp,
                    explanation_en: base.exp_en
                });
            }
            state.questionsDatabase[area].push({ testId: t, questions: list });
        }
    });
}

// --- LOG ACTIVITY FEED ---
function logActivity(text, type = "default") {
    const timeline = document.getElementById("desktop-activity-timeline");
    if (!timeline) return;
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const div = document.createElement("div");
    div.className = "timeline-item";
    
    let bulletColor = "var(--gold-primary)";
    if (type === "success") bulletColor = "var(--emerald-primary)";
    if (type === "error") bulletColor = "var(--red-primary)";
    
    div.innerHTML = `
        <span class="time">${timeStr}</span>
        <p>${text}</p>
    `;
    div.style.borderLeftColor = bulletColor;
    
    timeline.insertBefore(div, timeline.firstChild);
    
    // Cap activity timeline items to 8
    if (timeline.children.length > 8) {
        timeline.removeChild(timeline.lastChild);
    }
}

// --- AUTHENTICATION & LOGIN ROUTING ---
let authMode = "login";

function resetAuthButtonState() {
    const submitBtn = document.getElementById("btn-auth-submit");
    const btnIcon = document.getElementById("btn-auth-icon");
    if (submitBtn) submitBtn.disabled = false;
    if (btnIcon) btnIcon.className = "fa-solid fa-arrow-right-to-bracket ml-2";
}

function setAuthMode(mode) {
    authMode = mode;
    resetAuthButtonState();
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const groupFullname = document.getElementById("group-fullname");
    const btnAuthText = document.getElementById("btn-auth-text");
    const authToggleText = document.getElementById("auth-toggle-text");
    
    if (mode === "login") {
        if (tabLogin) tabLogin.classList.add("active");
        if (tabRegister) tabRegister.classList.remove("active");
        if (groupFullname) groupFullname.style.display = "none";
        if (btnAuthText) {
            btnAuthText.setAttribute("data-key", "lbl-login-btn");
            btnAuthText.textContent = state.language === 'es' ? "ENTRAR AL SIMULADOR" : "ENTER SIMULATOR";
        }
        if (authToggleText) {
            authToggleText.setAttribute("data-key", "lbl-toggle-to-register");
            authToggleText.textContent = state.language === 'es' ? "¿No tienes cuenta? Regístrate aquí" : "Don't have an account? Register here";
        }
    } else {
        if (tabLogin) tabLogin.classList.remove("active");
        if (tabRegister) tabRegister.classList.add("active");
        if (groupFullname) groupFullname.style.display = "block";
        if (btnAuthText) {
            btnAuthText.setAttribute("data-key", "lbl-auth-mode-register");
            btnAuthText.textContent = state.language === 'es' ? "Registrarse" : "Register";
        }
        if (authToggleText) {
            authToggleText.setAttribute("data-key", "lbl-toggle-to-login");
            authToggleText.textContent = state.language === 'es' ? "¿Ya tienes cuenta? Inicia sesión aquí" : "Already have an account? Login here";
        }
    }
}

function toggleAuthMode() {
    setAuthMode(authMode === "login" ? "register" : "login");
}

async function submitAuthForm() {
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const usernameInput = document.getElementById("username"); // Full name
    
    const email = emailInput ? emailInput.value.trim() : "";
    const password = passwordInput ? passwordInput.value : "";
    const fullName = usernameInput ? usernameInput.value.trim() : "";
    
    if (!email || !password) {
        alert(state.language === 'es' ? "Por favor completa el correo y la contraseña." : "Please fill in email and password.");
        return;
    }
    
    if (authMode === "register" && !fullName) {
        alert(state.language === 'es' ? "Por favor introduce tu nombre completo." : "Please enter your full name.");
        return;
    }
    
    if (authMode === "register" && fullName.length > 50) {
        alert(state.language === 'es' ? "El nombre completo no puede superar los 50 caracteres." : "Full name cannot exceed 50 characters.");
        return;
    }
    
    // Show loading state
    const submitBtn = document.getElementById("btn-auth-submit");
    const btnText = document.getElementById("btn-auth-text");
    const btnIcon = document.getElementById("btn-auth-icon");
    const originalText = btnText ? btnText.textContent : "";
    const originalIconClass = btnIcon ? btnIcon.className : "";
    
    if (submitBtn) submitBtn.disabled = true;
    if (btnText) btnText.textContent = state.language === 'es' ? "Procesando..." : "Processing...";
    if (btnIcon) btnIcon.className = "fa-solid fa-spinner fa-spin ml-2";
    
    try {
        if (authMode === "login") {
            await firebase.auth().signInWithEmailAndPassword(email, password);
        } else {
            const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
            if (userCredential.user) {
                await userCredential.user.updateProfile({
                    displayName: fullName
                });
                
                // Set name immediately to prevent split('@')[0] split delay
                state.studentName = fullName;
                saveProgress();
            }
        }
    } catch (error) {
        console.error("Auth error: ", error);
        alert(state.language === 'es' ? `Error: ${error.message}` : `Error: ${error.message}`);
        
        // Restore button state
        if (submitBtn) submitBtn.disabled = false;
        if (btnText) btnText.textContent = originalText;
        if (btnIcon) btnIcon.className = originalIconClass;
    }
}

async function submitQuickDemoAuth() {
    const demoBtn = document.getElementById("btn-quick-demo");
    const originalContent = demoBtn ? demoBtn.innerHTML : "";
    if (demoBtn) {
        demoBtn.disabled = true;
        demoBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i> ${state.language === 'es' ? 'Entrando...' : 'Entering...'}`;
    }
    try {
        const authInstance = firebase.auth();
        if (typeof authInstance.signInDemoQuick === "function") {
            await authInstance.signInDemoQuick();
        } else {
            alert(state.language === 'es' ? "El acceso rápido solo está disponible en Modo Demo." : "Quick demo access is only available in Demo Mode.");
        }
    } catch (error) {
        console.error("Quick Demo Auth error:", error);
    } finally {
        if (demoBtn) {
            demoBtn.disabled = false;
            demoBtn.innerHTML = originalContent;
        }
    }
}

async function submitGoogleAuth() {
    const googleBtn = document.getElementById("btn-google-submit");
    const originalContent = googleBtn ? googleBtn.innerHTML : "";
    
    if (googleBtn) {
        googleBtn.disabled = true;
        googleBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i> ${state.language === 'es' ? 'Conectando...' : 'Connecting...'}`;
    }
    
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        await firebase.auth().signInWithPopup(provider);
    } catch (error) {
        console.error("Google Auth error: ", error);
        alert(state.language === 'es' ? `Error de autenticación con Google: ${error.message}` : `Google authentication error: ${error.message}`);
    } finally {
        if (googleBtn) {
            googleBtn.disabled = false;
            googleBtn.innerHTML = originalContent;
        }
    }
}

function handleFirebaseLogout() {
    // If in the middle of a quiz, ask for confirmation
    const activeScreen = document.querySelector(".app-screen.screen-active");
    if (activeScreen && activeScreen.id === "screen-quiz") {
        if (!confirm(state.language === 'es' 
            ? '¿Seguro que quieres salir del examen? Tu progreso no se guardará.' 
            : 'Are you sure you want to leave the exam? Your progress will not be saved.')) {
            return;
        }
        clearInterval(state.timerInterval);
    }
    
    firebase.auth().signOut()
        .then(() => {
            logActivity(state.language === 'es' ? "Sesión cerrada correctamente." : "Logged out successfully.", "info");
        })
        .catch(error => {
            console.error("Error signing out: ", error);
        });
}

// Redirect back to login screen
function goToLogin() {
    handleFirebaseLogout();
}

// Transition helper
function transitionScreen(fromId, toId) {
    const fromScreen = document.getElementById(fromId);
    const toScreen = document.getElementById(toId);
    
    if (fromScreen && toScreen) {
        fromScreen.classList.remove("screen-active");
        
        setTimeout(() => {
            toScreen.classList.add("screen-active");
            updateBreadcrumbTitle();
        }, 150);
    }
}

// --- TAB SWITCHER FOR SIDEBAR ---
function switchTab(tabName) {
    playSynthesizedSound('click');
    // Clear quiz timer if leaving active test
    const activeScreen = document.querySelector(".app-screen.screen-active");
    if (activeScreen && activeScreen.id === "screen-quiz") {
        if (!confirm(state.language === 'es' ? '¿Seguro que quieres salir del examen? Tu progreso no se guardará.' : 'Are you sure you want to leave the exam? Your progress will not be saved.')) {
            return;
        }
        clearInterval(state.timerInterval);
    }

    // Map tab identifiers to screen container IDs
    const tabScreenMapping = {
        home: "screen-home",
        test: "screen-test",
        ranks: "screen-ranks",
        profile: "screen-profile",
        presencial: "screen-presencial"
    };

    const targetScreenId = tabScreenMapping[tabName];
    if (!targetScreenId) return;

    // Remove active markers from sidebar buttons
    const tabs = document.querySelectorAll(".sidebar-nav .nav-tab");
    tabs.forEach(t => t.classList.remove("active"));

    // Add active marker to target tab button
    const targetBtn = document.getElementById(`tab-btn-${tabName}`);
    if (targetBtn) targetBtn.classList.add("active");

    // Perform routing
    const currentScreen = document.querySelector(".app-screen.screen-active");
    if (currentScreen && currentScreen.id !== targetScreenId) {
        transitionScreen(currentScreen.id, targetScreenId);
    }
}

// --- PROFILE ACTIONS ---
function updateProfileName(name) {
    if (name.length > 50) {
        name = name.substring(0, 50);
        const profileInput = document.getElementById("profile-username-input");
        if (profileInput) profileInput.value = name;
    }
    if (name.trim() !== "") {
        const newUsername = name.trim();
        state.studentName = newUsername;
        
        // Sync welcome input
        const welcomeInput = document.getElementById("username");
        if (welcomeInput) welcomeInput.value = state.studentName;
        
        // Sync UI
        const sidebarName = document.getElementById("sidebar-student-name");
        if (sidebarName) sidebarName.textContent = state.studentName;
        const homeStudentName = document.getElementById("home-student-name");
        if (homeStudentName) homeStudentName.textContent = state.studentName;
        
        // Update firebase display name if logged in
        const currentUser = firebase.auth().currentUser;
        if (currentUser) {
            currentUser.updateProfile({
                displayName: newUsername
            }).then(() => {
                logActivity(state.language === 'es' ? "Nombre de perfil actualizado en Firebase." : "Profile name updated in Firebase.", "success");
            }).catch(e => {
                console.error("Error updating firebase display name:", e);
            });
        }
        
        saveProgress();
        updateUIElements();
    }
}

function selectGalleryAvatar(el, avatarUrl) {
    // Remove active styles from images
    const avatars = document.querySelectorAll(".avatar-gallery .gallery-avatar");
    avatars.forEach(av => av.classList.remove("active"));
    
    // Highlight clicked avatar
    if (el) {
        el.classList.add("active");
    } else {
        const targetImg = document.querySelector(`.avatar-gallery img[src="${avatarUrl}"]`);
        if (targetImg) targetImg.classList.add("active");
    }
    
    state.avatarUrl = avatarUrl;
    
    // Write selection to DOM
    document.getElementById("sidebar-avatar-img").src = getAvatarUrl(avatarUrl);
    
    saveProgress();
    updateUIElements();
}

// --- MAIN STATE UI SYNCHRONIZER ---
function updateUIElements() {
    // Dynamic localized rank translation
    const rankTranslationKey = (state.rank === "Junior SysAdmin") ? "rank-alumno" :
                               (state.rank === "Network Specialist") ? "rank-vigilante" :
                               (state.rank === "Security Analyst") ? "rank-inspector" :
                               (state.rank === "Systems Architect") ? "rank-jefe" : "";
    const translatedRank = rankTranslationKey ? (i18n[state.language][rankTranslationKey] || state.rank) : state.rank;
    
    // Profile settings sync
    document.getElementById("sidebar-student-name").textContent = state.studentName;
    document.getElementById("sidebar-rank-label").textContent = translatedRank;
    
    const levelPrefix = state.language === 'es' ? 'Nivel' : 'Level';
    document.getElementById("sidebar-level-text").textContent = `${levelPrefix} ${state.level}`;
    
    const xpNextLevel = getXpForNextLevel(state.level);
    document.getElementById("sidebar-xp-ratio").textContent = `${state.xp} / ${xpNextLevel} XP`;
    
    const xpPercent = Math.min((state.xp / xpNextLevel) * 100, 100);
    document.getElementById("sidebar-xp-bar").style.width = `${xpPercent}%`;

    // Circular progress ring sync
    const ringEl = document.getElementById("stat-level-ring");
    if (ringEl) {
        const circumference = 2 * Math.PI * 34; // r=34
        const offset = circumference - (xpPercent / 100) * circumference;
        ringEl.style.strokeDashoffset = offset;
    }
    const xpBadge = document.getElementById("stat-xp-ratio-val");
    if (xpBadge) xpBadge.textContent = `${state.xp}/${xpNextLevel} XP`;
    const ringTooltip = document.getElementById("level-ring-tooltip");
    if (ringTooltip) {
        const tipText = state.language === 'es' 
            ? `Progreso de Nivel: ${state.xp} / ${xpNextLevel} XP (${Math.round(xpPercent)}%)`
            : `Level Progress: ${state.xp} / ${xpNextLevel} XP (${Math.round(xpPercent)}%)`;
        ringTooltip.title = tipText;
    }

    // Home view updates
    const homeStudent = document.getElementById("home-student-name");
    if (homeStudent) homeStudent.textContent = state.studentName;
    
    const statLevel = document.getElementById("stat-level-val");
    if (statLevel) statLevel.textContent = state.level;
    
    const statCompleted = document.getElementById("stat-completed-val");
    if (statCompleted) statCompleted.textContent = state.completedTests;
    
    const statSuccess = document.getElementById("stat-success-val");
    if (statSuccess) {
        const rate = state.totalAnsweredQuestions > 0 
            ? Math.round((state.correctAnsweredQuestions / state.totalAnsweredQuestions) * 100) 
            : 0;
        statSuccess.textContent = `${rate}%`;
    }
    
    // Sync streak
    const statStreak = document.getElementById("stat-streak-val");
    if (statStreak) statStreak.textContent = state.dailyStreak;

    // Sync role buttons and badge
    const btnAlumno = document.getElementById("btn-role-alumno");
    const btnAdmin = document.getElementById("btn-role-admin");
    if (btnAlumno) btnAlumno.classList.toggle("active", state.role === 'alumno');
    if (btnAdmin) btnAdmin.classList.toggle("active", state.role === 'admin');
    
    const roleBadge = document.getElementById("sidebar-role-badge");
    if (roleBadge) {
        if (state.role === 'admin') {
            roleBadge.className = "role-badge badge-role-admin";
            roleBadge.innerHTML = `<i class="fa-solid fa-user-shield"></i> ${state.language === 'es' ? 'Administrador' : 'Administrator'}`;
        } else {
            roleBadge.className = "role-badge badge-role-alumno";
            roleBadge.innerHTML = `<i class="fa-solid fa-user-graduate"></i> ${state.language === 'es' ? 'Alumno' : 'Student'}`;
        }
    }

    const adminElements = document.querySelectorAll(".admin-only");
    adminElements.forEach(el => {
        if (state.role === 'admin') {
            el.style.display = "";
        } else {
            el.style.display = "none";
        }
    });
    
    if (state.role === 'admin') {
        renderAdminStudentList();
    }
    
    // Update daily mission widgets
    syncDailyMissionWidget();

    // Ranks tree updates
    updateRanksTreeUI();

    // TIP Digital Card dynamic bindings
    const tipCardName = document.getElementById("tip-card-name");
    const tipCardNumber = document.getElementById("tip-card-number");
    const tipCardAvatar = document.getElementById("tip-card-avatar");
    const tipCardRank = document.getElementById("tip-card-rank");
    const tipCardExpiry = document.getElementById("tip-card-expiry");
    const tipCardStatus = document.getElementById("tip-card-status");
    const tipCardStatusText = document.getElementById("tip-card-status-text");

    if (tipCardName) {
        tipCardName.textContent = state.studentName ? state.studentName.toUpperCase() : "-";
    }
    if (tipCardNumber) {
        tipCardNumber.textContent = getLicenseNumber(state.studentName);
    }
    if (tipCardAvatar) {
        tipCardAvatar.src = getAvatarUrl(state.avatarUrl);
    }
    if (tipCardRank) {
        tipCardRank.textContent = translatedRank.toUpperCase();
    }
    if (tipCardExpiry) {
        tipCardExpiry.textContent = getIssueDate(state.studentName);
    }
    if (tipCardStatus && tipCardStatusText) {
        const isActive = state.level >= 4;
        tipCardStatus.className = `tip-status-badge ${isActive ? 'badge-active' : 'badge-pending'}`;
        tipCardStatusText.textContent = isActive 
            ? i18n[state.language]["lbl-tip-status-active"]
            : i18n[state.language]["lbl-tip-status-pending"];
    }
    
    // Sync specialties and credentials
    updateSpecialtiesUI();
    
    // Sync weekly streak tracker UI (Option 1)
    updateWeeklyStreakUI();
}

// --- SYNC DAILY MISSION STATE IN HOME ---
function syncDailyMissionWidget() {
    const missionStatus = document.getElementById("mission-status-text");
    const progressFill = document.getElementById("mission-progress");
    const claimBtn = document.getElementById("btn-claim-mission");
    
    if (!missionStatus) return;
    
    const activeMission = state.missionsList.find(m => m.id === state.currentMissionId) || state.missionsList[0];
    const missionDescEl = document.getElementById("daily-mission-desc");
    if (missionDescEl) {
        missionDescEl.textContent = state.language === 'en' ? activeMission.desc_en : activeMission.desc;
    }
    
    let progressPercent = 0;
    if (state.dailyMissionClaimed || state.dailyMissionCompleted) {
        progressPercent = 100;
    } else if (state.activeQuestions && state.activeQuestions.length > 0) {
        const answeredCount = state.userAnswers.filter(ans => ans !== null).length;
        progressPercent = Math.floor((answeredCount / state.activeQuestions.length) * 100);
    }
    
    // Update progress element
    if (progressFill) progressFill.style.width = `${progressPercent}%`;
    const progressText = document.getElementById("mission-progress-text");
    if (progressText) {
        progressText.textContent = `${progressPercent}%`;
    }

    if (state.dailyMissionClaimed) {
        missionStatus.className = "mission-status-badge badge-unlocked";
        missionStatus.textContent = i18n[state.language]["lbl-mission-claimed"];
        claimBtn.className = "btn btn-gold btn-disabled";
        claimBtn.disabled = true;
        claimBtn.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${i18n[state.language]["lbl-mission-claimed"]}`;
    } else if (state.dailyMissionCompleted) {
        missionStatus.className = "mission-status-badge badge-unlocked pulse-gold-glow";
        missionStatus.textContent = i18n[state.language]["lbl-mission-completed"];
        claimBtn.className = "btn btn-gold btn-pulse";
        claimBtn.disabled = false;
        claimBtn.innerHTML = `<i class="fa-solid fa-gift"></i> ${i18n[state.language]["lbl-mission-claim"]}`;
    } else {
        missionStatus.className = "mission-status-badge badge-locked";
        missionStatus.textContent = i18n[state.language]["lbl-mission-incomplete"];
        claimBtn.className = "btn btn-gold btn-disabled";
        claimBtn.disabled = true;
        claimBtn.innerHTML = `<i class="fa-solid fa-gift"></i> ${i18n[state.language]["lbl-mission-claim"]}`;
    }
    
    // Sync reroll button state (disabled if already rerolled today OR mission completed/claimed)
    const rerollBtn = document.getElementById("btn-reroll-mission");
    if (rerollBtn) {
        const today = getTodayDateString();
        const alreadyRerolled = state.lastRerollDate === today;
        const missionDone = state.dailyMissionCompleted || state.dailyMissionClaimed;
        const cannotReroll = alreadyRerolled || missionDone;
        rerollBtn.disabled = cannotReroll;
        if (cannotReroll) {
            rerollBtn.classList.add("btn-disabled");
        } else {
            rerollBtn.classList.remove("btn-disabled");
        }
        if (missionDone) {
            rerollBtn.title = state.language === 'es' ? "Misión completada, no se puede cambiar" : "Mission completed, cannot change";
        } else if (alreadyRerolled) {
            rerollBtn.title = state.language === 'es' ? "Ya has cambiado la misión hoy" : "You have already changed the mission today";
        } else {
            rerollBtn.title = state.language === 'es' ? "Cambiar Misión" : "Change Mission";
        }
    }
    
    // Toggle ready-to-claim neon animation border class
    const missionCard = document.querySelector(".daily-mission-card");
    if (missionCard) {
        if (state.dailyMissionCompleted && !state.dailyMissionClaimed) {
            missionCard.classList.add("ready-to-claim");
        } else {
            missionCard.classList.remove("ready-to-claim");
        }
    }
}

// Claim dynamic daily mission reward (+100 XP)
function claimDailyMissionXp() {
    if (state.dailyMissionCompleted && !state.dailyMissionClaimed) {
        state.xp += 100;
        state.dailyMissionClaimed = true;
        state.dailyStreak++;
        
        // Record activity for Weekly Streak Tracker (Option 1)
        recordActivityToday();
        
        playSynthesizedSound('fanfare');
        
        // Check for level ups
        checkLevelUp();
        
        updateUIElements();
        
        // Spawn confetti celebration directly on the dashboard
        generateConfettiParticles();
        
        logActivity(state.language === 'es' ? "¡Recompensa de misión diaria reclamada! (+100 XP)" : "Daily mission reward claimed! (+100 XP)", "success");
        
        // Trigger streak reward modal at 7 days (or any multiple of 7)
        if (state.dailyStreak > 0 && state.dailyStreak % 7 === 0) {
            setTimeout(() => {
                triggerStreakRewardModal();
            }, 1000);
        }
        
        saveProgress();
    }
}

// Career nodes locking logic
function updateRanksTreeUI() {
    const node1 = document.getElementById("node-rank-1");
    const node2 = document.getElementById("node-rank-2");
    const node3 = document.getElementById("node-rank-3");
    const node4 = document.getElementById("node-rank-4");
    
    if (!node1) return;
    
    // Node 1: Junior SysAdmin (Level 1-3)
    if (state.level >= 1) {
        node1.className = "rank-node node-completed";
        node1.querySelector(".node-status").innerHTML = '<i class="fa-solid fa-circle-check text-emerald"></i>';
    } else {
        node1.className = "rank-node node-locked";
        node1.querySelector(".node-status").innerHTML = '<i class="fa-solid fa-lock"></i>';
    }
    
    // Node 2: Network Specialist (Level 4-6)
    if (state.level >= 4) {
        node2.className = "rank-node node-completed";
        document.getElementById("status-rank-2-icon").innerHTML = '<i class="fa-solid fa-circle-check text-emerald"></i>';
    } else {
        node2.className = "rank-node node-locked";
        document.getElementById("status-rank-2-icon").innerHTML = '<i class="fa-solid fa-lock"></i>';
    }
    
    // Node 3: Security Analyst (Level 7-9)
    if (state.level >= 7) {
        node3.className = "rank-node node-completed";
        node3.querySelector(".node-status").innerHTML = '<i class="fa-solid fa-circle-check text-emerald"></i>';
    } else {
        node3.className = "rank-node node-locked";
        node3.querySelector(".node-status").innerHTML = '<i class="fa-solid fa-lock"></i>';
    }

    // Node 4: Systems Architect (Level 10)
    if (state.level >= 10) {
        node4.className = "rank-node node-completed";
        node4.querySelector(".node-status").innerHTML = '<i class="fa-solid fa-circle-check text-emerald"></i>';
    } else {
        node4.className = "rank-node node-locked";
        node4.querySelector(".node-status").innerHTML = '<i class="fa-solid fa-lock"></i>';
    }
}

// Trigger selection area and redirect to test list
function selectArea(areaKey) {
    state.activeArea = areaKey;
    
    const areaTitleKeys = {
        juridica: "lbl-mod-juridica",
        socioprofesional: "lbl-mod-socioprof",
        tecnicoprofesional: "lbl-mod-tecnicoprof",
        instrumental: "lbl-mod-instrumental"
    };
    const titleKey = areaTitleKeys[areaKey];
    const translatedTitle = i18n[state.language][titleKey] || areaKey;
    
    document.getElementById("selector-area-title").textContent = translatedTitle;
    
    // Play sound and trigger tactical scanner overlay
    triggerTacticalScanner(
        state.language === 'es' ? "ACCEDIENDO AL MÓDULO" : "ACCESSING MODULE",
        state.language === 'es' ? `CARGANDO TESTS DE ${translatedTitle.toUpperCase()}` : `LOADING ${translatedTitle.toUpperCase()} TESTS`,
        650,
        () => {
            const currentActive = document.querySelector(".app-screen.screen-active");
            const fromId = currentActive ? currentActive.id : "screen-test";
            transitionScreen(fromId, "screen-test-selector");
        }
    );
    
    const logMsg = state.language === 'es' 
        ? `Acceso a carpeta de temario: **${translatedTitle}** (Estricto aislamiento sin mezcla).`
        : `Accessed syllabus folder: **${translatedTitle}** (Strict isolation, no mixing).`;
    logActivity(logMsg, "info");
}

// --- QUIZ TEST RUNNER CORE ---
function startActualQuiz(testId) {
    state.activeTestId = testId;
    state.reviewMode = false;
    
    const areaTests = state.questionsDatabase[state.activeArea];
    if (!areaTests) {
        const errorMsg = state.language === 'es' ? "Error: Área no definida en la base de datos." : "Error: Area not defined in database.";
        logActivity(errorMsg, "error");
        return;
    }
    
    const activeTestBlock = areaTests.find(t => t.testId === testId) || areaTests[0];
    
    // Shuffle questions randomly (Fisher-Yates) so order changes each attempt
    const shuffled = [...activeTestBlock.questions];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    state.activeQuestions = shuffled;
    
    // Clean states
    state.currentQuestionIndex = 0;
    state.userAnswers = new Array(state.activeQuestions.length).fill(null);
    state.flaggedQuestions = [];
    
    // Reset timer display
    const timerEl = document.querySelector(".quiz-timer");
    if (timerEl) timerEl.style.display = "";
    
    // Reset buttons display
    const exitBtn = document.getElementById("btn-exit-review");
    if (exitBtn) exitBtn.style.display = "none";
    
    const finishBtn = document.getElementById("btn-finish-quiz");
    if (finishBtn) finishBtn.style.display = "";
    
    const reviewBtn = document.getElementById("btn-review-quiz");
    if (reviewBtn) reviewBtn.style.display = "none";

    const autocompleteBtn = document.getElementById("btn-admin-autocomplete");
    if (autocompleteBtn) {
        autocompleteBtn.style.display = state.role === 'admin' ? "" : "none";
    }
    
    // Hide review mode banner
    const reviewBanner = document.getElementById("review-mode-banner");
    if (reviewBanner) reviewBanner.style.display = "none";
    
    // Timer init: 10 minutes
    state.timerSeconds = 600;
    clearInterval(state.timerInterval);
    startQuizTimer();
    
    // Title headers updates
    const areaTitleKeys = {
        juridica: "lbl-mod-juridica",
        socioprofesional: "lbl-mod-socioprof",
        tecnicoprofesional: "lbl-mod-tecnicoprof",
        instrumental: "lbl-mod-instrumental"
    };
    const titleKey = areaTitleKeys[state.activeArea];
    const translatedTitle = i18n[state.language][titleKey] || state.activeArea;
    document.getElementById("quiz-header-area").textContent = `${translatedTitle} - Test ${testId}`;
    
    // Render question grid sidebar
    populateQuestionGrid();
    
    // Render active question
    renderQuestion();
    
    // Screen shift with tactical scanner transition
    triggerTacticalScanner(
        state.language === 'es' ? "INICIALIZANDO SIMULADOR" : "INITIALIZING SIMULATOR",
        state.language === 'es' ? "CARGANDO CUESTIONARIO TÉCNICO" : "LOADING TECHNICAL QUIZ",
        850,
        () => {
            // Hide whichever screen is currently active (results, test-selector, etc.)
            const currentActive = document.querySelector(".app-screen.screen-active");
            const fromId = currentActive ? currentActive.id : "screen-test-selector";
            transitionScreen(fromId, "screen-quiz");
        }
    );
    
    const logMsg = state.language === 'es'
        ? `Test ${testId} de **${translatedTitle}** INICIADO (${state.activeQuestions.length} preguntas).`
        : `Test ${testId} of **${translatedTitle}** STARTED (${state.activeQuestions.length} questions).`;
    logActivity(logMsg, "info");
}

function startQuizTimer() {
    const display = document.getElementById("quiz-timer-text");
    state.timerInterval = setInterval(() => {
        state.timerSeconds--;
        
        if (state.timerSeconds <= 0) {
            clearInterval(state.timerInterval);
            display.textContent = "00:00";
            display.style.color = "var(--red-primary)";
            logActivity("Expiró el tiempo límite del test oficial.", "error");
            autoSubmitQuiz();
        } else {
            const mins = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
            const secs = String(state.timerSeconds % 60).padStart(2, '0');
            display.textContent = `${mins}:${secs}`;
            
            if (state.timerSeconds < 300) {
                display.style.color = "var(--red-primary)";
            } else {
                display.style.color = "";
            }
        }
    }, 1000);
}

function renderQuestion() {
    const qIndex = state.currentQuestionIndex;
    const qData = state.activeQuestions[qIndex];
    if (!qData) return;
    
    // Header labels with Answered Counter (Option 3)
    const answeredCount = state.userAnswers.filter(ans => ans !== null).length;
    const counterText = state.language === 'es'
        ? `Pregunta ${qIndex + 1} de ${state.activeQuestions.length} (Contestadas: ${answeredCount}/${state.activeQuestions.length})`
        : `Question ${qIndex + 1} of ${state.activeQuestions.length} (Answered: ${answeredCount}/${state.activeQuestions.length})`;
    document.getElementById("quiz-question-counter").textContent = counterText;
    
    const progressPercent = ((qIndex + 1) / state.activeQuestions.length) * 100;
    document.getElementById("quiz-progress-bar").style.width = `${progressPercent}%`;
    
    // Pulse animation on Finish button (Option 2)
    const finishBtn = document.getElementById("btn-finish-quiz");
    if (finishBtn) {
        if (answeredCount >= state.activeQuestions.length && !state.reviewMode) {
            finishBtn.classList.add("btn-finish-pulse");
        } else {
            finishBtn.classList.remove("btn-finish-pulse");
        }
    }
    
    // Content body texts translation
    const isEn = state.language === 'en';
    document.getElementById("quiz-question-text").innerHTML = (isEn && qData.question_en) ? qData.question_en : qData.question;
    
    const opts = (isEn && qData.options_en) ? qData.options_en : qData.options;
    document.getElementById("opt-A-text").textContent = opts.A || qData.options.A;
    document.getElementById("opt-B-text").textContent = opts.B || qData.options.B;
    document.getElementById("opt-C-text").textContent = opts.C || qData.options.C;
    document.getElementById("opt-D-text").textContent = opts.D || qData.options.D;
    
    // Class controls cleaning
    const optButtons = document.querySelectorAll(".quiz-options-list .option-btn");
    optButtons.forEach(btn => btn.className = "option-btn");
    
    // Expose layout explanation
    const explanationBox = document.getElementById("quiz-explanation-box");
    explanationBox.style.display = "none";
    
    // Flag updates
    const isFlagged = state.flaggedQuestions.includes(qIndex);
    const flagBtn = document.getElementById("flag-btn");
    const flagIcon = document.getElementById("flag-icon");
    const flagText = document.getElementById("flag-btn-text");
    
    if (isFlagged) {
        flagBtn.classList.add("flagged-active");
        flagIcon.className = "fa-solid fa-bookmark text-purple";
        flagText.textContent = i18n[state.language]["lbl-flagged"];
    } else {
        flagBtn.classList.remove("flagged-active");
        flagIcon.className = "fa-solid fa-bookmark";
        flagText.textContent = i18n[state.language]["lbl-flag"];
    }
    
    // Render answered state
    const pastAns = state.userAnswers[qIndex];
    if (pastAns !== null) {
        optButtons.forEach(btn => {
            const letter = btn.id.replace("opt-", "");
            
            if (state.activeTestId === 4 && !state.reviewMode) {
                // Exam Mode: highlight selected option only, keep enabled for changes
                if (letter === pastAns) {
                    btn.classList.add("option-selected");
                }
            } else {
                // Regular/Review Mode: disabled and color-coded
                btn.classList.add("option-disabled");
                if (letter === qData.correct) {
                    btn.classList.add("option-correct");
                } else if (letter === pastAns) {
                    btn.classList.add("option-incorrect");
                }
            }
        });
        
        if (state.activeTestId === 4 && !state.reviewMode) {
            explanationBox.style.display = "none";
        } else {
            document.getElementById("quiz-explanation-text").textContent = (isEn && qData.explanation_en) ? qData.explanation_en : qData.explanation;
            explanationBox.style.display = "block";
        }
    } else if (state.reviewMode) {
        // Review Mode: highlight correct option even if unanswered
        optButtons.forEach(btn => {
            const letter = btn.id.replace("opt-", "");
            btn.classList.add("option-disabled");
            if (letter === qData.correct) {
                btn.classList.add("option-correct");
            }
        });
        document.getElementById("quiz-explanation-text").textContent = (isEn && qData.explanation_en) ? qData.explanation_en : qData.explanation;
        explanationBox.style.display = "block";
    }
    
    // Update badge active and state classes in index grid
    const gridBadges = document.querySelectorAll(".quiz-grid-sidebar .grid-badge");
    gridBadges.forEach(badge => {
        const idx = parseInt(badge.textContent) - 1;
        
        // Reset all classes
        badge.className = "grid-badge";
        
        // Highlight active question
        if (idx === qIndex) {
            badge.classList.add("badge-current");
        }
        
        const ans = state.userAnswers[idx];
        const isFlagged = state.flaggedQuestions.includes(idx);
        
        if (ans === null) {
            if (isFlagged) {
                badge.classList.add("badge-flagged");
            } else {
                badge.classList.add("badge-unanswered");
            }
        } else {
            // It has been answered!
            if (state.activeTestId === 4 && !state.reviewMode) {
                // Exam Mode: show neutral answered status
                badge.classList.add("badge-answered");
            } else {
                // Regular or Review Mode: show correct/incorrect status
                const q = state.activeQuestions[idx];
                if (ans === q.correct) {
                    badge.classList.add("badge-correct");
                } else {
                    badge.classList.add("badge-incorrect");
                }
            }
        }
    });
    
    // Apply review filters if in review mode
    if (state.reviewMode) {
        applyReviewFilterVisibility();
    }
}

function selectOption(letter) {
    if (state.reviewMode) return; // Do nothing in review mode
    
    const qIndex = state.currentQuestionIndex;
    
    // In regular mode, you cannot change answers.
    // In Exam Mode (test 4), you can change your answer.
    if (state.userAnswers[qIndex] !== null && state.activeTestId !== 4) return;
    
    const qData = state.activeQuestions[qIndex];
    state.userAnswers[qIndex] = letter;
    
    const optButtons = document.querySelectorAll(".quiz-options-list .option-btn");
    
    if (state.activeTestId === 4) {
        // Exam Mode: select option, no feedback yet
        playSynthesizedSound('click');
        optButtons.forEach(btn => {
            const btnLetter = btn.id.replace("opt-", "");
            btn.className = "option-btn"; // Reset to remove option-selected from others
            if (btnLetter === letter) {
                btn.classList.add("option-selected");
            }
        });
        
        // Hide explanation
        document.getElementById("quiz-explanation-box").style.display = "none";
        
        // Log activity
        const logMsg = state.language === 'es'
            ? `Pregunta **${qIndex + 1}**: Opción [${letter}] registrada.`
            : `Question **${qIndex + 1}**: Option [${letter}] recorded.`;
        logActivity(logMsg, "info");
    } else {
        // Regular Mode: immediate feedback
        const isCorrect = (letter === qData.correct);
        if (isCorrect) {
            playSynthesizedSound('correct');
        } else {
            playSynthesizedSound('incorrect');
        }
        optButtons.forEach(btn => {
            const btnLetter = btn.id.replace("opt-", "");
            btn.classList.add("option-disabled");
            
            if (btnLetter === qData.correct) {
                btn.classList.add("option-correct");
            } else if (btnLetter === letter) {
                btn.classList.add("option-incorrect");
            }
        });
        
        // Explanation render
        document.getElementById("quiz-explanation-text").textContent = (state.language === 'en' && qData.explanation_en) ? qData.explanation_en : qData.explanation;
        document.getElementById("quiz-explanation-box").style.display = "block";
        
        // Log activity
        if (isCorrect) {
            const logMsg = state.language === 'es'
                ? `Acierto en pregunta **${qIndex + 1}**: Concepto verificado.`
                : `Correct answer on question **${qIndex + 1}**: Concept verified.`;
            logActivity(logMsg, "success");
        } else {
            const logMsg = state.language === 'es'
                ? `Error en pregunta **${qIndex + 1}**: Revisando explicación técnica.`
                : `Error on question **${qIndex + 1}**: Reviewing technical explanation.`;
            logActivity(logMsg, "error");
        }
    }
    
    // Sync all grid badges and classes
    renderQuestion();
}

function prevQuestion() {
    if (state.currentQuestionIndex > 0) {
        playSynthesizedSound('click');
        state.currentQuestionIndex--;
        renderQuestion();
    }
}

function nextQuestion() {
    if (state.currentQuestionIndex < state.activeQuestions.length - 1) {
        playSynthesizedSound('click');
        state.currentQuestionIndex++;
        renderQuestion();
    }
}

function toggleFlagQuestion() {
    const qIndex = state.currentQuestionIndex;
    const flagPos = state.flaggedQuestions.indexOf(qIndex);
    const gridBadge = document.getElementById(`grid-badge-${qIndex + 1}`);
    
    if (flagPos === -1) {
        state.flaggedQuestions.push(qIndex);
        logActivity(state.language === 'es' ? `Pregunta **${qIndex + 1}** marcada para revisión.` : `Question **${qIndex + 1}** flagged for review.`, "info");
        
        if (gridBadge && state.userAnswers[qIndex] === null) {
            gridBadge.className = "grid-badge badge-flagged";
        }
    } else {
        state.flaggedQuestions.splice(flagPos, 1);
        logActivity(state.language === 'es' ? `Quitada marca de revisión en pregunta **${qIndex + 1}**.` : `Removed review flag from question **${qIndex + 1}**.`, "info");
        
        if (gridBadge && state.userAnswers[qIndex] === null) {
            gridBadge.className = "grid-badge badge-unanswered";
        }
    }
    
    renderQuestion();
}

function populateQuestionGrid() {
    const container = document.getElementById("questions-grid-container");
    if (!container) return;
    
    container.innerHTML = "";
    for (let i = 0; i < state.activeQuestions.length; i++) {
        const badge = document.createElement("div");
        badge.className = "grid-badge badge-unanswered";
        badge.id = `grid-badge-${i + 1}`;
        badge.textContent = i + 1;
        
        badge.onclick = () => {
            state.currentQuestionIndex = i;
            renderQuestion();
        };
        
        container.appendChild(badge);
    }
}

function showFinishConfirmation() {
    const unansweredCount = state.userAnswers.filter(ans => ans === null).length;
    let msg = "";
    if (state.language === 'es') {
        msg = "¿Estás seguro de que quieres finalizar y corregir tu examen?";
        if (unansweredCount > 0) {
            msg = `¡Atención! Te quedan ${unansweredCount} preguntas sin responder. ${msg}`;
        }
    } else {
        msg = "Are you sure you want to finish and grade your exam?";
        if (unansweredCount > 0) {
            msg = `Warning! You have ${unansweredCount} unanswered questions. ${msg}`;
        }
    }
    
    if (confirm(msg)) {
        submitQuiz();
    }
}

function autoSubmitQuiz() {
    const msg = state.language === 'es'
        ? "¡Tiempo oficial concluido! Tu examen se corregirá de forma automática."
        : "Official time limit expired! Your exam will be graded automatically.";
    alert(msg);
    submitQuiz();
}

// Compute scores, update profile totals and evaluate mission
function submitQuiz() {
    clearInterval(state.timerInterval);
    
    let correctCount = 0;
    let incorrectCount = 0;
    
    state.activeQuestions.forEach((q, idx) => {
        const userAns = state.userAnswers[idx];
        if (userAns !== null) {
            if (userAns === q.correct) {
                correctCount++;
            } else {
                incorrectCount++;
            }
        }
    });
    
    const penalty = incorrectCount * 0.5;
    const netCorrect = Math.max(0, correctCount - penalty);
    const totalQuestions = state.activeQuestions.length;
    const score = (netCorrect / totalQuestions) * 10;
    const isPassed = score >= 5.0;
    
    const xpAwarded = Math.max(0, Math.round(netCorrect * 10));
    
    // Add performance records
    state.completedTests++;
    state.totalAnsweredQuestions += totalQuestions;
    state.correctAnsweredQuestions += correctCount;
    state.xp += xpAwarded;
    
    // Check specialty challenges
    if (score >= 8.0) {
        let unlockedAny = false;
        if (!state.specialties) {
            state.specialties = {
                networking: "locked",
                sysadmin: "locked",
                cybersec: "locked",
                cloud: "locked"
            };
        }
        
        // 1. networking: Area Jurídica, Test 1
        if (state.activeArea === "juridica" && state.activeTestId === 1) {
            if (state.specialties.networking !== "unlocked") {
                state.specialties.networking = "unlocked";
                unlockedAny = true;
            }
        }
        // 2. sysadmin: Area Socioprofesional, Test 2
        else if (state.activeArea === "socioprofesional" && state.activeTestId === 2) {
            if (state.specialties.sysadmin !== "unlocked") {
                state.specialties.sysadmin = "unlocked";
                unlockedAny = true;
            }
        }
        // 3. cybersec X: Area Técnicoprofesional, Test 3
        else if (state.activeArea === "tecnicoprofesional" && state.activeTestId === 3) {
            if (state.specialties.cybersec !== "unlocked") {
                state.specialties.cybersec = "unlocked";
                unlockedAny = true;
            }
        }
        // 4. cloud: Test 4 (Simulacro) de cualquier área
        else if (state.activeTestId === 4) {
            if (state.specialties.cloud !== "unlocked") {
                state.specialties.cloud = "unlocked";
                unlockedAny = true;
            }
        }
        
        if (unlockedAny) {
            logActivity(
                state.language === 'es'
                    ? "¡Desafío de Especialidad superado con éxito!"
                    : "Specialty Challenge successfully cleared!",
                "success"
            );
            updateSpecialtiesUI();
        }
    }
    
    // Check if daily mission condition is met
    const activeMission = state.missionsList.find(m => m.id === state.currentMissionId) || state.missionsList[0];
    if (activeMission.check(score, state.activeArea, correctCount, incorrectCount)) {
        state.dailyMissionCompleted = true;
    }
    
    // Results panels sync
    document.getElementById("results-score-value").textContent = score.toFixed(1);
    document.getElementById("results-correct-value").textContent = correctCount;
    document.getElementById("results-incorrect-value").textContent = incorrectCount;
    document.getElementById("results-penalty-value").textContent = `-${penalty.toFixed(1)}`;
    document.getElementById("results-net-value").textContent = netCorrect.toFixed(1);
    
    const areaTitleKeys = {
        juridica: "lbl-mod-juridica",
        socioprofesional: "lbl-mod-socioprof",
        tecnicoprofesional: "lbl-mod-tecnicoprof",
        instrumental: "lbl-mod-instrumental"
    };
    const titleKey = areaTitleKeys[state.activeArea];
    const translatedTitle = i18n[state.language][titleKey] || state.activeArea;
    document.getElementById("results-area-label").textContent = `${translatedTitle} - Test ${state.activeTestId}`;
    
    const verdictBar = document.getElementById("results-verdict-bar");
    if (isPassed) {
        verdictBar.className = "verdict-bar verdict-pass";
        verdictBar.textContent = state.language === 'es' 
            ? `APROBADO CON NOTA: ${score.toFixed(1)}` 
            : `PASSED WITH GRADE: ${score.toFixed(1)}`;
    } else {
        verdictBar.className = "verdict-bar verdict-fail";
        verdictBar.textContent = state.language === 'es' 
            ? `SUSPENSO CON NOTA: ${score.toFixed(1)}` 
            : `FAILED WITH GRADE: ${score.toFixed(1)}`;
    }
    
    document.getElementById("results-xp-award").textContent = state.language === 'es'
        ? `+${xpAwarded} XP Añadidos a tu Ficha`
        : `+${xpAwarded} XP Added to your Profile`;
    
    // Check level up milestone
    checkLevelUp();
    
    // Refresh DOM bindings
    updateUIElements();
    
    // Activity log report
    const logMsg = state.language === 'es'
        ? `Completado Test ${state.activeTestId} de ${translatedTitle}. Aciertos: ${correctCount}/${totalQuestions}. Nota: ${score.toFixed(1)}.`
        : `Completed Test ${state.activeTestId} of ${translatedTitle}. Correct: ${correctCount}/${totalQuestions}. Grade: ${score.toFixed(1)}.`;
    logActivity(logMsg, isPassed ? "success" : "error");
    
    // Show review button on results screen
    const reviewBtn = document.getElementById("btn-review-quiz");
    if (reviewBtn) reviewBtn.style.display = "";
    
    // Render dynamic summary banner on results screen
    const resultsPromo = document.getElementById("results-academy-promo");
    const resultsPromoTitle = document.getElementById("results-promo-title");
    const resultsPromoDesc = document.getElementById("results-promo-desc");
    const resultsPromoLink = document.getElementById("results-promo-link");
    const resultsPromoBtnText = document.getElementById("results-promo-btn-text");
    
    if (resultsPromo && resultsPromoTitle && resultsPromoDesc && resultsPromoLink && resultsPromoBtnText) {
        let pTitle = "";
        let pDesc = "";
        let pBtnText = "";
        
        if (score >= 8.0) {
            pTitle = state.language === 'es' ? "¡EXCELENTE RESULTADO TÉCNICO!" : "EXCELLENT TECHNICAL SCORE!";
            pDesc = state.language === 'es' 
                ? `Has obtenido un ${score.toFixed(1)} en el Test ${state.activeTestId} de ${translatedTitle}. Revisa tus respuestas o prueba el siguiente módulo.`
                : `You scored ${score.toFixed(1)} on Test ${state.activeTestId} of ${translatedTitle}. Review your answers or try the next module.`;
        } else if (score >= 5.0) {
            pTitle = state.language === 'es' ? "¡APROBADO CONSEGUIDO! BUEN TRABAJO" : "PASSING GRADE ACHIEVED! GOOD JOB";
            pDesc = state.language === 'es'
                ? `Has aprobado con un ${score.toFixed(1)} en el Test ${state.activeTestId} de ${translatedTitle}. Activa el Modo Revisión para repasar cualquier fallo.`
                : `You passed with ${score.toFixed(1)} on Test ${state.activeTestId} of ${translatedTitle}. Open Review Mode to inspect any mistakes.`;
        } else {
            pTitle = state.language === 'es' ? "¡SIGUE PRACTICANDO!" : "KEEP TRAINING!";
            pDesc = state.language === 'es'
                ? `Has obtenido un ${score.toFixed(1)} en el Test ${state.activeTestId} de ${translatedTitle}. Usa el Modo Revisión para consultar la explicación de cada pregunta.`
                : `You scored ${score.toFixed(1)} on Test ${state.activeTestId} of ${translatedTitle}. Use Review Mode to inspect every question explanation.`;
        }
        pBtnText = state.language === 'es' ? "Revisar Preguntas" : "Review Questions";
        
        resultsPromoTitle.textContent = pTitle;
        resultsPromoDesc.textContent = pDesc;
        resultsPromoBtnText.textContent = pBtnText;
        resultsPromoLink.href = "#";
        resultsPromoLink.removeAttribute("target");
        resultsPromoLink.onclick = (e) => { e.preventDefault(); startReviewMode(); };
        resultsPromo.style.display = "block";
    }
    
    // Record activity for Weekly Streak Tracker (Option 1)
    recordActivityToday();
    
    saveProgress();
    
    // Transition with tactical scanner overlay
    triggerTacticalScanner(
        state.language === 'es' ? "CALIFICANDO EVALUACIÓN" : "GRADING EVALUATION",
        state.language === 'es' ? "VERIFICANDO RESPUESTAS TÉCNICAS" : "VERIFYING TECHNICAL ANSWERS",
        900,
        () => {
            transitionScreen("screen-quiz", "screen-results");
            
            // Honor modal for perfect scores (10.0)
            if (score >= 10.0) {
                setTimeout(() => {
                    const honorModal = document.getElementById("honor-modal");
                    if (honorModal) {
                        const honorName = document.getElementById("honor-student-name");
                        if (honorName) honorName.textContent = state.studentName;
                        
                        const honorTitle = document.getElementById("honor-title");
                        const honorSubtitle = document.getElementById("honor-subtitle");
                        const honorDesc = document.getElementById("honor-description");
                        
                        const isExam = state.activeTestId === 4;
                        if (isExam) {
                            if (honorTitle) honorTitle.textContent = state.language === 'es' ? '¡SIMULACRO PERFECTO!' : 'PERFECT MOCK EXAM!';
                            if (honorSubtitle) honorSubtitle.textContent = state.language === 'es' ? 'HAS DOMINADO EL MÓDULO TÉCNICO' : 'YOU HAVE MASTERED THE MODULE';
                            if (honorDesc) honorDesc.textContent = state.language === 'es' 
                                ? `Por completar el Simulacro de ${translatedTitle} con una puntuación perfecta de 10/10 sobre ${totalQuestions} preguntas.`
                                : `For completing the Mock Exam of ${translatedTitle} with a perfect score of 10/10 on ${totalQuestions} questions.`;
                        } else {
                            if (honorTitle) honorTitle.textContent = state.language === 'es' ? '¡CALIFICACIÓN PERFECTA!' : 'PERFECT SCORE!';
                            if (honorSubtitle) honorSubtitle.textContent = state.language === 'es' ? 'EXCELENCIA EN EVALUACIÓN TÉCNICA' : 'TECHNICAL EVALUATION EXCELLENCE';
                            if (honorDesc) honorDesc.textContent = state.language === 'es'
                                ? `Por completar el Test ${state.activeTestId} de ${translatedTitle} con una puntuación perfecta de 10/10.`
                                : `For completing Test ${state.activeTestId} of ${translatedTitle} with a perfect score of 10/10.`;
                        }
                        
                        honorModal.style.display = "flex";
                        generateConfettiParticles();
                        playSynthesizedSound('fanfare');
                    }
                }, 400);
            }
        }
    );
}

function retryActiveQuiz() {
    // Clean up results screen elements before restarting
    const resultsPromo = document.getElementById("results-academy-promo");
    if (resultsPromo) resultsPromo.style.display = "none";
    
    const reviewFilters = document.getElementById("review-filters-bar");
    if (reviewFilters) reviewFilters.style.display = "none";
    
    const reviewBanner = document.getElementById("review-mode-banner");
    if (reviewBanner) reviewBanner.style.display = "none";
    
    startActualQuiz(state.activeTestId);
}

// --- REVIEW MODE FUNCTIONS ---
function startReviewMode() {
    state.reviewMode = true;
    
    // Stop and hide timer
    clearInterval(state.timerInterval);
    const timerEl = document.querySelector(".quiz-timer");
    if (timerEl) timerEl.style.display = "none";
    
    // Show exit review and hide finish button in quiz sidebar
    const exitBtn = document.getElementById("btn-exit-review");
    if (exitBtn) exitBtn.style.display = "";
    
    const finishBtn = document.getElementById("btn-finish-quiz");
    if (finishBtn) finishBtn.style.display = "none";

    const autocompleteBtn = document.getElementById("btn-admin-autocomplete");
    if (autocompleteBtn) autocompleteBtn.style.display = "none";
    
    // Show review mode filters bar and reset active filter tab
    const filtersBar = document.getElementById("review-filters-bar");
    if (filtersBar) filtersBar.style.display = "flex";
    state.reviewFilter = "all";
    document.querySelectorAll(".review-filters-bar .filter-tab").forEach(tab => {
        tab.classList.toggle("active", tab.getAttribute("onclick").includes("'all'"));
    });
    
    // Show the review mode banner in main quiz area
    const reviewBanner = document.getElementById("review-mode-banner");
    if (reviewBanner) reviewBanner.style.display = "flex";
    
    // Header label update to reflect Review Mode
    const areaTitleKeys = {
        juridica: "lbl-mod-juridica",
        socioprofesional: "lbl-mod-socioprof",
        tecnicoprofesional: "lbl-mod-tecnicoprof",
        instrumental: "lbl-mod-instrumental"
    };
    const titleKey = areaTitleKeys[state.activeArea];
    const translatedTitle = i18n[state.language][titleKey] || state.activeArea;
    const headerTitle = state.language === 'es' ? "Revisión" : "Review";
    document.getElementById("quiz-header-area").textContent = `${translatedTitle} - Test ${state.activeTestId} (${headerTitle})`;
    
    // Clean states and re-render
    state.currentQuestionIndex = 0;
    renderQuestion();
    
    // Transition to quiz view
    transitionScreen("screen-results", "screen-quiz");
}

function exitReviewMode() {
    state.reviewMode = false;
    
    // Hide the review mode banner and filters bar
    const reviewBanner = document.getElementById("review-mode-banner");
    if (reviewBanner) reviewBanner.style.display = "none";
    
    const filtersBar = document.getElementById("review-filters-bar");
    if (filtersBar) filtersBar.style.display = "none";
    
    // Reset all badge display styles back to default
    document.querySelectorAll(".quiz-grid-sidebar .grid-badge").forEach(badge => badge.style.display = "");
    
    transitionScreen("screen-quiz", "screen-results");
}

// Admin helper function to fill all answers with correct values
function adminAutoCompleteTest() {
    if (!state.activeQuestions || state.activeQuestions.length === 0) {
        alert(state.language === 'es' ? "No hay preguntas de test cargadas." : "No active quiz questions found.");
        return;
    }
    
    // Auto-fill answers with correct key
    state.activeQuestions.forEach((q, idx) => {
        state.userAnswers[idx] = q.correct;
    });
    
    // Sync UI elements
    populateQuestionGrid();
    renderQuestion();
    
    logActivity(
        state.language === 'es'
            ? "Autocompletado de test al 100% (Modo Administrador)."
            : "Test autocomplete 100% (Admin Mode).",
        "success"
    );
}

// --- REVIEW FILTERS LOGIC ---
function setReviewFilter(filterValue) {
    state.reviewFilter = filterValue;
    
    // Update active class on filter tabs
    document.querySelectorAll(".review-filters-bar .filter-tab").forEach(tab => {
        const isMatched = (filterValue === 'all' && tab.getAttribute("onclick").includes("'all'")) ||
                          (filterValue === 'correct' && tab.getAttribute("onclick").includes("'correct'")) ||
                          (filterValue === 'incorrect' && tab.getAttribute("onclick").includes("'incorrect'")) ||
                          (filterValue === 'flagged' && tab.getAttribute("onclick").includes("'flagged'"));
        tab.classList.toggle("active", isMatched);
    });
    
    applyReviewFilterVisibility();
    playSynthesizedSound('click');
}

function applyReviewFilterVisibility() {
    if (!state.activeQuestions || state.activeQuestions.length === 0) return;
    
    const gridBadges = document.querySelectorAll(".quiz-grid-sidebar .grid-badge");
    gridBadges.forEach(badge => {
        const idx = parseInt(badge.textContent) - 1;
        const ans = state.userAnswers[idx];
        const q = state.activeQuestions[idx];
        const isFlagged = state.flaggedQuestions.includes(idx);
        
        let visible = false;
        if (state.reviewFilter === 'all') {
            visible = true;
        } else if (state.reviewFilter === 'correct') {
            visible = (ans !== null && ans === q.correct);
        } else if (state.reviewFilter === 'incorrect') {
            visible = (ans !== null && ans !== q.correct);
        } else if (state.reviewFilter === 'flagged') {
            visible = isFlagged;
        }
        
        badge.style.display = visible ? "flex" : "none";
    });
}

// --- GAMIFICATION CELEBRATION MODAL ---
function triggerCelebrationModal(oldLevel, newLevel) {
    playSynthesizedSound('fanfare');
    const modal = document.getElementById("level-up-modal");
    if (!modal) return;
    
    const oldLevelEl = modal.querySelector(".level-old");
    const newLevelEl = modal.querySelector(".level-new");
    if (oldLevelEl) oldLevelEl.textContent = oldLevel;
    if (newLevelEl) newLevelEl.textContent = newLevel;
    
    document.getElementById("modal-rank-title").textContent = state.rank;
    modal.style.display = "flex";
    
    generateConfettiParticles();
    
    const tipBadge = modal.querySelector(".tip-badge");
    const unlockMsg = modal.querySelector(".unlocked-message");
    
    if (newLevel >= 4) {
        if (tipBadge) tipBadge.style.display = "inline-block";
        if (unlockMsg) {
            unlockMsg.style.display = "block";
            unlockMsg.innerHTML = `<i class="fa-solid fa-unlock-keyhole text-emerald"></i> <span class="lbl-translation" data-key="lbl-unlocks-m3">${state.language === 'es' ? 'Tu Credencial Digital ahora figura como verificada en el Perfil.' : 'Your Digital Credential is now verified in your Profile.'}</span>`;
        }
    } else {
        if (tipBadge) tipBadge.style.display = "none";
        if (unlockMsg) {
            unlockMsg.style.display = "block";
            unlockMsg.innerHTML = `<i class="fa-solid fa-unlock-keyhole text-emerald"></i> <span>${state.language === 'es' ? 'Has desbloqueado un nuevo nivel de entrenamiento.' : 'You have unlocked a new level of training.'}</span>`;
        }
    }
    
    const adTitle = document.getElementById("level-up-ad-title");
    const adDesc = document.getElementById("level-up-ad-desc");
    const adLink = document.getElementById("level-up-ad-link");
    const adBtnText = document.getElementById("level-up-ad-btn-text");
    
    if (adTitle && adDesc && adLink && adBtnText) {
        adTitle.textContent = state.language === 'es' ? "SIGUIENTE OBJETIVO" : "NEXT MILESTONE";
        adDesc.textContent = state.language === 'es'
            ? "Supera tests con nota >= 8.0 para desbloquear todas las insignias técnicas."
            : "Score >= 8.0 on module tests to unlock all technical badges.";
        adBtnText.textContent = state.language === 'es' ? "Ir a los Módulos" : "Go to Modules";
        adLink.href = "#";
        adLink.removeAttribute("target");
        adLink.onclick = (e) => { e.preventDefault(); closeLevelUpModal(); switchTab('test'); };
    }
    
    const logText = state.language === 'es'
        ? `¡ASCENSO DE RANGO PROFESIONAL! Nivel ${newLevel} Alcanzado. Rango: ${state.rank}.`
        : `PROFESSIONAL RANK PROMOTION! Level ${newLevel} Reached. Rank: ${state.rank}.`;
    logActivity(logText, "success");
}

function triggerStreakRewardModal() {
    const modal = document.getElementById("streak-reward-modal");
    if (modal) {
        modal.style.display = "flex";
        generateConfettiParticles();
        playSynthesizedSound('fanfare');
    }
}

function closeStreakRewardModal() {
    playSynthesizedSound('click');
    const modal = document.getElementById("streak-reward-modal");
    if (modal) modal.style.display = "none";
}

function generateConfettiParticles() {
    const container = document.getElementById("confetti-container");
    if (!container) return;
    
    // Clear any active cleanup timeouts to prevent race conditions
    if (window.confettiTimeoutId) {
        clearTimeout(window.confettiTimeoutId);
    }
    if (window.confettiFadeTimeoutId) {
        clearTimeout(window.confettiFadeTimeoutId);
    }
    
    // Reset container visibility and transition
    container.style.transition = "none";
    container.style.opacity = "1";
    container.innerHTML = "";
    
    const colors = ["#d97706", "#fbbf24", "#3b82f6", "#10b981", "#ef4444", "#ffffff"];
    
    for (let i = 0; i < 60; i++) {
        const p = document.createElement("div");
        p.className = "confetti";
        
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${-20 - Math.random() * 40}px`;
        p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        p.style.width = `${4 + Math.random() * 6}px`;
        p.style.height = `${8 + Math.random() * 12}px`;
        p.style.animationDelay = `${Math.random() * 2}s`;
        p.style.transform = `rotate(${Math.random() * 360}deg)`;
        
        container.appendChild(p);
    }
    
    // Smoothly fade out the container starting at 4 seconds
    window.confettiFadeTimeoutId = setTimeout(() => {
        container.style.transition = "opacity 1.0s ease-out";
        container.style.opacity = "0";
    }, 4000);
    
    // Completely clear the container once the fade-out completes (at 5 seconds)
    window.confettiTimeoutId = setTimeout(() => {
        container.innerHTML = "";
    }, 5000);
}

function closeLevelUpModal() {
    const modal = document.getElementById("level-up-modal");
    if (modal) modal.style.display = "none";
}

// --- ACADEMY ADVERTISING BANNER SLIDER ---
let adSlideInterval;

function startAdBannerTimer() {
    // Reset timer
    if (adSlideInterval) clearInterval(adSlideInterval);
    adSlideInterval = setInterval(() => {
        let nextIndex = (state.activeAdSlide + 1) % 3;
        setAdSlide(nextIndex);
    }, 6000);
}

function setAdSlide(index) {
    state.activeAdSlide = index;
    
    // Update active slide class
    const slides = document.querySelectorAll(".ad-slide");
    if (slides.length > 0) {
        slides.forEach((slide, i) => {
            slide.classList.toggle("active", i === index);
        });
    }
    
    // Update active dot class
    const dots = document.querySelectorAll(".ad-dot");
    if (dots.length > 0) {
        dots.forEach((dot, i) => {
            dot.classList.toggle("active", i === index);
        });
    }
    
    // Reset interval if manual interaction occurs
    startAdBannerTimer();
}

// --- SPECIALTIES AND CREDENTIALS LOGIC ---
function updateSpecialtiesUI() {
    if (!state.specialties) {
        state.specialties = {
            networking: "locked",
            sysadmin: "locked",
            cybersec: "locked",
            cloud: "locked"
        };
    }
    
    // Evaluate if any locked specialty has reached the level requirement to become "pending"
    if (state.level >= 2 && state.specialties.networking === "locked") {
        state.specialties.networking = "pending";
    }
    if (state.level >= 3 && state.specialties.sysadmin === "locked") {
        state.specialties.sysadmin = "pending";
    }
    if (state.level >= 4 && state.specialties.cybersec === "locked") {
        state.specialties.cybersec = "pending";
    }
    if (state.level >= 5 && state.specialties.cloud === "locked") {
        state.specialties.cloud = "pending";
    }
    
    // Conversely, if their level is reset, lock them again
    if (state.level < 2 && state.specialties.networking !== "unlocked") {
        state.specialties.networking = "locked";
    }
    if (state.level < 3 && state.specialties.sysadmin !== "unlocked") {
        state.specialties.sysadmin = "locked";
    }
    if (state.level < 4 && state.specialties.cybersec !== "unlocked") {
        state.specialties.cybersec = "locked";
    }
    if (state.level < 5 && state.specialties.cloud !== "unlocked") {
        state.specialties.cloud = "locked";
    }
    
    const specs = ["networking", "sysadmin", "cybersec", "cloud"];
    
    // Clear TIP badges
    const tipBadgesArea = document.getElementById("tip-card-badges-area");
    if (tipBadgesArea) tipBadgesArea.innerHTML = "";
    
    specs.forEach(spec => {
        const card = document.getElementById(`spec-card-${spec}`);
        const badge = document.getElementById(`spec-badge-${spec}`);
        
        if (card && badge) {
            const status = state.specialties[spec];
            
            // Clean old classes
            card.className = "specialty-card";
            badge.className = "specialty-status-badge";
            
            if (status === "locked") {
                card.classList.add("status-locked");
                badge.classList.add("badge-locked");
                badge.textContent = state.language === 'es' ? "Bloqueado" : "Locked";
            } else if (status === "pending") {
                card.classList.add("status-pending");
                badge.classList.add("badge-pending");
                badge.textContent = state.language === 'es' ? "Desafío" : "Challenge";
            } else if (status === "unlocked") {
                card.classList.add("status-unlocked");
                badge.classList.add("badge-unlocked");
                badge.textContent = state.language === 'es' ? "Habilitado" : "Qualified";
                
                // Add floating badge to the credential card
                if (tipBadgesArea) {
                    const iconMap = {
                        networking: "fa-network-wired",
                        sysadmin: "fa-terminal",
                        cybersec: "fa-shield-halved",
                        cloud: "fa-cloud-arrow-up"
                    };
                    const titleMap = {
                        networking: state.language === 'es' ? "Esp. Redes" : "Networking Spec.",
                        sysadmin: state.language === 'es' ? "Esp. Linux & Windows" : "SysAdmin Spec.",
                        cybersec: state.language === 'es' ? "Esp. Ciberseguridad" : "CyberSec Spec.",
                        cloud: state.language === 'es' ? "Esp. Cloud & DevOps" : "Cloud Spec."
                    };
                    
                    const badgeEl = document.createElement("div");
                    badgeEl.className = "tip-floating-badge";
                    badgeEl.title = titleMap[spec];
                    badgeEl.innerHTML = `<i class="fa-solid ${iconMap[spec]}"></i>`;
                    tipBadgesArea.appendChild(badgeEl);
                }
            }
        }
    });
}

// --- THEME SWITCHER ---
function toggleTheme() {
    playSynthesizedSound('click');
    const body = document.body;
    const icon = document.getElementById("theme-icon");
    
    if (state.theme === "dark") {
        state.theme = "light";
        body.classList.remove("theme-dark");
        body.classList.add("theme-light");
        
        if (icon) icon.className = "fa-solid fa-moon text-gold";
        logActivity("Modo claro activado en la consola del alumno.", "info");
    } else {
        state.theme = "dark";
        body.classList.remove("theme-light");
        body.classList.add("theme-dark");
        
        if (icon) icon.className = "fa-solid fa-sun text-gold";
        logActivity("Modo oscuro táctico activado en la consola.", "info");
    }
}

// --- HELP CENTER TABS AND DYNAMIC FAQS ---
function selectHelpTopic(topic) {
    // Remove active class from all help cards
    document.querySelectorAll(".help-grid-card").forEach(card => {
        card.classList.remove("active");
    });
    
    // Add active class to selected help card
    const selectedCard = document.getElementById("help-card-" + topic);
    if (selectedCard) {
        selectedCard.classList.add("active");
    }
    
    // Hide all FAQ content blocks with smooth fade
    document.querySelectorAll(".help-faq-content").forEach(content => {
        content.classList.remove("active");
    });
    
    // Show selected FAQ content block
    const selectedFAQ = document.getElementById("faq-content-" + topic);
    if (selectedFAQ) {
        selectedFAQ.classList.add("active");
    }
}

// --- SANDBOX DEV SIMULATORS ---
function simulateCorrectAnswer() {
    state.xp += 50;
    logActivity("Simulación de aciertos rápidos activa (+50 XP).", "success");
    
    checkLevelUp();
    
    updateUIElements();
    saveProgress();
}

function simulateLevelUp() {
    if (state.level < 4) {
        const oldLevel = state.level;
        state.level = 4;
        state.xp = 300;
        state.rank = "Network Specialist";
        
        updateUIElements();
        triggerCelebrationModal(oldLevel, 4);
        saveProgress();
    } else {
        alert(state.language === 'es' ? "Ya has alcanzado el Nivel 4 o superior." : "You already reached Level 4 or higher.");
    }
}

function resetStats() {
    if (confirm(state.language === 'es' 
        ? "¿Estás seguro de que quieres restablecer tu progreso a Nivel 0 (Junior SysAdmin)?" 
        : "Are you sure you want to reset your progress to Level 0 (Junior SysAdmin)?")) {
        state.xp = 0;
        state.level = 0;
        state.rank = "Junior SysAdmin";
        state.completedTests = 0;
        state.totalAnsweredQuestions = 0;
        state.correctAnsweredQuestions = 0;
        state.dailyMissionCompleted = false;
        state.dailyMissionClaimed = false;
        state.dailyStreak = 0;
        state.activeDates = [];
        state.role = 'alumno';
        state.currentMissionId = 1;
        state.avatarUrl = "images/avatar_1.svg";
        state.lastRerollDate = "";
        state.lastActiveDate = getTodayDateString();
        state.specialties = {
            networking: "locked",
            sysadmin: "locked",
            cybersec: "locked",
            cloud: "locked"
        };
        
        updateUIElements();
        updateSpecialtiesUI();
        saveProgress();
        
        logActivity(state.language === 'es' ? "Historial de alumno restablecido con éxito a Nivel 0." : "Student history successfully reset to Level 0.", "info");
        alert(state.language === 'es' ? "Datos del alumno reestablecidos." : "Student data reset.");
    }
}

// --- STUDENT PROGRESS BACKUP (JSON EXPORT/IMPORT) ---
function triggerImportProgress() {
    playSynthesizedSound('click');
    const fileInput = document.getElementById("import-progress-file");
    if (fileInput) fileInput.click();
}

function exportStudentProgress() {
    playSynthesizedSound('click');
    const currentUser = firebase.auth().currentUser;
    if (!currentUser) {
        alert(state.language === 'es' ? "Debes iniciar sesión para exportar tu progreso." : "You must log in to export your progress.");
        return;
    }
    
    const key = "cyberlab_student_" + currentUser.uid;
    const saved = localStorage.getItem(key);
    if (!saved) {
        alert(state.language === 'es' ? "No hay progreso guardado para exportar." : "No saved progress found to export.");
        return;
    }
    
    const blob = new Blob([saved], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    
    const dateStr = new Date().toISOString().slice(0, 10);
    const sanitizedName = state.studentName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    a.download = `cyberlab_progress_${sanitizedName || "student"}_${dateStr}.json`;
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    logActivity(
        state.language === 'es' 
            ? "Copia de seguridad del progreso exportada correctamente." 
            : "Progress backup exported successfully.", 
        "success"
    );
}

function importStudentProgress(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (data.xp === undefined || data.level === undefined || data.studentName === undefined) {
                throw new Error("Invalid progress data structure.");
            }
            
            const currentUser = firebase.auth().currentUser;
            if (!currentUser) {
                alert(state.language === 'es' ? "Inicia sesión primero para importar tu progreso." : "Please log in first to import your progress.");
                return;
            }
            
            const key = "cyberlab_student_" + currentUser.uid;
            localStorage.setItem(key, JSON.stringify(data));
            
            loadProgress(currentUser.uid);
            updateUIElements();
            
            playSynthesizedSound('fanfare');
            alert(state.language === 'es' ? "¡Progreso académico importado con éxito!" : "Academic progress imported successfully!");
            logActivity(
                state.language === 'es'
                    ? "Copia de seguridad del progreso cargada con éxito en el terminal."
                    : "Progress backup successfully loaded into terminal.",
                "success"
            );
        } catch (err) {
            console.error("Error importing progress file:", err);
            playSynthesizedSound('incorrect');
            alert(state.language === 'es' ? "Error: El archivo no es válido o está dañado." : "Error: The selected file is invalid or corrupted.");
        }
        
        event.target.value = "";
    };
    reader.readAsText(file);
}

function setUserRole(role) {
    if (role === 'admin' && !window.firebaseDemoMode) {
        const currentUser = firebase.auth().currentUser;
        if (!currentUser) {
            const errorMsg = state.language === 'es'
                ? "Acceso denegado a personal no autorizado."
                : "Access denied to unauthorized personnel.";
            alert(errorMsg);
            return;
        }
    }
    
    state.role = role;
    updateUIElements();
    
    const logMsg = state.language === 'es'
        ? `Modo de acceso cambiado a: ${role === 'admin' ? 'Administrador' : 'Alumno'}`
        : `Access mode changed to: ${role === 'admin' ? 'Administrator' : 'Student'}`;
    logActivity(logMsg, "info");
    saveProgress();
}

function parseDateParts(dateStr) {
    const parts = dateStr.split('-');
    return new Date(parts[0], parts[1] - 1, parts[2]); // local time
}

function getDayDifference(dateStr1, dateStr2) {
    if (!dateStr1 || !dateStr2) return 999;
    const d1 = parseDateParts(dateStr1);
    const d2 = parseDateParts(dateStr2);
    const diffTime = d2 - d1; // d2 should be today, d1 should be lastActiveDate
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

function getTodayDateString() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function rerollDailyMission() {
    // Block reroll if mission is already completed or claimed
    if (state.dailyMissionCompleted || state.dailyMissionClaimed) {
        alert(state.language === 'es' 
            ? "La misión diaria ya está completada. No se puede cambiar una misión finalizada." 
            : "The daily mission is already completed. You cannot change a finished mission.");
        return;
    }
    
    const today = getTodayDateString();
    if (state.lastRerollDate === today) {
        alert(state.language === 'es' 
            ? "Ya has cambiado la misión diaria hoy. Solo se permite un cambio por día." 
            : "You have already changed the daily mission today. Only one change per day is allowed.");
        return;
    }
    
    const currentId = state.currentMissionId;
    const availableMissions = state.missionsList.filter(m => m.id !== currentId);
    const randomMission = availableMissions[Math.floor(Math.random() * availableMissions.length)];
    state.currentMissionId = randomMission.id;
    state.dailyMissionCompleted = false;
    state.dailyMissionClaimed = false;
    state.lastRerollDate = today;
    
    updateUIElements();
    
    const logMsg = state.language === 'es'
        ? "Misión diaria rotada correctamente."
        : "Daily mission rotated successfully.";
    logActivity(logMsg, "info");
    saveProgress();
}

// --- LEVEL, RANK & PERSISTENCE HELPERS ---

function getLicenseNumber(name) {
    if (!name) return "CL-000000";
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = (hash << 5) - hash + name.charCodeAt(i);
        hash = hash & hash; // Convert to 32bit integer
    }
    const num = Math.abs(hash) % 900000 + 100000; // 6-digit number between 100000 and 999999
    return `CL-${num}`;
}

function getIssueDate(name) {
    return "2026";
}

function getXpForNextLevel(level) {
    if (level < 3) return 200;
    if (level < 6) return 600;
    if (level < 9) return 1000;
    return 1400; // For level 9 (9 -> 10) and level >= 10
}

function getRankForLevel(level) {
    if (level >= 10) return "Systems Architect";
    if (level >= 7) return "Security Analyst";
    if (level >= 4) return "Network Specialist";
    return "Junior SysAdmin";
}

function checkLevelUp() {
    let leveledUp = false;
    let oldLevel = state.level;
    
    if (state.level >= 10) {
        state.level = 10;
        if (state.xp > 1400) state.xp = 1400;
    }
    
    while (state.level < 10 && state.xp >= getXpForNextLevel(state.level)) {
        state.xp -= getXpForNextLevel(state.level);
        state.level++;
        state.rank = getRankForLevel(state.level);
        leveledUp = true;
    }
    
    if (state.level === 10 && state.xp > 1400) {
        state.xp = 1400;
    }
    
    if (leveledUp) {
        triggerCelebrationModal(oldLevel, state.level);
    }
    return leveledUp;
}

function saveProgress() {
    const currentUser = firebase.auth().currentUser;
    if (!currentUser) return;
    const key = "cyberlab_student_" + currentUser.uid;
    const dataToSave = {
        studentName: state.studentName,
        xp: state.xp,
        level: state.level,
        rank: state.rank,
        theme: state.theme,
        language: state.language,
        role: state.role,
        dailyStreak: state.dailyStreak,
        activeDates: state.activeDates || [],
        completedTests: state.completedTests,
        totalAnsweredQuestions: state.totalAnsweredQuestions,
        correctAnsweredQuestions: state.correctAnsweredQuestions,
        dailyMissionCompleted: state.dailyMissionCompleted,
        dailyMissionClaimed: state.dailyMissionClaimed,
        currentMissionId: state.currentMissionId,
        avatarUrl: state.avatarUrl || "images/avatar_1.svg",
        lastRerollDate: state.lastRerollDate || "",
        lastActiveDate: state.lastActiveDate || "",
        email: currentUser.email || "",
        specialties: state.specialties || {
            networking: "locked",
            sysadmin: "locked",
            cybersec: "locked",
            cloud: "locked"
        }
    };
    localStorage.setItem(key, JSON.stringify(dataToSave));
}

function loadProgress(uid) {
    if (!uid) return false;
    const key = "cyberlab_student_" + uid;
    const saved = localStorage.getItem(key);
    if (saved) {
        try {
            const data = JSON.parse(saved);
            state.studentName = data.studentName;
            state.xp = data.xp;
            state.level = data.level;
            state.rank = data.rank || getRankForLevel(data.level);
            state.theme = data.theme || "dark";
            state.language = data.language || "es";
            state.role = data.role || "alumno";
            
            const currentUser = firebase.auth().currentUser;
            if (state.role === "admin" && !window.firebaseDemoMode && !currentUser) {
                state.role = "alumno";
            }
            
            state.dailyStreak = data.dailyStreak !== undefined ? data.dailyStreak : 0;
            state.completedTests = data.completedTests !== undefined ? data.completedTests : 0;
            state.totalAnsweredQuestions = data.totalAnsweredQuestions !== undefined ? data.totalAnsweredQuestions : 0;
            state.correctAnsweredQuestions = data.correctAnsweredQuestions !== undefined ? data.correctAnsweredQuestions : 0;
            state.avatarUrl = data.avatarUrl || "images/avatar_1.svg";
            state.lastRerollDate = data.lastRerollDate || "";
            state.specialties = data.specialties || {
                networking: "locked",
                sysadmin: "locked",
                cybersec: "locked",
                cloud: "locked"
            };
            state.activeDates = data.activeDates || [];
            
            // Check for new day to reset/rotate mission and check streak
            const today = getTodayDateString();
            const lastActive = data.lastActiveDate || "";
            
            let currentMissionId = data.currentMissionId !== undefined ? data.currentMissionId : 1;
            let dailyMissionCompleted = !!data.dailyMissionCompleted;
            let dailyMissionClaimed = !!data.dailyMissionClaimed;
            let dailyStreak = data.dailyStreak !== undefined ? data.dailyStreak : 0;
            
            if (lastActive && lastActive !== today) {
                const diff = getDayDifference(lastActive, today);
                if (diff > 1 || !dailyMissionClaimed) {
                    dailyStreak = 0; // broke the streak
                }
                
                // Reset daily mission completion for the new day
                dailyMissionCompleted = false;
                dailyMissionClaimed = false;
                
                // Rotate the daily mission: select a new one
                const currentId = currentMissionId;
                const availableMissions = state.missionsList.filter(m => m.id !== currentId);
                const randomMission = availableMissions[Math.floor(Math.random() * availableMissions.length)];
                currentMissionId = randomMission.id;
            }
            
            state.dailyStreak = dailyStreak;
            state.dailyMissionCompleted = dailyMissionCompleted;
            state.dailyMissionClaimed = dailyMissionClaimed;
            state.currentMissionId = currentMissionId;
            state.lastActiveDate = today;
            
            // Sync theme
            const body = document.body;
            const icon = document.getElementById("theme-icon");
            if (state.theme === "light") {
                body.classList.remove("theme-dark");
                body.classList.add("theme-light");
                if (icon) icon.className = "fa-solid fa-moon text-gold";
            } else {
                body.classList.remove("theme-light");
                body.classList.add("theme-dark");
                if (icon) icon.className = "fa-solid fa-sun text-gold";
            }
            
            // Sync avatar UI
            const normalizedAvatarUrl = getAvatarUrl(state.avatarUrl);
            document.getElementById("sidebar-avatar-img").src = normalizedAvatarUrl;
            const avatars = document.querySelectorAll(".avatar-gallery .gallery-avatar");
            avatars.forEach(av => {
                const src = av.getAttribute("src");
                if (getAvatarUrl(src) === normalizedAvatarUrl) {
                    av.classList.add("active");
                } else {
                    av.classList.remove("active");
                }
            });
            
            // Sync language UI
            setLanguage(state.language);
            
            // Sync specialties UI
            updateSpecialtiesUI();
            
            return true;
        } catch (e) {
            console.error("Error parsing saved student progress", e);
            return false;
        }
    }
    return false;
}

function initializeNewStudent(username) {
    state.studentName = username;
    state.xp = 0;
    state.level = 0;
    state.rank = "Junior SysAdmin";
    state.role = "alumno";
    state.dailyStreak = 0;
    state.completedTests = 0;
    state.totalAnsweredQuestions = 0;
    state.correctAnsweredQuestions = 0;
    state.dailyMissionCompleted = false;
    state.dailyMissionClaimed = false;
    state.currentMissionId = 1;
    state.avatarUrl = "images/avatar_1.svg";
    state.lastRerollDate = "";
    state.lastActiveDate = getTodayDateString();
    state.specialties = {
        networking: "locked",
        sysadmin: "locked",
        cybersec: "locked",
        cloud: "locked"
    };
    
    // Sync theme defaults
    state.theme = "dark";
    const body = document.body;
    body.classList.remove("theme-light");
    body.classList.add("theme-dark");
    const icon = document.getElementById("theme-icon");
    if (icon) icon.className = "fa-solid fa-sun text-gold";
    
    // Sync avatar UI
    const normalizedAvatarUrl = getAvatarUrl(state.avatarUrl);
    document.getElementById("sidebar-avatar-img").src = normalizedAvatarUrl;
    const avatars = document.querySelectorAll(".avatar-gallery .gallery-avatar");
    avatars.forEach(av => {
        const src = av.getAttribute("src");
        if (getAvatarUrl(src) === normalizedAvatarUrl) {
            av.classList.add("active");
        } else {
            av.classList.remove("active");
        }
    });
    
    // Sync language UI
    setLanguage(state.language);
    
    // Sync specialties UI
    updateSpecialtiesUI();
    
    saveProgress();
}

// --- ADMINISTRATOR STUDENT MANAGEMENT LOGIC ---

function renderAdminStudentList() {
    const listContainer = document.getElementById("admin-student-list");
    if (!listContainer) return;
    
    // Clear list
    listContainer.innerHTML = "";
    
    const currentUser = firebase.auth().currentUser;
    const currentUid = currentUser ? currentUser.uid : null;
    
    // Get all students from localStorage
    const students = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith("cyberlab_student_")) {
            const uid = key.replace("cyberlab_student_", "");
            const rawData = localStorage.getItem(key);
            try {
                const data = JSON.parse(rawData);
                
                let email = data.email;
                if (!email) {
                    const registry = JSON.parse(localStorage.getItem("cyberlab_simulated_users") || "{}");
                    for (const emailKey in registry) {
                        if (registry[emailKey].uid === uid) {
                            email = emailKey;
                            break;
                        }
                    }
                }
                
                students.push({
                    uid: uid,
                    studentName: data.studentName || "Estudiante",
                    email: email || (data.studentName ? data.studentName.toLowerCase().replace(/\s+/g, "") + "@cyberlab.local" : "demo@cyberlab.local"),
                    level: data.level || 0,
                    rank: data.rank || "Junior SysAdmin",
                    avatarUrl: data.avatarUrl || "images/avatar_1.svg",
                    xp: data.xp || 0
                });
            } catch (e) {
                console.error("Error parsing student data from key: " + key, e);
            }
        }
    }
    
    if (students.length === 0) {
        listContainer.innerHTML = `<p style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 20px;">
            ${state.language === 'es' ? 'No hay alumnos registrados.' : 'No registered students found.'}
        </p>`;
        return;
    }
    
    // Sort students by name
    students.sort((a, b) => a.studentName.localeCompare(b.studentName));
    
    const table = document.createElement("table");
    table.className = "student-mgmt-table";
    
    const thead = document.createElement("thead");
    thead.innerHTML = `
        <tr>
            <th>${state.language === 'es' ? 'Alumno' : 'Student'}</th>
            <th>${state.language === 'es' ? 'Progreso' : 'Progress'}</th>
            <th style="text-align: right;">${state.language === 'es' ? 'Acciones' : 'Actions'}</th>
        </tr>
    `;
    table.appendChild(thead);
    
    const tbody = document.createElement("tbody");
    students.forEach(stud => {
        const tr = document.createElement("tr");
        tr.className = "student-mgmt-row";
        
        const isSelf = stud.uid === currentUid;
        const selfTag = isSelf ? `<span class="current-user-tag">(${state.language === 'es' ? 'Tú' : 'You'})</span>` : '';
        
        // Translate rank name
        const rankTranslationKey = (stud.rank === "Junior SysAdmin") ? "rank-alumno" :
                                   (stud.rank === "Network Specialist") ? "rank-vigilante" :
                                   (stud.rank === "Security Analyst") ? "rank-inspector" :
                                   (stud.rank === "Systems Architect") ? "rank-jefe" : "";
        const translatedRank = rankTranslationKey ? (i18n[state.language][rankTranslationKey] || stud.rank) : stud.rank;
        
        tr.innerHTML = `
            <td>
                <div class="student-mgmt-name-cell">
                    <img class="student-mgmt-avatar" src="${getAvatarUrl(stud.avatarUrl)}" alt="Avatar">
                    <div>
                        <span class="student-mgmt-name">${stud.studentName}</span> ${selfTag}
                        <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">${stud.email}</span>
                    </div>
                </div>
            </td>
            <td>
                <span class="student-mgmt-level">Lvl ${stud.level}</span>
                <span class="student-mgmt-rank">${translatedRank}</span>
            </td>
            <td style="text-align: right;">
                <button class="btn-mgmt btn-mgmt-lvlup" title="${state.language === 'es' ? 'Subir un Nivel' : 'Level Up'}" onclick="adminLevelUpStudent('${stud.uid}', '${stud.studentName.replace(/'/g, "\\'")}')">
                    <i class="fa-solid fa-circle-up"></i>
                </button>
                <button class="btn-mgmt btn-mgmt-reset" title="${state.language === 'es' ? 'Restablecer Progreso' : 'Reset Progress'}" onclick="adminResetStudentProgress('${stud.uid}', '${stud.studentName.replace(/'/g, "\\'")}')">
                    <i class="fa-solid fa-rotate-left"></i>
                </button>
                <button class="btn-mgmt btn-mgmt-delete" title="${state.language === 'es' ? 'Eliminar Perfil' : 'Delete Profile'}" ${isSelf ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''} onclick="adminDeleteStudentProfile('${stud.uid}', '${stud.studentName.replace(/'/g, "\\'")}')">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    table.appendChild(tbody);
    listContainer.appendChild(table);
}

function adminResetStudentProgress(uid, name) {
    const confirmMsg = state.language === 'es'
        ? `¿Estás seguro de que quieres restablecer el progreso de "${name}" a Nivel 0?`
        : `Are you sure you want to reset the progress of "${name}" to Level 0?`;
        
    if (confirm(confirmMsg)) {
        const key = "cyberlab_student_" + uid;
        const saved = localStorage.getItem(key);
        if (saved) {
            try {
                const data = JSON.parse(saved);
                data.xp = 0;
                data.level = 0;
                data.rank = "Junior SysAdmin";
                data.completedTests = 0;
                data.totalAnsweredQuestions = 0;
                data.correctAnsweredQuestions = 0;
                data.dailyMissionCompleted = false;
                data.dailyMissionClaimed = false;
                data.dailyStreak = 0;
                data.currentMissionId = 1;
                data.avatarUrl = "images/avatar_1.svg";
                data.lastRerollDate = "";
                data.lastActiveDate = getTodayDateString();
                data.specialties = {
                    networking: "locked",
                    sysadmin: "locked",
                    cybersec: "locked",
                    cloud: "locked"
                };
                
                localStorage.setItem(key, JSON.stringify(data));
                
                // If the reset profile belongs to the currently logged in admin, sync active state immediately
                const currentUser = firebase.auth().currentUser;
                if (currentUser && currentUser.uid === uid) {
                    state.xp = 0;
                    state.level = 0;
                    state.rank = "Junior SysAdmin";
                    state.completedTests = 0;
                    state.totalAnsweredQuestions = 0;
                    state.correctAnsweredQuestions = 0;
                    state.dailyMissionCompleted = false;
                    state.dailyMissionClaimed = false;
                    state.dailyStreak = 0;
                    state.currentMissionId = 1;
                    state.avatarUrl = "images/avatar_1.svg";
                    state.lastRerollDate = "";
                    state.lastActiveDate = getTodayDateString();
                    state.specialties = {
                        networking: "locked",
                        sysadmin: "locked",
                        cybersec: "locked",
                        cloud: "locked"
                    };
                    updateUIElements();
                    updateSpecialtiesUI();
                } else {
                    renderAdminStudentList();
                }
                
                const logMsg = state.language === 'es'
                    ? `Progreso de alumno "${name}" restablecido por el Administrador.`
                    : `Student "${name}" progress reset by the Administrator.`;
                logActivity(logMsg, "info");
                
                alert(state.language === 'es' ? `Progreso de "${name}" restablecido.` : `Progress of "${name}" has been reset.`);
            } catch (e) {
                console.error("Error resetting student progress", e);
            }
        }
    }
}

function adminDeleteStudentProfile(uid, name) {
    const confirmMsg = state.language === 'es'
        ? `¿ATENCIÓN: Estás seguro de que deseas eliminar permanentemente el perfil de "${name}"? Esta acción no se puede deshacer.`
        : `WARNING: Are you sure you want to permanently delete the profile of "${name}"? This action cannot be undone.`;
        
    if (confirm(confirmMsg)) {
        const key = "cyberlab_student_" + uid;
        localStorage.removeItem(key);
        
        const registry = JSON.parse(localStorage.getItem("cyberlab_simulated_users") || "{}");
        let emailDeleted = "";
        for (const email in registry) {
            if (registry[email].uid === uid) {
                emailDeleted = email;
                delete registry[email];
                break;
            }
        }
        if (emailDeleted) {
            localStorage.setItem("cyberlab_simulated_users", JSON.stringify(registry));
        }
        
        renderAdminStudentList();
        
        const logMsg = state.language === 'es'
            ? `Perfil del alumno "${name}" eliminado por el Administrador.`
            : `Student profile "${name}" deleted by the Administrator.`;
        logActivity(logMsg, "warning");
        
        alert(state.language === 'es' ? `Perfil de "${name}" eliminado.` : `Profile of "${name}" has been deleted.`);
    }
}

function adminLevelUpStudent(uid, name) {
    const key = "cyberlab_student_" + uid;
    const saved = localStorage.getItem(key);
    if (!saved) return;
    
    try {
        const data = JSON.parse(saved);
        let currentLevel = data.level || 0;
        
        if (currentLevel >= 10) {
            alert(state.language === 'es' 
                ? `El alumno "${name}" ya se encuentra en el nivel máximo.` 
                : `Student "${name}" is already at the maximum level.`);
            return;
        }
        
        const oldLevel = currentLevel;
        currentLevel++;
        data.level = currentLevel;
        data.xp = 0; // Reset XP inside the new level
        data.rank = getRankForLevel(currentLevel);
        
        // Sync specialties for this student's data
        if (!data.specialties) {
            data.specialties = {
                networking: "locked",
                sysadmin: "locked",
                cybersec: "locked",
                cloud: "locked"
            };
        }
        if (data.level >= 2 && data.specialties.networking === "locked") data.specialties.networking = "pending";
        if (data.level >= 3 && data.specialties.sysadmin === "locked") data.specialties.sysadmin = "pending";
        if (data.level >= 4 && data.specialties.cybersec === "locked") data.specialties.cybersec = "pending";
        if (data.level >= 5 && data.specialties.cloud === "locked") data.specialties.cloud = "pending";
        
        if (data.level < 2 && data.specialties.networking !== "unlocked") data.specialties.networking = "locked";
        if (data.level < 3 && data.specialties.sysadmin !== "unlocked") data.specialties.sysadmin = "locked";
        if (data.level < 4 && data.specialties.cybersec !== "unlocked") data.specialties.cybersec = "locked";
        if (data.level < 5 && data.specialties.cloud !== "unlocked") data.specialties.cloud = "locked";
        
        localStorage.setItem(key, JSON.stringify(data));
        
        // If the level up profile belongs to the currently logged in admin, sync active state immediately
        const currentUser = firebase.auth().currentUser;
        if (currentUser && currentUser.uid === uid) {
            state.level = currentLevel;
            state.xp = 0;
            state.rank = data.rank;
            state.specialties = data.specialties;
            
            updateUIElements();
            updateSpecialtiesUI();
            triggerCelebrationModal(oldLevel, currentLevel);
        } else {
            renderAdminStudentList();
        }
        
        const logMsg = state.language === 'es'
            ? `Nivel de alumno "${name}" incrementado a Nivel ${currentLevel} por el Administrador.`
            : `Student "${name}" level increased to Level ${currentLevel} by the Administrator.`;
        logActivity(logMsg, "info");
        
        alert(state.language === 'es' 
            ? `¡Nivel de "${name}" incrementado con éxito a Nivel ${currentLevel}!` 
            : `Level of "${name}" successfully increased to Level ${currentLevel}!`);
            
    } catch (e) {
        console.error("Error leveling up student profile", e);
    }
}


// Click-to-copy utility for promo codes
function copyPromoCode(code, element) {
    if (!navigator.clipboard) return;
    
    navigator.clipboard.writeText(code).then(() => {
        playSynthesizedSound('click');
        const hint = element.querySelector("#promo-copy-hint");
        const val = element.querySelector("#promo-code-val");
        
        if (!hint || !val) return;
        
        const originalHint = hint.innerHTML;
        const originalColor = val.style.color;
        const originalBorder = element.style.borderColor;
        const originalGlow = element.style.boxShadow;
        
        val.style.color = "#10b981"; // dynamic green text
        hint.innerHTML = `<i class="fa-solid fa-check" style="color: #10b981;"></i> ${state.language === 'es' ? '¡Copiado al portapapeles!' : 'Copied to clipboard!'}`;
        element.style.borderColor = "#10b981";
        element.style.boxShadow = "0 0 12px rgba(16, 185, 129, 0.4)";
        
        setTimeout(() => {
            val.style.color = originalColor;
            hint.innerHTML = originalHint;
            element.style.borderColor = originalBorder;
            element.style.boxShadow = originalGlow;
        }, 2000);
    }).catch(err => {
        console.error("Failed to copy code: ", err);
    });
}

// --- WEEKLY STREAK TRACKER SYSTEM (Option 1) ---
function getCurrentWeekDates() {
    const dates = [];
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday...
    
    // Calculate Monday of the current week
    const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1;
    const monday = new Date(today);
    monday.setDate(today.getDate() - distanceToMonday);
    
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        
        // Format YYYY-MM-DD
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dates.push(`${year}-${month}-${day}`);
    }
    return dates;
}

function recordActivityToday() {
    const todayStr = getTodayDateString();
    if (!state.activeDates) {
        state.activeDates = [];
    }
    if (!state.activeDates.includes(todayStr)) {
        state.activeDates.push(todayStr);
        saveProgress();
        updateWeeklyStreakUI();
    }
}

function updateWeeklyStreakUI() {
    const container = document.getElementById("weekly-days-container");
    if (!container) return;
    
    container.innerHTML = "";
    
    // Day names translation
    const dayNames = state.language === 'es' 
        ? ["L", "M", "X", "J", "V", "S", "D"]
        : ["M", "T", "W", "T", "F", "S", "S"];
        
    const weekDates = getCurrentWeekDates();
    const todayStr = getTodayDateString();
    
    if (!state.activeDates) {
        state.activeDates = [];
    }
    
    weekDates.forEach((dateStr, index) => {
        const isActive = state.activeDates.includes(dateStr);
        const isToday = (dateStr === todayStr);
        
        // Compare date strings to identify if it is in the future
        const isFuture = dateStr > todayStr;
        
        // Day Cell Container
        const dayCell = document.createElement("div");
        dayCell.className = "weekly-day-cell";
        if (isActive) dayCell.classList.add("active");
        if (isToday) dayCell.classList.add("today");
        if (isFuture) dayCell.classList.add("future");
        
        // Day name label
        const dayNameLabel = document.createElement("span");
        dayNameLabel.className = "day-name";
        dayNameLabel.textContent = dayNames[index];
        dayCell.appendChild(dayNameLabel);
        
        // Day circle indicator
        const dayIndicator = document.createElement("div");
        dayIndicator.className = "day-indicator";
        
        const icon = document.createElement("i");
        if (isActive) {
            icon.className = "fa-solid fa-fire";
        } else if (isToday) {
            icon.className = "fa-solid fa-circle-dot";
        } else if (isFuture) {
            icon.className = "fa-regular fa-circle";
        } else {
            // Past missed day
            icon.className = "fa-solid fa-circle-xmark";
        }
        
        dayIndicator.appendChild(icon);
        dayCell.appendChild(dayIndicator);
        
        // Tooltip for date
        const parts = dateStr.split('-');
        const formattedDate = `${parts[2]}/${parts[1]}`;
        dayCell.title = isToday 
            ? (state.language === 'es' ? `Hoy (${formattedDate})` : `Today (${formattedDate})`)
            : formattedDate;
            
        container.appendChild(dayCell);
    });
    
    // Update summary text
    const summaryText = document.getElementById("weekly-streak-summary");
    if (summaryText) {
        summaryText.textContent = state.language === 'es'
            ? `Racha activa: ${state.dailyStreak} ${state.dailyStreak === 1 ? 'día' : 'días'}`
            : `Active streak: ${state.dailyStreak} ${state.dailyStreak === 1 ? 'day' : 'days'}`;
    }
}
