// ============================================================
//  V2 · L0 · messung.js (R-A, 16.12.2026) — UNITÉS, SOURCES, FENÊTRES, ÉTATS DE LECTURE.
//  Concept ch. 06.1-06.4, 13.3, 13.5, 17.1 L0 ; recette R27, R54, R55.
//  · Une valeur porte son unité. Deux unités différentes ne s'additionnent jamais (Std., Stück, Pauschale, €…).
//  · Une valeur absente est « nicht gemessen », jamais 0. Un zéro mesuré reste un zéro.
//  · Une source a un état de lecture ; pour un Verdikt (kern), tout ce qui n'est pas « gelesen » vaut « nicht gelesen ».
//  · Une fenêtre est explicite : von, bis (jours ISO, bis exclu), fuseau Europe/Berlin.
//  · Dénominateur nul : « ohne Bezug » si l'absence de besoin est établie, sinon « nicht gemessen ».
//  Clé : concept:v2_l0_1216, livrée AUS (rien dans l'app n'importe ce module).
//  PUR : importe seulement le kern.
// ============================================================
import { istIsoTag, ZEITZONE } from "../kern/zeit.js";

export const L0_SCHLUESSEL = "concept:v2_l0_1216";

export const ARTEN = Object.freeze(["gemessen", "geschaetzt", "prognose", "simuliert", "nicht_gemessen"]);
export const LESE_ZUSTAENDE = Object.freeze(["gelesen", "teilweise", "nicht gelesen", "veraltet", "widerspruch", "nicht erlaubt"]);
export const NICHT_GEMESSEN = "nicht gemessen";
export const NICHT_GELESEN = "nicht gelesen";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const R2 = (x) => Math.round(x * 100) / 100;
const zahlDe = (x, st = 1) => (st === 2 ? R2(x) : R1(x)).toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: st });

/**
 * Une mesure. `wert` null/undefined/NaN → art « nicht_gemessen » (et wert null), quelle que soit l'art demandée.
 * @param o { wert, einheit, art?, quelle?, fenster? }
 */
export function messwert({ wert = null, einheit, art = "gemessen", quelle = null, fenster = null } = {}) {
  if (!txt(einheit)) throw new TypeError("Messwert: Einheit fehlt");
  if (!ARTEN.includes(art)) throw new TypeError(`Messwert: Art unbekannt (${art})`);
  const n = wert == null || wert === "" ? NaN : Number(wert);
  const da = Number.isFinite(n);
  return Object.freeze({ wert: da ? n : null, einheit: txt(einheit), art: da ? art : "nicht_gemessen", quelle: quelle == null ? null : txt(quelle), fenster });
}

/** Le texte d'une mesure : « 7,5 Std. », « ≈ 7,5 Std. » (estimé), « nicht gemessen ». */
export function messText(m) {
  if (!m || m.art === "nicht_gemessen" || m.wert == null) return NICHT_GEMESSEN;
  const st = m.einheit === "€" ? 2 : 1;
  return `${m.art === "geschaetzt" ? "≈ " : ""}${zahlDe(m.wert, st)} ${m.einheit}`;
}

/**
 * Somme de mesures de MÊME unité. Les absentes ne valent pas 0 : elles sont comptées à part.
 * → { zustand: "vollstaendig" | "teilweise" | "nicht_gemessen" | "nicht_vergleichbar", einheit, summe, bekannt, fehlen, nullen, text }
 *   · « teilweise » : sous-total des valeurs connues, `fehlen` valeurs manquantes (R54 « Gesamtkosten offen · 7 Beträge fehlen ») ;
 *   · « nicht_vergleichbar » : unités différentes, aucune somme.
 */
export function summe(werte = []) {
  const l = (Array.isArray(werte) ? werte : []).filter(Boolean);
  const einheiten = [...new Set(l.map((m) => m.einheit))];
  if (einheiten.length > 1) return { zustand: "nicht_vergleichbar", einheit: null, summe: null, bekannt: 0, fehlen: 0, nullen: 0, text: `Nicht addierbar: ${einheiten.join(", ")}` };
  const einheit = einheiten[0] || null;
  const bekannt = l.filter((m) => m.art !== "nicht_gemessen" && m.wert != null);
  const fehlen = l.length - bekannt.length;
  const nullen = bekannt.filter((m) => m.wert === 0).length;
  if (!bekannt.length) return { zustand: "nicht_gemessen", einheit, summe: null, bekannt: 0, fehlen, nullen: 0, text: fehlen ? `${NICHT_GEMESSEN} · ${fehlen} ${fehlen === 1 ? "Wert fehlt" : "Werte fehlen"}` : NICHT_GEMESSEN };
  const s = bekannt.reduce((a, m) => a + m.wert, 0);
  const st = einheit === "€" ? 2 : 1;
  const geschaetzt = bekannt.some((m) => m.art !== "gemessen");
  const basis = `${geschaetzt ? "≈ " : ""}${zahlDe(s, st)} ${einheit}`;
  if (!fehlen) return { zustand: "vollstaendig", einheit, summe: st === 2 ? R2(s) : R1(s), bekannt: bekannt.length, fehlen: 0, nullen, text: basis };
  return { zustand: "teilweise", einheit, summe: st === 2 ? R2(s) : R1(s), bekannt: bekannt.length, fehlen, nullen,
    text: `Gesamt offen · ${fehlen} ${fehlen === 1 ? "Wert fehlt" : "Werte fehlen"} · bekannt: ${basis}` };
}

/**
 * Un rapport z / n de même unité.
 *  · n absent → « nicht_gemessen » ; n = 0 et `bedarfFestgestellt` → « ohne_bezug » ; n = 0 sinon → « nicht_gemessen » ;
 *  · z absent → « nicht_gemessen » (jamais 0 %).
 */
export function anteil(z, n, { bedarfFestgestellt = false } = {}) {
  if (z && n && z.einheit !== n.einheit) return { zustand: "nicht_vergleichbar", wert: null, text: "Nicht vergleichbar" };
  if (!n || n.wert == null) return { zustand: "nicht_gemessen", wert: null, text: NICHT_GEMESSEN };
  if (n.wert === 0) return bedarfFestgestellt ? { zustand: "ohne_bezug", wert: null, text: "ohne Bezug" } : { zustand: "nicht_gemessen", wert: null, text: NICHT_GEMESSEN };
  if (!z || z.wert == null) return { zustand: "nicht_gemessen", wert: null, text: NICHT_GEMESSEN };
  const w = R1((z.wert / n.wert) * 100);
  return { zustand: "gemessen", wert: w, text: `${zahlDe(w)} %` };
}

/** Une source et son état de lecture. `stand` = moment de lecture (texte, fourni par l'appelant). */
export function quelle(name, zustand = NICHT_GELESEN, { stand = null, umfang = null } = {}) {
  if (!txt(name)) throw new TypeError("Quelle: Name fehlt");
  const z = LESE_ZUSTAENDE.includes(zustand) ? zustand : NICHT_GELESEN;
  return Object.freeze({ name: txt(name), zustand: z, stand, umfang });
}

/** Les sources au format du Verdikt (kern) : { name: "gelesen" | "nicht gelesen" }. */
export function quellenFuerVerdikt(liste = []) {
  const out = {};
  for (const q of Array.isArray(liste) ? liste : []) if (q && txt(q.name)) out[q.name] = q.zustand === "gelesen" ? "gelesen" : NICHT_GELESEN;
  return out;
}

/** Une fenêtre explicite : jours ISO [von, bis), fuseau Berlin. */
export function fenster(von, bis, { name = "" } = {}) {
  if (!istIsoTag(von) || !istIsoTag(bis) || bis <= von) throw new TypeError(`Fenster ungültig: ${von} – ${bis}`);
  return Object.freeze({ von, bis, zeitzone: ZEITZONE, name: txt(name), text: `${deDatum(von)} bis ${deDatum(bis)} (ohne ${deDatum(bis)})` });
}

/** Deux fenêtres sont-elles la même base ? (concept 6.6 « Même périmètre ») */
export const gleicheBasis = (a, b) => !!a && !!b && a.von === b.von && a.bis === b.bis;

function deDatum(iso) { const [j, m, t] = iso.split("-"); return `${t}.${m}.${j}`; }

/**
 * Écarts d'une prévision contre plusieurs « Ist » nommés (concept 13.5, R55) : chaque écart garde son étiquette,
 * ils ne s'additionnent JAMAIS (aucune clé « total » n'est rendue). Une cible absente → « nicht gemessen ».
 * @param prognose messwert
 * @param ziele    [{ name, wert: messwert }]
 */
export function abweichungen(prognose, ziele = []) {
  return (Array.isArray(ziele) ? ziele : []).map(({ name, wert }) => {
    if (!prognose || prognose.wert == null || !wert || wert.wert == null) return { name, zustand: "nicht_gemessen", abweichung: null, text: `${name}: ${NICHT_GEMESSEN}` };
    if (prognose.einheit !== wert.einheit) return { name, zustand: "nicht_vergleichbar", abweichung: null, text: `${name}: nicht vergleichbar` };
    const d = R1(wert.wert - prognose.wert);
    return { name, zustand: "gemessen", abweichung: d, text: `${name}: ${d > 0 ? "+" : d < 0 ? "−" : "±"}${zahlDe(Math.abs(d))} ${wert.einheit}` };
  });
}

/**
 * AUDIT 19 G5 (concept 19.2 « Soll / Ist : chacun avec unité, période et source ») — ce qu'une mesure ne dit pas, sans rien
 * changer à `messwert` (ses objets restent identiques) : [] si période et source sont dites, sinon « Zeitraum » / « Quelle ».
 */
export function messwertLuecken(m) {
  if (!m || typeof m !== "object") return ["Einheit", "Zeitraum", "Quelle"];
  const l = [];
  if (!m.einheit) l.push("Einheit");
  if (m.fenster == null) l.push("Zeitraum");
  if (m.quelle == null || m.quelle === "") l.push("Quelle");
  return l;
}

// ------------------------------------------------------------
//  Concept 19.2 « Soll / Ist : chacun avec unité, période et source » — la ligne affichable d'une mesure (clé fix:v2_messwert_luecken_1220,
//  portée par anschluss/messwertLuecken1220.js ; ici PUR, rien n'est lu). `messwert` garde ses objets (il accepte quelle = null et un
//  fenster absent : c'est l'AFFICHAGE qui doit dire ce qui manque). Une période ou une source absente s'écrit, jamais un blanc ni 0.
// ------------------------------------------------------------
const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
/** La période d'une mesure en « TT.MM.JJJJ – TT.MM.JJJJ » ; absente ou illisible → null. */
export function fensterAnzeige(f) {
  if (!f || typeof f !== "object" || !ISO_TAG.test(txt(f.von)) || !ISO_TAG.test(txt(f.bis))) return null;
  return `${deDatum(txt(f.von))} – ${deDatum(txt(f.bis))}`;
}

/**
 * La ligne d'une mesure avec ses trois bases. rolle = « Soll » | « Ist ».
 * → { rolle, wert (texte), einheit, zeitraum (texte), quelle (texte), luecken: ["Einheit"|"Zeitraum"|"Quelle"], vollstaendig, text }.
 * Période absente ou illisible : « nicht gemessen » ; source absente : « nicht gelesen » ; unité absente : « nicht gemessen ».
 */
export function messwertBezug(rolle, m) {
  const luecken = messwertLuecken(m);
  const zeitraum = m && typeof m === "object" ? fensterAnzeige(m.fenster) : null;
  if (zeitraum == null && !luecken.includes("Zeitraum")) luecken.push("Zeitraum");
  const einheit = m && typeof m === "object" && txt(m.einheit) ? txt(m.einheit) : NICHT_GEMESSEN;
  const quelleText = m && typeof m === "object" && txt(m.quelle) ? txt(m.quelle) : NICHT_GELESEN;
  const wertText = messText(m);
  const wert = wertText === NICHT_GEMESSEN ? `${NICHT_GEMESSEN} (${einheit})` : wertText;
  const z = zeitraum == null ? NICHT_GEMESSEN : zeitraum;
  return { rolle, wert: wertText, einheit, zeitraum: z, quelle: quelleText, luecken, vollstaendig: luecken.length === 0,
    text: `${rolle}: ${wert} · Zeitraum: ${z} · Quelle: ${quelleText}` };
}

/** Soll und Ist, chacun avec sa ligne ; `luecken` = ce qui manque, par rôle (« Ist: Quelle »), [] si tout est dit. */
export function sollIst(soll, ist) {
  const zeilen = [messwertBezug("Soll", soll), messwertBezug("Ist", ist)];
  return { zeilen, luecken: zeilen.flatMap((z) => z.luecken.map((l) => `${z.rolle}: ${l}`)), vollstaendig: zeilen.every((z) => z.vollstaendig) };
}

