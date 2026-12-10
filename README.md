# CyberLab ASIR — Exam Simulator PWA

> Simulador interactivo de exámenes tipo test desarrollado como **Progressive Web App (PWA)** para el entrenamiento en **Redes, Sistemas Linux/Windows, Ciberseguridad y Cloud/Automatización (ASIR)**.

**Demo Interactiva (GitHub Pages):** https://carlosmacia-asir.github.io/cyberlab-asir-exam-simulator-pwa/

> **Contexto del proyecto:** Esta aplicación estuvo enfocada originalmente en una **empresa de formación y servicios de seguridad privada**, diseñada para ayudar a sus alumnos a preparar exámenes oficiales. Para este repositorio público de portfolio, se ha **adaptado el contenido eliminando por completo marcas, datos internos, credenciales y el temario privado de la empresa**, sustituyéndolo por un banco de preguntas de ejemplo orientado a **ASIR (Sistemas, Redes y Ciberseguridad)** y activando el modo de simulación local.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-Offline%20Ready-5A0FC8?style=flat-square)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Rules-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-JSON%20Compiler-339933?style=flat-square&logo=node.js&logoColor=white)

---

## Captura de la Aplicación

![Pantalla de acceso del simulador](docs/screenshot-login.png)

---

## Características Principales

- **PWA Instalable y Soporte Offline (`manifest.json` + `sw.js`):**
  - Service Worker con caché de recursos estáticos y estrategia **Network-First** para `data/preguntas.json`, permitiendo funcionar sin conexión cuando no hay red disponible.
- **Capa Dual Firebase / Modo Simulación Local (`js/firebase-config.js`):**
  - Preparado para Firebase Authentication y Hosting, con un **emulador local automático** (`localStorage`) cuando se usan claves de demostración (`YOUR_API_KEY`) para poder probar la app directamente en **GitHub Pages** sin backend ni credenciales expuestas.
- **Seguridad Basada en Roles (`firestore.rules` & `database.rules.json`):**
  - Reglas de acceso donde cada usuario autenticado solo puede leer/escribir su propio documento por `uid`, reservando la edición de exámenes al rol `admin`.
- **Motor de Exámenes y Modo Revisión (`js/app.js`):**
  - 4 módulos temáticos independientes (*Redes y Protocolos*, *Sistemas Linux & Windows*, *Ciberseguridad* y *Cloud, Web y Automatización*), tests aleatorizados (Fisher-Yates), temporizador de examen, marcado de preguntas y filtros de revisión (*Todas*, *Aciertos*, *Fallos*, *Marcadas*).
- **Gamificación y Experiencia de Usuario:**
  - Sistema de niveles, experiencia (XP), 4 rangos progresivos, misiones diarias intercambiables, tracker de racha semanal, insignias desbloqueables, credencial digital 3D, copia de seguridad JSON (exportar/importar progreso), cambio de tema **Oscuro / Claro**, efectos de sonido generados con **Web Audio API** y traducción en tiempo real **ES / EN**.
- **Compilador de Banco de Preguntas en Node.js (`scripts/generate_demo_questions.js`):**
  - Genera automáticamente `data/preguntas.json` a partir de `scripts/concepts.json` evitando errores manuales de sintaxis JSON.

---

## Estructura del Proyecto

```text
├── index.html                        # Interfaz SPA multi-pantalla y registro de Service Worker
├── manifest.json                     # Metadatos PWA para instalación en escritorio/móvil
├── sw.js                             # Service Worker (caché offline + Network-First JSON)
├── firebase.json                     # Configuración de Hosting y cabeceras Cache-Control
├── firestore.rules                   # Reglas de seguridad Firestore basadas en uid/rol
├── database.rules.json               # Reglas de seguridad Realtime Database
├── package.json                      # Scripts y metadatos del proyecto
├── css/
│   └── styles.css                    # Sistema de diseño responsive (modo oscuro/claro)
├── js/
│   ├── firebase-config.js            # Configuración Firebase + capa de simulación Demo
│   └── app.js                        # Motor principal, estado, i18n, gamificación y tests
├── data/
│   └── preguntas.json                # Banco de preguntas demo bilingüe (ES/EN) compilado
├── scripts/
│   ├── concepts.json                 # Fuente estructurada de conceptos técnicos ASIR
│   └── generate_demo_questions.js    # Compilador Node.js -> data/preguntas.json
└── images/
    ├── logo.svg                      # Logotipo vectorial propio
    └── avatar_1.svg ... avatar_4.svg # Avatares vectoriales
```

---

## Cómo Probarlo en Local o en GitHub Pages

1. **En GitHub Pages:** Activa `Settings -> Pages -> Deploy from a branch (main)` y accede directamente a la app en **Modo Demo** pulsando **"Acceso Rápido (Modo Demo)"**.
2. **En Local:** Sirve la carpeta con cualquier servidor estático HTTP (por ejemplo `npx serve .` o Live Server) para que el navegador cargue `data/preguntas.json` y registre el Service Worker.
3. **Recompilar preguntas demo (opcional, requiere Node.js):**
   ```bash
   npm run build:questions
   ```

---

## Autor

**Carlos Maciá Flores** — Técnico en SMR · Estudiante de 2º ASIR  
Licencia [MIT](LICENSE)
