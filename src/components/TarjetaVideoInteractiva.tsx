import React, { useState } from 'react';
import { Play, ExternalLink, Video, QrCode } from 'lucide-react';

interface PropiedadesTarjetaVideo {
  url: string;
  titulo?: string;
  descripcion?: string;
  mostrarQrEnImpresion?: boolean;
  colorPrimario?: string;
}

const extraerIdYoutube = (url: string): string | null => {
  if (!url) return null;
  const coincidencia = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return coincidencia ? coincidencia[1] : null;
};

export const TarjetaVideoInteractiva: React.FC<PropiedadesTarjetaVideo> = ({
  url,
  titulo,
  descripcion,
  mostrarQrEnImpresion = true,
  colorPrimario = '#1e3a5f',
}) => {
  const [reproduciendo, setReproduciendo] = useState(false);
  const idYoutube = extraerIdYoutube(url);
  const miniaturaYoutube = idYoutube
    ? `https://img.youtube.com/vi/${idYoutube}/hqdefault.jpg`
    : null;
  const urlQr = url
    ? `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(url)}`
    : null;

  return (
    <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 my-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Video className="w-4 h-4 shrink-0" style={{ color: colorPrimario }} />
            <h4 className="font-semibold text-slate-800 text-sm truncate">
              {titulo || 'Recurso Audiovisual'}
            </h4>
          </div>
          {descripcion && <p className="text-xs text-slate-600 mb-2">{descripcion}</p>}
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline break-all"
            >
              <span>{url}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          )}
        </div>

        {mostrarQrEnImpresion && urlQr && (
          <div className="hidden print:flex flex-col items-center shrink-0 bg-white p-1.5 border border-slate-200 rounded">
            <img src={urlQr} alt="Código QR del video" className="w-20 h-20" />
            <span className="text-[9px] text-slate-500 mt-0.5 flex items-center gap-0.5">
              <QrCode className="w-2.5 h-2.5" /> Escanear
            </span>
          </div>
        )}
      </div>

      {idYoutube && (
        <div className="mt-3 print:hidden">
          {reproduciendo ? (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${idYoutube}?autoplay=1`}
                title={titulo || 'Video educativo'}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setReproduciendo(true)}
              className="group relative w-full aspect-video max-h-64 rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center"
            >
              {miniaturaYoutube && (
                <img
                  src={miniaturaYoutube}
                  alt={titulo || 'Vista previa del video'}
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-95 transition-opacity"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                <span className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </span>
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
