// Plain-text Sanity fields with inline links: [words](https://url) becomes <a class="link">. Everything else is escaped.
// Shared by the story page (intro + chapter bodies) and the home story preview (Kevin 2026-12-05 TM + links pass).
export const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const withLinks = (t: string) => {
  let out = '', last = 0;
  for (const m of t.matchAll(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g)) {
    out += esc(t.slice(last, m.index)) + `<a class="link" href="${esc(m[2])}">${esc(m[1])}</a>`;
    last = (m.index ?? 0) + m[0].length;
  }
  return out + esc(t.slice(last));
};
// Same text with the link markup removed (meta descriptions).
export const stripLinks = (t: string) => t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1');
