// ============================================================
//  REPRISE K7/13 (15.12.2026) — clé client `hotfix:pruefen_statt_verlust_1215`. Fiche :
//  docs/schalter/hotfix-pruefen-statt-verlust-1215.md.
//  Correction 13 (concept V2 ch. 18, R51) : 280,5 Std. planifiées, 211,5 Std. confirmées, l'exécution estimée à zéro et
//  deux maillons sans mesure — la Lage disait « Von 280,5 Std. beauftragt erreichen 280,5 Std. das Ende der Kette nicht »,
//  « 0 % bis zum Ende der Kette », « − 69 Std. », « − 211,5 Std. », « Verlust », « Verloren ». Une heure pas encore
//  confirmée, ou dont la suite n'est qu'estimée, n'est pas une heure perdue : elle est À VÉRIFIER.
//  Sous la clé (« an ») — AFFICHAGE SEUL, aucun calcul de la chaîne ne change (ketteRechnen, leitstandRechnen intouchés) :
//   · le héros : « 69 Std. zu prüfen » = beauftragt − le dernier maillon MESURÉ (ni estimé, ni absent) ; sa base et sa
//     semaine : « 211,5 von 280,5 Std. bestätigt (75,4 %) · KW 51 » ; la suite dite telle qu'elle est (« geschätzt »,
//     « nicht gemessen ») ; « Nichts davon gilt als endgültig verloren. » ;
//   · « zu prüfen » ne nomme QUE cette grandeur (le héros et la tuile « Stunden zu prüfen ») — E7 du registre Z ;
//   · chaque passage : « 69 Std. weniger », une suite estimée « ≈ 211,5 Std. weniger · geschätzt » ; le goulot sous son
//     Soll : « 107,2 Std. unter dem Soll von „Durchgeführt“ » ; le Gewicht : « 107,2 Std. weniger von „Geplant“ bis
//     „Durchgeführt“ » — chaque nombre dit sa base en mots ;
//   · les mots « Verlust », « Verloren » de la Lage deviennent « weniger » ; le signe « − » d'une perte tombe ;
//   · les tuiles du MODÈLE (leitstandRechnen › kacheln, lues aussi par le registre Z, Z-MON-04) : « Stunden zu prüfen »,
//     et « Hier hängt es gerade » avec sa base (au lieu de « Lücke der Woche » et « 69 Std. unter Soll »).
//  Formes et couleurs : celles d'aujourd'hui. AUS (absente, « aus », autre valeur, carte illisible) : les mots d'aujourd'hui,
//  à l'octet. Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { kwText } from "./hotfixLesbar1215.js";

export const HF_PRUEFEN_SCHALTER = "hotfix:pruefen_statt_verlust_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function pruefenAn() {
  try { return schalterAn(HF_PRUEFEN_SCHALTER) === true; } catch { return false; }
}

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const R1 = (x) => Math.round((Number(x) || 0) * 10) / 10;
const zahl = (x) => NF.format(R1(x));
const std = (x) => `${zahl(x)} Std.`;

/** Le participe de chaque maillon (n° 2 à 7) : « 211,5 von 280,5 Std. bestätigt ». */
export const PARTIZIP = Object.freeze({ 2: "geplant", 3: "bestätigt", 4: "durchgeführt", 5: "nachgewiesen", 6: "freigegeben", 7: "in der Bilanz" });

/** Les mots d'aujourd'hui → clé AN. Un mot absent de la liste reste le même. */
//  « zu prüfen » ne nomme qu'UNE grandeur à l'écran (E7 du registre Z) : les heures pas encore arrivées au dernier maillon
//  mesuré (héros, tuile). Ce qu'un passage perd par rapport au maillon d'avant se dit « weniger » ; l'écart au Soll
//  « unter dem Soll von „…“ ». Chaque nombre dit sa base en mots.
const WOERTER = Object.freeze({
  "Verlust je Projekt": "Weniger je Projekt",
  "Verlust je Profil": "Weniger je Profil",
  "Verlust je Ursache": "Weniger je Ursache",
  "Kein Verlust an diesem Glied.": "Hier kommen alle Stunden an.",
  "Kein Glied verliert Stunden.": "Nichts zu prüfen.",
  "Verlust": "weniger",
  "Verloren": "Weniger als im Schritt davor",
  "Verlorene Schichten": "Schichten mit weniger Stunden",
  "ohne Verlust": "alle angekommen",
  "− ": null,
});

/** Le mot d'aujourd'hui ; clé AN, son équivalent (« − » d'une perte : rien). */
export function pw(t) {
  if (!pruefenAn()) return t;
  return Object.prototype.hasOwnProperty.call(WOERTER, t) ? WOERTER[t] : t;
}

/**
 * Ce qu'un passage a de moins que le maillon d'avant, jamais dit perdu : « 69 Std. weniger », estimé « ≈ 211,5 Std.
 * weniger · geschätzt » ; `vorher` (le maillon d'avant) : la base en mots, « 69 Std. weniger als „Geplant“ ».
 */
export function verlustText(g, fmt = std, vorher = null) {
  try {
    if (!g || !(g.verlust > 0)) return "alle angekommen";
    return `${g.geschaetzt ? "≈ " : ""}${fmt(g.verlust)} weniger${vorher && vorher.label ? ` als „${vorher.label}“` : ""}${g.geschaetzt ? " · geschätzt" : ""}`;
  } catch { return ""; }
}

/** L'écart au Soll du goulot, sa base en mots : « 107,2 Std. unter dem Soll von „Durchgeführt“ ». */
export function unterSollText(stunden, label, fmt = std) {
  try { return `${fmt(stunden)} unter dem Soll von „${label}“`; } catch { return ""; }
}

/**
 * Le pied d'un profil dans « Gewicht der Profile », clé AN : ses heures en moins, de quel maillon à quel maillon
 * (« 107,2 Std. weniger von „Geplant“ bis „Durchgeführt“ »), l'estimation dite.
 */
export function gewichtText(p, kette, fmt = std) {
  try {
    const gl = kette && Array.isArray(kette.glieder) ? kette.glieder : [];
    const nrs = Array.isArray(p.glieder) ? p.glieder.filter((n) => n > 1) : [];
    const von = nrs.length ? gl[Math.min(...nrs) - 2] : null, bis = nrs.length ? gl[Math.max(...nrs) - 1] : null;
    return `${fmt(p.verlust_h)} weniger${von && bis ? ` von „${von.label}“ bis „${bis.label}“` : ""}${p.geschaetzt ? " (geschätzt)" : ""}`;
  } catch { return ""; }
}

/** Le pied d'un passage (maillon n° 2 à 7) : ce qu'il a de moins, puis ce qui n'est pas encore saisi. */
export function passageText(g, fmt = std) {
  try {
    if (!g || !g.gemessen) return "";
    const offen = g.offen > 0 ? g.offen : 0;
    const teile = g.verlust > 0 || !offen ? [verlustText(g, fmt)] : [];
    if (offen) teile.push(`${fmt(offen)} offen`);
    return teile.join(" · ");
  } catch { return ""; }
}

/** Le pied d'un maillon tel que gliedAnzeige le rend (`oa`), clé AN : le même, dit à vérifier. AUS : `oa` tel quel. */
export function mitPruefen(oa, g, fmt = std) {
  return pruefenAn() && oa && g && g.nr > 1 ? { ...oa, fuss: passageText(g, fmt) } : oa;
}

const liste = (gl) => gl.map((g) => `„${g.label}“`).join(", ");

/**
 * Le héros du Leitstand, clé AN. `kette` : leitstandRechnen(...).kette ; `kw` : « KW 51 » (déjà écrit).
 * → { zuPruefen, bewiesen, basis, satz, text, zahl, zahlText, fuss } ; rien de mesuré après « Beauftragt » : null
 * (le héros d'aujourd'hui).
 */
export function heldPruefen(kette, { kw = "" } = {}) {
  try {
    const gl = kette && Array.isArray(kette.glieder) ? kette.glieder.filter(Boolean) : null;
    const basis = gl && gl[0] && gl[0].gemessen ? Number(gl[0].wirksam) : null;
    if (!(basis > 0)) return null;
    const sicher = gl.filter((g) => g.nr > 1 && g.gemessen && !g.geschaetzt);
    const L = sicher.length ? sicher[sicher.length - 1] : null;
    if (!L) return null;
    const offen = L.offen > 0 ? L.offen : 0;
    const bewiesen = R1(offen ? (typeof L.ist === "number" ? L.ist : Math.max(0, (L.wirksam || 0) - offen)) : (L.wirksam || 0));
    const zuPruefen = R1(Math.max(0, basis - bewiesen));
    const danach = gl.filter((g) => g.nr > L.nr);
    if (!(zuPruefen > 0) && !danach.length) return null;   // toute la chaîne mesurée, rien à vérifier : le héros d'aujourd'hui
    const anteil = Math.max(0, Math.min(1, bewiesen / basis));
    const pct = `${NF.format(Math.round(anteil * 1000) / 10)} %`;
    const partizip = PARTIZIP[L.nr] || "";
    const geschaetzt = danach.filter((g) => g.gemessen && g.geschaetzt), ungemessen = danach.filter((g) => !g.gemessen);
    const fuss = [`${zahl(bewiesen)} von ${std(basis)} ${partizip}`, kw].filter(Boolean).join(" · ");
    const nachher = [geschaetzt.length ? `${liste(geschaetzt)} geschätzt` : "", ungemessen.length ? `${liste(ungemessen)} noch ohne Stunden` : ""].filter(Boolean).join("; ");
    const text = [
      `${zahl(bewiesen)} von ${std(basis)} ${partizip} (${pct})${kw ? ` · ${kw}` : ""}.`,
      offen ? `${std(offen)} noch nicht erfasst.` : "",
      nachher ? `Danach: ${nachher}.` : "",
      zuPruefen > 0 || geschaetzt.length ? "Nichts davon gilt als endgültig verloren." : "",
    ].filter(Boolean).join(" ");
    return {
      zuPruefen, bewiesen, basis, anteil,
      satz: zuPruefen > 0 ? `${std(zuPruefen)} zu prüfen.` : `Bis „${L.label}“ nichts zu prüfen.`,
      text, zahl: pct, zahlText: partizip, fuss,
    };
  } catch { return null; }
}

/**
 * Les tuiles du Leitstand (zustandKacheln), clé AN, avec le héros `ph` : « Lücke der Woche » (la chaîne entière, estimée
 * comprise) devient « Stunden zu prüfen » (le chiffre du héros, sa base, sa semaine) ; « Hier hängt es gerade » dit sa
 * base : « 107,2 Std. unter dem Soll von „Durchgeführt“ » ou « 69 Std. weniger als „Geplant“ » (E7 : un seul « zu prüfen »).
 */
export function pruefenKacheln(kacheln, ph, kette = null) {
  try {
    if (!Array.isArray(kacheln) || !ph) return kacheln;
    return kacheln.map((k) => (k && k.key === "luecke" && k.wert != null
      ? { ...k, titel: "Stunden zu prüfen", wert: ph.zuPruefen, einheit: "h", ton: ph.zuPruefen > 0 ? "gefahr" : "ok", unter: ph.fuss, pruefen: true }
      : k && k.key === "engpass" && typeof k.unter === "string" ? { ...k, unter: engpassUnter(k, kette) } : k));
  } catch { return kacheln; }
}

/** Le pied de « Hier hängt es gerade », sa base en mots : sous le Soll du goulot, ou en moins que le maillon d'avant. */
function engpassUnter(k, kette) {
  const gl = kette && Array.isArray(kette.glieder) ? kette.glieder : [];
  const i = gl.findIndex((g) => g && g.label === k.wert);
  const vorher = i > 0 ? gl[i - 1] : null;
  return k.unter.replace(/ Std\. unter Soll$/, ` Std. unter dem Soll von „${k.wert}“`).replace(/ Std\. verloren$/, ` Std. weniger${vorher ? ` als „${vorher.label}“` : ""}`);
}

/**
 * Le modèle du Leitstand (leitstandRechnen, modell.js), clé AN : ses tuiles dites « zu prüfen », avec la base et la KW de
 * sa fenêtre (`fenster.montag`). AUS : les tuiles telles quelles (le même tableau).
 */
export function pruefenKachelnModell(kacheln, kette, fenster = null) {
  try {
    if (!pruefenAn()) return kacheln;
    return pruefenKacheln(kacheln, heldPruefen(kette, { kw: kwText(fenster && fenster.montag ? fenster.montag : null) }), kette);
  } catch { return kacheln; }
}
