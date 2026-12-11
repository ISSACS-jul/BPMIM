import { EncabezadoCuestionario } from "../../types/quiz";

export function buildQuizHtmlDocument(
  encabezado: EncabezadoCuestionario,
  scriptEjecucion: string
): string {
  const cuestionario = { encabezado };
  return `<!DOCTYPE html>
<html lang="es" class="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <title>${escaparHtml(cuestionario.encabezado.titulo)} - Evaluación Interactiva</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts: Inter -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <!-- Font Awesome para iconos -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <!-- KaTeX para fórmulas matemáticas -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
    <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
    <!-- Marked para renderizado Markdown -->
    <script src="https://cdn.jsdelivr.net/npm/marked@14.1.3/marked.min.js"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        primary: {
                            50: '#eef2ff',
                            100: '#e0e7ff',
                            500: '#4f46e5',
                            600: '#4338ca',
                            700: '#3730a3',
                        }
                    }
                }
            }
        }
    </script>
    <style>
        body {
            font-family: 'Inter', sans-serif;
            transition: background-color 0.3s ease, color 0.3s ease;
        }
        .fade-in {
            animation: fadeIn 0.35s ease-out forwards;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .katex-display {
            overflow-x: auto;
            overflow-y: hidden;
            padding: 4px 0;
        }
        .rendered-markdown p {
            margin-bottom: 0.5rem;
        }
        .rendered-markdown img {
            max-width: 100%;
            height: auto;
            border-radius: 0.5rem;
            margin: 0.75rem auto;
            display: block;
        }
    </style>
</head>
<body class="bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100 min-h-screen flex flex-col">

    <!-- Notificación Toast Flotante -->
    <div id="toast-container" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

    <!-- Barra de Navegación Superior -->
    <header class="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30 shadow-sm">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                    <i class="fa-solid fa-graduation-cap text-lg"></i>
                </div>
                <div>
                    <h1 class="font-bold text-base sm:text-lg leading-tight tracking-tight">${escaparHtml(cuestionario.encabezado.institucion || "BPMIM")}</h1>
                    <p class="text-xs text-slate-500 dark:text-slate-400">${escaparHtml(cuestionario.encabezado.curso || "Evaluación")}</p>
                </div>
            </div>

            <!-- Botón Tema Oscuro/Claro -->
            <button onclick="toggleTheme()" aria-label="Cambiar tema" class="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors">
                <i id="theme-icon" class="fa-solid fa-moon text-lg"></i>
            </button>
        </div>
    </header>

    <!-- Contenedor Principal -->
    <main class="flex-grow max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">

        <!-- VISTA 1: Pantalla de Bienvenida / Información Pre-Quiz -->
        <section id="quiz-intro" class="fade-in">
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 sm:p-10 text-center">
                <div class="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-5 text-2xl">
                    <i class="fa-solid fa-file-signature"></i>
                </div>
                <h2 class="text-2xl sm:text-3xl font-bold mb-2">${escaparHtml(cuestionario.encabezado.titulo)}</h2>
                ${cuestionario.encabezado.docente ? `<p class="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-2"><i class="fa-solid fa-chalkboard-user mr-1.5"></i>Docente: ${escaparHtml(cuestionario.encabezado.docente)}</p>` : ""}
                <p class="text-slate-600 dark:text-slate-300 max-w-xl mx-auto mb-6 text-sm leading-relaxed">
                    ${escaparHtml(cuestionario.encabezado.instrucciones)}
                </p>

                <!-- Resumen de datos -->
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg mx-auto mb-8">
                    <div class="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                        <div class="text-2xl font-bold text-indigo-600 dark:text-indigo-400" id="stat-total-q">0</div>
                        <div class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mt-1">Preguntas</div>
                    </div>
                    <div class="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                        <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400" id="stat-total-pts">0</div>
                        <div class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mt-1">Puntos Totales</div>
                    </div>
                    <div class="col-span-2 sm:col-span-1 bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                        <div class="text-2xl font-bold text-amber-600 dark:text-amber-400" id="stat-timer-display">Sin límite</div>
                        <div class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mt-1">Tiempo Asignado</div>
                    </div>
                </div>

                <button onclick="startQuiz()" class="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 mx-auto">
                    <span>Comenzar Cuestionario</span>
                    <i class="fa-solid fa-arrow-right"></i>
                </button>
            </div>
        </section>

        <!-- VISTA 2: Pantalla Activa del Quiz -->
        <section id="quiz-active" class="hidden">
            <!-- Barra de progreso y temporizador -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm border border-slate-200 dark:border-slate-700">
                <div class="flex items-center justify-between text-sm font-medium mb-2.5">
                    <span class="text-slate-600 dark:text-slate-300">
                        Pregunta <strong id="q-current-num" class="text-indigo-600 dark:text-indigo-400">1</strong> de <span id="q-total-num">5</span>
                    </span>
                    <div class="flex items-center gap-4">
                        <span id="q-points-badge" class="bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-lg text-xs font-semibold">
                            1 pts
                        </span>
                        <div id="timer-badge" class="hidden items-center gap-1.5 text-amber-600 dark:text-amber-400 font-mono font-bold bg-amber-50 dark:bg-amber-900/30 px-3 py-1 rounded-lg">
                            <i class="fa-regular fa-clock"></i>
                            <span id="timer-countdown">00:00</span>
                        </div>
                    </div>
                </div>
                <!-- Barra de Progreso -->
                <div class="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                    <div id="progress-bar" class="bg-indigo-600 h-full rounded-full transition-all duration-300" style="width: 20%"></div>
                </div>
            </div>

            <!-- Tarjeta de la Pregunta -->
            <div id="question-card" class="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-700 mb-6 fade-in">
                <div class="flex items-center gap-2 mb-4">
                    <span id="q-type-tag" class="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        Opción Múltiple
                    </span>
                </div>

                <div id="q-text" class="rendered-markdown text-base sm:text-lg text-slate-900 dark:text-white mb-6 leading-relaxed">
                    <!-- Se llena con renderMath -->
                </div>

                <!-- Opciones o área abierta -->
                <div id="q-answer-area" class="space-y-3">
                    <!-- Se llena por JS -->
                </div>
            </div>

            <!-- Controles de Navegación -->
            <div class="flex items-center justify-between gap-4">
                <button id="btn-prev" onclick="prevQuestion()" class="px-5 py-3 rounded-xl font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-40 disabled:pointer-events-none flex items-center gap-2">
                    <i class="fa-solid fa-chevron-left"></i>
                    <span>Anterior</span>
                </button>

                <button id="btn-next" onclick="nextQuestion()" class="px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2">
                    <span>Siguiente</span>
                    <i class="fa-solid fa-chevron-right"></i>
                </button>

                <button id="btn-finish" onclick="finishQuiz()" class="hidden px-6 py-3 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2">
                    <span>Finalizar Evaluación</span>
                    <i class="fa-solid fa-check-double"></i>
                </button>
            </div>
        </section>

        <!-- VISTA 3: Pantalla de Resultados -->
        <section id="quiz-results" class="hidden fade-in">
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-700 text-center mb-8">
                <div id="result-icon-bg" class="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 text-3xl">
                    <i id="result-icon" class="fa-solid fa-trophy"></i>
                </div>
                <h2 class="text-2xl sm:text-3xl font-bold mb-2">¡Cuestionario Completado!</h2>
                <p id="result-feedback-msg" class="text-slate-600 dark:text-slate-300 mb-6">Resultados de tu desempeño:</p>

                <div class="flex flex-wrap justify-center gap-6 mb-8">
                    <div class="bg-slate-50 dark:bg-slate-700/50 px-6 py-4 rounded-2xl border border-slate-100 dark:border-slate-700 min-w-[140px]">
                        <div class="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                            <span id="res-score">0</span><span class="text-lg text-slate-400 font-normal">/<span id="res-max-score">100</span></span>
                        </div>
                        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Puntuación</div>
                    </div>
                    <div class="bg-slate-50 dark:bg-slate-700/50 px-6 py-4 rounded-2xl border border-slate-100 dark:border-slate-700 min-w-[140px]">
                        <div class="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400" id="res-percentage">0%</div>
                        <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Porcentaje</div>
                    </div>
                </div>

                <button onclick="restartQuiz()" class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors inline-flex items-center gap-2">
                    <i class="fa-solid fa-rotate-right"></i>
                    <span>Reintentar Evaluación</span>
                </button>
            </div>

            <!-- Desglose detallado -->
            <h3 class="text-lg font-bold mb-4 px-1 flex items-center gap-2">
                <i class="fa-solid fa-list-check text-indigo-500"></i>
                <span>Revisión Detallada de Preguntas</span>
            </h3>
            <div id="results-breakdown" class="space-y-4"></div>
        </section>

    </main>

    <!-- Lógica JavaScript integrada -->
${scriptEjecucion}
</body>
</html>`;
}

function escaparHtml(cadena: string): string {
  if (!cadena) return "";
  return cadena
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
