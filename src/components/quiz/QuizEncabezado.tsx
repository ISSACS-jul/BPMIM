import React from "react";
import { Cuestionario, ElementoCuestionario } from "../../types/quiz";

interface QuizEncabezadoProps {
  quiz: Cuestionario;
  totalPoints: number;
  mcQuestions: { item: ElementoCuestionario; index: number; questionNumber: number | null }[];
  isSolutions: boolean;
  showHeaderSettings: boolean;
  onUpdateHeader: (newHeader: Cuestionario["encabezado"]) => void;
}

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

export const QuizEncabezado: React.FC<QuizEncabezadoProps> = ({
  quiz,
  totalPoints,
  mcQuestions,
  isSolutions,
  showHeaderSettings,
  onUpdateHeader,
}) => {
  return (
    <>
      {showHeaderSettings && (
        <div className="p-4 space-y-3 shrink-0 bg-slate-850 border-b border-slate-750">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Configuración del Encabezado del Examen
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block mb-1 text-slate-300 font-medium">Institución:</label>
              <input
                type="text"
                value={quiz.encabezado.institucion}
                onChange={(e) =>
                  onUpdateHeader({ ...quiz.encabezado, institucion: e.target.value })
                }
                className="w-full rounded px-2.5 py-1.5 focus:outline-none bg-slate-900 border border-slate-700 text-slate-200 focus:border-sky-500 transition-colors"
              />
            </div>
            <div>
              <label className="block mb-1 text-slate-300 font-medium">Curso / Asignatura:</label>
              <input
                type="text"
                value={quiz.encabezado.curso}
                onChange={(e) =>
                  onUpdateHeader({ ...quiz.encabezado, curso: e.target.value })
                }
                className="w-full rounded px-2.5 py-1.5 focus:outline-none bg-slate-900 border border-slate-700 text-slate-200 focus:border-sky-500 transition-colors"
              />
            </div>
            <div>
              <label className="block mb-1 text-slate-300 font-medium">Título de la Evaluación:</label>
              <input
                type="text"
                value={quiz.encabezado.titulo}
                onChange={(e) =>
                  onUpdateHeader({ ...quiz.encabezado, titulo: e.target.value })
                }
                className="w-full rounded px-2.5 py-1.5 focus:outline-none bg-slate-900 border border-slate-700 text-slate-200 focus:border-sky-500 transition-colors"
              />
            </div>
            <div>
              <label className="block mb-1 text-slate-300 font-medium">Profesor(a) / Docente:</label>
              <input
                type="text"
                value={quiz.encabezado.docente || ""}
                onChange={(e) =>
                  onUpdateHeader({ ...quiz.encabezado, docente: e.target.value })
                }
                className="w-full rounded px-2.5 py-1.5 focus:outline-none bg-slate-900 border border-slate-700 text-slate-200 focus:border-sky-500 transition-colors"
              />
            </div>
            <div className="col-span-2">
              <label className="block mb-1 text-slate-300 font-medium">Instrucciones Generales:</label>
              <textarea
                rows={2}
                value={quiz.encabezado.instrucciones}
                onChange={(e) =>
                  onUpdateHeader({ ...quiz.encabezado, instrucciones: e.target.value })
                }
                className="w-full rounded px-2.5 py-1.5 focus:outline-none bg-slate-900 border border-slate-700 text-slate-200 focus:border-sky-500 transition-colors"
              />
            </div>
            <div className="col-span-2 flex items-center justify-between pt-1">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quiz.encabezado.mostrarHojaRespuestas}
                  onChange={(e) =>
                    onUpdateHeader({
                      ...quiz.encabezado,
                      mostrarHojaRespuestas: e.target.checked,
                    })
                  }
                  className="rounded bg-slate-900 border-slate-700 text-sky-500 focus:ring-sky-500/20"
                />
                <span className="text-slate-300 font-medium">
                  Incluir Hoja de Respuestas compacta (Burbujas A, B, C, D)
                </span>
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl p-5 space-y-4 bg-slate-850 border border-slate-750">
        <div className="text-center space-y-1 pb-3 border-b border-slate-750">
          <h2 className="text-xs uppercase tracking-widest font-semibold text-amber-500">
            {quiz.encabezado.institucion}
          </h2>
          <h1 className="text-base font-bold text-slate-100">{quiz.encabezado.titulo}</h1>
          <div className="flex items-center justify-center space-x-4 text-xs pt-0.5 text-slate-400">
            <span>
              <strong>Asignatura:</strong> {quiz.encabezado.curso}
            </span>
            <span className="text-slate-600">•</span>
            <span>
              <strong>Fecha:</strong> {quiz.encabezado.fecha}
            </span>
            {quiz.encabezado.docente && (
              <>
                <span className="text-slate-600">•</span>
                <span>
                  <strong>Docente:</strong> {quiz.encabezado.docente}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs pt-1">
          <div className="pb-1 border-b border-dashed border-slate-700">
            <span className="font-medium text-slate-400">Estudiante: </span>
          </div>
          <div className="pb-1 border-b border-dashed border-slate-700">
            <span className="font-medium text-slate-400">Grupo / Grado: </span>
          </div>
          <div className="pb-1 border-b border-dashed border-slate-700">
            <span className="font-medium text-slate-400">Calificación: </span>
            <span className="float-right font-mono text-slate-500">/ {totalPoints} pts</span>
          </div>
        </div>

        {quiz.encabezado.instrucciones && (
          <div className="text-[11px] leading-relaxed p-2.5 rounded bg-slate-900 border border-slate-750 text-slate-400">
            <strong className="text-slate-200">Instrucciones: </strong>
            {quiz.encabezado.instrucciones}
          </div>
        )}

        {quiz.encabezado.mostrarHojaRespuestas && mcQuestions.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-750">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Hoja de Respuestas (Rellene la opción correcta)
              </span>
              <span className="text-[10px] text-slate-400">
                {mcQuestions.length} {mcQuestions.length === 1 ? "pregunta" : "preguntas"} de selección
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 p-3 rounded-lg bg-slate-900 border border-slate-750">
              {mcQuestions.map(({ item, questionNumber }) => {
                const num = questionNumber || 1;
                const correctIdx = item.pregunta.opciones.findIndex((o) => o.esCorrecta);

                return (
                  <div
                    key={item.idInstancia}
                    className="flex items-center space-x-1.5 text-[11px] py-0.5 justify-center"
                  >
                    <span className="font-bold text-slate-300 w-4 text-right">{num}.</span>
                    <div className="flex space-x-1">
                      {item.pregunta.opciones.map((_, optIdx) => {
                        const isCorrect = isSolutions && optIdx === correctIdx;
                        return (
                          <span
                            key={optIdx}
                            className={`w-4 h-4 rounded-full border text-[9px] flex items-center justify-center font-bold select-none ${
                              isCorrect
                                ? "bg-emerald-600 border-emerald-500 text-white shadow-sm"
                                : "border-dark-600 text-slate-400 bg-dark-800"
                            }`}
                          >
                            {OPTION_LABELS[optIdx]}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
