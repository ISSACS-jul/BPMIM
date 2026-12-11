import { TemaVisual } from '../services/theme';

export function aplicarTemaVisual(tema: TemaVisual) {
  const element = document.documentElement;
  element.setAttribute('data-theme', tema);
  localStorage.setItem('app_tema_visual', tema);
  const isLight = tema === 'light' || tema === 'light_gold';
  element.style.colorScheme = isLight ? 'light' : 'dark';
}

export function aplicarEscalaUI(factor: number) {
  const baseSize = 16;
  const targetPx = Math.round(baseSize * factor);
  document.documentElement.style.fontSize = `${targetPx}px`;
  if (document.body) {
    document.body.style.fontSize = `${targetPx}px`;
  }
  document.documentElement.style.setProperty('--ui-scale-factor', String(factor));
  localStorage.setItem('app_ui_scale', String(factor));
  localStorage.setItem('bpmim_zoom_level_v1', String(Math.round(factor * 100)));
}

export function inicializarTemaYEscala(
  defaultTema?: TemaVisual,
  defaultEscala?: number
) {
  let savedTheme: string =
    (localStorage.getItem('app_tema_visual') as string) ||
    (defaultTema?.toString() ?? 'frailejon');
  if (savedTheme === 'lotus') savedTheme = 'frailejon';

  let savedScale = Number(localStorage.getItem('app_ui_scale'));
  if (!savedScale) {
    const legacyZoom = Number(localStorage.getItem('bpmim_zoom_level_v1'));
    if (legacyZoom) {
      savedScale = legacyZoom / 100;
    }
  }
  if (!savedScale) savedScale = defaultEscala || 1;

  aplicarTemaVisual(savedTheme as TemaVisual);
  aplicarEscalaUI(savedScale);
}