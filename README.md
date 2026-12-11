# 📚 BPMIM — Banco de Preguntas & Evaluador Docente

> Una aplicación de escritorio nativa, modular y ultra ligera desarrollada con **Tauri v2, React, TypeScript, Tailwind CSS y KaTeX** para crear, organizar y compilar evaluaciones educativas con soporte para ecuaciones LaTeX, gestión de imágenes en disco y exportación a múltiples formatos.

---

## ✨ Características Principales

- **Tipos de Preguntas Modulares:**
  - **Opción Múltiple:** Alternativas A, B, C, D, marcado de clave correcta y hoja de respuestas de burbujas estilo ICFES.
  - **Preguntas Abiertas:** Configuración de altura del recuadro para procedimientos, demostraciones y justificaciones escritas.
  - **Emparejamiento / Bloques:** Soporte para bloques estructurados y contenido enriquecido.
- **Markdown & LaTeX en Tiempo Real:**
  - Fórmulas matemáticas en línea (`$v = \frac{d}{t}$`) y en bloque (`$$\int f(x)dx$$`) renderizadas con **KaTeX**.
  - **Pegado de imágenes con `Ctrl + V`** directamente desde el portapapeles con persistencia local en disco.
- **Pantalla Dividida (Split Screen):**
  - **Panel Izquierdo (Banco):** Buscador en texto completo, filtros por curso, tema, subtema, dificultad y etiquetas (`#tags`).
  - **Panel Derecho (Constructor):** Selección de celdas, renumeración automática, reordenamiento y asignación dinámica de puntajes.
- **Herramientas de Evaluación:**
  - 🔀 **Mezclar Preguntas:** Genera versiones A y B con un clic.
  - ✨ **Mezclar Incisos:** Aleatoriza las alternativas A, B, C, D conservando la respuesta correcta.
  - 👁️ **Modo Estudiante vs. Solucionario:** Alterna entre el examen limpio y la versión con claves y justificaciones.
- **Múltiples Formatos de Exportación:**
  - 📄 **LaTeX (`.tex`):** Plantilla formal institucional de dos columnas con hoja de respuestas y recuadros.
  - 📝 **Microsoft Word (`.docx`):** Documento editable listo para imprimir o compartir.
  - 🌐 **HTML Interactivo / PDF:** Vista previa web y formato de imprenta escolar optimizado con `@media print`.
  - 📦 **Respaldo Portátil (`.zip` / `.json`):** Exportación e importación selectiva o completa del banco junto con sus imágenes.
- **Nativa y Ultra Ligera:**
  - Motor nativo en **Tauri v2 (Rust)** con almacenamiento local transparente en disco y consumo mínimo de memoria frente a Electron.

---

## 🏗️ Arquitectura del Proyecto

El código sigue una separación estricta entre **lógica pura de negocio**, **efectos secundarios de navegador/IPC** y **comandos nativos en Rust**:

```text
├── docs/                  # Documentación técnica (arquitectura, flujo de datos y comandos IPC)
├── scripts/               # Scripts auxiliares de mantenimiento y construcción
├── src/
│   ├── components/        # Componentes de interfaz React (modales, editor, vista previa)
│   ├── data/              # Datos iniciales y ejemplos de preguntas
│   ├── services/          # Lógica pura y sin estado (exportadores, AST matemático, ZIP, renderers)
│   ├── types/             # Contratos TypeScript centrales (src/types/quiz.ts)
│   └── utils/             # Efectos secundarios (DOM, localStorage, detección isTauri() e IPC)
├── src-tauri/
│   └── src/
│       ├── lib.rs         # Comandos Tauri (#[tauri::command]), diálogos nativos y gestión de disco
│       └── main.rs        # Punto de entrada binario de escritorio
├── AGENTS.md              # Convenciones de código y reglas para desarrollo asistido
└── README-CONTENEDOR.md   # Guía detallada del entorno aislado con Dev Containers