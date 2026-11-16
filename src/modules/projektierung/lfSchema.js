// ============================================================
//  PROJEKTIERUNG · LE SCHÉMA DE LA LF-SIGNALISIERUNG (calcul pur)
//
//  Même doctrine que `schema.js` : ce fichier ne dessine rien, il rend des
//  positions dans un cadre donné. `blattLfPlan.js` les trace dans le PDF,
//  `components/LfBereich.jsx` en SVG : un seul calcul pour les deux.
//
//  Ce que le schéma montre, À L'ÉCHELLE des km :
//    · une ligne par voie, son nom à gauche (hors de l'échelle) ;
//    · chaque Langsamfahrstelle en trait épais, avec sa vitesse ;
//    · chaque signal à son km, du côté où il se pose : le dessin est une
//      vue en plan, le côté DROIT d'un train qui roule vers la droite est
//      donc EN BAS (Signalbuch, Ril 301.0002 Abschn. 2 Abs. 3 c) : « rechts
//      und links sind im Sinne der Fahrtrichtung zu verstehen ») ;
//    · chaque aimant contre la voie, du côté de la file de droite du sens
//      de marche (Ril 483.0101 Abschn. 4 Abs. 2) ;
//    · un axe gradué en km.
//
//  Rien ne repose sur la couleur seule : chaque signal porte son signe
//  (Kennziffer, « A », « E ») et le tableau de la feuille redit tout.
// ============================================================
import { kmText } from "./schema.js";

/** Largeur de la colonne des noms de voie. */
const NAMEN_BREITE = 62;
/** Écart sous lequel deux étiquettes de km se chevauchent, en points. */
const ETIKETT_BREITE = 40;
/** Écart sous lequel deux symboles se chevauchent : le second s'écarte de la voie. */
const SYMBOL_BREITE = 22;

const KURZ = Object.freeze({ gm1000: "1000", gue1000: "1000", gue2000: "2000", gm500: "500" });
/** Ce qu'un aimant porte dans le dessin : sa fréquence. */
const magnetKurz = (art) => KURZ[art] || (/(500|1000|2000)/.exec(String(art)) || [])[1] || "GM";

export const kennzifferText = (kz) => (kz == null ? "" : String(kz).replace(".", ","));

/** Les voies d'un plan, dans l'ordre de lecture. */
export function lfGleise(plan) {
  const namen = [];
  for (const s of (plan && plan.stellen) || []) if (!s.fehler && !namen.includes(s.gleis ?? "")) namen.push(s.gleis ?? "");
  return namen.sort((a, b) => String(a).localeCompare(String(b), "de", { numeric: true }));
}

/**
 * @param {object} plan     ce que rend lfPlanen()
 * @param {{x:number,y:number,w:number,h:number}} rahmen  cadre, y vers le BAS
 * @param {{gleise?:string[], absteigend?:boolean}} optionen
 *   gleise : les voies de CETTE page ; absteigend : les km décroissent vers la droite
 * @returns positions prêtes à tracer, ou {fehler}
 */
export function lfSchema(plan, rahmen, optionen = {}) {
  if (!plan || typeof plan.kmMin !== "number" || typeof plan.kmMax !== "number") return { fehler: "km_fehlt" };
  const gleise = optionen.gleise || lfGleise(plan);
  if (!gleise.length) return { fehler: "km_fehlt" };
  const spanne = Math.max(plan.kmMax - plan.kmMin, 0.05);
  const rand = spanne * 0.04;
  const kmA = plan.kmMin - rand;
  const kmB = plan.kmMax + rand;
  const x0 = rahmen.x + NAMEN_BREITE;
  const x1 = rahmen.x + rahmen.w - 12;
  const xVonKm = (km) => (optionen.absteigend ? x1 - ((km - kmA) / (kmB - kmA)) * (x1 - x0) : x0 + ((km - kmA) / (kmB - kmA)) * (x1 - x0));

  const achseY = rahmen.y + rahmen.h - 16;
  const oben = rahmen.y + 4;
  const unten = achseY - 8;
  const hoehe = (unten - oben) / gleise.length;
  const yVon = (gleis) => oben + hoehe * (gleise.indexOf(gleis ?? "") + 0.5);
  const dabei = (gleis) => gleise.includes(gleis ?? "");
  // Un à trois rangs de symboles de chaque côté, selon la place de la voie.
  const schritt = 15;
  const ebenen = Math.max(1, Math.min(3, Math.floor((hoehe / 2 - 20) / schritt) + 1));

  const bahnen = gleise.map((name) => ({ name, y: yVon(name), x0: x0 - 6, x1: x1 + 6, nameX: rahmen.x + 3, nameBreite: NAMEN_BREITE - 10 }));

  // Les zones : le tronçon saisi en trait épais, un allongement à part.
  const zonen = [];
  for (const s of plan.stellen) {
    if (s.fehler || !dabei(s.gleis)) continue;
    const v = [...new Set(s.richtungen.map((r) => r.vKmh))];
    const xa = xVonKm(s.kmVon);
    const xb = xVonKm(s.kmBis);
    zonen.push({ stelle: s.index, gleis: s.gleis ?? "", y: yVon(s.gleis), x0: Math.min(xa, xb), x1: Math.max(xa, xb), text: `${v.join(" / ")} km/h`, verlaengert: false });
    for (const r of s.richtungen) {
      if (!(r.verlaengertM > 0)) continue;
      const xc = xVonKm(r.beginnKm);
      const xd = xVonKm(r.richtung === "steigend" ? s.kmVon : s.kmBis);
      zonen.push({ stelle: s.index, gleis: s.gleis ?? "", y: yVon(s.gleis), x0: Math.min(xc, xd), x1: Math.max(xc, xd), text: "", verlaengert: true });
    }
  }

  // Le côté du dessin : en bas = à droite d'un train qui roule vers la droite.
  const nachRechts = (richtung) => (richtung === "steigend") !== (optionen.absteigend === true);
  const istUnten = (richtung, seite) => (nachRechts(richtung) ? seite === "rechts" : seite !== "rechts");

  // Les signaux, écartés de la voie quand ils se chevaucheraient.
  const roh = plan.signale.filter((x) => dabei(x.gleis) && typeof x.km === "number")
    .map((x) => ({ ...x, x: xVonKm(x.km), unten: istUnten(x.richtung, x.seite) }));
  const letzte = new Map();
  const signale = [...roh].sort((a, b) => a.x - b.x).map((sig) => {
    const k = `${sig.gleis ?? ""}|${sig.unten}`;
    const belegt = letzte.get(k) || [];
    let ebene = 0;
    while (ebene < ebenen - 1 && belegt[ebene] != null && sig.x - belegt[ebene] < SYMBOL_BREITE) ebene += 1;
    belegt[ebene] = sig.x;
    letzte.set(k, belegt);
    const yGleis = yVon(sig.gleis);
    const abstand = 13 + ebene * schritt;
    return {
      signal: sig.signal, richtung: sig.richtung, seite: sig.seite, stelle: sig.stelle, km: sig.km, unten: sig.unten,
      x: sig.x, y: yGleis + (sig.unten ? abstand : -abstand), yGleis,
      form: sig.signal === "lf1" ? "dreieck" : "rechteck", farbe: sig.signal === "lf3" ? "weiss" : "gelb",
      zeichen: sig.signal === "lf2" ? "A" : sig.signal === "lf3" ? "E" : kennzifferText(sig.kennziffer),
      nachRechts: nachRechts(sig.richtung), ohneLichter: sig.signal === "lf1" && !sig.lichter, richtungspfeil: sig.richtungspfeil,
    };
  });

  const magnete = plan.magnete.filter((m) => dabei(m.gleis) && typeof m.km === "number").map((m) => {
    const u = istUnten(m.richtung, "rechts");
    const yGleis = yVon(m.gleis);
    return { art: m.art, kurz: magnetKurz(m.art), richtung: m.richtung, km: m.km, stelle: m.stelle, unten: u, x: xVonKm(m.km), y: yGleis + (u ? 4 : -4), yGleis };
  });

  // L'axe : une marque par km de signal ou de zone ; une étiquette quand la place y est.
  const kmListe = [...new Set([
    ...signale.map((x) => x.km), ...magnete.map((x) => x.km),
    ...plan.stellen.filter((s) => !s.fehler && dabei(s.gleis)).flatMap((s) => [s.kmVon, s.kmBis]),
  ])].map((km) => ({ km, x: xVonKm(km) })).sort((a, b) => a.x - b.x);
  let letztes = -Infinity;
  const marken = kmListe.map((m) => {
    const zeigen = m.x - letztes >= ETIKETT_BREITE;
    if (zeigen) letztes = m.x;
    return { km: m.km, x: m.x, label: zeigen ? kmText(m.km) : "" };
  });

  return {
    achse: { x0, x1, y: achseY, kmLinks: optionen.absteigend ? kmB : kmA, kmRechts: optionen.absteigend ? kmA : kmB },
    meterJePunkt: ((kmB - kmA) * 1000) / (x1 - x0),
    bahnen, zonen, signale, magnete, marken,
  };
}
