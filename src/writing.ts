const files = import.meta.glob('./writing/*.md', { eager: true }) as Record<string, any>;
export const pieces = Object.entries(files).map(([path, m]) => {
  const f = m.frontmatter, words = (m.rawContent().match(/\S+/g) || []).length;
  return { slug: path.split('/').pop()!.replace('.md', ''), title: f.title as string, kind: f.kind as string, topic: (f.topic || '') as string, date: (f.date || '') as string, subtitle: (f.subtitle || '') as string, order: f.order ?? 99, verse: f.poem ? m.rawContent().replace(/\\\n/g, '\n').trim() as string : '', placeholder: !!f.placeholder, longest: Math.max(...String(f.title).split(' ').map((w) => w.length)), opening: m.rawContent().replace(/[#>*_`]/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1').trim().split(/\s+/).slice(0, 110).join(' '), time: f.placeholder ? 'to come' : `${Math.max(1, Math.round(words / 200))} min read`, Content: m.Content };
}).sort((a, b) => a.order - b.order);
// widths of blacked-out words, the same on every build
export const bars = (n: number, seed: number) => Array.from({ length: n }, (_, i) => { const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return +(1.1 + (x - Math.floor(x)) * 4).toFixed(1); });
