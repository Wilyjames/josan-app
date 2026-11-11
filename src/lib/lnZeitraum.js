// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — LE LN-ZEITRAUM, RÉGLÉ PAR BAUSTELLE.
//
//  Demande du propriétaire (résumée) : un chantier de 7 jours ne doit pas
//  donner 7 LN vorbereitet, 7 Checklisten ou 7 Kontrollen. Le regroupement se
//  règle AU PRÉALABLE, Baustelle par Baustelle : jour, Baustelle entière,
//  semaine, 2 semaines, mois, 2 mois, ou une période libre (du … au …).
//  Tankbeleg, LN et Rechnungsnummer doivent pouvoir s'affecter sur TOUT le
//  Leistungszeitraum, même long (plusieurs semaines ou mois, changement de
//  mois ou d'année).
//
//  CE MODULE EST PUR : ni lecture, ni écriture, ni horloge.
//    · le réglage vit dans les Stammdaten (`stammdaten.lnZeitraeume`, clé =
//      nom normé de la Baustelle, comme `baustellenAdr`) : aucune migration ;
//    · ABSENT = « standard » = EXACTEMENT le comportement d'avant (un seul
//      Leistungszeitraum pour la grappe, chaîne standard) : `lnZeitraumPerioden`
//      rend alors `null` et l'appelant garde son chemin d'hier ;
//    · un réglage posé découpe en périodes. Chaque période porte
//      `art: "gewaehlt"` (zeitraumKette.js) : elle a SA chaîne de documents,
//      nommée par ses deux jours, et ne remplace jamais la pièce d'une autre
//      période. Les bornes sont celles du CALENDRIER (semaine ISO, mois) ou du
//      bloc ancré au premier jour (2 semaines, 2 mois) — elles ne bougent pas
//      quand le plan s'allonge, sinon la chaîne changerait de nom à chaque jour
//      ajouté et l'on retrouverait une pièce par jour.
// ============================================================

import { berlinTag } from "./dates.js";

export const LN_ZEITRAUM = Object.freeze({
  STANDARD: "standard",
  TAG: "tag",
  BAUSTELLE: "baustelle",
  WOCHE: "woche",
  ZWEI_WOCHEN: "zwei_wochen",
  MONAT: "monat",
  ZWEI_MONATE: "zwei_monate",
  FREI: "frei",
});

export const LN_ZEITRAUM_ARTEN = Object.freeze(Object.values(LN_ZEITRAUM));

/** Les libellés de l'écran (allemand, comme le reste de la maison). */
export const LN_ZEITRAUM_LABEL = Object.freeze({
  [LN_ZEITRAUM.STANDARD]: "Standard (wie bisher)",
  [LN_ZEITRAUM.TAG]: "Je Tag",
  [LN_ZEITRAUM.BAUSTELLE]: "Ganze Baustelle",
  [LN_ZEITRAUM.WOCHE]: "Je Woche (KW)",
  [LN_ZEITRAUM.ZWEI_WOCHEN]: "Je 2 Wochen",
  [LN_ZEITRAUM.MONAT]: "Je Monat",
  [LN_ZEITRAUM.ZWEI_MONATE]: "Je 2 Monate",
  [LN_ZEITRAUM.FREI]: "Freier Zeitraum (von … bis …)",
});

/** La clé app_config (read_from) de l'interrupteur « sur commande ». AUS par
 *  défaut : tant que A ne l'allume pas, le Wochenplan fait naître ses pièces
 *  comme aujourd'hui. Fiche : docs/schalter/ln-auf-kommando.md. */
export const SCHALTER_AUF_KOMMANDO = "ln:auf_kommando";
/** L'interrupteur du ménage (archivage logique sur confirmation). AUS par
 *  défaut. Fiche : docs/schalter/ln-menage.md. */
export const SCHALTER_MENAGE = "ln:menage";

const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
const txt = (v) => String(v == null ? "" : v).trim();
const norm = (v) => txt(v).replace(/\s+/g, " ").toLowerCase()
  .normalize("NFD").replace(/[̀-ͯ]/g, "");

/** La clé sous laquelle une Baustelle range son réglage. */
export const lnZeitraumSchluessel = (baustelle) => norm(baustelle);

// ------------------------------------------------------------
//  DATES — en UTC sur des jours AAAA-MM-JJ : aucun fuseau, aucune heure d'été.
// ------------------------------------------------------------
// Un instant (`monday` d'une semaine : « 2026-11-01T23:00:00.000Z » pour le
// lundi 02.11) se lit en jour de BERLIN, jamais par ses dix premiers signes.
const alsTag = (x) => {
  if (x instanceof Date) return Number.isNaN(x.getTime()) ? null : berlinTag(x);
  const s = txt(x);
  if (TAG_RE.test(s)) return s;
  if (s.includes("T")) { const d = new Date(s); return Number.isNaN(d.getTime()) ? null : berlinTag(d); }
  return null;
};
const ms = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const plusTage = (d, n) => iso(ms(d) + n * 86400000);
const tagesAbstand = (a, b) => Math.round((ms(b) - ms(a)) / 86400000);
const wochentag = (d) => (new Date(ms(d)).getUTCDay() + 6) % 7; // 0 = lundi
const montag = (d) => plusTage(d, -wochentag(d));
const monatsAnfang = (d) => `${d.slice(0, 7)}-01`;
const monatPlus = (d, n) => {
  const [y, m] = d.split("-").map(Number);
  const k = y * 12 + (m - 1) + n;
  return `${Math.floor(k / 12)}-${String((k % 12) + 1).padStart(2, "0")}-01`;
};
const monatsEnde = (d) => plusTage(monatPlus(monatsAnfang(d), 1), -1);
const monatsIndex = (d) => { const [y, m] = d.split("-").map(Number); return y * 12 + (m - 1); };

/** Le réglage normalisé : `{ art, von, bis }`. Un réglage inconnu, ou une
 *  période libre incohérente, retombe sur « standard » (jamais une invention). */
export function lnZeitraumNormieren(e) {
  const art = e && LN_ZEITRAUM_ARTEN.includes(txt(e.art)) ? txt(e.art) : LN_ZEITRAUM.STANDARD;
  if (art !== LN_ZEITRAUM.FREI) return { art, von: null, bis: null };
  const von = alsTag(e.von), bis = alsTag(e.bis);
  if (!von || !bis || von > bis) return { art: LN_ZEITRAUM.STANDARD, von: null, bis: null };
  return { art, von, bis };
}

/** Le réglage d'une Baustelle, lu des Stammdaten. Absent = standard. */
export function lnZeitraumEinstellung(stammdaten, baustelle) {
  const k = lnZeitraumSchluessel(baustelle);
  const tab = stammdaten && stammdaten.lnZeitraeume && typeof stammdaten.lnZeitraeume === "object"
    ? stammdaten.lnZeitraeume : null;
  const roh = k && tab ? tab[k] : null;
  return { ...lnZeitraumNormieren(roh), gesetzt: !!roh, am: roh ? roh.am || null : null, wer: roh ? roh.wer || null : null };
}

/** Les Stammdaten avec le réglage de CETTE Baustelle posé (ou retiré quand on
 *  revient à « standard »). Pur : l'hôte écrit par sa porte (mutiereStammdaten). */
export function mitLnZeitraum(stammdaten, baustelle, einstellung, { am = null, wer = null } = {}) {
  const sd = stammdaten && typeof stammdaten === "object" ? stammdaten : {};
  const k = lnZeitraumSchluessel(baustelle);
  if (!k) return sd;
  const tab = { ...(sd.lnZeitraeume && typeof sd.lnZeitraeume === "object" ? sd.lnZeitraeume : {}) };
  const e = lnZeitraumNormieren(einstellung);
  if (e.art === LN_ZEITRAUM.STANDARD) delete tab[k];
  else tab[k] = { art: e.art, ...(e.art === LN_ZEITRAUM.FREI ? { von: e.von, bis: e.bis } : {}), name: txt(baustelle), am, wer };
  return { ...sd, lnZeitraeume: tab };
}

/** Le réglage découpe-t-il ? « standard » et « Baustelle » gardent le chemin
 *  d'hier (un seul Leistungszeitraum, chaîne standard). */
export const lnZeitraumTeilt = (e) => {
  const n = lnZeitraumNormieren(e);
  return n.art !== LN_ZEITRAUM.STANDARD && n.art !== LN_ZEITRAUM.BAUSTELLE;
};

/** Le bloc calendaire d'un jour pour le réglage : `{ von, bis }` (bornes NON
 *  rognées, stables quand le plan s'allonge), ou `null` = hors réglage. */
function blockVon(tag, e, anker) {
  switch (e.art) {
    case LN_ZEITRAUM.TAG: return { von: tag, bis: tag };
    case LN_ZEITRAUM.WOCHE: { const v = montag(tag); return { von: v, bis: plusTage(v, 6) }; }
    case LN_ZEITRAUM.ZWEI_WOCHEN: {
      const a = montag(anker);
      const i = Math.floor(tagesAbstand(a, tag) / 14);
      const v = plusTage(a, i * 14);
      return { von: v, bis: plusTage(v, 13) };
    }
    case LN_ZEITRAUM.MONAT: return { von: monatsAnfang(tag), bis: monatsEnde(tag) };
    case LN_ZEITRAUM.ZWEI_MONATE: {
      const a = monatsIndex(anker);
      const i = Math.floor((monatsIndex(tag) - a) / 2);
      const v = monatPlus(monatsAnfang(anker), i * 2);
      return { von: v, bis: plusTage(monatPlus(v, 2), -1) };
    }
    case LN_ZEITRAUM.FREI: return tag >= e.von && tag <= e.bis ? { von: e.von, bis: e.bis } : null;
    default: return null;
  }
}

/**
 *  LES PÉRIODES D'UNE BAUSTELLE selon son réglage.
 *    tage        les jours (AAAA-MM-JJ ou Date) où la Baustelle a des Einsätze
 *    einstellung le réglage (`lnZeitraumEinstellung`)
 *    basis(von, bis)  fabrique la forme de période de l'appelant
 *                (lnw.js : `lnwPerioden(...)[0]`) — sans import circulaire
 *  Rend `null` pour « standard » et « Baustelle » (l'appelant garde son
 *  chemin), sinon la liste des périodes qui portent AU MOINS un jour, dans
 *  l'ordre du temps. Chaque période a `art: "gewaehlt"` et `lnZeitraum`.
 *  Période libre : la période choisie, plus — si des jours tombent hors
 *  d'elle — UNE période « Rest » sur la chaîne standard, pour qu'aucun jour
 *  ne se perde.
 */
export function lnZeitraumPerioden({ tage = [], einstellung = null, basis = null } = {}) {
  const e = lnZeitraumNormieren(einstellung);
  if (!lnZeitraumTeilt(e)) return null;
  const jours = [...new Set((Array.isArray(tage) ? tage : []).map(alsTag).filter(Boolean))].sort();
  if (!jours.length) return [];
  const anker = jours[0];
  const bloecke = new Map();
  const rest = [];
  for (const t of jours) {
    const b = blockVon(t, e, anker);
    if (!b) { rest.push(t); continue; }
    const k = `${b.von}|${b.bis}`;
    if (!bloecke.has(k)) bloecke.set(k, { ...b, tage: [] });
    bloecke.get(k).tage.push(t);
  }
  const bau = (von, bis, art) => {
    const p = typeof basis === "function" ? (basis(von, bis) || {}) : { von, bis };
    return { ...p, von, bis, art, lnZeitraum: e.art };
  };
  const out = [...bloecke.values()].map((b) => ({ ...bau(b.von, b.bis, "gewaehlt"), einsatzTage: b.tage }));
  if (rest.length) out.push({ ...bau(rest[0], rest[rest.length - 1], "leistungszeitraum"), einsatzTage: rest, rest: true });
  return out.sort((a, b) => a.von.localeCompare(b.von));
}

/** Combien de pièces un réglage donnerait pour ces jours (l'aperçu de l'écran). */
export function lnZeitraumAnzahl(tage, einstellung) {
  const p = lnZeitraumPerioden({ tage, einstellung });
  if (p === null) return (Array.isArray(tage) && tage.some((t) => alsTag(t))) ? 1 : 0;
  return p.length;
}

// ------------------------------------------------------------
//  L'AFFECTATION SUR TOUT LE LEISTUNGSZEITRAUM.
//
//  Les portes d'écriture (Tankbeleg multi-cibles `tankbelegMehrfachZuordnen`,
//  Rechnung `rechnungRepository.zeitraumZuordnen`, box LN
//  `boxManuellZuordnen`) acceptent DÉJÀ des clés de Kasten de n'importe quelle
//  semaine et des bornes ISO de n'importe quel mois ou année. Ce qui bornait
//  l'affectation à UNE semaine, c'était la SÉLECTION : `kaestenImZeitraum(week,
//  vonD, bisD)` et `baustellenImZeitraum(week, vonD, bisD)` prennent des
//  indices de jour 0..6 d'une seule semaine. Ici, la même sélection sur TOUTES
//  les semaines, en jours ISO.
// ------------------------------------------------------------

/**
 *  Les Kästen (`${weekTag}|${bi}`) d'une liste de paires `{ kasten, week }`
 *  (checkliste.js#gruppenKaesten) dont un jour planifié tombe dans
 *  [von, bis] (ISO, bornes comprises), avec les jours couverts :
 *  `[{ key, weekTag, bi, title, tage: [0..6], isoTage: [AAAA-MM-JJ] }]`.
 *  `tagGeplant(day)` dit si une cellule compte (l'appelant passe sa règle).
 */
export function kaestenImLeistungszeitraum(paare, { von, bis } = {}, tagGeplant = (d) => !!(d && txt(d.uhrzeit || d.status || d.anr))) {
  const a = alsTag(von), b = alsTag(bis);
  if (!a || !b || a > b) return [];
  const out = [];
  for (const p of Array.isArray(paare) ? paare : []) {
    const k = p && p.kasten, w = p && p.week;
    if (!k || !w) continue;
    const mo = alsTag(w.monday) || alsTag(k.monday);
    const block = w.blocks && w.blocks[k.bi];
    if (!mo || !block) continue;
    const tage = [], isoTage = [];
    for (let d = 0; d < 7; d++) {
      const t = plusTage(mo, d);
      if (t < a || t > b) continue;
      if (!tagGeplant((block.days || [])[d])) continue;
      tage.push(d); isoTage.push(t);
    }
    if (!tage.length) continue;
    out.push({ key: k.key || `${w.tag}|${k.bi}`, weekTag: w.tag, bi: k.bi,
      title: txt(k.title) || txt((block.titles || []).find(Boolean)), tage, isoTage });
  }
  return out;
}

/** La période (parmi `perioden`) qui couvre un jour ISO, ou `null`. Sert à
 *  dire à quel LN de la période un Tankbeleg du jour 40 appartient. */
export function periodeFuerTag(perioden, tag) {
  const t = alsTag(tag);
  if (!t) return null;
  return (Array.isArray(perioden) ? perioden : []).find((p) => p && p.von <= t && t <= p.bis) || null;
}

/** Les mois touchés par [von, bis] (`["2026-11", "2026-12", "2027-01"]`) — ce
 *  que les verrous de mois des portes demandent ; une période longue en
 *  traverse plusieurs, et chacun est demandé (aucun n'est oublié). */
export function monateDerPeriode(von, bis) {
  const a = alsTag(von), b = alsTag(bis);
  if (!a || !b || a > b) return [];
  const out = [];
  for (let k = monatsIndex(a); k <= monatsIndex(b); k++) out.push(`${Math.floor(k / 12)}-${String((k % 12) + 1).padStart(2, "0")}`);
  return out;
}

// ------------------------------------------------------------
//  LE MÉNAGE — INVENTAIRE EN LECTURE SEULE.
//
//  Les pièces nées du Wochenplan SANS geste (« Wochenplan (automatisch) »,
//  auteur `Wochenplan`) et jamais utilisées : pas ouvertes, pas remplies, pas
//  signées, pas sorties, aucune décision, et aucune affectation (Tankbeleg,
//  LN, Rechnungsnummer). Ce module COMPTE et LISTE ; il n'efface rien. Le
//  nettoyage passe par l'app, derrière SCHALTER_MENAGE (AUS) et une
//  confirmation explicite, et il ARCHIVE (porte `archivieren`), il ne
//  supprime pas.
// ------------------------------------------------------------
const AUTO_AUTOREN = new Set(["wochenplan", "wochenplan (automatisch)"]);
const leer = (x) => x == null || (Array.isArray(x) && !x.length) || (typeof x === "object" && !Array.isArray(x) && !Object.keys(x).length);

/** Une pièce née du plan sans geste ? L'auteur seul ne suffit pas (le
 *  planFolger signe du nom de qui a planifié) : l'appelant passe aussi
 *  `autoIds`, les ids que le Verlauf dit nés « Wochenplan (automatisch) »
 *  (trace `ausgangsdokument_erzeugt`, P020-F2) ou sous un motif du planFolger. */
export function automatischErzeugt(d, { autoIds = null } = {}) {
  if (!d || typeof d !== "object") return false;
  if (autoIds && autoIds.has && (autoIds.has(d.id) || (d.wurzel && autoIds.has(d.wurzel)))) return true;
  return AUTO_AUTOREN.has(norm(d.erstelltVon || ""));
}

const UNBENUTZT_ZUSTAENDE = new Set(["entwurf", "zu erganzen"]);
const leerFeld = (f) => f == null || f === "" || (typeof f === "object" && !Array.isArray(f) && (f.wert == null || f.wert === ""));

/** Les raisons pour lesquelles une pièce automatique a SERVI (vide = jamais
 *  utilisée) : signée, décidée, sortie de l'état de brouillon, distribuée ou
 *  revenue, remplie à la main (un champ sans couche du plan), quittancée, ou
 *  citée par une affectation (Tankbeleg, LN, Rechnung). */
export function benutztGruende(d, { zugeordneteIds = null } = {}) {
  const g = [];
  if (!d) return ["fehlt"];
  if (!leer(d.unterschriften)) g.push("unterschrieben");
  if (!leer(d.entscheidungen)) g.push("entschieden");
  if (!UNBENUTZT_ZUSTAENDE.has(norm(d.zustand))) g.push("zustand:" + txt(d.zustand));
  for (const k of ["ausgabe", "verteilt", "umlauf", "rueckmeldung", "eingang", "rueckgabe", "sammelverantwortlicher"]) if (!leer(d[k]) && d[k] !== false) { g.push("umlauf:" + k); break; }
  const F = d.felder && typeof d.felder === "object" ? d.felder : {};
  if (Object.values(F).some((f) => f && typeof f === "object" && !leerFeld(f) && !["plan", "befund", "beleg"].includes(f.schicht))) g.push("ausgefuellt");
  if ((Array.isArray(d.zuErgaenzen) ? d.zuErgaenzen : []).some((z) => z && (z.quittiert || z.quittung || z.erledigt))) g.push("quittiert");
  if (zugeordneteIds && zugeordneteIds.has && (zugeordneteIds.has(d.id) || (d.wurzel && zugeordneteIds.has(d.wurzel)))) g.push("zugeordnet");
  return g;
}

/**
 *  L'INVENTAIRE : `{ gesamt, automatisch, unbenutzt: { anzahl, bytes, ids },
 *  benutzt: { anzahl }, je: { vorlage: anzahl } }`. Pur, lecture seule.
 *  `zugeordneteIds` : les ids de documents qu'une affectation cite (Tankbeleg,
 *  LN, Rechnung) — l'appelant les rassemble ; une pièce citée n'est jamais
 *  « unbenutzt ».
 */
export function menageInventar(dokumente, { zugeordneteIds = null, autoIds = null } = {}) {
  const liste = Array.isArray(dokumente) ? dokumente.filter((d) => d && typeof d === "object") : [];
  const ids = zugeordneteIds instanceof Set ? zugeordneteIds : new Set(Array.isArray(zugeordneteIds) ? zugeordneteIds : []);
  const auto = autoIds instanceof Set ? autoIds : new Set(Array.isArray(autoIds) ? autoIds : []);
  const unbenutzt = [], benutzt = [];
  const je = {};
  for (const d of liste) {
    if (!automatischErzeugt(d, { autoIds: auto })) continue;
    const g = benutztGruende(d, { zugeordneteIds: ids });
    (g.length ? benutzt : unbenutzt).push(d);
    if (!g.length) je[txt(d.vorlage) || "?"] = (je[txt(d.vorlage) || "?"] || 0) + 1;
  }
  const groesse = (d) => { try { return new TextEncoder().encode(JSON.stringify(d)).length; } catch { return 0; } };
  return {
    gesamt: liste.length,
    automatisch: unbenutzt.length + benutzt.length,
    unbenutzt: { anzahl: unbenutzt.length, bytes: unbenutzt.reduce((s, d) => s + groesse(d), 0), ids: unbenutzt.map((d) => d.id).filter(Boolean) },
    benutzt: { anzahl: benutzt.length },
    je,
  };
}
