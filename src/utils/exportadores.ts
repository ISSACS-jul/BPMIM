import {
  Documento,
  BloqueDocumento,
  Pregunta,
} from '../types/documento';

const escaparHtml = (texto: string): string =>
  texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatearTextoEnriquecido = (texto: string): string => {
  const escapado = escaparHtml(texto);
  return escapado
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
};

const escaparLatex = (texto: string): string =>
  texto
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/&/g, '\\&')
    .replace(/%/g, '\\%')
    .replace(/\$/g, '\\$')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');

const renderizarBloqueHtml = (bloque: BloqueDocumento, doc: Documento): string => {
  const { estilo } = doc;
  switch (bloque.tipo) {
    case 'portada':
      return `
        <section class="bloque portada variante-${bloque.variante}" style="border-left: 5px solid ${estilo.colorSecundario}; padding: 20px; margin-bottom: 18px; background: #f8fafc;">
          <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: ${estilo.colorSecundario};">${escaparHtml(bloque.etiqueta)}</span>
          <h2 style="margin: 6px 0; color: ${estilo.colorPrimario}; font-size: 22px;">${escaparHtml(bloque.titulo)}</h2>
          <p style="margin: 0; color: #475569;">${formatearTextoEnriquecido(bloque.subtitulo)}</p>
        </section>`;

    case 'texto':
      return `
        <section class="bloque texto" style="margin-bottom: 14px; text-align: ${bloque.alineacion};">
          ${bloque.titulo ? `<h3 style="margin: 0 0 6px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>` : ''}
          <p style="margin: 0;">${formatearTextoEnriquecido(bloque.contenido)}</p>
        </section>`;

    case 'tarjetas_concepto':
      return `
        <section class="bloque tarjetas-concepto" style="margin-bottom: 16px;">
          ${bloque.titulo ? `<h3 style="margin: 0 0 10px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>` : ''}
          <div style="display: grid; grid-template-columns: repeat(${bloque.columnas}, minmax(0, 1fr)); gap: 12px;">
            ${bloque.tarjetas
              .map(
                (t) => `
              <div style="border: 1px solid #e2e8f0; border-top: 4px solid ${t.color || estilo.colorSecundario}; border-radius: 6px; padding: 12px;">
                <strong style="display: block; margin-bottom: 4px; color: #0f172a;">${escaparHtml(t.titulo)}</strong>
                <p style="margin: 0 0 6px; font-size: 0.92em; color: #334155;">${formatearTextoEnriquecido(t.descripcion)}</p>
                ${t.formula ? `<div style="font-family: monospace; background: #f1f5f9; padding: 6px; border-radius: 4px;">$$${escaparHtml(t.formula)}$$</div>` : ''}
              </div>`
              )
              .join('')}
          </div>
        </section>`;

    case 'caja_formula':
      return `
        <section class="bloque caja-formula" style="margin-bottom: 16px; border: 1px solid #cbd5e1; border-left: 4px solid ${estilo.colorSecundario}; padding: 14px; border-radius: 6px; background: #f8fafc;">
          <h3 style="margin: 0 0 8px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>
          <div style="text-align: center; padding: 8px; font-size: 1.1em;">$$${escaparHtml(bloque.formula)}$$</div>
          ${bloque.descripcion ? `<p style="margin: 6px 0 0; font-size: 0.92em; color: #475569;">${formatearTextoEnriquecido(bloque.descripcion)}</p>` : ''}
          ${
            bloque.variables && bloque.variables.length > 0
              ? `<ul style="margin: 8px 0 0; padding-left: 18px; font-size: 0.9em;">${bloque.variables
                  .map((v) => `<li><code>${escaparHtml(v.simbolo)}</code>: ${escaparHtml(v.significado)}</li>`)
                  .join('')}</ul>`
              : ''
          }
        </section>`;

    case 'ejemplo_paso_a_paso':
      return `
        <section class="bloque ejemplo-pasos" style="margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px;">
          <h3 style="margin: 0 0 6px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>
          <p style="margin: 0 0 12px;">${formatearTextoEnriquecido(bloque.enunciado)}</p>
          ${bloque.pasos
            .map(
              (p) => `
            <div style="margin-bottom: 10px; padding-left: 10px; border-left: 2px solid #cbd5e1;">
              <strong>Paso ${p.numero}: ${escaparHtml(p.titulo)}</strong>
              <p style="margin: 3px 0; font-size: 0.93em;">${formatearTextoEnriquecido(p.explicacion)}</p>
              ${p.expresion ? `<div style="font-size: 0.95em;">$$${escaparHtml(p.expresion)}$$</div>` : ''}
            </div>`
            )
            .join('')}
          <div style="margin-top: 10px; padding: 8px 12px; background: #ecfdf5; border-left: 4px solid #059669; font-weight: 600;">
            Respuesta final: $$${escaparHtml(bloque.respuestaFinal)}$$
          </div>
        </section>`;

    case 'tabla':
      return `
        <section class="bloque tabla" style="margin-bottom: 16px;">
          ${bloque.titulo ? `<h3 style="margin: 0 0 8px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>` : ''}
          <table style="width: 100%; border-collapse: collapse; font-size: 0.92em;">
            <thead>
              <tr style="background: ${bloque.estiloEncabezado === 'oscuro' ? '#0f172a' : estilo.colorPrimario}; color: #ffffff;">
                ${bloque.encabezados.map((h) => `<th style="border: 1px solid #cbd5e1; padding: 8px; text-align: left;">${escaparHtml(h)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${bloque.filas
                .map(
                  (fila, idx) => `
                <tr style="${bloque.rayado && idx % 2 === 1 ? 'background: #f8fafc;' : ''}">
                  ${fila.map((celda) => `<td style="border: 1px solid #cbd5e1; padding: 7px 8px;">${formatearTextoEnriquecido(celda)}</td>`).join('')}
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </section>`;

    case 'tarjetas_info':
      return `
        <section class="bloque tarjetas-info" style="margin-bottom: 16px;">
          ${bloque.titulo ? `<h3 style="margin: 0 0 8px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>` : ''}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px;">
            ${bloque.tarjetas
              .map(
                (t) => `
              <div style="border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; background: #f8fafc;">
                <div style="font-size: 0.78em; text-transform: uppercase; color: #64748b;">${escaparHtml(t.etiqueta)}</div>
                <div style="font-size: 1.05em; font-weight: 700; color: ${estilo.colorPrimario}; margin: 2px 0;">${escaparHtml(t.valor)}</div>
                ${t.detalle ? `<div style="font-size: 0.82em; color: #475569;">${escaparHtml(t.detalle)}</div>` : ''}
              </div>`
              )
              .join('')}
          </div>
        </section>`;

    case 'preguntas':
      return `
        <section class="bloque preguntas" style="margin-bottom: 18px;">
          <h3 style="margin: 0 0 4px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>
          ${bloque.instrucciones ? `<p style="margin: 0 0 12px; font-size: 0.92em; color: #475569;">${formatearTextoEnriquecido(bloque.instrucciones)}</p>` : ''}
          <div style="display: grid; grid-template-columns: repeat(${bloque.columnas}, minmax(0, 1fr)); gap: 14px;">
            ${bloque.preguntas
              .map((p: Pregunta) => {
                const puntajeHtml =
                  bloque.mostrarPuntaje && typeof p.puntaje === 'number'
                    ? ` <span style="font-size: 0.85em; color: #64748b;">(${p.puntaje} pts)</span>`
                    : '';
                const opcionesHtml =
                  p.opciones && p.opciones.length > 0
                    ? `<ul style="list-style: none; padding-left: 6px; margin: 6px 0;">${p.opciones
                        .map((op) => {
                          const marcaCorrecta =
                            bloque.mostrarRespuestas && op.esCorrecta
                              ? ' <strong style="color: #059669;">[Correcta]</strong>'
                              : '';
                          return `<li style="margin-bottom: 4px;"><strong>${escaparHtml(op.letra)}.</strong> ${formatearTextoEnriquecido(op.texto)}${marcaCorrecta}</li>`;
                        })
                        .join('')}</ul>`
                    : p.tipoPregunta === 'abierta'
                    ? `<div style="margin-top: 8px;">${Array.from({ length: p.lineasRespuesta || 3 })
                        .map(() => `<div style="border-bottom: 1px dashed #94a3b8; height: 22px;"></div>`)
                        .join('')}</div>`
                    : '';
                const explicacionHtml =
                  bloque.mostrarRespuestas && p.explicacion
                    ? `<div style="margin-top: 6px; padding: 6px 10px; background: #f0fdf4; border-left: 3px solid #16a34a; font-size: 0.88em;"><strong>Explicación:</strong> ${formatearTextoEnriquecido(p.explicacion)}</div>`
                    : '';

                return `
                  <div style="border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px;">
                    <div style="font-weight: 600;">${p.numero}. ${formatearTextoEnriquecido(p.enunciado)}${puntajeHtml}</div>
                    ${p.formula ? `<div style="margin: 6px 0;">$$${escaparHtml(p.formula)}$$</div>` : ''}
                    ${opcionesHtml}
                    ${explicacionHtml}
                  </div>`;
              })
              .join('')}
          </div>
        </section>`;

    case 'caja_alerta':
      return `
        <section class="bloque alerta variante-${bloque.variante}" style="margin-bottom: 14px; padding: 12px 14px; border-radius: 6px; border-left: 4px solid ${estilo.colorAcento}; background: #f8fafc;">
          <strong style="display: block; margin-bottom: 4px;">${escaparHtml(bloque.titulo)}</strong>
          <p style="margin: 0; font-size: 0.93em;">${formatearTextoEnriquecido(bloque.contenido)}</p>
        </section>`;

    case 'imagen':
      return bloque.url
        ? `
        <figure class="bloque imagen" style="margin: 14px 0; text-align: ${bloque.alineacion};">
          <img src="${escaparHtml(bloque.url)}" alt="${escaparHtml(bloque.pieDeFoto || 'Imagen')}" style="width: ${bloque.ancho}%; max-width: 100%; border-radius: ${bloque.bordeRedondeado ? '8px' : '0'}; ${bloque.sombra ? 'box-shadow: 0 4px 12px rgba(0,0,0,0.08);' : ''}" />
          ${bloque.pieDeFoto ? `<figcaption style="margin-top: 6px; font-size: 0.85em; color: #64748b;">${escaparHtml(bloque.pieDeFoto)}</figcaption>` : ''}
        </figure>`
        : '';

    case 'video':
      return `
        <section class="bloque video" style="margin-bottom: 14px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 6px;">
          ${bloque.titulo ? `<h3 style="margin: 0 0 4px; color: ${estilo.colorPrimario};">${escaparHtml(bloque.titulo)}</h3>` : ''}
          ${bloque.descripcion ? `<p style="margin: 0 0 6px; font-size: 0.92em;">${formatearTextoEnriquecido(bloque.descripcion)}</p>` : ''}
          <a href="${escaparHtml(bloque.url)}" target="_blank" rel="noopener noreferrer" style="color: ${estilo.colorSecundario};">${escaparHtml(bloque.url)}</a>
        </section>`;

    case 'separador':
      if (bloque.estilo === 'salto_pagina') {
        return `<div class="salto-pagina" style="page-break-after: always; break-after: page; height: ${bloque.altura}px;"></div>`;
      }
      if (bloque.estilo === 'espacio') {
        return `<div style="height: ${bloque.altura}px;"></div>`;
      }
      return `<hr style="border: none; border-top: 1px ${bloque.estilo === 'punteado' ? 'dashed' : 'solid'} #cbd5e1; margin: ${bloque.altura}px 0;" />`;
  }
};

export const exportarAHtml = (doc: Documento): string => {
  const { encabezado, pie, estilo, bloques } = doc;
  const fuenteCss =
    estilo.familiaFuente === 'serif'
      ? "Georgia, 'Times New Roman', serif"
      : estilo.familiaFuente === 'mono'
      ? "'JetBrains Mono', monospace"
      : "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

  const contenidoBloques = bloques.map((b) => renderizarBloqueHtml(b, doc)).join('\n');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escaparHtml(encabezado.titulo)}</title>
  <script>
    window.MathJax = {
      tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']] }
    };
  </script>
  <script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
  <style>
    body {
      font-family: ${fuenteCss};
      font-size: ${estilo.tamanoTexto}pt;
      line-height: ${estilo.interlineado};
      color: #1e293b;
      margin: 0;
      padding: ${estilo.margenSuperior}mm ${estilo.margenDerecho}mm ${estilo.margenInferior}mm ${estilo.margenIzquierdo}mm;
    }
    header.encabezado-doc {
      border-bottom: 2px solid ${estilo.colorPrimario};
      padding-bottom: 10px;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }
    footer.pie-doc {
      border-top: 1px solid #cbd5e1;
      padding-top: 8px;
      margin-top: 24px;
      font-size: 0.85em;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <header class="encabezado-doc">
    <div>
      <div style="font-size: 0.85em; font-weight: 600; color: ${estilo.colorSecundario};">${escaparHtml(encabezado.institucion)} — ${escaparHtml(encabezado.grado)}</div>
      <h1 style="margin: 2px 0; color: ${estilo.colorPrimario}; font-size: 1.45em;">${escaparHtml(encabezado.titulo)}</h1>
      <div style="font-size: 0.9em; color: #475569;">${formatearTextoEnriquecido(encabezado.subtitulo)}</div>
    </div>
    <div style="text-align: right; font-size: 0.85em; color: #475569;">
      <div><strong>Docente:</strong> ${escaparHtml(encabezado.docente)}</div>
      <div><strong>Fecha:</strong> ${escaparHtml(encabezado.fecha)}</div>
    </div>
  </header>

  <main>
    ${contenidoBloques}
  </main>

  <footer class="pie-doc">
    <span>${escaparHtml(pie.textoIzquierda)}</span>
    <span>${escaparHtml(pie.textoDerecha)}</span>
  </footer>
</body>
</html>`;
};

export const exportarALatex = (doc: Documento): string => {
  const { encabezado, estilo, bloques } = doc;
  const lineas: string[] = [
    '\\documentclass[11pt,a4paper]{article}',
    '\\usepackage[utf8]{inputenc}',
    '\\usepackage[spanish]{babel}',
    '\\usepackage{amsmath,amssymb}',
    '\\usepackage{geometry}',
    `\\geometry{top=${estilo.margenSuperior}mm,bottom=${estilo.margenInferior}mm,left=${estilo.margenIzquierdo}mm,right=${estilo.margenDerecho}mm}`,
    '\\usepackage{xcolor}',
    '\\usepackage{tcolorbox}',
    '\\usepackage{booktabs}',
    '\\usepackage{hyperref}',
    '',
    `\\title{${escaparLatex(encabezado.titulo)}}`,
    `\\author{${escaparLatex(encabezado.docente)} — ${escaparLatex(encabezado.institucion)}}`,
    `\\date{${escaparLatex(encabezado.fecha)}}`,
    '',
    '\\begin{document}',
    '\\maketitle',
    `\\noindent\\textbf{Curso:} ${escaparLatex(encabezado.grado)} \\hfill \\textbf{Subtítulo:} ${escaparLatex(encabezado.subtitulo)}\\\\[1em]`,
    '',
  ];

  for (const bloque of bloques) {
    switch (bloque.tipo) {
      case 'portada':
        lineas.push(`\\section*{${escaparLatex(bloque.titulo)}}`);
        lineas.push(`\\textit{${escaparLatex(bloque.etiqueta)}} — ${escaparLatex(bloque.subtitulo)}\\\\[0.8em]`);
        break;
      case 'texto':
        if (bloque.titulo) lineas.push(`\\subsection*{${escaparLatex(bloque.titulo)}}`);
        lineas.push(`${escaparLatex(bloque.contenido)}\\\\[0.6em]`);
        break;
      case 'caja_formula':
        lineas.push(`\\begin{tcolorbox}[title=${escaparLatex(bloque.titulo)}]`);
        lineas.push(`\\[${bloque.formula}\\]`);
        if (bloque.descripcion) lineas.push(escaparLatex(bloque.descripcion));
        lineas.push('\\end{tcolorbox}');
        break;
      case 'ejemplo_paso_a_paso':
        lineas.push(`\\subsection*{${escaparLatex(bloque.titulo)}}`);
        lineas.push(`${escaparLatex(bloque.enunciado)}\\\\[0.4em]`);
        lineas.push('\\begin{enumerate}');
        for (const paso of bloque.pasos) {
          lineas.push(`  \\item \\textbf{${escaparLatex(paso.titulo)}}: ${escaparLatex(paso.explicacion)}`);
          if (paso.expresion) lineas.push(`  \\[${paso.expresion}\\]`);
        }
        lineas.push('\\end{enumerate}');
        lineas.push(`\\textbf{Respuesta final:} $${bloque.respuestaFinal}$\\\\[0.6em]`);
        break;
      case 'tabla':
        if (bloque.titulo) lineas.push(`\\subsection*{${escaparLatex(bloque.titulo)}}`);
        lineas.push(`\\begin{tabular}{${'l'.repeat(Math.max(1, bloque.encabezados.length))}}`);
        lineas.push('\\toprule');
        lineas.push(`${bloque.encabezados.map(escaparLatex).join(' & ')} \\\\`);
        lineas.push('\\midrule');
        for (const fila of bloque.filas) {
          lineas.push(`${fila.map(escaparLatex).join(' & ')} \\\\`);
        }
        lineas.push('\\bottomrule');
        lineas.push('\\end{tabular}\\\\[0.8em]');
        break;
      case 'preguntas':
        lineas.push(`\\subsection*{${escaparLatex(bloque.titulo)}}`);
        if (bloque.instrucciones) lineas.push(`${escaparLatex(bloque.instrucciones)}\\\\[0.4em]`);
        lineas.push('\\begin{enumerate}');
        for (const p of bloque.preguntas) {
          const pts = bloque.mostrarPuntaje && typeof p.puntaje === 'number' ? ` (${p.puntaje} pts)` : '';
          lineas.push(`  \\item ${escaparLatex(p.enunciado)}${escaparLatex(pts)}`);
          if (p.formula) lineas.push(`  \\[${p.formula}\\]`);
          if (p.opciones && p.opciones.length > 0) {
            lineas.push('  \\begin{itemize}');
            for (const op of p.opciones) {
              const marca = bloque.mostrarRespuestas && op.esCorrecta ? ' \\textbf{[Correcta]}' : '';
              lineas.push(`    \\item \\textbf{${escaparLatex(op.letra)}.} ${escaparLatex(op.texto)}${marca}`);
            }
            lineas.push('  \\end{itemize}');
          }
        }
        lineas.push('\\end{enumerate}');
        break;
      case 'caja_alerta':
        lineas.push(`\\begin{tcolorbox}[title=${escaparLatex(bloque.titulo)}]`);
        lineas.push(escaparLatex(bloque.contenido));
        lineas.push('\\end{tcolorbox}');
        break;
      case 'video':
        lineas.push(`\\textbf{${escaparLatex(bloque.titulo || 'Video')}}: \\url{${bloque.url}}\\\\[0.4em]`);
        break;
      case 'separador':
        if (bloque.estilo === 'salto_pagina') {
          lineas.push('\\clearpage');
        } else {
          lineas.push('\\hrule\\vspace{0.6em}');
        }
        break;
      default:
        break;
    }
  }

  lineas.push('\\end{document}');
  return lineas.join('\n');
};

export const descargarArchivo = (contenido: string, nombreArchivo: string, tipoMime = 'text/plain;charset=utf-8'): void => {
  const blob = new Blob([contenido], { type: tipoMime });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
};

export const exportarDocumentoAJson = (doc: Documento): void => {
  const nombreLimpio = (doc.encabezado.titulo || 'documento')
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúñü]+/gi, '-')
    .replace(/^-|-$/g, '');
  descargarArchivo(JSON.stringify(doc, null, 2), `${nombreLimpio || 'documento'}.json`, 'application/json;charset=utf-8');
};
