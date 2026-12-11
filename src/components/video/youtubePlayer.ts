export function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function parseTimeInput(raw: string): number {
  const trimmed = (raw || "").trim();
  if (trimmed.includes(":")) {
    const [m, s] = trimmed.split(":").map(Number);
    return Math.max(0, (m || 0) * 60 + (s || 0));
  }
  return Math.max(0, Number(trimmed) || 0);
}

export interface YTPlayerInstance {
  destroy?: () => void;
  getCurrentTime?: () => number;
  pauseVideo?: () => void;
  playVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
}

export type YTPlayerConstructor = new (
  element: HTMLElement | string,
  options: {
    videoId: string;
    width?: string | number;
    height?: string | number;
    playerVars?: Record<string, unknown>;
    events?: {
      onReady?: (event: unknown) => void;
      onStateChange?: (event: { data: number }) => void;
    };
  }
) => YTPlayerInstance;

declare global {
  interface Window {
    YT?: {
      Player: YTPlayerConstructor;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
    __ytApiCallbacks?: Array<() => void>;
  }
}

export function loadYouTubeIframeApi(cb: () => void) {
  if (window.YT && window.YT.Player) {
    cb();
    return;
  }
  window.__ytApiCallbacks = window.__ytApiCallbacks || [];
  window.__ytApiCallbacks.push(cb);

  if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) prevReady();
      const list = window.__ytApiCallbacks || [];
      window.__ytApiCallbacks = [];
      list.forEach((fn) => fn());
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }
}
