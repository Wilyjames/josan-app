// ============================================================
//  INHABER-AUFTRAG 30.10.2026 (~22:55 Paris), wörtlich :
//  « il doit avoir un système de navigation, de recherche et de filtre …
//  le Ausgabe et le Rückgabe ne se fait pas en pièce détachée mais Baustelle
//  par Baustelle et ça doit être bien visible avec un excellent système de
//  navigation.. pareil pour le Kraftstoff.., dans le module Unterkunft aussi
//  un excellent système de navigation Kalenderwoche par Kalenderwoche »
//
//  LA LOGIQUE DE LA NAVIGATION COMMUNE (Material, Leistungsnachweis,
//  Unterkunft, Kraftstoff). Pure, sans React : la recherche, les filtres, le
//  regroupement, la KW, les nombres et les dates allemands, et l'état gardé
//  par module. Le composant (ModulNavigation.jsx) et le hook
//  (useModulNavigation.js) ne font que la porter à l'écran.
//
//  RIEN N'EST RECOPIÉ : la KW est celle de `isoWeek`/`isoJahr` (calendrier de
//  Berlin, lib/dates.js), le pli de recherche celui de la liste des
//  Mitarbeiter (`suchFalten`, lib/maSuche.js : minuscules, sans accents,
//  ß → ss).
//
//  CE QUE CE MODULE NE FAIT PAS : il ne lit ni n'écrit aucune donnée métier.
//  Il trie et filtre ce que le module lui donne. Le seul stockage est la
//  préférence d'affichage de CET appareil (`app:modulnav:<modul>`), dans un
//  try/catch : refusée, elle retombe sur le standard du module.
// ============================================================
import { isoWeek, isoJahr, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { suchFalten } from "../../lib/maSuche.js";

/** Préfixe de l'état gardé par module (préfixe admis « app: », diagnose/sammler.js). */
export const MERK_PRAEFIX = "app:modulnav:";
const MERK_VERSION = 1;

// ---------------- nombres et dates allemands ----------------
const ZAHL_FMT = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
/** 1234.5 → « 1.234,5 ». Ce qui n'est pas un nombre rend « 0 ». */
export function zahlDe(n) { const x = Number(n); return ZAHL_FMT.format(Number.isFinite(x) ? x : 0); }

/** « 2026-10-30 » ou un instant → « 30.10.2026 » (jour de Berlin). */
export function datumDe(x) {
  const tag = /^\d{4}-\d{2}-\d{2}$/.test(String(x || "")) ? String(x) : berlinTag(x);
  if (!tag) return "";
  const [j, m, t] = tag.split("-");
  return `${t}.${m}.${j}`;
}

/** Einzahl/Mehrzahl : `einheit` est une chaîne ou [einzahl, mehrzahl]. */
export function einheitFuer(n, einheit) {
  if (Array.isArray(einheit)) return Number(n) === 1 ? einheit[0] : (einheit[1] ?? einheit[0]);
  return einheit || "";
}

/** « 12 von 1.200 Buchungen », ou « 3 Buchungen » quand rien n'est filtré. */
export function zaehlerText({ treffer = 0, gesamt, einheit } = {}) {
  const g = gesamt == null ? treffer : gesamt;
  const e = einheitFuer(g, einheit || ["Eintrag", "Einträge"]);
  return (treffer === g ? `${zahlDe(g)} ${e}` : `${zahlDe(treffer)} von ${zahlDe(g)} ${e}`).trim();
}

// ---------------- Kalenderwoche ----------------
/** La KW ISO d'une date (calendrier de Berlin) : { jahr, kw }, ou null. */
export function kwVon(x) {
  if (x == null || x === "") return null;
  const d = x instanceof Date ? x : new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(x)) ? `${x}T12:00:00Z` : x);
  const kw = isoWeek(d), jahr = isoJahr(d);
  return Number.isFinite(kw) && Number.isFinite(jahr) ? { jahr, kw } : null;
}
const istKw = (k) => !!k && Number.isInteger(k.jahr) && Number.isInteger(k.kw) && k.kw >= 1 && (k.kw <= 52 || (k.kw === 53 && isoWeek(new Date(Date.UTC(k.jahr, 11, 28, 12))) === 53));   // revue 11.11 : le 28.12 est toujours dans la dernière KW — la 53 seulement si l'année l'a
/** « 2026-W44 » ↔ { jahr: 2026, kw: 44 }. */
export function kwAus(k) {
  if (istKw(k)) return { jahr: k.jahr, kw: k.kw };
  const m = /^(\d{4})-W(\d{1,2})$/.exec(String(k || ""));
  return m && istKw({ jahr: +m[1], kw: +m[2] }) ? { jahr: +m[1], kw: +m[2] } : null;   // audit 11.11 : la chaîne suit la borne de l'objet (« 2026-W99 » n'est pas une semaine)
}
export function kwSchluessel(k) { const x = kwAus(k); return x ? `${x.jahr}-W${String(x.kw).padStart(2, "0")}` : ""; }
export function kwGleich(a, b) { return kwSchluessel(a) !== "" && kwSchluessel(a) === kwSchluessel(b); }

/** Le lundi d'une KW ISO, « AAAA-MM-JJ » (arithmétique UTC : seule la date compte). */
export function kwMontag(k) {
  const x = kwAus(k);
  if (!x) return "";
  const vier = new Date(Date.UTC(x.jahr, 0, 4));
  vier.setUTCDate(vier.getUTCDate() - ((vier.getUTCDay() + 6) % 7) + (x.kw - 1) * 7);
  return vier.toISOString().slice(0, 10);
}
/** La KW `n` semaines plus loin (n négatif : en arrière), à travers l'an. */
export function kwVerschieben(k, n) {
  const m = kwMontag(k);
  return m ? kwVon(berlinTagPlus(m, 7 * (Number(n) || 0))) : null;
}
/** La date tombe-t-elle dans la KW ? Sans KW choisie : oui. */
export function inKw(x, k) {
  if (!kwAus(k)) return true;
  return kwGleich(kwVon(x), k);
}
/** « KW 44 · 26.10.–01.11.2026 » (l'an une seule fois quand il ne change pas). */
export function kwLabel(k) {
  const x = kwAus(k);
  if (!x) return "";
  const von = kwMontag(x), bis = berlinTagPlus(von, 6);
  const a = datumDe(von), b = datumDe(bis);
  return `KW ${x.kw} · ${von.slice(0, 4) === bis.slice(0, 4) ? a.slice(0, 6) : a}–${b}`;
}

// ---------------- recherche ----------------
/** La valeur d'un champ : nom, chemin « a.b », ou fonction (eintrag) => valeur. */
export function feldWert(eintrag, feld) {
  if (eintrag == null) return undefined;
  if (typeof feld === "function") return feld(eintrag);
  return String(feld).split(".").reduce((o, k) => (o == null ? undefined : o[k]), eintrag);
}
const flach = (v) => (Array.isArray(v) ? v.map(flach).join(" ") : v == null ? "" : String(v));

/** Chaque mot tapé se retrouve quelque part dans les champs (sans casse ni accents). */
export function suchPasst(eintrag, suche, felder = []) {
  const woerter = suchFalten(suche).split(/\s+/).filter(Boolean);
  if (!woerter.length) { const roh = String(suche == null ? "" : suche).trim().toLowerCase(); return !roh || felder.map((f) => flach(feldWert(eintrag, f))).join(" ").toLowerCase().includes(roh); }   // audit 11.11 : emoji / autre alphabet = cherché tel quel, pas « tout passe »
  const heu = suchFalten(felder.map((f) => flach(feldWert(eintrag, f))).join(" "));
  return woerter.every((w) => heu.includes(w));
}

// ---------------- filtres ----------------
const istAktiv = (w) => (Array.isArray(w) ? w.length > 0 : w != null && w !== "");
/** Combien de filtres sont posés. */
export function aktiveFilterZahl(filter = {}) { return Object.values(filter || {}).filter(istAktiv).length; }

/** Le Eintrag passe-t-il tous les filtres ? `pruefer[id]` remplace la comparaison au champ `id`. */
export function filterPasst(eintrag, filter = {}, pruefer = {}) {
  for (const [id, wert] of Object.entries(filter || {})) {
    if (!istAktiv(wert)) continue;
    const p = pruefer && pruefer[id];
    if (typeof p === "function") { if (!p(eintrag, wert)) return false; continue; }
    const feld = typeof p === "string" ? p : id;
    const v = feldWert(eintrag, feld);
    const hat = (w) => (Array.isArray(v) ? v.map(String).includes(String(w)) : String(v ?? "") === String(w));
    if (Array.isArray(wert) ? !wert.some(hat) : !hat(wert)) return false;
  }
  return true;
}

/** Suche + Filter + KW en une passe. `datum` : le champ (ou la fonction) de la date pour la KW. */
export function treffer(liste, zustand = {}, { felder = [], pruefer = {}, datum } = {}) {
  const { suche = "", filter = {}, kw = null } = zustand || {};
  const mitKw = datum != null && kwAus(kw);
  return (Array.isArray(liste) ? liste : []).filter((e) =>
    suchPasst(e, suche, felder) && filterPasst(e, filter, pruefer)
    && (!mitKw || inKw(feldWert(e, datum), kw)));
}

const DE = new Intl.Collator("de-DE", { sensitivity: "base", numeric: true });
/** Les options d'un filtre tirées de la liste : [{ wert, label, anzahl }], triées à l'allemande. */
export function optionenAus(liste, feld, { label, mitLeer = false } = {}) {
  const n = new Map();
  for (const e of Array.isArray(liste) ? liste : []) {
    const v = feldWert(e, feld);
    for (const w of Array.isArray(v) ? v : [v]) {
      const s = w == null ? "" : String(w).trim();
      if (!s && !mitLeer) continue;
      n.set(s, (n.get(s) || 0) + 1);
    }
  }
  return [...n.entries()].map(([wert, anzahl]) => ({ wert, label: label ? label(wert) : wert, anzahl }))
    .sort((a, b) => DE.compare(a.label, b.label));
}

/** Les options d'un filtre, normalisées : chaîne ou objet → { wert, label, anzahl? }. */
export function optionenNorm(optionen = []) {
  return (optionen || []).map((o) => (o && typeof o === "object")
    ? { wert: String(o.wert ?? o.id ?? ""), label: String(o.label ?? o.wert ?? ""), anzahl: o.anzahl }
    : { wert: String(o), label: String(o) });
}

// ---------------- regroupement ----------------
/**
 * Range la liste par clé : [{ schluessel, label, anzahl, eintraege, ohne }].
 * `schluessel` : champ, chemin ou fonction. Les groupes se trient par label
 * (allemand, nombres naturels) ; le groupe sans clé vient en dernier.
 */
export function gruppieren(liste, schluessel, { label, ohne = "Ohne Zuordnung", absteigend = false, sortierung } = {}) {
  const map = new Map();
  for (const e of Array.isArray(liste) ? liste : []) {
    const v = feldWert(e, schluessel);
    const k = v == null ? "" : String(v).trim();
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(e);
  }
  const gruppen = [...map.entries()].map(([k, eintraege]) => ({
    schluessel: k, label: k ? (label ? label(k, eintraege) : k) : ohne,
    anzahl: eintraege.length, eintraege, ohne: !k }));
  const vgl = typeof sortierung === "function" ? sortierung
    : (a, b) => (absteigend ? -1 : 1) * DE.compare(String(a.label), String(b.label));
  return gruppen.sort((a, b) => (a.ohne - b.ohne) || vgl(a, b));
}

// ---------------- état et réducteur ----------------
/** L'état de départ d'un module. `standard.kw === "heute"` : la semaine en cours. */
export function navStart(standard = {}, jetzt = new Date()) {
  const s = standard || {};
  return {
    suche: typeof s.suche === "string" ? s.suche : "",
    filter: s.filter && typeof s.filter === "object" && !Array.isArray(s.filter) ? { ...s.filter } : {},
    gruppe: s.gruppe ?? null,
    kw: s.kw === "heute" ? kwVon(jetzt) : kwAus(s.kw),
    sheetOffen: false,
  };
}

/** Le réducteur de la navigation. Aucune action inconnue ne change l'état. */
export function navReduzieren(z, a = {}) {
  switch (a.typ) {
    case "suche": return { ...z, suche: String(a.wert ?? "") };
    case "filter": {
      const f = { ...z.filter };
      if (a.mehrfach) {
        const alt = Array.isArray(f[a.id]) ? f[a.id] : [];
        const w = String(a.wert);
        f[a.id] = alt.includes(w) ? alt.filter((x) => x !== w) : [...alt, w];
        if (!f[a.id].length) delete f[a.id];
      } else if (istAktiv(a.wert)) f[a.id] = a.wert;
      else delete f[a.id];
      return { ...z, filter: f };
    }
    case "filterLeeren": return { ...z, filter: {} };
    case "gruppe": return { ...z, gruppe: a.wert ?? null };
    case "kw": return { ...z, kw: kwAus(a.wert) };
    case "kwSchritt": return { ...z, kw: kwVerschieben(z.kw || kwVon(new Date()), a.n) };
    case "kwHeute": return { ...z, kw: kwVon(new Date()) };
    case "sheet": return { ...z, sheetOffen: !!a.offen };
    case "zuruecksetzen": return { ...z, suche: "", filter: navStart(a.standard).filter };
    case "laden": return a.zustand && typeof a.zustand === "object" ? a.zustand : z; default: return z;   // revue 11.11 : « laden » = l'état gardé d'un autre module (useModulNavigation, modulId changé)
  }
}

// ---------------- état gardé par module ----------------
const speicherVon = (s) => {
  if (s !== undefined) return s;
  try { return globalThis.localStorage || null; } catch { return null; }
};

/** Relit l'état gardé (filtres, regroupement, KW), sinon le standard. Jamais d'exception. */
export function zustandLesen(modulId, standard = {}, speicher, jetzt = new Date()) {
  const start = navStart(standard, jetzt);
  const s = speicherVon(speicher);
  if (!s || !modulId) return start;
  let roh;
  try { roh = s.getItem(MERK_PRAEFIX + modulId); } catch { return start; }
  if (!roh) return start;
  let g;
  try { g = JSON.parse(roh); } catch { return start; }
  if (!g || typeof g !== "object") return start;
  const filter = g.filter && typeof g.filter === "object" && !Array.isArray(g.filter) ? g.filter : start.filter;
  return {
    ...start,
    filter: { ...filter },
    gruppe: typeof g.gruppe === "string" || g.gruppe === null ? g.gruppe : start.gruppe,
    kw: "kw" in g && !((standard || {}).kw === "heute" && typeof g.am === "string" && g.am !== kwSchluessel(kwVon(jetzt))) ? kwAus(g.kw) : start.kw,   // D1 TRANCHÉ 11.11 : standard « heute » — la KW gardée vaut pour la semaine où on l'a gardée (`am`)
  };
}

/** Garde filtres, regroupement et KW (pas la recherche : un mot oublié cacherait des entrées). */
export function zustandMerken(modulId, z, speicher, jetzt = new Date()) {
  const s = speicherVon(speicher);
  if (!s || !modulId || !z) return false;
  try {
    s.setItem(MERK_PRAEFIX + modulId, JSON.stringify({ v: MERK_VERSION, filter: z.filter || {}, gruppe: z.gruppe ?? null, kw: kwAus(z.kw), am: kwSchluessel(kwVon(jetzt)) }));
    return true;
  } catch { return false; }
}
