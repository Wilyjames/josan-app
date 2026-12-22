// EINSTELLEN EINFACH 1222 — choisir et ordonner (pur).
/** Les réglages d'un lieu : le choix du catalogue s'il en a un (rang, conseil, « kat. », « proj. »), sinon le nôtre. */
export const ortWahl = (porten, ort, hoechstens = 3) => (porten.fuer ? porten.fuer(ort, hoechstens) : fuerOrt(porten.katalog(), ort, hoechstens));
/** Les réglages d'un lieu : ceux qu'on peut toucher d'abord, puis le rang du catalogue. */
export function fuerOrt(katalog, ort, hoechstens = 3) {
  const l = ((katalog && katalog.regler) || []).filter((r) => (r.orte || []).includes(ort))
    .sort((a, b) => (b.darf.ja && !b.fest) - (a.darf.ja && !a.fest) || (a.rang ?? 999) - (b.rang ?? 999));
  return { zuerst: l.slice(0, hoechstens), mehr: l.slice(hoechstens) };
}
/** Les buts, par heures à gagner ; ce qui n'est pas lu vient à la fin, jamais comme un 0. */
export const zieleOrdnen = (ziele) => [...(ziele || [])].sort((a, b) => (b.abstandStunden ?? -1) - (a.abstandStunden ?? -1));

/** Ce que gagnent les réglages choisis. Exact pour la combinaison calculée ; sinon le plus fort seul (« mindestens »), car les effets se recouvrent. */
export function zusammenStunden(wege, entwurf, gleich) {
  if (!wege) return null;
  const an = wege.wege.filter((x) => Object.prototype.hasOwnProperty.call(entwurf, x.regler.id));
  if (!an.length) return null;
  const b = wege.beste;
  if (b && b.stunden != null && b.schritte.length === an.length && b.schritte.every((s) => gleich(entwurf[s.reglerId], s.wert))) return { stunden: b.stunden, genau: true };
  const h = an.filter((x) => gleich(entwurf[x.regler.id], x.wert) && x.stunden != null).map((x) => x.stunden);
  return h.length ? { stunden: Math.max(...h), genau: an.length === 1 } : null;
}
