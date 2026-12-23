// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DAS RECHENWERK DER STADT (S7-EINS, 23.12.2026).
//  « Wenn? » se joue avec LE fichier de calcul de la ville (public/planspiel-fassung/kern-<empreinte>.js : KERN + RECHNER, le même texte que la page
//  donne à son Worker). Aucune deuxième formule ici : même monde (Z_kern), même question, donc même nombre. Tout est une simulation : rien n'est lu ni écrit.
//  Langage du Worker : { los: { kern, ma, bs }, s } → { bereit, s } ; { k, f, an, nr, halten, s } → { k, s, r } (seite/rechner.js, fin du fichier).
// ============================================================
export const SEITE = '/planspiel-fassung/stadt.html', MAX_MS = 60000, RUHE_MS = 120000
const LEER = Object.freeze({ ab: [], aus: [], fz: [], gen: [] })
const nicht = (grund) => ({ gelesen: false, grund })

/** L'adresse du fichier que la page sert en ce moment ; null : la page n'est pas dans ce build (le serveur rend l'app). */
export async function kernAdresse(hole = (u, o) => fetch(u, o)) {
  const r = await hole(SEITE, { cache: 'no-cache' }); if (!r.ok) return null
  const m = /src="(\/planspiel-fassung\/kern-[0-9a-f]{8}\.js)"/.exec(await r.text()); return m ? m[1] : null
}
/** @param o.adresse () => Promise<string|null> ; o.arbeiter (url) => Worker. Un seul Worker, arrêté après deux minutes sans question. */
export function rechenwerkNeu({ adresse = kernAdresse, arbeiter = (u) => new globalThis.Worker(u) /* celui du navigateur, pas un processus de Node */, maxMs = MAX_MS, ruheMs = RUHE_MS } = {}) {
  let W = null, holt = null, stand = 0, welt = null, nr = 0, ruhe = null; const wartet = new Map()
  const alle = (r) => { for (const q of wartet.values()) { clearTimeout(q.uhr); q.gib(r) } wartet.clear() }
  const halt = () => { clearTimeout(ruhe); if (W) W.terminate(); W = null; holt = null; welt = null; alle(nicht('Die Rechnung ist abgebrochen.')) }
  const da = () => (holt = holt || (async () => {
    const u = await adresse(); if (!u) throw new Error('Das Rechenwerk der Stadt ist nicht erreichbar.')
    W = arbeiter(u); W.onmessage = (e) => { const d = e.data || {}, q = wartet.get(d.k); if (!q || d.s !== q.s || d.fort || d.r === undefined) return; clearTimeout(q.uhr); wartet.delete(d.k); q.gib(d.r) }
    W.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); halt() }
  })().catch((e) => { holt = null; throw e }))
  return {
    /**
     * Une question à la ville. `bloecke` : { D1, kern } ; `f` : { art: 'woche' } | { art: 'fall', id } | { art: 'punkt', wie: 'person' | 'fahrzeug', i }.
     * `f.ids` (avec art 'fall') : des Schichten qu'aucun cas de la ville ne porte ; le même calcul, pour elles.
     */
    async frage(bloecke, f, an = LEER) {
      const { D1, kern } = bloecke; if (!kern || kern.ohne) return nicht('Der Wochenplan für den Rechenkern ist nicht gelesen.')
      try { await da() } catch (e) { return nicht(String((e && e.message) || e)) }
      if (!W) return nicht('Die Rechnung ist abgebrochen.')
      const eigen = f.ids ? { ...kern, faelle: { ...kern.faelle, [f.id]: { ids: f.ids, kand: f.ids[0] } } } : kern
      if (welt !== kern || f.ids) { alle(nicht('Die Daten sind neu, die Rechnung beginnt von vorn.')); stand++; W.postMessage({ los: { kern: eigen, ma: D1.ma.map((m) => m.n), bs: D1.bs.map((b) => b.n) }, s: stand, vorab: false }); welt = f.ids ? null : kern }
      const k = 'josan' + ++nr, s = stand, frage = f.ids ? { art: 'fall', id: f.id } : f
      clearTimeout(ruhe)
      const r = await new Promise((gib) => { wartet.set(k, { s, gib, uhr: setTimeout(() => { wartet.delete(k); gib(nicht('Die Rechnung dauert zu lange.')) }, maxMs) }); W.postMessage({ k, f: frage, an, nr: 0, halten: 1, s }) })
      if (!wartet.size && W) { clearTimeout(ruhe); ruhe = setTimeout(halt, ruheMs) }
      return r
    },
    halt,
  }
}
