import React, { useState, useRef, useEffect, useCallback } from "react";
import { VideoIncrustado, PuntoControlVideo } from "../../types/quiz";
import { parseVideoUrl } from "../../utils/markdownRenderer";
import {
  formatSeconds,
  loadYouTubeIframeApi,
  YTPlayerInstance,
} from "./youtubePlayer";
import { VideoCueOverlay } from "./VideoCueOverlay";
import { Video, Clock, Scissors } from "lucide-react";

export { formatSeconds, parseTimeInput } from "./youtubePlayer";

export const InteractiveVideoCard: React.FC<{ video: VideoIncrustado; compact: boolean }> = ({
  video,
  compact,
}) => {
  const parsed = parseVideoUrl(video.url);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ytContainerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);

  const cuePoints = [...(video.puntosControl || [])].sort((a, b) => a.segundos - b.segundos);
  const isClip = video.alcanceReproduccion === "clip";
  const startSec = isClip && video.segundoInicio !== undefined ? video.segundoInicio : 0;
  const endSec =
    isClip && video.segundoFin !== undefined && video.segundoFin > startSec
      ? video.segundoFin
      : undefined;
  const feedbackMode = video.modoRetroalimentacion || "at_end";
  const feedbackAtSec = video.retroalimentacionEnSegundos;

  const [triggeredIds, setTriggeredIds] = useState<Set<string>>(new Set());
  const [activeCue, setActiveCue] = useState<PuntoControlVideo | null>(null);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [feedbackTriggered, setFeedbackTriggered] = useState(false);
  const [ytReady, setYtReady] = useState(false);

  const triggeredRef = useRef(triggeredIds);
  triggeredRef.current = triggeredIds;
  const activeCueRef = useRef(activeCue);
  activeCueRef.current = activeCue;
  const cuePointsRef = useRef(cuePoints);
  cuePointsRef.current = cuePoints;
  const feedbackTriggeredRef = useRef(feedbackTriggered);
  feedbackTriggeredRef.current = feedbackTriggered;

  useEffect(() => {
    setTriggeredIds(new Set());
    setActiveCue(null);
    setAnswers({});
    setShowSummary(false);
    setFeedbackTriggered(false);
  }, [video.id, video.url, startSec, endSec, feedbackMode, feedbackAtSec]);

  const triggerCuePoint = useCallback((cp: PuntoControlVideo) => {
    setTriggeredIds((prev) => new Set(prev).add(cp.id));
    setActiveCue(cp);
  }, []);

  const checkPlaybackTime = useCallback(
    (now: number, pauseFn: () => void) => {
      if (activeCueRef.current) return;

      if (endSec !== undefined && now >= endSec) {
        pauseFn();
        if (feedbackMode === "at_end" && cuePointsRef.current.length > 0) {
          setShowSummary(true);
          setFeedbackTriggered(true);
        }
        return;
      }

      if (
        feedbackMode === "at_timestamp" &&
        feedbackAtSec !== undefined &&
        !feedbackTriggeredRef.current &&
        now >= feedbackAtSec &&
        now < feedbackAtSec + 1.5
      ) {
        pauseFn();
        setFeedbackTriggered(true);
        setShowSummary(true);
        return;
      }

      const hit = cuePointsRef.current.find(
        (cp) => !triggeredRef.current.has(cp.id) && now >= cp.segundos && now < cp.segundos + 1.5
      );
      if (hit) {
        pauseFn();
        triggerCuePoint(hit);
      }
    },
    [endSec, feedbackMode, feedbackAtSec, triggerCuePoint]
  );

  useEffect(() => {
    if (parsed.kind !== "youtube" || !parsed.youtubeId) return;

    let destroyed = false;
    let pollTimer: number | null = null;

    loadYouTubeIframeApi(() => {
      if (destroyed || !ytContainerRef.current || !window.YT?.Player) return;

      ytContainerRef.current.innerHTML = "";
      const targetDiv = document.createElement("div");
      targetDiv.style.width = "100%";
      targetDiv.style.height = "100%";
      ytContainerRef.current.appendChild(targetDiv);

      const playerVars: Record<string, unknown> = {
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
      };
      if (startSec > 0) playerVars.start = Math.floor(startSec);
      if (endSec !== undefined) playerVars.end = Math.floor(endSec);

      ytPlayerRef.current = new window.YT.Player(targetDiv, {
        videoId: parsed.youtubeId!,
        width: "100%",
        height: "100%",
        playerVars,
        events: {
          onReady: () => {
            if (!destroyed) setYtReady(true);
          },
          onStateChange: (event) => {
            const playingState = window.YT?.PlayerState?.PLAYING ?? 1;
            const endedState = window.YT?.PlayerState?.ENDED ?? 0;

            if (event.data === endedState) {
              if (pollTimer) window.clearInterval(pollTimer);
              if (feedbackMode === "at_end" && cuePointsRef.current.length > 0) {
                setShowSummary(true);
                setFeedbackTriggered(true);
              }
              return;
            }

            if (event.data === playingState) {
              if (pollTimer) window.clearInterval(pollTimer);
              pollTimer = window.setInterval(() => {
                if (destroyed) return;
                try {
                  const now = ytPlayerRef.current?.getCurrentTime?.() ?? 0;
                  checkPlaybackTime(now, () => ytPlayerRef.current?.pauseVideo?.());
                } catch {}
              }, 250);
            } else if (pollTimer) {
              window.clearInterval(pollTimer);
              pollTimer = null;
            }
          },
        },
      });
    });

    return () => {
      destroyed = true;
      if (pollTimer) window.clearInterval(pollTimer);
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {}
      ytPlayerRef.current = null;
      setYtReady(false);
    };
  }, [parsed.kind, parsed.youtubeId, startSec, endSec, feedbackMode, checkPlaybackTime]);

  const handleLoadedMetadata = () => {
    if (videoRef.current && startSec > 0) {
      videoRef.current.currentTime = startSec;
    }
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (!el) return;
    if (startSec > 0 && el.currentTime < startSec) {
      el.currentTime = startSec;
      return;
    }
    checkPlaybackTime(el.currentTime, () => el.pause());
  };

  const handleVideoEnded = () => {
    if (feedbackMode === "at_end" && cuePoints.length > 0) {
      setShowSummary(true);
      setFeedbackTriggered(true);
    }
  };

  const handleOpenCueManually = (cp: PuntoControlVideo) => {
    setShowSummary(false);
    if (videoRef.current) {
      videoRef.current.currentTime = cp.segundos;
      videoRef.current.pause();
    } else if (ytPlayerRef.current && ytReady) {
      try {
        ytPlayerRef.current.seekTo?.(cp.segundos, true);
        ytPlayerRef.current.pauseVideo?.();
      } catch {}
    }
    triggerCuePoint(cp);
  };

  const handleResumeVideo = () => {
    setActiveCue(null);
    setShowSummary(false);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    } else if (ytPlayerRef.current && ytReady) {
      try {
        ytPlayerRef.current.playVideo?.();
      } catch {}
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
      <div className="relative">
        {parsed.kind === "direct" ? (
          <video
            ref={videoRef}
            src={parsed.embedUrl}
            controls
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            className={`w-full ${compact ? "max-h-48" : "max-h-72"} bg-black`}
          />
        ) : parsed.kind === "youtube" ? (
          <div ref={ytContainerRef} className={`w-full ${compact ? "h-44" : "h-64"} bg-black`}>
            <iframe
              src={parsed.embedUrl}
              title={video.leyenda || "Video de YouTube"}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className={`w-full ${compact ? "h-44" : "h-64"} bg-black`}>
            <iframe
              src={startSec > 0 ? `${parsed.embedUrl}#t=${startSec}s` : parsed.embedUrl}
              title={video.leyenda || "Video de pregunta"}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <VideoCueOverlay
          activeCue={activeCue}
          showSummary={showSummary}
          cuePoints={cuePoints}
          answers={answers}
          feedbackMode={feedbackMode}
          feedbackAtSec={feedbackAtSec}
          onSelectOption={(cueId, idx) =>
            setAnswers((prev) => ({ ...prev, [cueId]: idx }))
          }
          onChangeTextAnswer={(cueId, value) =>
            setAnswers((prev) => ({ ...prev, [cueId]: value }))
          }
          onResumeVideo={handleResumeVideo}
          onCloseSummary={() => setShowSummary(false)}
        />
      </div>

      <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-750">
        <div className="flex items-center gap-2 min-w-0">
          <Video className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="truncate">{video.leyenda || video.url}</span>
          {isClip && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[10px] font-mono shrink-0">
              <Scissors className="w-2.5 h-2.5" />
              {formatSeconds(startSec)} – {endSec !== undefined ? formatSeconds(endSec) : "Fin"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {cuePoints.length > 0 && (
            <>
              <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1">
                <Clock className="w-3 h-3" /> Pausas ({cuePoints.length}):
              </span>
              {cuePoints.map((cp, idx) => (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => handleOpenCueManually(cp)}
                  title={cp.enunciado}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border transition-colors ${
                    triggeredIds.has(cp.id)
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                      : "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25"
                  }`}
                >
                  #{idx + 1} · {formatSeconds(cp.segundos)}
                </button>
              ))}
            </>
          )}

          {cuePoints.length > 0 && feedbackMode !== "immediate" && (
            <button
              type="button"
              onClick={() => setShowSummary(!showSummary)}
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
            >
              Ver Respuestas
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
