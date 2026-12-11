import { Pregunta } from "../types/quiz";

export const preguntasIniciales: Pregunta[] = [
  {
    id: "q-fis-001",
    modalidad: "printable",
    tipo: "multiple_choice",
    curso: "Física 10°",
    tema: "Cinemática",
    subtema: "MRUV",
    dificultad: "Media",
    etiquetas: ["aceleración", "MRUV", "gráficas"],
    bloques: [
      {
        id: "b-fis-1",
        tipo: "text",
        texto: "Un móvil que parte del reposo acelera de manera constante a razón de $a = 2\\,\\text{m/s}^2$ durante $t = 5\\,\\text{s}$.\n\n¿Cuál es la distancia total recorrida por el móvil? Recuerde la ecuación de cinemática:",
      },
      {
        id: "b-fis-2",
        tipo: "math",
        latex: "d = v_0 t + \\frac{1}{2} a t^2",
      },
    ],
    opciones: [
      { id: "a", texto: "$10\\,\\text{m}$", esCorrecta: false },
      { id: "b", texto: "$25\\,\\text{m}$", esCorrecta: true },
      { id: "c", texto: "$50\\,\\text{m}$", esCorrecta: false },
      { id: "d", texto: "$5\\,\\text{m}$", esCorrecta: false },
    ],
    explicacion:
      "Dado que parte del reposo, $v_0 = 0$. Por lo tanto: $d = \\frac{1}{2}(2\\,\\text{m/s}^2)(5\\,\\text{s})^2 = 25\\,\\text{m}$.",
    creadoEn: new Date().toISOString(),
  },
  {
    id: "q-mat-002",
    modalidad: "printable",
    tipo: "multiple_choice",
    curso: "Matemáticas 11°",
    tema: "Cálculo Diferencial",
    subtema: "Derivadas",
    dificultad: "Media",
    etiquetas: ["derivadas", "regla-de-la-cadena", "trigonométricas"],
    bloques: [
      {
        id: "b-mat-1",
        tipo: "text",
        texto: "Dada la función $f(x) = \\sin(3x^2 + 1)$, determine la primera derivada $f'(x)$ aplicando la regla de la cadena:",
      },
      {
        id: "b-mat-2",
        tipo: "math",
        latex: "\\frac{d}{dx}[\\sin(u)] = \\cos(u) \\cdot \\frac{du}{dx}",
      },
    ],
    opciones: [
      { id: "a", texto: "$6x \\cos(3x^2 + 1)$", esCorrecta: true },
      { id: "b", texto: "$\\cos(6x)$", esCorrecta: false },
      { id: "c", texto: "$6x \\sin(3x^2 + 1)$", esCorrecta: false },
      { id: "d", texto: "$-6x \\cos(3x^2 + 1)$", esCorrecta: false },
    ],
    explicacion:
      "Sea $u = 3x^2 + 1$, su derivada es $u' = 6x$. Aplicando la regla de la cadena: $f'(x) = 6x\\cos(3x^2 + 1)$.",
    creadoEn: new Date().toISOString(),
  },
  {
    id: "q-fis-003",
    modalidad: "printable",
    tipo: "open",
    curso: "Física 10°",
    tema: "Dinámica",
    subtema: "Leyes de Newton",
    dificultad: "Media",
    etiquetas: ["newton", "diagrama-cuerpo-libre", "fuerzas"],
    bloques: [
      {
        id: "b-fis-3",
        tipo: "text",
        texto: "Un bloque de masa $m = 5\\,\\text{kg}$ se encuentra sobre un plano inclinado $\\theta = 30^\\circ$ respecto a la horizontal. El coeficiente de fricción cinético es $\\mu_k = 0.2$.\n\nDibuje el **diagrama de cuerpo libre** y deduzca la ecuación de la aceleración $a$ hacia abajo del plano inclinado considerando $g = 9.8\\,\\text{m/s}^2$.",
      },
    ],
    opciones: [],
    altoRespuestaAbierta: 4.5,
    subtipoAbierta: "step_by_step",
    explicacion:
      "1. Diagrama de cuerpo libre: peso descompuesto ($mg\\sin\\theta$, $mg\\cos\\theta$), normal $N = mg\\cos\\theta$, fricción $f_k = \\mu_k N$.\n2. Aceleración: $a = g(\\sin\\theta - \\mu_k\\cos\\theta) \\approx 3.20\\,\\text{m/s}^2$.",
    creadoEn: new Date().toISOString(),
  },
];

// Alias de compatibilidad durante la migración
export const initialQuestions = preguntasIniciales;
