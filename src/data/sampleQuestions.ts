import { Question } from "../types/quiz";

export const initialQuestions: Question[] = [
  {
    id: "q-fis-001",
    modality: "printable",
    type: "multiple_choice",
    course: "Física 10°",
    topic: "Cinemática",
    subtopic: "MRUV",
    difficulty: "Media",
    tags: ["aceleración", "MRUV", "gráficas"],
    blocks: [
      {
        id: "b-fis-1",
        type: "text",
        text: "Un móvil que parte del reposo acelera de manera constante a razón de $a = 2\\,\\text{m/s}^2$ durante $t = 5\\,\\text{s}$.\n\n¿Cuál es la distancia total recorrida por el móvil? Recuerde la ecuación de cinemática:",
      },
      {
        id: "b-fis-2",
        type: "math",
        latex: "d = v_0 t + \\frac{1}{2} a t^2",
      },
    ],
    options: [
      { id: "a", text: "$10\\,\\text{m}$", isCorrect: false },
      { id: "b", text: "$25\\,\\text{m}$", isCorrect: true },
      { id: "c", text: "$50\\,\\text{m}$", isCorrect: false },
      { id: "d", text: "$5\\,\\text{m}$", isCorrect: false },
    ],
    explanation:
      "Dado que parte del reposo, $v_0 = 0$. Por lo tanto: $d = \\frac{1}{2}(2\\,\\text{m/s}^2)(5\\,\\text{s})^2 = 25\\,\\text{m}$.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "q-mat-002",
    modality: "printable",
    type: "multiple_choice",
    course: "Matemáticas 11°",
    topic: "Cálculo Diferencial",
    subtopic: "Derivadas",
    difficulty: "Media",
    tags: ["derivadas", "regla-de-la-cadena", "trigonométricas"],
    blocks: [
      {
        id: "b-mat-1",
        type: "text",
        text: "Dada la función $f(x) = \\sin(3x^2 + 1)$, determine la primera derivada $f'(x)$ aplicando la regla de la cadena:",
      },
      {
        id: "b-mat-2",
        type: "math",
        latex: "\\frac{d}{dx}[\\sin(u)] = \\cos(u) \\cdot \\frac{du}{dx}",
      },
    ],
    options: [
      { id: "a", text: "$6x \\cos(3x^2 + 1)$", isCorrect: true },
      { id: "b", text: "$\\cos(6x)$", isCorrect: false },
      { id: "c", text: "$6x \\sin(3x^2 + 1)$", isCorrect: false },
      { id: "d", text: "$-6x \\cos(3x^2 + 1)$", isCorrect: false },
    ],
    explanation:
      "Sea $u = 3x^2 + 1$, su derivada es $u' = 6x$. Aplicando la regla de la cadena: $f'(x) = 6x\\cos(3x^2 + 1)$.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "q-fis-003",
    modality: "printable",
    type: "open",
    course: "Física 10°",
    topic: "Dinámica",
    subtopic: "Leyes de Newton",
    difficulty: "Media",
    tags: ["newton", "diagrama-cuerpo-libre", "fuerzas"],
    blocks: [
      {
        id: "b-fis-3",
        type: "text",
        text: "Un bloque de masa $m = 5\\,\\text{kg}$ se encuentra sobre un plano inclinado $\\theta = 30^\\circ$ respecto a la horizontal. El coeficiente de fricción cinético es $\\mu_k = 0.2$.\n\nDibuje el **diagrama de cuerpo libre** y deduzca la ecuación de la aceleración $a$ hacia abajo del plano inclinado considerando $g = 9.8\\,\\text{m/s}^2$.",
      },
    ],
    options: [],
    openResponseHeight: 4.5,
    openSubtype: "step_by_step",
    explanation:
      "1. Diagrama de cuerpo libre: peso descompuesto ($mg\\sin\\theta$, $mg\\cos\\theta$), normal $N = mg\\cos\\theta$, fricción $f_k = \\mu_k N$.\n2. Aceleración: $a = g(\\sin\\theta - \\mu_k\\cos\\theta) \\approx 3.20\\,\\text{m/s}^2$.",
    createdAt: new Date().toISOString(),
  },
];
