// ============================================================
//  HOTFIX 15.12 (REPRISE, audit des chiffres) — clé client `hotfix:chiffres_einsatz_1215`.
//  Fiche : docs/schalter/hotfix-chiffres-einsatz-1215.md. Rapport : audit des chiffres « einsatz » du 15.12.
//  La propriétaire : « rassure-toi que tous les chiffres sont justes dans toute l'app concernant le jumeau numérique ».
//  Zone : ce que le Zwilling affiche dans Disposition / Wochenplan. Mesuré sur les données réelles du 15.12 (lecture
//  seule) ; chaque correction garde la MÊME source, seuls la valeur, le libellé et la cohérence changent :
//   ① la bande dit « Prognose: KW 51 fehlen 56 » (manque brut, sans unité) quand la carte dit « 0 Schichttage ohne
//     Person » et « alle 156 Schichttage besetzbar » : la bande compte désormais comme la carte (le manque SÛR), avec
//     l'unité, et dit à part ce qui n'est « noch nicht sicher » ; « Wochen mit Lücke » = la tuile « Wochen mit Lücken » ;
//     l'horizon = les semaines vraiment planifiées (« die nächsten 4 Wochen » quand une seule est planifiée : faux) ;
//   ② carte Abdeckung : la ligne compacte, l'en-tête du détail, la tuile et la ligne KW disent la même chose (56 von
//     156 Schichttagen noch nicht sicher ; 0 Schichttage ohne mögliche Person — le plan a des cases sans nom, la tuile
//     ne les compte pas) ; « Gebraucht » dit sa période (« ab Di 15.12. » pour la semaine en cours) ;
//   ③ carte Ablauf : « 1 Schritt offen » (et non « 1 Schritte offen ») ; « Std. » au lieu de « h » dans le détail ;
//     « Warum? » de la carte Abdeckung : chaque personne-jour une fois par motif (lib/hotfixAbdeckung1214.js) ;
//   ④ bande : « Stunden im Spiel » compte chaque Schicht UNE fois (plusieurs Kästen d'un même chantier le même jour
//     comptaient trois fois les mêmes heures) et dit sa base (« für 37 von 47 Punkten ») ;
//   ⑤ « Plan noch nicht gesendet (6) » : 0 personne n'est sans plan, 6 ont un plan changé depuis l'envoi — la pastille
//     dit la semaine, l'unité et la différence ;
//   ⑥ « 17/35 Leute bestätigt · … h » (App.jsx) : NON corrigé ici — App.jsx est gelé par le banc einsatz_ruhig ; signalé ;
//   ⑦ « Was wäre wenn? » : « Std. » pour les heures ;
//   ⑧ « Rechnung fehlt » de la bande : mesurée sur la semaine EN COURS (Berlin), plus sur la semaine ouverte à l'écran —
//     sinon chaque appareil publie la semaine qu'il regarde et la bande de tous compte 47 au lieu de 36.
//  Logique PURE (aucune lecture, aucune écriture, jamais d'exception). AUS (clé absente, « aus », autre valeur, carte
//  illisible) : chaque fonction rend son entrée telle quelle — l'app d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_CHIFFRES_EINSATZ_SCHALTER = "hotfix:chiffres_einsatz_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function chiffresEinsatzAn() {
  try { return schalterAn(HF_CHIFFRES_EINSATZ_SCHALTER) === true; } catch { return false; }
}

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const pad = (n) => String(n).padStart(2, "0");
const kwText = (w) => `KW ${pad(w.kw)}`;
const zahl = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const sicherVon = (w) => (Number.isFinite(w.defizitSicher) ? w.defizitSicher : Math.max(0, zahl(w.defizit) - zahl(w.unsicher)));
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const utc = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)) : null; };

/** Le jour de Berlin (« AAAA-MM-JJ ») d'un instant ; "" si illisible. */
export function berlinHeute(jetzt = new Date()) {
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(jetzt)); } catch { return ""; }
}
/** { kw, isoJahr } d'un jour ISO (année ISO = celle du jeudi). */
export function isoWoche(iso) {
  const d = utc(iso);
  if (!d) return null;
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const j = new Date(Date.UTC(d.getUTCFullYear(), 0, 4, 12));
  return { kw: 1 + Math.round(((d - j) / 86400000 - 3 + ((j.getUTCDay() + 6) % 7)) / 7), isoJahr: d.getUTCFullYear() };
}
/** « ab Di 15.12. » si la semaine `w` est celle de `heute` (le besoin ne compte que les jours restants) ; sinon "". */
export function abHeute(w, heute) {
  const h = isoWoche(heute);
  if (!w || !h || Number(w.kw) !== h.kw || (w.isoJahr && Number(w.isoJahr) !== h.isoJahr)) return "";
  const d = utc(heute);
  if (d.getUTCDay() === 1) return "";   // un lundi : la semaine entière est comptée
  return `ab ${TAGE[d.getUTCDay()]} ${heute.slice(8, 10)}.${heute.slice(5, 7)}.`;
}

// ------------------------------------------------------------------------------------------------
//  ① la prévision de la bande (art « abdeckung »)
// ------------------------------------------------------------------------------------------------
/** La phrase de la bande pour la Abdeckung, comptée comme la carte ; `null` : laisser la phrase d'aujourd'hui. */
export function prognoseAbdeckung(a, { teil = "", heute = berlinHeute() } = {}) {
  if (!a || !Array.isArray(a.wochen)) return null;
  const wochen = a.wochen;
  if (!wochen.length) return null;
  const luecke = wochen.filter((w) => sicherVon(w) > 0);
  const unsicher = wochen.filter((w) => sicherVon(w) === 0 && zahl(w.defizit) > 0);
  const fn = (liste) => { const f = (liste || []).slice(0, 2).map((x) => x.funktion).filter(Boolean); return f.length ? ` (${f.join(", ")})` : ""; };
  const ab = (w) => { const t = abHeute(w, heute); return t ? ` ${t}` : ""; };
  if (luecke.length) {
    const w = luecke[0];
    const s = sicherVon(w);
    return { ton: "gefahr", text: `Prognose: ${kwText(w)}${ab(w)}: ${plural(s, "Schichttag", "Schichttage")} noch nicht besetzt${fn(w.funktionenSicher)}${luecke.length > 1 ? ` · ${plural(luecke.length, "Woche", "Wochen")} mit Lücken` : ""}${teil}` };
  }
  if (unsicher.length) {
    const w = unsicher[0];
    return { ton: "warn", text: `Prognose: ${kwText(w)}${ab(w)}: keine sichere Lücke — ${zahl(w.defizit)} von ${plural(zahl(w.bedarf), "Schichttag", "Schichttagen")} noch nicht sicher besetzt${fn(w.funktionen)}${unsicher.length > 1 ? ` · ${plural(unsicher.length, "Woche", "Wochen")} noch nicht sicher` : ""}${teil}` };
  }
  return { ton: a.stand === "teilweise" ? "warn" : "ok", text: `Prognose: ${wochen.length === 1 ? `die geplante Woche (${kwText(wochen[0])}) ist gedeckt` : `die ${wochen.length} geplanten Wochen sind gedeckt`}${teil}` };
}

// --- le dépôt de la carte du Wochenplan : la bande du même écran lit le même calcul, pas celui d'une autre visite ---
let PLAN_ABD = null;
const HOERER = new Set();
const abdruck = (a) => { try { return JSON.stringify((a.wochen || []).map((w) => [w.kw, w.isoJahr, w.bedarf, w.defizit, sicherVon(w), w.unsicher])) + a.stand + (a.grund || ""); } catch { return ""; } };
/** La carte « Abdeckung » vient d'être calculée (clé AN seulement). */
export function planAbdeckungMelden(a, am = Date.now()) {
  if (!chiffresEinsatzAn() || !a || !Array.isArray(a.wochen)) return;
  const neu = abdruck(a);
  if (PLAN_ABD && PLAN_ABD.abdruck === neu) return;
  PLAN_ABD = Object.freeze({ a, am, abdruck: neu });
  const melden = () => { for (const f of [...HOERER]) { try { f(); } catch { /* rien */ } } };
  try { queueMicrotask(melden); } catch { melden(); }
}
export const planAbdeckungLetzte = () => PLAN_ABD;
export function planAbdeckungAbonnieren(f) { HOERER.add(f); return () => { HOERER.delete(f); }; }
export function _planAbdeckungZuruecksetzen() { PLAN_ABD = null; }

// ------------------------------------------------------------------------------------------------
//  ② la carte « Abdeckung » (après abdeckungBefund et, si allumée, abdeckungRuhig)
// ------------------------------------------------------------------------------------------------
/** Le Befund d'aujourd'hui → le même, ses chiffres et ses libellés accordés (clé AUS : tel quel). */
export function abdeckungChiffres(befund, { abdeckung = null, heute: tag = null } = {}, { heute = (typeof tag === "string" && tag) || berlinHeute() } = {}) {
  if (!chiffresEinsatzAn() || !befund || typeof befund !== "object") return befund;
  try {
    planAbdeckungMelden(abdeckung);
    const wochen = abdeckung && Array.isArray(abdeckung.wochen) ? abdeckung.wochen : [];
    if (befund.ruhig || !wochen.length) return befund;
    const offen = wochen.filter((w) => sicherVon(w) > 0);
    const nur = wochen.filter((w) => sicherVon(w) === 0 && zahl(w.defizit) > 0);
    const unsicherSumme = wochen.reduce((s, w) => s + zahl(w.unsicher), 0);
    const zahlen = (befund.zahlen || []).map((z) => (z && z.anker === "zwilling.plan-abdeckung-luecken" ? { ...z, text: z.n === 1 ? "Schichttag ohne mögliche Person" : "Schichttage ohne mögliche Person" } : z));
    let titel = befund.titel;
    if (!offen.length && nur.length) {
      const nicht = nur.reduce((s, w) => s + zahl(w.defizit), 0), bedarf = nur.reduce((s, w) => s + zahl(w.bedarf), 0);
      titel = `${nur.map(kwText).join(", ")}: ${nicht} von ${plural(bedarf, "Schichttag", "Schichttagen")} noch nicht sicher besetzt — ${plural(unsicherSumme, "Personen-Tag", "Personen-Tage")} offen`;
    }
    const zeilen = (befund.zeilen || []).map((z) => {
      const w = wochen.find((x) => `${x.isoJahr || ""}-${x.kw}` === z.key);
      if (!w) return z;
      const ab = abHeute(w, heute);
      const wer = ab && /^Gebraucht: /.test(String(z.wer || "")) ? `${z.wer} (${ab})` : z.wer;
      const grund = sicherVon(w) === 0 && zahl(w.defizit) > 0 && /^nicht sicher besetzt: /.test(String(z.grund || ""))
        ? `${zahl(w.defizit)} von ${plural(zahl(w.bedarf), "Schichttag", "Schichttagen")} nicht sicher besetzt: ${String(z.grund).replace(/^nicht sicher besetzt: /, "")}` : z.grund;
      return { ...z, wer, grund };
    });
    const k = befund.kurz1215;
    let kurz1215 = k;
    if (k && typeof k === "object" && !offen.length) {
      const w = nur.length === 1 ? nur[0] : wochen.length === 1 ? wochen[0] : null;
      if (w) {
        const ab = abHeute(w, heute);
        const vorne = `${kwText(w)}${ab ? ` (${ab})` : ""}: `;
        const kern = zahl(w.defizit) > 0
          ? `${plural(zahl(w.bedarf), "Schichttag", "Schichttage")} besetzbar, ${zahl(w.defizit)} davon noch nicht sicher`
          : `${w.bedarf === 1 ? "der 1 Schichttag" : `alle ${w.bedarf} Schichttage`} besetzbar`;
        const rest = String(k.satz || "").replace(/^KW \d+: (alle \d+ Schichttage|der 1 Schichttag) besetzbar/, "");
        kurz1215 = { ...k, satz: `${vorne}${kern}${rest}` };
      }
    }
    return { ...befund, titel, zahlen, zeilen, ...(kurz1215 ? { kurz1215 } : {}) };
  } catch { return befund; }
}

// ------------------------------------------------------------------------------------------------
//  ③ la carte « Ablauf »
// ------------------------------------------------------------------------------------------------
export function ablaufChiffres(befund) {
  if (!chiffresEinsatzAn() || !befund || typeof befund !== "object" || !Array.isArray(befund.zahlen)) return befund;
  try {
    return { ...befund, zahlen: befund.zahlen.map((z) => (z && z.text === "Schritte offen" && z.n === 1 ? { ...z, text: "Schritt offen" } : z)),
      ...(Array.isArray(befund.zeilen) ? { zeilen: befund.zeilen.map(stdTief) } : {}) };
  } catch { return befund; }
}

/** L'unité des heures dans un texte : « 24 h » → « 24 Std. » (le nombre et l'espace insécable gardés). */
export function stdStatt(s) {
  return typeof s === "string" ? s.replace(/(\d)([\u00a0 ])h(?![\p{L}\d])/gu, "$1$2Std.") : s;
}
function stdTief(x) {
  if (typeof x === "string") return stdStatt(x);
  if (Array.isArray(x)) return x.map(stdTief);
  if (x && typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype) {
    const o = {}; for (const [k, v] of Object.entries(x)) o[k] = typeof v === "function" ? v : stdTief(v); return o;
  }
  return x;
}

// ------------------------------------------------------------------------------------------------
//  ④ les heures en jeu de la bande : chaque Schicht une fois, et la base
// ------------------------------------------------------------------------------------------------
/**
 * `faelle` : les faits annotés (imSpiel) ; `schichtenVon(e)` : les Schichten du plan que le fait touche (le même lecteur
 * que imSpiel). → { stunden, mit, von } : la somme des heures des Schichten DISTINCTES (plus les heures qu'un fait porte
 * lui-même), le nombre de faits dont les heures sont connues, le nombre de faits mesurés. null : rien de connu.
 */
export function stundenEinmal(faelle, schichtenVon) {
  const liste = (Array.isArray(faelle) ? faelle : []).filter((e) => e && !e.nichtGemessen);
  const gesehen = new Set();
  let summe = 0, mit = 0;
  for (const e of liste) {
    const im = e.imSpiel;
    if (!im || !Number.isFinite(Number(im.h))) continue;
    mit++;
    if (im.quelle === "fakt") { summe += Number(im.h); continue; }
    let t = [];
    try { t = typeof schichtenVon === "function" ? schichtenVon(e) || [] : []; } catch { t = []; }
    if (!t.length) { summe += Number(im.h); continue; }
    for (const s of t) { const id = String(s && s.id); if (gesehen.has(id)) continue; gesehen.add(id); summe += Number(s.stunden) || 0; }
  }
  if (!mit) return null;
  return { stunden: Math.round(summe * 10) / 10, mit, von: liste.length };
}
/** Le pied de la tuile « Stunden im Spiel » : la base, seulement si des faits n'ont pas d'heures connues. */
export const stundenBasisText = (b) => (b && b.von > b.mit ? `für ${b.mit} von ${b.von} Punkten` : "");

// ------------------------------------------------------------------------------------------------
//  ⑤ ⑥ ⑦ les libellés du Wochenplan
// ------------------------------------------------------------------------------------------------
/** « Plan KW 51 noch nicht gesendet (2 Personen) » / « Plan KW 51: Änderung an 6 Personen noch nicht gesendet ». */
export function nichtGesendetText(lage, kw) {
  const offen = lage && Array.isArray(lage.offen) ? lage.offen.length : 0;
  const alt = lage && Array.isArray(lage.veraltet) ? lage.veraltet.length : 0;
  const w = kw ? ` KW ${pad(kw)}` : "";
  if (!offen && alt) return `Plan${w}: Änderung an ${plural(alt, "Person", "Personen")} noch nicht gesendet`;
  if (offen && alt) return `Plan${w} noch nicht gesendet (${plural(offen, "Person", "Personen")}, dazu Änderung an ${alt})`;
  return `Plan${w} noch nicht gesendet (${plural(offen, "Person", "Personen")})`;
}
/** L'unité des heures du tableau « Was wäre wenn? ». */
export const STD = "Std.";

// ------------------------------------------------------------------------------------------------
//  ⑧ la semaine de « Rechnung fehlt » : celle d'aujourd'hui (Berlin), pas celle ouverte à l'écran
// ------------------------------------------------------------------------------------------------
/** AUS : `week` (la semaine ouverte, comme aujourd'hui). AN : la semaine du plan qui contient l'instant `jetzt` (jour de
 *  Berlin, `weekIndexForDate` de l'app, injecté), ou null si elle n'est pas dans le plan lu. */
export function rechnungWoche(week, weeks, weekIndexForDate, jetzt = new Date()) {
  if (!chiffresEinsatzAn()) return week;
  try {
    const liste = Array.isArray(weeks) ? weeks : [];
    const i = typeof weekIndexForDate === "function" ? weekIndexForDate({ weeks: liste }, jetzt) : -1;
    return i >= 0 ? liste[i] || null : null;
  } catch { return null; }
}
