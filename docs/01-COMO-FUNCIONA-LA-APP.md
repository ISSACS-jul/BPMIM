# Cómo funciona la app

## Visión general

BPMIM (Banco de Preguntas con Interfaz Matemática) es una aplicación de escritorio para la gestión y evaluación de preguntas de exámenes. La arquitectura separa responsabilidades entre:

- **Frontend** (React + TypeScript + Tailwind CSS): Interfaz de usuario, componentes visuales, renderizado de preguntas.
- **Backend nativo** (Rust/Tauri): Lógica de negocio, almacenamiento persistente, comandos del sistema operativo.

## Tecnologías y stack

| Capa | Tecnología | Rol |
|------|-----------|-----|
| Frontend | React 18, TypeScript estricto, ECharts | Interfaz de usuario, componentes, visualización |
| Estilizado | Tailwind CSS | Diseño responsivo y consistente |
| Gráficos | KaTeX + MathJax | Renderizado de fórmulas matemáticas |
| Backend | Rust 2021, Tauri v2 | Lógica pura, almacenamiento, comandos del SO |
| Almacenamiento | IndexedDB + Tauri (disco nativo) | Persistencia de imágenes y datos |
| Empaquetado | Vite | Desarrollo y build del frontend |

## Arquitectura de capas

```
┌─────────────────────────────────────────────────────────────┐
│                    Capa de Presentación                     │
│  (src/components/ - React + TypeScript + Tailwind)           │
│  - App.tsx: Componente raíz, estado global de tema y escala │
│  - SettingsModal.tsx: Configuración de tema y escala UI      │
│  - Components: BankPanel, QuizPanel, QuestionStudio, etc.   │
│  - VisualMathField: Mostrado de fórmulas matemáticas         │
└─────────────────────┬─────────────────────────────────────┘
│                      API Rust ↔ TS                          │
│  (comunicación bidireccional mediante Tauri commands)       │
└─────────────────────┬─────────────────────────────────────┘
│      Capa de Negocio (src/services/)                        │
│  - Lógica pura: exportadores, mathAst, blockRenderer, etc.  │
│  - Sin importaciones de DOM ni window                       │
│  - Funciones determinísticas y testables                    │
└─────────────────────┬─────────────────────────────────────┘
│                     Capa de Utilidades (src/utils/)         │
│  - Adaptadores de entorno: DOM, localStorage, Tauri api     │
│  - fileDialog.ts: diálogo nativo con fallback navegador     │
│  - imageStore.ts: IndexedDB + disco Tauri con isTauri()     │
│  - clipboardImage.ts: procesamiento de imágenes del portapapeles│
└─────────────────────┬─────────────────────────────────────┘
│              Compartido entre Rust y TS (src/types/quiz.ts)  │
│  - Interfaces TypeScript con nombres en español y camelCase  │
│  - Contracts con estructuras Rust (DiskImageRecord, etc.)  │
└─────────────────────────────────────────────────────────────┘
│                    Capa nativa (src-tauri/src/)             │
│  - lib.rs: Comandos #[tauri::command] y structs compartidos │
│  - main.rs: Punto de entrada, llama a run()                 │
│  - Almacenamiento IndexedDB, operaciones de archivo           │
│  - manejo de sistema operativo (abrir carpetas, etc.)         │
└─────────────────────────────────────────────────────────────┘
```

## Flujo de trabajo típico

1. **Creación de pregunta**: El usuario edita una pregunta en `QuestionStudio`, que usa `mathAst.ts` para parseo/validación y `blockRenderer.ts` para conversión a bloques.
2. **Almacenamiento de imágenes**: Al agregar imágenes, `imageStore.ts` (utils) las guarda en IndexedDB y, si está en Tauri, también en disco nativo.
3. **Exportación**: Al exportar a HTML/Word/LaTeX, los componentes llaman a `exporters.ts` (services) que contienen la lógica pura de generación, sin dependencias de navegador.
4. **Configuración de tema/escala**: `theme.ts` (services) define los tipos y paletas; `theme.ts` (utils) aplica los cambios a `document.documentElement` y `localStorage`.
5. **Persistencia**: Los datos del banco de preguntas se guardan en `localStorage` con la clave `banco_preguntas_data_v2`.

## Puntos clave

- **Separación puro/impuro**: Toda la lógica de negocio vive en `src/services/` como funciones puras sin importaciones de DOM. `src/utils/` contiene únicamente adaptadores de entorno.
- **Tipado estricto**: TypeScript estricto sin `any` (se están remplazando `as any` por tipos explícitos).
- **Contratos Rust↔TS**: Estructuras compartidas con `#[derive(Serialize, Deserialize)]` y `#[serde(rename_all = "camelCase")]`.
- **Tauri como puente**: Comandos `#[tauri::command]` exponen funcionalidades nativas (guardar archivo, leer disco, etc.) al frontend.
- **Modo desktop/mobile**: `#[cfg_attr(mobile, tauri::mobile_entry_point)]` en lib.rs para compatibilidad multiplataforma.