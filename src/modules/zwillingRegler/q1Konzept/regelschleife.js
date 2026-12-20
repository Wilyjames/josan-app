// ============================================================
//  HF2 · Q1 chantier ③ #3 (13.12.2026) — LE RÉGULATEUR AGIT À PARTIR DE L'ÉCART, JUSQU'À CE QU'IL DISPARAISSE
//  (clé zwilling:q1_konzept_1213 ; AUS : rien de ce fichier n'est lu). Pur, sauf schleifeLesen/schleifeSchreiben.
//   · L'écart : celui du goulot, mesuré (ketteMitSollEngpass : engpass, engpassLuecke — jamais une estimation).
//   · Le levier : parmi les options des exceptions, celle dont l'effet aide le goulot le plus (#48, wirkungGewicht) ;
//     sinon (#10) le levier du ch. 11 du profil qui tient le maillon, ouvert dans la vue du maillon.
//   · Lancé : la personne l'ouvre (« Hebel starten ») — le Zwilling ne fait rien seul, le niveau d'autonomie le dit.
//   · Remesuré : à chaque lecture du Leitstand. Écart plus petit → « wirkt » ; écart nul → « geschlossen » ;
//     deux mesures (un autre jour) sans recul → « wirkt nicht », le levier suivant est proposé (les leviers essayés ne reviennent pas).
//   · Mémoire : ce poste (localStorage) — le levier lancé et l'écart au départ ; la mesure, elle, vient toujours du serveur.
// ============================================================
export const SCHLEIFE_SPEICHER = "zwilling:q1_regelschleife";
import { GLIEDER } from "../stundenKette.js";
import { HEBEL } from "../leitstand/ziele.js";
import { hebelMitGeste } from "./aktoren.js";
const R1 = (x) => Math.round(x * 10) / 10;
export const MESS_ABSTAND_MS = 20 * 3600 * 1000;   // le même écart relu le lendemain compte comme une nouvelle mesure
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

/** Le meilleur levier pour le maillon `nr` : l'option (hors « Jetzt lösen ») qui l'aide avec le plus grand poids. */
export function besterHebel(aus = [], nr, versucht = []) {
  const weg = new Set(versucht);
  let best = null;
  for (const a of Array.isArray(aus) ? aus : []) {
    for (const o of (a.optionen || []).slice(1)) {
      const w = o.wirkung;
      if (!w || !o.katalog || weg.has(`${a.regel}|${o.text}`)) continue;
      const hilft = w.direkt.includes(nr) || w.quer.some((q) => q.glied === nr && q.art === "hilft");
      if (!hilft) continue;
      if (!best || (o.gewicht || 0) > best.gewicht) best = { regel: a.regel, text: o.text, view: o.view, anker: o.anker || null, katalog: o.katalog, gewicht: o.gewicht || 0 };
    }
  }
  return best || gliedHebel(nr, weg);
}

/** #10 · chaque maillon agit : sans exception qui l'aide, le levier du ch. 11 du profil qui tient le maillon, ouvert dans sa vue. */
export const GLIED_VIEW = Object.freeze({ 1: "projekte", 2: "plan", 3: "unbest", 4: "durchfuehrung", 5: "ln", 6: "lohnmonat", 7: "bilanz" });
export function gliedHebel(nr, weg = new Set()) {
  const g = GLIEDER[nr - 1];
  if (!g || !GLIED_VIEW[nr]) return null;
  for (const x of hebelMitGeste(HEBEL[g.profil] || [])) {
    if (!x.katalog || weg.has(`glied:${nr}|${x.text}`)) continue;
    return { regel: `glied:${nr}`, text: x.text, view: GLIED_VIEW[nr], anker: null, katalog: x.katalog, gewicht: 0, profil: g.profil };
  }
  return null;
}

/**
 * Un pas de la boucle. `vorher` : l'état précédent (ou null) ; `kette` : la chaîne clé AN ; `aus` : les exceptions (#48).
 * @returns { stand: ruhig|vorschlag|laeuft|wirkt|wirkt_nicht|geschlossen|ohne_hebel, glied, luecke, start_luecke, hebel, gestartet, versucht, messungen }
 */
export function schleifeSchritt(vorher, { kette = null, aus = [], jetzt = new Date() } = {}) {
  const t = new Date(jetzt).toISOString();
  const e = kette && Number.isInteger(kette.engpass) ? kette.engpass : null;
  const l = kette ? zahl(kette.engpassLuecke) : null;
  const v = vorher && typeof vorher === "object" ? vorher : null;
  // plus d'écart mesuré : la boucle lancée est fermée ; sinon rien à régler
  if (!e || !(l > 0)) {
    if (v && v.gestartet && v.stand !== "geschlossen") return { ...v, stand: "geschlossen", luecke: 0, messungen: [...(v.messungen || []), { zeit: t, luecke: 0 }], ende: t };
    return v && v.stand === "geschlossen" ? v : { stand: "ruhig", glied: null, luecke: null, hebel: null, gestartet: null, versucht: [], messungen: [] };
  }
  // même goulot, levier lancé : remesurer
  if (v && v.glied === e && v.hebel && v.gestartet) {
    const alt = v.messungen || [];
    const letzte = alt[alt.length - 1];
    const neu = !letzte || letzte.luecke !== R1(l) || Date.parse(t) - Date.parse(letzte.zeit) >= MESS_ABSTAND_MS;   // une nouvelle mesure : un autre écart, ou le même un jour plus tard
    const messungen = neu ? [...alt, { zeit: t, luecke: R1(l) }] : alt;
    const seit = messungen.filter((m) => m.zeit >= v.gestartet);
    if (l < v.start_luecke) return { ...v, stand: "wirkt", luecke: R1(l), messungen };
    if (seit.length >= 3) {   // le départ + deux mesures sans recul
      const versucht = [...(v.versucht || []), `${v.hebel.regel}|${v.hebel.text}`];
      const naechster = besterHebel(aus, e, versucht);
      return { stand: naechster ? "wirkt_nicht" : "ohne_hebel", glied: e, luecke: R1(l), start_luecke: R1(l), hebel: naechster, vorheriger: v.hebel, gestartet: null, versucht, messungen };
    }
    return { ...v, stand: "laeuft", luecke: R1(l), messungen };
  }
  // même goulot, levier proposé mais pas lancé : garder la proposition (avec les leviers déjà essayés)
  const versucht = v && v.glied === e ? (v.versucht || []) : [];
  const hebel = besterHebel(aus, e, versucht);
  return { stand: hebel ? (v && v.glied === e && v.stand === "wirkt_nicht" ? "wirkt_nicht" : "vorschlag") : "ohne_hebel", glied: e, luecke: R1(l), start_luecke: R1(l), hebel,
    vorheriger: v && v.glied === e ? v.vorheriger || null : null, gestartet: null, versucht, messungen: [{ zeit: t, luecke: R1(l) }] };
}

/** La personne lance le levier : l'écart au départ est celui de maintenant. */
export function schleifeStarten(s, jetzt = new Date()) {
  if (!s || !s.hebel) return s;
  const t = new Date(jetzt).toISOString();
  return { ...s, stand: "laeuft", gestartet: t, start_luecke: s.luecke, messungen: [...(s.messungen || []).filter((m) => m.zeit < t), { zeit: t, luecke: s.luecke }] };
}

export function schleifeLesen() {
  try { const x = JSON.parse(localStorage.getItem(SCHLEIFE_SPEICHER) || "null"); return x && typeof x === "object" ? x : null; } catch { return null; }
}
export function schleifeSchreiben(s) {
  try { localStorage.setItem(SCHLEIFE_SPEICHER, JSON.stringify(s)); } catch { /* poste sans mémoire : la boucle repart de la mesure */ }
}
