import React from 'react';
import katex from 'katex';

interface PropiedadesTextoMatematico {
  texto: string;
  className?: string;
}

const renderizarSegmentoLatex = (expresion: string, modoBloque: boolean): string => {
  try {
    return katex.renderToString(expresion.trim(), {
      displayMode: modoBloque,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return expresion;
  }
};

export const TextoMatematico: React.FC<PropiedadesTextoMatematico> = ({ texto, className = '' }) => {
  if (!texto) return null;

  // Divide el texto por bloques $$...$$ o expresiones en línea $...$
  const partes = texto.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className={className}>
      {partes.map((parte, indice) => {
        if (parte.startsWith('$$') && parte.endsWith('$$') && parte.length > 4) {
          const html = renderizarSegmentoLatex(parte.slice(2, -2), true);
          return (
            <span
              key={indice}
              className="block my-2 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        if (parte.startsWith('$') && parte.endsWith('$') && parte.length > 2) {
          const html = renderizarSegmentoLatex(parte.slice(1, -1), false);
          return <span key={indice} dangerouslySetInnerHTML={{ __html: html }} />;
        }

        // Soporte ligero para negritas (**texto**) y saltos de línea
        const subPartes = parte.split(/(\*\*[^*]+?\*\*|\n)/g);
        return (
          <React.Fragment key={indice}>
            {subPartes.map((sub, subIdx) => {
              if (sub === '\n') return <br key={subIdx} />;
              if (sub.startsWith('**') && sub.endsWith('**') && sub.length > 4) {
                return <strong key={subIdx}>{sub.slice(2, -2)}</strong>;
              }
              return <React.Fragment key={subIdx}>{sub}</React.Fragment>;
            })}
          </React.Fragment>
        );
      })}
    </span>
  );
};

interface PropiedadesBloqueMatematico {
  formula: string;
  className?: string;
}

export const BloqueMatematico: React.FC<PropiedadesBloqueMatematico> = ({ formula, className = '' }) => {
  if (!formula) return null;
  const html = renderizarSegmentoLatex(formula, true);
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};
