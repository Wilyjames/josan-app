// Rein.
/** « A, B: nicht gelesen. » → les interdits à part. Un autre texte revient tel quel. */
export function mitRecht(text, zu) {
  const m = zu && zu.size ? /^(.+): nicht gelesen\.?$/.exec(String(text || '')) : null; if (!m) return text
  const l = m[1].split(', '), nein = l.filter((w) => zu.has(w)), rest = l.filter((w) => !zu.has(w)); if (!nein.length) return text
  return [rest.length ? `${rest.join(', ')}: nicht gelesen.` : '', `${nein.join(', ')}: für dein Profil nicht sichtbar.`].filter(Boolean).join(' ')
}
