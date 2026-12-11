export type TemaVisual = 'default' | 'dark_gold' | 'frailejon' | 'black' | 'light' | 'light_gold';

export const TEMAS_INFO = {
  id: 'frailejon' as TemaVisual,
  nombre: 'Verde Frailejón (Predeterminado)',
  descripcion: 'Fondo oscuro neutro con textos y acentos verde salvia del frailejón',
  previewBg: '#101316',
  previewCard: '#1b2025',
  previewAccent: '#4a986a',
  isDark: true,
} as const;

export const TEMAS: Record<TemaVisual, { nombre: string; esDark: boolean }> = {
  frailejon: { nombre: 'Verde Frailejón (Predeterminado)', esDark: true },
  default: { nombre: 'Oscuro Clásico', esDark: true },
  dark_gold: { nombre: 'Elegante Oscuro', esDark: true },
  black: { nombre: 'Negro Puro (Alto Contraste)', esDark: true },
  light: { nombre: 'Tema Claro', esDark: false },
  light_gold: { nombre: 'Elegante Claro', esDark: false },
} as const;

export const ESCALAS_UI = [
  { factor: 0.5, label: 'x0,5', desc: 'Compacto' },
  { factor: 1, label: 'x1', desc: 'Normal' },
  { factor: 1.5, label: 'x1,5', desc: 'Ampliado' },
  { factor: 2, label: 'x2', desc: 'Grande' },
  { factor: 3, label: 'x3', desc: 'Extra' },
] as const;