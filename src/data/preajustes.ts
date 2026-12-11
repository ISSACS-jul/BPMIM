import { PlantillaPreajuste, EstiloDocumento, BloqueDocumento, TipoBloque } from '../types/documento';

export const ESTILO_POR_DEFECTO: EstiloDocumento = {
  colorPrimario: '#1e3a5f',
  colorSecundario: '#2563eb',
  colorAcento: '#059669',
  familiaFuente: 'sans',
  tamanoTexto: 11,
  interlineado: 1.5,
  margenSuperior: 15,
  margenInferior: 15,
  margenIzquierdo: 18,
  margenDerecho: 18,
  tamanoPagina: 'letter',
};

export const generarId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;

export const crearBloquePorDefecto = (tipo: TipoBloque): BloqueDocumento => {
  const id = generarId();
  switch (tipo) {
    case 'portada':
      return {
        id,
        tipo: 'portada',
        titulo: 'Título de la Guía Didáctica',
        subtitulo: 'Objetivo de aprendizaje y descripción breve del tema a trabajar en clase',
        etiqueta: 'GUÍA DE APRENDIZAJE',
        variante: 'gradiente',
      };
    case 'texto':
      return {
        id,
        tipo: 'texto',
        titulo: 'Introducción al Tema',
        contenido:
          'Escribe aquí el desarrollo teórico, explicaciones conceptuales o instrucciones generales para tus estudiantes. Puedes incluir expresiones matemáticas en línea como $E = mc^2$ o $ax^2 + bx + c = 0$.',
        alineacion: 'left',
      };
    case 'tarjetas_concepto':
      return {
        id,
        tipo: 'tarjetas_concepto',
        titulo: 'Conceptos Clave',
        columnas: 3,
        tarjetas: [
          {
            id: generarId(),
            titulo: 'Concepto 1',
            descripcion: 'Definición clara y concisa del primer concepto fundamental.',
            formula: 'v = \\frac{\\Delta x}{\\Delta t}',
            color: '#2563eb',
          },
          {
            id: generarId(),
            titulo: 'Concepto 2',
            descripcion: 'Definición clara y concisa del segundo concepto fundamental.',
            formula: 'a = \\frac{\\Delta v}{\\Delta t}',
            color: '#059669',
          },
          {
            id: generarId(),
            titulo: 'Concepto 3',
            descripcion: 'Definición clara y concisa del tercer concepto fundamental.',
            formula: 'F = m \\cdot a',
            color: '#7c3aed',
          },
        ],
      };
    case 'caja_formula':
      return {
        id,
        tipo: 'caja_formula',
        titulo: 'Ecuación Fundamental',
        formula: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
        descripcion: 'Fórmula general para resolver ecuaciones cuadráticas de la forma ax² + bx + c = 0.',
        variables: [
          { simbolo: 'a', significado: 'Coeficiente cuadrático (a ≠ 0)' },
          { simbolo: 'b', significado: 'Coeficiente lineal' },
          { simbolo: 'c', significado: 'Término independiente' },
        ],
        variante: 'azul',
      };
    case 'ejemplo_paso_a_paso':
      return {
        id,
        tipo: 'ejemplo_paso_a_paso',
        titulo: 'Ejemplo Resuelto',
        enunciado: 'Un móvil parte del reposo y acelera uniformemente a razón de $2\\text{ m/s}^2$ durante $5\\text{ s}$. Calcula la distancia recorrida.',
        pasos: [
          {
            id: generarId(),
            numero: 1,
            titulo: 'Identificar los datos',
            explicacion: 'Extraemos las magnitudes conocidas del enunciado.',
            expresion: 'v_0 = 0\\text{ m/s}, \\quad a = 2\\text{ m/s}^2, \\quad t = 5\\text{ s}',
          },
          {
            id: generarId(),
            numero: 2,
            titulo: 'Seleccionar y sustituir en la ecuación',
            explicacion: 'Aplicamos la ecuación de posición para movimiento rectilíneo uniformemente acelerado.',
            expresion: 'x = v_0 t + \\frac{1}{2}at^2 = 0 + \\frac{1}{2}(2)(5)^2',
          },
        ],
        respuestaFinal: 'x = 25\\text{ metros}',
      };
    case 'tabla':
      return {
        id,
        tipo: 'tabla',
        titulo: 'Tabla Comparativa / Registro de Datos',
        encabezados: ['Magnitud', 'Símbolo', 'Unidad (SI)', 'Instrumento'],
        filas: [
          ['Longitud', 'x, d', 'Metro (m)', 'Flexómetro / Regla'],
          ['Masa', 'm', 'Kilogramo (kg)', 'Balanza'],
          ['Tiempo', 't', 'Segundo (s)', 'Cronómetro'],
        ],
        estiloEncabezado: 'color',
        rayado: true,
      };
    case 'tarjetas_info':
      return {
        id,
        tipo: 'tarjetas_info',
        titulo: 'Datos Rápidos',
        tarjetas: [
          { id: generarId(), etiqueta: 'Duración', valor: '90 min', detalle: '2 bloques de clase' },
          { id: generarId(), etiqueta: 'Nivel', valor: 'Básico - Medio', detalle: 'Grado 9° / 10°' },
          { id: generarId(), etiqueta: 'Puntaje Total', valor: '5.0 pts', detalle: 'Evaluación sumativa' },
        ],
      };
    case 'preguntas':
      return {
        id,
        tipo: 'preguntas',
        titulo: 'Taller de Aplicación y Evaluación',
        instrucciones: 'Lee cuidadosamente cada enunciado. Justifica todos tus procedimientos en los espacios asignados.',
        mostrarPuntaje: true,
        mostrarRespuestas: false,
        columnas: 1,
        preguntas: [
          {
            id: generarId(),
            numero: 1,
            tipoPregunta: 'opcion_multiple',
            enunciado: 'Si la fuerza neta sobre un objeto se duplica manteniendo constante su masa, ¿qué ocurre con su aceleración?',
            puntaje: 1.0,
            opciones: [
              { id: generarId(), letra: 'A', texto: 'Se reduce a la mitad', esCorrecta: false },
              { id: generarId(), letra: 'B', texto: 'Permanece igual', esCorrecta: false },
              { id: generarId(), letra: 'C', texto: 'Se duplica', esCorrecta: true },
              { id: generarId(), letra: 'D', texto: 'Se cuadruplica', esCorrecta: false },
            ],
            explicacion: 'Por la segunda ley de Newton ($a = F/m$), la aceleración es directamente proporcional a la fuerza neta.',
          },
          {
            id: generarId(),
            numero: 2,
            tipoPregunta: 'abierta',
            enunciado: 'Explica con tus propias palabras la diferencia entre rapidez y velocidad. Proporciona un ejemplo cotidiano.',
            lineasRespuesta: 4,
            puntaje: 1.5,
            explicacion: 'La rapidez es una magnitud escalar (solo valor numérico y unidad), mientras que la velocidad es vectorial (incluye dirección y sentido).',
          },
        ],
      };
    case 'caja_alerta':
      return {
        id,
        tipo: 'caja_alerta',
        variante: 'consejo',
        titulo: 'Nota Pedagógica / Recordatorio',
        contenido: 'Verifica siempre que todas las unidades estén expresadas en el Sistema Internacional (SI) antes de operar las ecuaciones.',
      };
    case 'imagen':
      return {
        id,
        tipo: 'imagen',
        url: '',
        pieDeFoto: 'Figura 1. Diagrama ilustrativo del fenómeno estudiado.',
        ancho: 70,
        alineacion: 'center',
        bordeRedondeado: true,
        sombra: true,
      };
    case 'video':
      return {
        id,
        tipo: 'video',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        titulo: 'Recurso Audiovisual Complementario',
        descripcion: 'Observa el siguiente video explicativo antes de resolver la sección práctica.',
        mostrarQrEnImpresion: true,
      };
    case 'separador':
      return {
        id,
        tipo: 'separador',
        estilo: 'linea',
        altura: 16,
      };
  }
};

export const PLANTILLAS_PREAJUSTE: PlantillaPreajuste[] = [
  {
    id: 'guia-fisica-cinematica',
    nombre: 'Guía de Física: Cinemática (MRU y MRUA)',
    descripcion: 'Guía completa con portada, tarjetas conceptuales, fórmulas clave, ejemplo resuelto y taller evaluativo.',
    categoria: 'Física',
    icono: 'Atom',
    documento: {
      encabezado: {
        institucion: 'Institución Educativa Departamental',
        grado: 'Grado 10° — Física',
        titulo: 'Cinemática: Movimiento Rectilíneo Uniforme y Acelerado',
        subtitulo: 'Guía Teórico-Práctica — Periodo I',
        docente: 'Prof. Julián',
        fecha: new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' }),
      },
      pie: {
        textoIzquierda: 'Área de Ciencias Naturales y Educación Ambiental — Física',
        textoDerecha: 'Material Didáctico de Aula',
        mostrarPaginacion: true,
      },
      estilo: { ...ESTILO_POR_DEFECTO },
      bloques: [
        {
          id: 'b-hero-1',
          tipo: 'portada',
          titulo: 'Cinemática en Una Dimensión',
          subtitulo: 'Comprende y modela el movimiento de los cuerpos mediante representaciones gráficas y analíticas.',
          etiqueta: 'GUÍA DE APRENDIZAJE N° 01',
          variante: 'gradiente',
        },
        {
          id: 'b-info-1',
          tipo: 'tarjetas_info',
          tarjetas: [
            { id: 'ti-1', etiqueta: 'Competencia', valor: 'Indagación y Explicación', detalle: 'DBA Ciencias Naturales' },
            { id: 'ti-2', etiqueta: 'Tiempo Estimado', valor: '120 Minutos', detalle: '2 sesiones de clase' },
            { id: 'ti-3', etiqueta: 'Evidencia', valor: 'Taller Evaluativo', detalle: 'Escala 1.0 a 5.0' },
          ],
        },
        {
          id: 'b-conc-1',
          tipo: 'tarjetas_concepto',
          titulo: 'Conceptos Fundamentales',
          columnas: 3,
          tarjetas: [
            {
              id: 'tc-1',
              titulo: 'Posición y Desplazamiento',
              descripcion: 'Cambio neto de posición de una partícula entre un punto inicial y uno final.',
              formula: '\\Delta x = x_f - x_i',
              color: '#2563eb',
            },
            {
              id: 'tc-2',
              titulo: 'Velocidad Media',
              descripcion: 'Razón de cambio del desplazamiento respecto al intervalo de tiempo transcurrido.',
              formula: 'v_m = \\frac{\\Delta x}{\\Delta t}',
              color: '#059669',
            },
            {
              id: 'tc-3',
              titulo: 'Aceleración Media',
              descripcion: 'Variación de la velocidad por unidad de tiempo.',
              formula: 'a_m = \\frac{v_f - v_i}{\\Delta t}',
              color: '#7c3aed',
            },
          ],
        },
        {
          id: 'b-form-1',
          tipo: 'caja_formula',
          titulo: 'Ecuaciones del Movimiento Rectilíneo Uniformemente Acelerado (MRUA)',
          formula: 'x_f = x_i + v_i t + \\frac{1}{2}a t^2 \\qquad ; \\qquad v_f^2 = v_i^2 + 2a\\Delta x',
          descripcion: 'Válidas únicamente cuando la aceleración (a) permanece constante durante todo el trayecto.',
          variables: [
            { simbolo: 'x_i, x_f', significado: 'Posición inicial y final (m)' },
            { simbolo: 'v_i, v_f', significado: 'Velocidad inicial y final (m/s)' },
            { simbolo: 'a', significado: 'Aceleración constante (m/s²)' },
            { simbolo: 't', significado: 'Tiempo transcurrido (s)' },
          ],
          variante: 'azul',
        },
        {
          id: 'b-ej-1',
          tipo: 'ejemplo_paso_a_paso',
          titulo: 'Ejemplo Modelo: Frenado de Emergencia',
          enunciado:
            'Un automóvil viaja a $72\\text{ km/h}$ cuando el conductor aplica los frenos, deteniéndose completamente en $4\\text{ s}$. Determina la desaceleración y la distancia de frenado.',
          pasos: [
            {
              id: 'p-1',
              numero: 1,
              titulo: 'Conversión de unidades al SI',
              explicacion: 'Convertimos la velocidad inicial de km/h a m/s dividiendo entre 3.6.',
              expresion: 'v_i = \\frac{72}{3.6} = 20\\text{ m/s}, \\quad v_f = 0\\text{ m/s}, \\quad t = 4\\text{ s}',
            },
            {
              id: 'p-2',
              numero: 2,
              titulo: 'Cálculo de la aceleración',
              explicacion: 'Usamos la definición de aceleración constante.',
              expresion: 'a = \\frac{v_f - v_i}{t} = \\frac{0 - 20}{4} = -5\\text{ m/s}^2',
            },
            {
              id: 'p-3',
              numero: 3,
              titulo: 'Cálculo de la distancia de frenado',
              explicacion: 'Sustituimos en la ecuación de posición.',
              expresion: '\\Delta x = v_i t + \\frac{1}{2}at^2 = (20)(4) + \\frac{1}{2}(-5)(4)^2 = 80 - 40 = 40\\text{ m}',
            },
          ],
          respuestaFinal: 'a = -5\\text{ m/s}^2 \\quad \\text{y} \\quad \\Delta x = 40\\text{ m}',
        },
        {
          id: 'b-preg-1',
          tipo: 'preguntas',
          titulo: 'Actividades de Transferencia',
          instrucciones: 'Resuelve cada punto mostrando el procedimiento completo y las unidades correspondientes.',
          mostrarPuntaje: true,
          mostrarRespuestas: false,
          columnas: 1,
          preguntas: [
            {
              id: 'q-1',
              numero: 1,
              tipoPregunta: 'opcion_multiple',
              enunciado: 'En una gráfica de velocidad contra tiempo ($v$ vs $t$), el área bajo la curva representa:',
              puntaje: 1.5,
              opciones: [
                { id: 'op-1', letra: 'A', texto: 'La aceleración instantánea del móvil', esCorrecta: false },
                { id: 'op-2', letra: 'B', texto: 'El desplazamiento realizado en ese intervalo', esCorrecta: true },
                { id: 'op-3', letra: 'C', texto: 'La fuerza neta aplicada al cuerpo', esCorrecta: false },
                { id: 'op-4', letra: 'D', texto: 'La rapidez media del recorrido', esCorrecta: false },
              ],
              explicacion: 'El área bajo la gráfica v-t equivale a la integral de la velocidad respecto al tiempo, es decir, el desplazamiento.',
            },
            {
              id: 'q-2',
              numero: 2,
              tipoPregunta: 'abierta',
              enunciado:
                'Un tren parte del reposo con aceleración constante de $1.5\\text{ m/s}^2$. ¿Qué velocidad alcanzará al cabo de $20\\text{ s}$ y qué distancia habrá recorrido?',
              lineasRespuesta: 5,
              puntaje: 3.5,
              explicacion: 'v_f = 0 + (1.5)(20) = 30 m/s; Δx = 0.5 * 1.5 * 400 = 300 m.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'evaluacion-matematicas-algebra',
    nombre: 'Evaluación de Matemáticas: Ecuaciones Cuadráticas',
    descripcion: 'Formato limpio tipo examen con encabezado institucional, instrucciones y preguntas de selección múltiple y desarrollo.',
    categoria: 'Matemáticas',
    icono: 'Calculator',
    documento: {
      encabezado: {
        institucion: 'Institución Educativa Departamental',
        grado: 'Grado 9° — Álgebra',
        titulo: 'Evaluación Escrita: Función y Ecuación Cuadrática',
        subtitulo: 'Nombre del Estudiante: ___________________________________   Fecha: __________',
        docente: 'Prof. Julián',
        fecha: new Date().toLocaleDateString('es-CO'),
      },
      pie: {
        textoIzquierda: 'Matemáticas — Grado 9°',
        textoDerecha: '¡Éxitos en tu prueba!',
        mostrarPaginacion: true,
      },
      estilo: {
        ...ESTILO_POR_DEFECTO,
        colorPrimario: '#0f172a',
        colorSecundario: '#4f46e5',
      },
      bloques: [
        {
          id: 'b-alerta-mat',
          tipo: 'caja_alerta',
          variante: 'importante',
          titulo: 'Instrucciones Generales',
          contenido:
            'No se permite el uso de calculadoras programables ni dispositivos móviles. Todo punto de selección múltiple debe estar debidamente justificado para obtener el puntaje completo.',
        },
        {
          id: 'b-preg-mat',
          tipo: 'preguntas',
          titulo: 'Cuestionario Evaluativo',
          mostrarPuntaje: true,
          mostrarRespuestas: false,
          columnas: 1,
          preguntas: [
            {
              id: 'qm-1',
              numero: 1,
              tipoPregunta: 'opcion_multiple',
              enunciado: '¿Cuáles son las soluciones reales de la ecuación $x^2 - 5x + 6 = 0$?',
              puntaje: 1.5,
              opciones: [
                { id: 'om-1', letra: 'A', texto: '$x_1 = -2,\\; x_2 = -3$', esCorrecta: false },
                { id: 'om-2', letra: 'B', texto: '$x_1 = 2,\\; x_2 = 3$', esCorrecta: true },
                { id: 'om-3', letra: 'C', texto: '$x_1 = 1,\\; x_2 = 6$', esCorrecta: false },
                { id: 'om-4', letra: 'D', texto: '$x_1 = -1,\\; x_2 = 6$', esCorrecta: false },
              ],
              explicacion: 'Factorizando: (x - 2)(x - 3) = 0, de donde x = 2 o x = 3.',
            },
            {
              id: 'qm-2',
              numero: 2,
              tipoPregunta: 'verdadero_falso',
              enunciado: 'Si el discriminante $\\Delta = b^2 - 4ac$ es menor que cero ($\\Delta < 0$), la parábola corta al eje $X$ en dos puntos distintos.',
              puntaje: 1.0,
              opciones: [
                { id: 'vf-1', letra: 'V', texto: 'Verdadero', esCorrecta: false },
                { id: 'vf-2', letra: 'F', texto: 'Falso', esCorrecta: true },
              ],
              explicacion: 'Falso. Cuando Δ < 0 la ecuación no tiene raíces reales y la parábola no interseca el eje X.',
            },
            {
              id: 'qm-3',
              numero: 3,
              tipoPregunta: 'abierta',
              enunciado:
                'Halla las coordenadas del vértice, el eje de simetría y los puntos de corte con los ejes de la función $f(x) = x^2 - 4x - 5$.',
              lineasRespuesta: 6,
              puntaje: 2.5,
              explicacion: 'Vértice: V(2, -9). Eje: x = 2. Cortes X: (-1, 0) y (5, 0). Corte Y: (0, -5).',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'documento-en-blanco',
    nombre: 'Lienzo en Blanco',
    descripcion: 'Empieza desde cero con una estructura limpia y añade los bloques que necesites.',
    categoria: 'General',
    icono: 'FilePlus',
    documento: {
      encabezado: {
        institucion: 'Institución Educativa',
        grado: 'Grado / Curso',
        titulo: 'Nuevo Documento Académico',
        subtitulo: 'Subtítulo o descripción',
        docente: 'Docente',
        fecha: new Date().toLocaleDateString('es-CO'),
      },
      pie: {
        textoIzquierda: 'Material Educativo',
        textoDerecha: '',
        mostrarPaginacion: true,
      },
      estilo: { ...ESTILO_POR_DEFECTO },
      bloques: [
        {
          id: 'b-blank-1',
          tipo: 'texto',
          titulo: 'Sección Principal',
          contenido: 'Haz clic aquí para comenzar a redactar tu guía, taller o evaluación.',
          alineacion: 'left',
        },
      ],
    },
  },
];
