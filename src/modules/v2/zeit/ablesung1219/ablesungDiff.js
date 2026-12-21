// ============================================================
//  V2 · K-RELEVES (compte 3, 19.12.2026) · ablesungDiff.js — L'ÉCART ENTRE DEUX RELEVÉS DATÉS DE LA LAGE, PAR SCHICHT ET PAR
//  VERSION DU PLAN (concept §2.2 l.145 : « 205 h confirmées … 6,5 h entre les relevés mérite une explication par vacation et par
//  version du plan. Elle ne démontre à elle seule ni une prestation supplémentaire ni l'effet d'une relance » ; étude-1 E1-073).
//  Clé concept:v2_ablesung_diff_1219 (AUS ; porte `ablesungVergleich(alt, neu, karte)`, carte read_from passée par l'appelant). Fiche : docs/schalter/concept-v2-ablesung-diff-1219.md.
//
//  Un relevé (Ablesung) = { am: minute epoch, planVersion, schichten: [{ id, baustelle, tag, zeit, geplant, bestaetigt }] } —
//  heures en Std. (nombre), `null` = non lu. Les relevés sont fournis par l'appelant (ce fichier ne lit RIEN : ni woche.js, ni la
//  paie, ni le réseau). Chaque Schicht des deux relevés est rangée :
//   · « bestaetigt » : même Schicht, même plan, seules les heures confirmées ont changé ;
//   · « plan » : les heures planifiées de la Schicht ont changé (autre version du plan) ;
//   · « neu » / « weg » : la Schicht n'existe que dans le relevé récent / ancien (ajout, annulation) ;
//   · « nicht_gelesen » : une valeur manque d'un côté → l'écart de cette Schicht n'est pas compté, il est dit « nicht gelesen ».
//  Totaux : uniquement sur des valeurs lues ; si un total d'un relevé n'est pas lisible → « nicht gelesen », jamais 0.
//  Textes en allemand, heures « Std. » (jamais « h »), dates TT.MM.JJJJ (Europe/Berlin), aucun id technique (« eine Baustelle »).
//  PUR : aucune horloge, aucune importation hors v2/kern (pas même la carte des clés : elle est passée).
// ============================================================
import { berlinTeile } from "../../kern/zeit.js";

export const V2_ABLESUNG_DIFF_1219 = "concept:v2_ablesung_diff_1219";
/** La clé, lue dans la carte read_from passée par l'appelant (v2/zeit n'importe rien hors v2 : banc zeit.test.js). */
export const ablesungDiffAn = (karte) => { try { return !!(karte && karte[V2_ABLESUNG_DIFF_1219] === "an"); } catch { return false; } };

export const ABL_TEXT = Object.freeze({
  NICHT_GELESEN: "nicht gelesen",
  KEIN_BEWEIS: "Der Unterschied allein belegt weder zusätzliche Leistung noch die Wirkung einer Erinnerung.",
  EINE_BAUSTELLE: "eine Baustelle",
  ART: Object.freeze({ bestaetigt: "Bestätigung geändert", plan: "Plan geändert", neu: "Schicht neu im Plan", weg: "Schicht nicht mehr im Plan", nicht_gelesen: "nicht gelesen", gleich: "unverändert" }),
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const TECH_ID = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-|v2-|plan:|bs[_-]?\d)/i;
const ort = (b) => (txt(b) && !TECH_ID.test(txt(b)) ? txt(b) : ABL_TEXT.EINE_BAUSTELLE);
/** Une durée lue (Std.) : nombre fini ≥ 0, sinon null. */
export function stdZahl(v) {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : null;
}
/** « 6,5 Std. » ; null → « nicht gelesen ». `vorzeichen` : « +6,5 Std. » / « −2 Std. ». */
export function std(v, { vorzeichen = false } = {}) {
  if (v == null || !Number.isFinite(v)) return ABL_TEXT.NICHT_GELESEN;
  const a = R1(Math.abs(v));
  const s = `${String(a).replace(".", ",")} Std.`;
  if (!vorzeichen || a === 0) return s;
  return `${v > 0 ? "+" : "−"}${s}`;
}
/** « 14.12.2026, 16:00 » (Berlin). */
export function zeitDe(minute) {
  if (!Number.isInteger(minute)) return ABL_TEXT.NICHT_GELESEN;
  const t = berlinTeile(minute);
  const [j, m, d] = t.tag.split("-");
  return `${d}.${m}.${j}, ${t.uhr}`;
}
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

function summe(liste, feld) {
  if (!Array.isArray(liste)) return null;
  let s = 0;
  for (const x of liste) { const v = stdZahl(x && x[feld]); if (v == null) return null; s += v; }
  return R1(s);
}
const schluessel = (x) => txt(x && x.id) || `${txt(x && x.baustelle).toLowerCase()}|${txt(x && x.tag)}|${txt(x && x.zeit)}`;

/**
 * @param alt  relevé ancien ; @param neu relevé récent (voir en-tête)
 * → { gelesen, von, bis, versionGleich, gesamt: { geplant:{alt,neu,diff}, bestaetigt:{alt,neu,diff}, offen:{alt,neu,diff} },
 *     zeilen: [{ art, ort, tag, zeit, geplant:{…}, bestaetigt:{…}, text }], jeArt: { [art]: { anzahl, bestaetigt } }, saetze: [...] }
 */
export function ablesungDiff(alt, neu) {
  const gelesen = !!(alt && neu && Array.isArray(alt.schichten) && Array.isArray(neu.schichten));
  const von = alt && Number.isInteger(alt.am) ? alt.am : null, bis = neu && Number.isInteger(neu.am) ? neu.am : null;
  const versionGleich = gelesen && txt(alt.planVersion) !== "" && txt(alt.planVersion) === txt(neu.planVersion) ? true
    : gelesen && txt(alt.planVersion) !== "" && txt(neu.planVersion) !== "" ? false : null;
  if (!gelesen) {
    return { gelesen: false, von, bis, versionGleich: null, gesamt: null, zeilen: [], jeArt: {},
      saetze: [`Ablesungen: ${ABL_TEXT.NICHT_GELESEN}`] };
  }
  const paar = (a, b) => ({ alt: a, neu: b, diff: a == null || b == null ? null : R1(b - a) });
  const offen = (l) => { const g = summe(l, "geplant"), b = summe(l, "bestaetigt"); return g == null || b == null ? null : R1(g - b); };
  const gesamt = { geplant: paar(summe(alt.schichten, "geplant"), summe(neu.schichten, "geplant")),
    bestaetigt: paar(summe(alt.schichten, "bestaetigt"), summe(neu.schichten, "bestaetigt")),
    offen: paar(offen(alt.schichten), offen(neu.schichten)) };
  const A = new Map(alt.schichten.filter(Boolean).map((x) => [schluessel(x), x]));
  const N = new Map(neu.schichten.filter(Boolean).map((x) => [schluessel(x), x]));
  const zeilen = [];
  for (const k of [...new Set([...A.keys(), ...N.keys()])]) {
    const a = A.get(k) || null, n = N.get(k) || null, x = n || a;
    const g = paar(a ? stdZahl(a.geplant) : (n ? 0 : null), n ? stdZahl(n.geplant) : 0);
    const b = paar(a ? stdZahl(a.bestaetigt) : (n ? 0 : null), n ? stdZahl(n.bestaetigt) : 0);
    let art;
    if (!a) art = "neu";
    else if (!n) art = "weg";
    else if (g.diff == null || b.diff == null) art = "nicht_gelesen";
    else if (g.diff !== 0) art = "plan";
    else if (b.diff !== 0) art = "bestaetigt";
    else art = "gleich";
    const wo = `${ort(x.baustelle)} · ${tagDe(x.tag)}${txt(x.zeit) ? `, ${txt(x.zeit)}` : ""}`;
    const text = art === "nicht_gelesen" ? `${wo}: ${ABL_TEXT.NICHT_GELESEN}`
      : `${wo}: ${ABL_TEXT.ART[art]} — bestätigt ${std(b.diff, { vorzeichen: true })}${g.diff ? `, geplant ${std(g.diff, { vorzeichen: true })}` : ""}`;
    zeilen.push({ art, ort: ort(x.baustelle), tag: tagDe(x.tag), zeit: txt(x.zeit), geplant: g, bestaetigt: b, text });
  }
  const ORD = ["plan", "neu", "weg", "bestaetigt", "nicht_gelesen", "gleich"];
  zeilen.sort((p, q) => ORD.indexOf(p.art) - ORD.indexOf(q.art) || p.tag.localeCompare(q.tag) || p.ort.localeCompare(q.ort));
  const jeArt = {};
  for (const z of zeilen) {
    const j = jeArt[z.art] || (jeArt[z.art] = { anzahl: 0, bestaetigt: 0 });
    j.anzahl += 1;
    if (z.bestaetigt.diff != null && j.bestaetigt != null) j.bestaetigt = R1(j.bestaetigt + z.bestaetigt.diff);
    if (z.art === "nicht_gelesen") j.bestaetigt = null;
  }
  const kopf = `Zwischen ${zeitDe(von)} und ${zeitDe(bis)}: bestätigt ${std(gesamt.bestaetigt.alt)} → ${std(gesamt.bestaetigt.neu)}`
    + ` (${gesamt.bestaetigt.diff == null ? ABL_TEXT.NICHT_GELESEN : std(gesamt.bestaetigt.diff, { vorzeichen: true })}),`
    + ` offen ${std(gesamt.offen.alt)} → ${std(gesamt.offen.neu)}`;
  const version = versionGleich === true ? "Planversion unverändert." : versionGleich === false ? "Planversion geändert." : `Planversion: ${ABL_TEXT.NICHT_GELESEN}.`;
  const verteilung = ORD.filter((a) => a !== "gleich" && jeArt[a]).map((a) => `${ABL_TEXT.ART[a]}: ${jeArt[a].anzahl} ${jeArt[a].anzahl === 1 ? "Schicht" : "Schichten"}${a === "nicht_gelesen" ? "" : ` (${std(jeArt[a].bestaetigt, { vorzeichen: true })})`}`);
  return { gelesen: true, von, bis, versionGleich, gesamt, zeilen, jeArt,
    saetze: [kopf, version, ...verteilung, ABL_TEXT.KEIN_BEWEIS] };
}

/** La porte : clé AUS (carte absente, sans la clé, valeur ≠ « an ») → null, rien n'est calculé. */
export const ablesungVergleich = (alt, neu, karte) => (ablesungDiffAn(karte) ? ablesungDiff(alt, neu) : null);
