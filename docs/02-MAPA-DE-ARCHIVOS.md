# Mapa de archivos

## Estructura de directorios src/

```
src/
├── assets/          # Recursos estáticos (imágenes, fuentes)
├── components/      # Componentes React (pantallas y modales)
│   ├── BackupModal.tsx
│   ├── BlocksView.tsx
│   ├── ExportHtmlModal.tsx
│   ├── ImportModal.tsx
│   ├── LatexModal.tsx
│   ├── MathBuilderModal.tsx
│   ├── QuestionCard.tsx
│   ├── QuestionModal.tsx
│   ├── QuestionStudio.tsx
│   ├── QuizPanel.tsx
│   ├── SelectiveExportModal.tsx
│   ├── SettingsModal.tsx
│   ├── VideoEmbedList.tsx
│   └── VisualMathField.tsx
├── data/            # Datos estáticos (preguntas de ejemplo)
│   └── sampleQuestions.ts
├── services/        # Lógica de negocio PURA (funciones sin imports de DOM)
│   ├── blockRenderer.ts       # ensureQuestionBlocks, resolveBlockImageSrc, blocksToExportText
│   ├── exporters.ts           # generateLatexCode, exportToWord, generateHtmlQuiz
│   ├── htmlQuizExporter.ts    # Quiz interactivo con temporizador y KaTeX
│   ├── mathAst.ts             # latexToMathList, mathListToLatex, MathCursor navegación
│   ├── matchingHelper.ts      # Mezcla determinista de respuestas, emparejamiento
│   ├── zipHandler.ts          # Empaquetado/desempaquetado ZIP para import/export
│   ├── markdownRenderer.ts    # Markdown con fórmulas, extracción YouTube, huecos {{respuesta}}
│   ├── matchingHelper.ts      # Lógica de emparejamiento determinista
│   ├── theme.ts               # Tipos TemaVisual, paletas TEMAS, ESCALAS_UI (SIN DOM)
│   └── zipHandler.ts          # Lógica pura de empaquetado ZIP
├── tauri/           # Configuración Tauri (no tocado en esta refactorización)
│   ├── tauri.conf.json
│   └── Cargo.toml
├── types/           # Interfaces TypeScript compartidas con Rust
│   └── quiz.ts
├── utils/           # Adaptadores de entorno (DOM, localStorage, Tauri api)
│   ├── clipboardImage.ts      # processAndSaveImage desde portapapeles
│   ├── fileDialog.ts          # saveFileWithDialog con isTauri() y fallback navegador
│   ├── imageSize.ts           # parseImageAlt, buildImageMarkdown
│   ├── imageStore.ts          # IndexedDB + disco Tauri con isTauri()
│   └── theme.ts               # aplicarTemaVisual(), aplicarEscalaUI(), inicializarTemaYEscala()
│       (manipula document.documentElement y localStorage)
└── main.tsx         # Punto de entrada ReactDOM.render()
```

## Estructura de directorios src-tauri/

```
src-tauri/
├── build.rs          # Scripts de build personalizados
├── Cargo.lock        # Bloqueo de dependencias
├── Cargo.toml        # Dependencias: tauri, serde, serde_json, rfd
├── icons/            # Iconos de la aplicación
├── src/
│   ├── lib.rs          # Comandos #[tauri::command] y structs compartidos con TS
│   ├── main.rs         # Punto de entrada: llama exclusivamente a run()
│   ├── app.ts          # (si existe, configuración adicional)
│   ├── commands.rs     # (alternativa a lib.rs para handlers)
│   └── ...
├── gen/              # Generado por Tauri CLI
├── windows/          # Recursos específicas por SO
│   └── ...
└── macos/            # Recursos específicas por SO
    └── ...
```

## Leyenda de extensiones

| Extensión | Significado | Convención |
|-----------|-------------|------------|
| `.ts` | TypeScript | Servicios, tipos, utilidades | **Estrictos sin `any`** |
| `.tsx` | TypeScript con JSX | Componentes React | **PascalCase.tsx** |
| `.rs` | Rust | Lógica nativa, comandos Tauri | **camelCase y snake_case** |
| `.json` | JSON | Configuración (tauri.conf, Cargo) | — |
| `.md` | Markdown | Documentación viva (docs/) | — |

## Módulos clave y sus responsabilidades

| Módulo | Archivos | Responsabilidad | Pureza |
|--------|----------|----------------|--------|
| **Exporters** | `exporters.ts`, `htmlQuizExporter.ts` | Generación de LaTeX, Word, HTML | Pura (src/services/) |
| **Math AST** | `mathAst.ts` | Parser y generador de AST LaTeX | Pura (src/services/) |
| **Block Renderer** | `blockRenderer.ts` | Conversión preguntas → bloques, rutas imágenes | Pura (src/services/) |
| **Matching Helper** | `matchingHelper.ts` | Emparejamiento y mezcla de respuestas | Pura (src/services/) |
| **Zip Handler** | `zipHandler.ts` | Empaquetado/desempaquetado ZIP | Pura (src/services/) |
| **Theme** | `theme.ts` (services) | Tipos, paletas, escalas | Pura (definiciones) |
| **Theme** | `theme.ts` (utils) | Aplicar tema/escala en DOM | Impura (DOM/localStorage) |
| **Image Store** | `imageStore.ts` | IndexedDB + disco Tauri | Semi-pura (adaptador) |
| **File Dialog** | `fileDialog.ts` | Guardar archivos con fallback navegador | Impura (APIs externas) |
| **Clipboard** | `clipboardImage.ts` | Procesamiento de imágenes del portapapeles | Semi-pura |
| **Image Size** | `imageSize.ts` | Altura/áncora de imágenes | Pura |