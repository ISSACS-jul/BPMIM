# Diccionario y comandos

## Glosario de extensiones

| Extensión | Significado | Ejemplo | Convención |
|-----------|-------------|---------|------------|
| `.ts` | TypeScript modular/puro | `src/services/exporters.ts` | Sin `any`, ~30 líneas por función |
| `.tsx` | TypeScript con JSX | `src/components/QuestionCard.tsx` | Componentes funcionales con hooks |
| `.rs` | Rust | `src-tauri/src/lib.rs` | `camelCase` y `snake_case` para funciones |
| `.json` | Configuración | `src-tauri/Cargo.toml`, `tauri.conf.json` | — |
| `.md` | Markdown (documentación) | `docs/01-COMO-FUNCIONA-LA-APP.md` | — |

## Conceptos técnicos del proyecto

### Separación de responsabilidades

- **Lógica de negocio**: `src/services/` — funciones puras, sin importaciones de `window`, `document` o `localStorage`. Fácil de testear.
- **Adaptadores de entorno**: `src/utils/` — únicos lugares con permisos de DOM/localStorage/apis nativas. Mantener `as any` al mínimo y reemplazar por tipos explícitos.
- **Contratos Rust↔TypeScript**: Estructuras compartidas con `#[derive(Serialize, Deserialize)]` y `#[serde(rename_all = "camelCase")]`. Nombres de campo en español, `camelCase` en Rust/TS.

### Convenciones de nombres

| Tipo | Nombre | Ejemplo |
|------|--------|---------|
| Servicio puro | `camelCase.ts` | `exporters.ts`, `mathAst.ts`, `blockRenderer.ts` |
| Componente React | `PascalCase.tsx` | `QuestionCard.tsx`, `SettingsModal.tsx` |
| Tipo/Interfaz | `quiz.ts` | `src/types/quiz.ts` |
| Comando Tauri | `#[tauri::command]` + nombre descriptivo | `save_disk_image`, `load_all_disk_images` |
| Función utilería | `camelCase.ts` (utils) | `fileDialog.ts`, `imageStore.ts`, `clipboardImage.ts` |

### Comandos Tauri (`#[tauri::command]`)

Los comandos disponibles en el frontend son:

| Comando | Parámetros | Retorno | Descripción |
|---------|------------|---------|-------------|
| `save_file_native` | default_filename: string, content: string, filter_name: string, filter_ext: string | `Option<String>` | Guardar archivo texto nativo |
| `save_binary_file_native` | default_filename: string, data_base64: string, filter_name: string, filter_ext: string | `Option<String>` | Guardar archivo binario (base64) |
| `save_disk_image` | name: string, data_url: string | `Result<(), String>` | Guardar imagen en disco nativo (Tauri) |
| `delete_disk_image` | name: string | `Result<(), String>` | Eliminar imagen de disco (Tauri) |
| `load_all_disk_images` | — | `Result<Vec<DiskImageRecord>, String>` | Cargar todas las imágenes guardadas |
| `get_data_folder_path` | — | `Result<String, String>` | Ruta de almacenamiento de la app |
| `open_data_folder` | — | `Result<(), String>` | Abrir carpeta en explorador del SO |

### Estructuras compartidas (Rust ↔ TypeScript)

Todas con `#[derive(Serialize, Deserialize)]` y `#[serde(rename_all = "camelCase")]`:

| Estructura Rust | Campos (camelCase) | Interfaz TypeScript | Uso |
|-----------------|-------------------|---------------------|-----|
| `DiskImageRecord` | `name: String`, `data: String` | `{ name: string; data: string }` | Registro de imagen en disco |
| `SaveDiskImagePayload` | `name: string`, `data_url: string` | Igual que arriba | Payload comando Tauri |
| `DeleteDiskImagePayload` | `name: string` | `{ name: string }` | Payload comando delete |
| `LoadAllDiskImagesPayload` | `records: Vec<DiskImageRecord>` | `{ records: Array<{name:string, data:string}>` | Payload load all |

### Comandos del CLI de desarrollo

Los comandos útiles para desarrollo y compilación:

| Comando | Entorno | Descripción |
|---------|---------|-------------|
| `npm run dev` | Dev container | Servidor de desarrollo con Hot Reload **(NO ejecutar como agente)** |
| `npm run build` | Cualquier entorno | Build de producción Vite |
| `npm run preview` | Cualquier entorno | Preview del build de producción |
| `tauri dev` | Dev container | Iniciar app Tauri con recarga caliente |
| `tauri build` | Cualquier entorno | Build final de la aplicación desktop |
| `npx tsc --noEmit` | Cualquier entorno | Chequeo de tipos TypeScript (strict) |
| `npm run lint` | Cualquier entorno | Linter (ESLint con reglas de complejidad, profundidad) |

## Diccionario de términos del proyecto

| Término | Definición | Contexto |
|---------|------------|----------|
| **BPMIM** | Banco de Preguntas con Interfaz Matemática | Nombre de la aplicación |
| **Question** | Registro de una pregunta de examen | Tipo de dato, contiene prompt, options, correct answer, etc. |
| **Block** | Bloque matemático renderizado | Unidad de renderizado KaTeX/MathJax |
| **AST** | Abstract Syntax Tree | Estructura interna de parseo de LaTeX (`mathAst.ts`) |
| **Tema visual** | Conjunto de colores y estilos {frailejon, default, dark_gold, black, light, light_gold} | `theme.ts` (types + utils) |
| **Escala UI** | Factor de aumento de fuente {0.5, 1, 1.5, 2, 3} | `theme.ts` (types + utils) |
| **IndexedDB** | Base de datos embebida del navegador | Almacenamiento de imágenes en `imageStore.ts` |
| **Tauri command** | Función Rust expuesta al frontend | `#[tauri::command]` en `lib.rs` |
| **Pure function** | Función sin efectos secundarios ni imports de DOM | `src/services/` — todo lo que se pueda poner aquí |
| **Adapter** | Función con permisos de entorno (DOM/localStorage/Tauri) | `src/utils/` — solo lo que necesita acceso al navegador |
| **ZIP patch** | Estructura interna para import/export ZIP | `zipHandler.ts` (services) |
| **AlignmentType** | Valores de alineación para tablas Word: LEFT, CENTER, END, BOTH | `exporters.ts` (reemplazó `as any`) |
| **HeightRule** | Rule para altura de filas Word: AUTO, EXACT, ATLEAST | `exporters.ts` (reemplazó `as any`) |

## Comandos útiles

### TypeScript

```bash
# Chequeo de tipos (estricto)
npx tsc --noEmit

# Linter (incluye reglas de complejidad, profundidad, tamaño)
npm run lint

# Corregir automáticamente problemas de lint (cuando sea posible)
npm run lint -- --fix 2>/dev/null || true
```

### Tauri / Rust

```bash
# Verificar que el código Rust compila (requiere cargo)
cd src-tauri && cargo check 2>&1

# Build de desarrollo
tauri dev

# Build de producción
tauri build
```

### Node / Frontend

```bash
# Iniciar dev server (solo el usuario debe ejecutar)
npm run dev

# Build de producción
npm run build

# Preview del build
npm run preview
```

## Nota de mantenimiento

- **Nunca** agregar `as any` nuevo: si se necesita un tipo, definirlo explícitamente o mover la función a `src/utils/` si requiere acceso a `window`/`document`.
- **Una sola responsabilidad por archivo**: Si una función en `src/services/` comienza a necesitar imports de DOM, extraerla a `src/utils/`.
- **Mantener `docs/` actualizado**: Cuando se mueva un archivo de `src/utils/` a `src/services/` o viceversa, actualizar `docs/02-MAPA-DE-ARCHIVOS.md` y `docs/03-FLUJO-DE-DATOS.md`.