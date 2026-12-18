// ============================================================
//  V2 · ZEIT · audit13.js (plan 1217, compte 2, fenêtre C2-AUDIT-13, lot F25, 19.12.2026) — écarts du ch. 13 corrigés.
//  Rapport : docs/plan-1217/audit/AUDIT-13.md. AJOUTS seulement : zeitachse.js (moteur aktiviert) n'est pas modifié ;
//  aucun fichier de l'app n'importe ce fichier → clé concept:v2_zeit_audit13_1219 AUS = app identique à l'octet.
//   13.1 zeitSchnitt : le curseur temporel agit sur la LISTE, les RÉSULTATS et les HYPOTHÈSES visibles (pas seulement sur la
//        bande de référence) : vue passée = ce que Josan savait à cet instant, corrections reçues depuis à part ; vue
//        prospective = ce qui vaut à cet instant, plan publié / Planentwurf / Annahme jamais confondus.
//   13.3 schluesseNachQuellen : la conséquence de l'état d'une source sur chaque conclusion qui en dépend —
//        « veraltet » + condition ferme → ungültig ; « widerspruch » → ausgesetzt ; « nicht gelesen » → wartet ;
//        « teilweise » → begrenzt ; « nicht erlaubt » → wartet, SANS nommer la source protégée.
//   13.4 fehlerJeHorizont : MAE, biais et part évaluable PAR HORIZON (24 Std., 7, 30, 90 Tage), chacun contre la
//        référence simple (dernière semaine comparable) ; horizon sans cas → « nicht gemessen ».
//  Toutes les dates : minutes epoch, affichées en Europe/Berlin (kern/zeit.js). Aucune horloge, aucun réseau, aucune écriture.
//  PUR : importe seulement le kern, l0 et zeitachse.js (lecture).
// ============================================================
import { berlinTeile } from "../kern/zeit.js";
import { NICHT_GEMESSEN } from "../l0/messung.js";
import { HORIZONTE, horizontVon, quelleBewerten, fehlerMasse } from "./zeitachse.js";

export const ZEIT_AUDIT13_SCHLUESSEL = "concept:v2_zeit_audit13_1219";
/** La clé n'est lue que par l'hôte qui la passe (aucun aujourd'hui) : absente ou ≠ "an" → AUS. */
export const zeitAudit13An = (readFrom) => !!readFrom && readFrom[ZEIT_AUDIT13_SCHLUESSEL] === "an";

const txt = (v) => (v == null ? "" : String(v)).trim();
const tagUhr = (minute) => { const t = berlinTeile(minute); const [j, m, d] = t.tag.split("-"); return `${d}.${m}.${j} ${t.uhr}`; };

// ------------------------------------------------------------
//  13.1 · le curseur temporel agit sur la liste, les résultats et les hypothèses
// ------------------------------------------------------------
export const STAND_WORT = Object.freeze({ veroeffentlicht: "veröffentlichter Plan", entwurf: "Planentwurf", annahme: "Annahme" });

/**
 * @param eintraege [{ id, von, bis, eingang?, stand?: "veroeffentlicht"|"entwurf"|"annahme", ersetzt?: id, ergebnis? }]
 *                  von/bis/eingang en minutes ; `ersetzt` = l'id d'une ligne corrigée par celle-ci.
 * @param bezug     l'instant choisi par le curseur ; `jetzt` le présent.
 * @returns { art, bezugText, zeilen[{ id, von, bis, stand, standText, ergebnis }], spaeter[], text }
 *   rückblick : seulement ce qui était REÇU à `bezug` (eingang ≤ bezug), la correction connue alors l'emportant ; les
 *               corrections reçues après sont rendues à part (`spaeter`), jamais fondues ;
 *   jetzt / vorausschau : ce qui vaut à `bezug` (von ≤ bezug < bis), avec son état de plan ; une ligne sans état → Annahme.
 */
export function zeitSchnitt(eintraege = [], bezug, jetzt) {
  if (!Number.isInteger(bezug) || !Number.isInteger(jetzt)) throw new TypeError("Zeitschnitt: Bezug und jetzt nötig");
  const liste = (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && txt(e.id) && Number.isInteger(e.von) && Number.isInteger(e.bis));
  const art = horizontVon(bezug, jetzt) === "vergangen" ? "rueckblick" : bezug === jetzt ? "jetzt" : "vorausschau";
  const gilt = (e) => e.von <= bezug && bezug < e.bis;
  let sichtbar, spaeter = [];
  if (art === "rueckblick") {
    const bekannt = liste.filter((e) => !Number.isInteger(e.eingang) || e.eingang <= bezug);
    const ersetzt = new Set(bekannt.map((e) => txt(e.ersetzt)).filter(Boolean));
    sichtbar = bekannt.filter((e) => !ersetzt.has(txt(e.id)) && gilt(e));
    spaeter = liste.filter((e) => Number.isInteger(e.eingang) && e.eingang > bezug && txt(e.ersetzt))
      .map((e) => ({ id: txt(e.id), ersetzt: txt(e.ersetzt), eingang: e.eingang, text: `Korrektur zu ${txt(e.ersetzt)} · eingegangen ${tagUhr(e.eingang)}` }));
  } else sichtbar = liste.filter(gilt);
  const zeilen = sichtbar.sort((a, b) => a.von - b.von || txt(a.id).localeCompare(txt(b.id))).map((e) => {
    const stand = e.stand in STAND_WORT ? e.stand : "annahme";
    return { id: txt(e.id), von: e.von, bis: e.bis, stand, standText: STAND_WORT[stand], ergebnis: e.ergebnis == null ? NICHT_GEMESSEN : e.ergebnis };
  });
  const wort = { rueckblick: "Rückblick", jetzt: "Aktueller Stand", vorausschau: "Vorausschau" }[art];
  return { art, bezugText: `${wort} · Bezugszeit ${tagUhr(bezug)} (Europe/Berlin)`, zeilen, spaeter,
    text: `${zeilen.length} Zeilen zur Bezugszeit${spaeter.length ? ` · ${spaeter.length} spätere Korrekturen getrennt` : ""}` };
}

// ------------------------------------------------------------
//  13.3 · la conséquence de l'état d'une source sur les conclusions
// ------------------------------------------------------------
/** Ordre de gravité : la pire conséquence l'emporte. */
export const FOLGE = Object.freeze(["gilt", "begrenzt", "wartet", "ausgesetzt", "ungueltig"]);
const FOLGE_WORT = Object.freeze({ gilt: "gilt", begrenzt: "gilt nur für den gelesenen Teil", wartet: "wartet", ausgesetzt: "ausgesetzt", ungueltig: "ungültig" });

/**
 * @param schluesse [{ id, text, braucht: [{ quelle, fest?: bool }] }]  `fest` = condition ferme de la décision
 * @param quellen   [q] comme zeitachse.quelleBewerten (avec `name`) ; une source absente = « nicht gelesen »
 * @returns [{ id, folge, text, gruende[] }]
 */
export function schluesseNachQuellen(schluesse = [], quellen = [], jetzt) {
  const zustand = new Map((Array.isArray(quellen) ? quellen : []).map((q) => [txt(q && q.name), quelleBewerten(q, jetzt).zustand]));
  return (Array.isArray(schluesse) ? schluesse : []).map((s) => {
    let folge = "gilt"; const gruende = []; let geschuetzt = false;
    const hoch = (f) => { if (FOLGE.indexOf(f) > FOLGE.indexOf(folge)) folge = f; };
    for (const b of (s && s.braucht) || []) {
      const name = txt(b && b.quelle), z = zustand.get(name) || "nicht gelesen";
      if (z === "nicht erlaubt") { hoch("wartet"); geschuetzt = true; }
      else if (z === "veraltet") { if (b.fest) { hoch("ungueltig"); gruende.push(`${name} veraltet (feste Bedingung)`); } else gruende.push(`${name} veraltet (nur Geschichte)`); }
      else if (z === "widerspruch") { hoch("ausgesetzt"); gruende.push(`${name} widersprüchlich: Abgleich nötig`); }
      else if (z === "nicht gelesen") { hoch("wartet"); gruende.push(`${name} nicht gelesen`); }
      else if (z === "teilweise") { hoch("begrenzt"); gruende.push(`${name} teilweise gelesen`); }
    }
    if (geschuetzt) gruende.push("nicht alle Quellen für dieses Profil lesbar");
    return { id: txt(s && s.id), folge, gruende,
      text: folge === "gilt" && !gruende.length ? txt(s && s.text) : `${txt(s && s.text)} · ${FOLGE_WORT[folge]}${gruende.length ? ` (${gruende.join("; ")})` : ""}` };
  });
}

// ------------------------------------------------------------
//  13.4 · mesures d'erreur par horizon
// ------------------------------------------------------------
const HZ_WORT = Object.freeze({ "24h": "24 Std.", "7t": "7 Tage", "30t": "30 Tage", "90t": "90 Tage", jenseits: "über 90 Tage" });

/**
 * @param faelle [{ ausgegeben, faellig, prognose, ist, referenz, grund? }] — l'horizon est celui de la prévision
 *               (faellig − ausgegeben), lu sur zeitachse.HORIZONTE.
 * @returns [{ horizont, name, ...fehlerMasse, text }] dans l'ordre des horizons ; sans cas → « nicht gemessen ».
 */
export function fehlerJeHorizont(faelle = []) {
  const keys = HORIZONTE.filter((h) => h.key !== "vergangen" && h.key !== "jetzt").map((h) => h.key).concat("jenseits");
  const gruppen = new Map(keys.map((k) => [k, []]));
  for (const f of Array.isArray(faelle) ? faelle : []) {
    if (!f || !Number.isInteger(f.ausgegeben) || !Number.isInteger(f.faellig)) continue;
    let k = horizontVon(f.faellig, f.ausgegeben);
    if (k === "jetzt" || k === "vergangen") k = "24h";
    gruppen.get(k).push(f);
  }
  return keys.map((k) => {
    const g = gruppen.get(k);
    if (!g.length) return { horizont: k, name: HZ_WORT[k], auswertbar: 0, ausgegeben: 0, mae: null, bias: null, referenzMae: null, ausgeschlossen: [], text: `${HZ_WORT[k]}: ${NICHT_GEMESSEN}` };
    const m = fehlerMasse(g);
    const ref = m.referenzMae == null ? "Referenz nicht gemessen" : `Referenz ${String(m.referenzMae).replace(".", ",")} Std.`;
    return { horizont: k, name: HZ_WORT[k], ...m, text: `${HZ_WORT[k]}: ${m.text}${m.auswertbar ? ` · ${ref}` : ""}` };
  });
}
