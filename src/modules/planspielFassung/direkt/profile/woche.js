/** Le nom de semaine de l'app (« TT.MM-TT.MM.JJ ») d'un lundi JJJJ-MM-TT. */
export function wochenTag(montag) {
  const [j, m, t] = montag.split('-').map(Number), z = (n) => String(n).padStart(2, '0'), a = new Date(Date.UTC(j, m - 1, t)), b = new Date(Date.UTC(j, m - 1, t + 6))
  return `${z(a.getUTCDate())}.${z(a.getUTCMonth() + 1)}-${z(b.getUTCDate())}.${z(b.getUTCMonth() + 1)}.${z(b.getUTCFullYear() % 100)}`
}
