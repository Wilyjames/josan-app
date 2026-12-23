// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN — UNE MÊME DEMANDE EN ROUTE NE PART QU'UNE FOIS (C2-NICHT-GELESEN, 23.12.2026).
//  Au démarrage, la couche de lecture de l'app et le moteur demandaient les droits au même instant, chacun de son côté.
//  Rien n'est gardé : dès que la réponse arrive, la suivante repart au serveur. Une sonnette (`vergessen`) coupe le partage : qui demande après un
//  changement ne reçoit jamais la réponse d'une demande partie avant. Une demande qui porte un signal d'arrêt part seule.
// ============================================================
const text = (u, o) => { try { return `${String((o && o.method) || 'GET').toUpperCase()} ${u} ${(o && o.body) || ''} ${JSON.stringify([...new Headers((o && o.headers) || {})].filter(([k]) => k !== 'x-client-info').sort())}` } catch { return null } }
export function gemeinsam(hole) {
  const unterwegs = new Map()
  const rufe = (u, o) => {
    if (typeof u !== 'string' || (o && (o.signal || (o.body != null && typeof o.body !== 'string')))) return hole(u, o)
    const k = text(u, o); if (k == null) return hole(u, o)
    let e = unterwegs.get(k); if (e) e.n++
    else {
      const neu = { n: 1, p: null }, weg = () => { if (unterwegs.get(k) === neu) unterwegs.delete(k) }; e = neu; unterwegs.set(k, e)
      // seul, l'appelant reçoit la réponse telle quelle ; à plusieurs, chacun la sienne
      e.p = Promise.resolve().then(() => hole(u, o)).then(async (r) => { weg(); return neu.n < 2 ? { r } : { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] } }, (x) => { weg(); throw x })
    }
    return e.p.then((a) => a.r || new Response([204, 205, 304].includes(a.status) ? null : a.text, { status: a.status, statusText: a.statusText, headers: a.headers }))
  }
  rufe.vergessen = () => unterwegs.clear()
  return rufe
}
