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
const last = (z) => (z.engpass && !(z.abstandStunden > 0) ? 0.05 : z.abstandStunden ?? -1);
export const zieleOrdnen = (ziele) => [...(ziele || [])].sort((a, b) => last(b) - last(a));

const LEITUNG = ["chefin", "master"], DINGE = { "bed.unterkunft": "unterkunft", "bed.material": "material", "bed.fahrzeug": "fahrzeug" };
/**
 * Ce qu'on a le droit de dire d'un but. Une condition sans cas ouvert n'est PAS « erreicht » : la liste ne contient que les cas de CE
 * profil, et un manque compté ailleurs (« Was hängt woran? » : plus de personnes que de lits) n'est pas un cas.
 */
export function zieleWahr(ziele, { profil = null, geteilt = null } = {}) {
  return (ziele || []).map((z) => {
    if (!String(z.ort).startsWith("bed.") || z.nichtGelesen || z.abstandStunden > 0) return z;
    const k = (geteilt || []).filter((x) => x.konflikt && x.art === DINGE[z.ort]);
    if (k.length) return { ...z, engpass: { text: k[0].text, mehr: k.length - 1 } };
    if (!LEITUNG.includes(profil) && z.profil !== profil) return { ...z, abstandStunden: null, nichtGelesen: `Diese Fälle sieht nur: ${z.profilText || "das zuständige Profil"}.` };
    return { ...z, ohneFall: true };
  });
}
/** Un but en un mot, et pourquoi. art : fehlt | knapp | erreicht | ohne | nicht. */
export function zielStand(z) {
  if (z.engpass) return { art: "knapp", wort: "es fehlt etwas", grund: `${z.engpass.text}${z.engpass.mehr ? ` Und ${z.engpass.mehr} weitere.` : ""}` };
  if (z.abstandStunden == null) { const g = String(z.nichtGelesen || ""); return { art: "nicht", wort: "nicht gelesen", grund: /^(noch|gemeldet)/.test(g) ? `${g.charAt(0).toUpperCase()}${g.slice(1)}.` : /[.!]$/.test(g) ? g : g ? `Es fehlt: ${g}.` : "" }; }
  if (z.abstandStunden > 0) return { art: "fehlt", wort: "", grund: "" };
  return z.ohneFall ? { art: "ohne", wort: "kein offener Fall", grund: "" } : { art: "erreicht", wort: "erreicht", grund: "" };
}
/** Trois chemins d'abord : ceux qui ont une valeur conseillée, puis ceux que la fiche de ce lieu montre d'abord (la même règle partout). */
export function wegeVorn(wege, zuerst = [], n = 3) {
  const rat = wege.filter((w) => w.wert != null).slice(0, n), ids = zuerst.map((r) => r.id);
  const hier = ids.map((id) => wege.find((w) => w.regler.id === id)).filter((w) => w && !rat.includes(w)), rest = wege.filter((w) => !rat.includes(w) && !hier.includes(w));
  return [...rat, ...hier, ...rest].slice(0, n);
}

/**
 * Ce que disent ensemble les réglages choisis, en une phrase ; null si rien ne se compte. Les heures d'une Frist ne sont pas gagnées :
 * elles sont remarquées plus tôt, sur quatre semaines. La même Schicht peut compter deux fois : à plusieurs, seulement « mindestens ».
 */
export function zusammenSatz(wege, entwurf, gleich, stundenText) {
  const h = ((wege && wege.wege) || []).filter((x) => x.stunden > 0 && Object.prototype.hasOwnProperty.call(entwurf, x.regler.id) && gleich(entwurf[x.regler.id], x.wert)).map((x) => x.stunden);
  return h.length ? `${h.length > 1 ? "Mindestens " : ""}${stundenText(Math.max(...h))} in vier Wochen früher bemerkt` : null;
}
