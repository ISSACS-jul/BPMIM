# Flujo de datos

## Trazabilidad completa desde la creación/edición hasta el almacenamiento y exportación

### 1. Creación y edición de una pregunta

```
Usuario → QuestionStudio
     │
     ├───► MathBuilderModal (component)
     │       │
     │       ├───► mathAst.ts (services): parseo/validación LaTeX
     │       │         └─► latexToMathList(), mathListToLatex()
     │       │         └─► MathCursor: navegación por nodos (group, matrix2, cases)
     │       │
     │       └───► VisualMathField (component): renderizado en pantalla
     │
     ├───► BlockEditor (component)
     │       │
     │       ├───► blockRenderer.ts (services): ensureQuestionBlocks()
     │       │         └─► resolveBlockImageSrc(): validación rutas imágenes
     │       │
     │       └───► RichTextBlockEditor: edición de texto enriquecido
     │
     └───► Guardado automático en localStorage (clave: banco_preguntas_data_v2)
```

### 2. Flujo de imágenes

```
Usuario agrega imagen
     │
     ├───► clipboardImage.ts (utils): processAndSaveImage(file)
     │       │
     │       ├───► Si es Tauri: saveImage(name, dataUrl) → disco + IndexedDB
     │       │       └─► invoke("save_disk_image", {name, dataUrl})
     │       │
     │       ├───► Siempre: cacheImage(name, dataUrl) → memoryCache (Map)
     │       │
     │       └───► saveImage(name, dataUrl) → IndexedDB (siempre)
     │             └─► tx.objectStore(STORE_NAME).put({name, data})
     │
     └───► getImageSync(path): memoria Cache → dataUrl
```

### 3. Exportación de quiz (HTML / Word / LaTeX)

```
Usuario selecciona exportar
     │
     ├───► ExportHtmlModal / LatexModal / BackupModal (components)
     │       │
     │       ├───► htmlQuizExporter.ts (services): generarHtmlQuiz(quiz)
     │       │       └─► KaTeX rendering, temporizador, Marked markdown
     │       │
     │       ├───► exporters.ts (services): generateLatexCode(quiz, mode)
     │       │       └─► Plantilla institucional .tex con encabezado, plantilla
     │       │
     │       ├───► exportToWord(quiz): Word (.docx) con AlignmentType, HeightRule
     │       │       └─► TableRow({ height: { value, rule: HeightRule.ATLEAST } })
     │       │
     │       └───► saveFileWithDialog(defaultFilename, content, filterName, filterExt)
     │             └─► fileDialog.ts (utils): isTauri() → invoke("save_*_native")
     │                   └─► fallback: showSaveFilePicker() → browser API
     │                         └─► fallback: download clásico <a href>
     │
     └───► Guardado en ruta elegida por usuario
```

### 4. Flujo de tema y escala UI

```
Usuario cambia tema/escala
     │
     ├───► SettingsModal (component)
     │       │
     │       ├───► Tema: aplicarTemaVisual(tema) → document.documentElement
     │       │       └─► localStorage.setItem("app_tema_visual", tema)
     │       │
     │       └───► Escala: aplicarEscalaUI(factor)
     │             └─► document.documentElement.style.fontSize = `${px}px`
     │             └─► localStorage.setItem("app_ui_scale", factor)
     │             └─► localStorage.setItem("bpmim_zoom_level_v1", Math.round(factor*100))
     │
     └───► App.tsx useEffect: re-aplicar tema/escala en montaje
           └─► const saved = localStorage.getItem("app_tema_visual") as TemaVisual
                 └─► aplicarTemaVisual(saved)
```

### 5. Import/Export de banco de preguntas (ZIP)

```
Usuario clica "Importar ZIP" o "Exportar ZIP"
     │
     ├───► ImportModal / SelectiveExportModal (components)
     │       │
     │       ├───► zipHandler.ts (services): desempaquetado ZIP, validación estructura
     │       │       └─► Lectura de preguntas, tipos, bloques matemáticos
     │       │
     │       └───► extractBankZip(zipData) o createBankZip(questions)
     │
     └───► actualización de state global + notificación al usuario
```

### 6. Almacenamiento persistente (estructura de datos)

```
localStorage keys:
│
├─ banco_preguntas_data_v2  → preguntas del banco (JSON)
├─ banco_preguntas_quiz_v2  → configuración de quiz actual
├─ bpmim_zoom_level_v1      → nivel de zoom (legacy, de escala UI)
├─ app_tema_visual          → tema visual seleccionado (frailejon|default|etc.)
├─ app_ui_scale             → factor de escala UI (number, ej. 1.0, 1.5, 2.0)
└─ bpmim_images_db         → metadatos de imágenes (nombre/ruta → dataUrl)
```

### Resumen de trazabilidad de datos

| Origen | Destino | Servicios involucrados | Tipo |
|--------|---------|-----------------------|------|
| Pregunta → Editada | localStorage | blockRenderer, mathAst | Pura |
| Imagen → Agregada | IndexedDB + disco | imageStore, clipboardImage | Semi-pura |
| Quiz → Exportado | Archivo (.html/.docx/.tex) | exporters, htmlQuizExporter | Pura |
| Tema/Escala → Aplicado | document + localStorage | theme (utils) | Impura (DOM) |
| Banco → Importado/Exportado | ZIP | zipHandler | Pura |