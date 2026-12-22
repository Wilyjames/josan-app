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

/**
 * Ce que disent ensemble les réglages choisis, en une phrase ; null si rien ne se compte. Les heures d'une Frist ne sont pas gagnées :
 * elles sont remarquées plus tôt, sur quatre semaines. La même Schicht peut compter deux fois : à plusieurs, seulement « mindestens ».
 */
export function zusammenSatz(wege, entwurf, gleich, stundenText) {
  const h = ((wege && wege.wege) || []).filter((x) => x.stunden > 0 && Object.prototype.hasOwnProperty.call(entwurf, x.regler.id) && gleich(entwurf[x.regler.id], x.wert)).map((x) => x.stunden);
  return h.length ? `${h.length > 1 ? "Mindestens " : ""}${stundenText(Math.max(...h))} in vier Wochen früher bemerkt` : null;
}
