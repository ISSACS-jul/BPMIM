import { describe, it, expect } from 'vitest';
import { extractYouTubeId, parseVideoUrl, renderMarkdownWithMath } from './markdownRenderer';

describe('markdownRenderer', () => {
  it('extrae IDs y clasifica URLs de YouTube, Vimeo y video directo', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(parseVideoUrl('https://youtu.be/dQw4w9WgXcQ').kind).toBe('youtube');
    expect(parseVideoUrl('https://vimeo.com/123456789').kind).toBe('vimeo');
    expect(parseVideoUrl('https://ejemplo.com/clase.mp4').kind).toBe('direct');
  });

  it('renderiza Markdown junto con fórmulas KaTeX', () => {
    const html = renderMarkdownWithMath('La energía es $E = mc^2$ en **reposo**.');
    expect(html).toContain('<strong>reposo</strong>');
    expect(html).toContain('katex');
  });
});
