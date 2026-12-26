// ============================================================
//  V2 · ZIEL · varianten.js (T-B, 16.12.2026) — LE JUMEAU INVERSÉ : DU RÉSULTAT RECHERCHÉ AUX VARIANTES (concept 8.1–8.2).
//  Entrée : un mandat (8.1) + l'état de référence. Sortie :
//    · trois variantes au plus — « Bestehende Zusagen halten » (référence), « Sparsam », « Robust » (contre une
//      perturbation définie par le mandat) — classées selon l'ordre 8.2 ;
//    · deux variantes identiques (couverture, coût, dépendances) ne sont jamais présentées comme différentes ;
//    · les solutions REJETÉES et leur motif, les conséquences sur les autres chantiers, les hypothèses qui décident du
//      résultat, les postes encore sans solution, le maximum démontré si la cible est impossible ;
//    · un Verdikt du kern par engagement et par variante (kopie:true) ; « bereit » jamais sans sources lues ni
//      dépendances confirmées.
//  Ordre 8.2 appliqué (comparateur `rang`) : 1 obligations/droits (seules les solutions admissibles existent),
//  2 engagements fermes protégés, 3 volume tenable, 4 réserve, 5 coûts connus puis nombre de coûts inconnus,
//  6 moins de changements et de dépendances. Égalité : signature triée (résultat stable, R02).
//  Le mot « optimal » n'est jamais employé : `vollstaendig` dit seulement si toutes les affectations ont été énumérées.
//  PUR : importe ../kern et les fichiers du lot.
// ============================================================
import { verdikt, datenFehlen, schlechtester, GRUND } from "../kern/verdikt.js"; import { stundenText } from "../kern/zeit.js";
import { alleLoesungen, blockade, serviceMinuten, slotsVon, engpass, slotText, kandidatenVon, typIndex, komponenten, istRbPerson, belegtMap, LIMIT } from "./suche.js";
import { kostenVon, mehrkosten, mandatPruefen } from "./kosten.js";
import { mandatLesen } from "./mandat.js";
import { HEBEL, PRUEFER_LIMIT } from "./schnittstelle.js";
import { praeferenzRang, PRAEFERENZ_REGEL } from "./praeferenzRang.js"; import { saisieRang } from "./praeferenzenSaisie1220.js";   /* concept:v2_praeferenzen_1220 : seulement si mandat.praeferenzenSaisie (clé AN, saisie non vide) */   // C2-SOLVEUR : préférences F4, seulement si mandat.praeferenz (clé modell AN)
import { vorzugRang } from "./vorzugRang.js";

export const DOMAENE = "ziel";
export const MAX_EXAKT = 8;          // au-delà, une composante est calculée pas à pas (recherche bornée, 16.4)
export const ANALYSE_MAX = 12;
export const RANGFOLGE = Object.freeze([
  "Pflichten und geltende Rechte",
  "Feste Zusagen halten",
  "Möglichst viel neuer Dienst, der wirklich trägt",
  "Reserve erhalten",
  "Bekannte Mehrkosten, dann unbekannte Kosten",
  "Möglichst wenige Änderungen und offene Abhängigkeiten",
]);
export const UNTERBROCHEN = "Suche unterbrochen: beste bisher geprüfte Variante, weitere Lösungen sind möglich; keine Unmöglichkeit bewiesen.";
export const TITEL = Object.freeze({ referenz: "Bestehende Zusagen halten", sparsam: "Sparsam", robust: "Robust" });

const txt = (v) => (v == null ? "" : String(v)).trim();
const eig = (r) => (r && r.eigenschaften) || {};
const sortiert = (a) => [...a].sort();

// JUMEAU-3, 26.12.2026 : une grande semaine donne des centaines de milliers de solutions. Ce que le classement ne lit que pour départager, ou jamais (réserve, textes,
// signature), se calcule à la première demande ; ce qui ne change pas d'une solution à l'autre, une fois par recherche. Mêmes valeurs qu'avant (banc varianten-schnell-1226).
const MERK = new WeakMap();
/** Une fois par recherche (clé : son cache de verdicts) : la réserve triée, les ressources qui ont un coût, les heures et les postes déjà tenus par engagement. */
function merkVon(ctx) {
  let m = MERK.get(ctx.verdiktCache);
  if (!m) {
    m = { reserve: sortiert(ctx.reservePool), minuten: new Map(), bestehend: new Map(), mitKosten: new Set([...ctx.rid].filter(([, r]) => eig(r).kosten).map(([id]) => id)), ohneKosten: kostenVon([], ctx.rid) };
    for (const b of ctx.bestehend) { const l = m.bestehend.get(b.engagementId); if (l) l.push(b); else m.bestehend.set(b.engagementId, [b]); }
    MERK.set(ctx.verdiktCache, m);
  }
  return m;
}
const minutenVon = (id, ctx, m) => { let n = m.minuten.get(id); if (n === undefined) { n = serviceMinuten(ctx.eng.get(id)); m.minuten.set(id, n); } return n; };

class Bewertung {
  constructor(loesung, ctx) {
    const m = merkVon(ctx), benutzt = new Set(), offen = new Set(), jeEng = new Map();
    let reserveZahl = m.reserve.length, kosten = null;
    for (const z of loesung.zuteilungen) {                    // index engagement → zuteilungen (16.4 : jamais de filtre O(n²))
      const l = jeEng.get(z.engagementId); if (l) l.push(z); else jeEng.set(z.engagementId, [z]);
      if (!benutzt.has(z.ressourceId)) { benutzt.add(z.ressourceId); if (ctx.reservePool.has(z.ressourceId)) reserveZahl -= 1; if (m.mitKosten.has(z.ressourceId)) (kosten = kosten || []).push(z.ressourceId); }
      // dépendance ouverte : ressource non confirmée (devis, location, lit…) ou personne que le juge R-B laisse « à confirmer »
      const r = ctx.rid.get(z.ressourceId); if (z.unsicher || (!istRbPerson(r) && eig(r).bestaetigt !== true)) offen.add(z.ressourceId);
    }
    this.loesung = loesung; this.jeEng = jeEng; this.benutzt = benutzt; this.reserveZahl = reserveZahl; this.reserveAlle = m.reserve;
    this.abgedeckt = sortiert(jeEng.keys());
    this.minuten = this.abgedeckt.reduce((s, id) => s + minutenVon(id, ctx, m), 0);
    this.geschuetztOk = true; for (const g of ctx.gSet) if (!jeEng.has(g)) { this.geschuetztOk = false; break; }
    this.kosten = kosten ? kostenVon(kosten, ctx.rid) : m.ohneKosten;   // une ressource sans coût ne compte pas (kosten.js)
    this.abh = offen.size ? sortiert(offen) : [];
    let aenderungen = 0; for (const [id, l] of jeEng) for (const b of m.bestehend.get(id) || []) if (!l.some((z) => z.ressourceId === b.ressourceId)) aenderungen += 1;
    this.aenderungen = aenderungen;
    this.m = {};
  }
  get ids() { return this.m.ids || (this.m.ids = sortiert(this.benutzt)); }
  get reserve() { return this.m.reserve || (this.m.reserve = this.reserveAlle.filter((id) => !this.benutzt.has(id))); }
  get signatur() {
    if (this.m.signatur === undefined) { const k = this.kosten; this.m.signatur = `${this.abgedeckt.join(",")}|${k.summe == null ? `?${k.bekannt}/${k.fehlt.length}` : k.summe}|${this.abh.join(",")}`; }
    return this.m.signatur;
  }
  get voll() {
    if (this.m.voll === undefined) this.m.voll = sortiert(this.loesung.zuteilungen.map((z) => `${z.engagementId}:${z.rolle}:${z.ressourceId}`)).join(";");
    return this.m.voll;
  }
}
const bewerten = (loesung, ctx) => new Bewertung(loesung, ctx);
const reserveZahl = (x) => (x.reserveZahl === undefined ? x.reserve.length : x.reserveZahl);

/** Comparateur 8.2 : négatif si `a` passe avant `b`. */
export function rang(a, b) {
  if (a.geschuetztOk !== b.geschuetztOk) return a.geschuetztOk ? -1 : 1;
  if (a.minuten !== b.minuten) return b.minuten - a.minuten;
  const ra = reserveZahl(a), rb = reserveZahl(b); if (ra !== rb) return rb - ra;
  const ka = a.kosten.vollstaendig ? 0 : 1, kb = b.kosten.vollstaendig ? 0 : 1;
  if (a.kosten.bekannt !== b.kosten.bekannt) return a.kosten.bekannt - b.kosten.bekannt;
  if (ka !== kb) return ka - kb;
  if (a.kosten.fehlt.length !== b.kosten.fehlt.length) return a.kosten.fehlt.length - b.kosten.fehlt.length;
  const wa = a.aenderungen + a.abh.length, wb = b.aenderungen + b.abh.length;
  if (wa !== wb) return wa - wb;
  return a.voll < b.voll ? -1 : a.voll > b.voll ? 1 : 0;
}

const ressourcenText = (bw, ctx, engagementId) => (bw.jeEng.get(engagementId) || []).map((z) => z.ressourceId).join(" + ");

function verdikteVon(bw, umfang, ctx) {
  return umfang.map((id) => {
    const e = ctx.eng.get(id);
    const quellen = ctx.quellen;
    if (!bw || !bw.jeEng.has(id)) {
      const bl = blockade([e], ctx.ressourcen, ctx.opt);
      const fehlend = bl.art === "kein_kandidat"
        ? bl.slots.map((s) => ({ [s.slot.art === "person" ? "funktion" : "typ"]: s.slot.art === "person" ? s.slot.funktion : s.slot.art, segment: s.slot.segment, anzahl: 1 }))
        : slotsVon(e).filter((s) => s.art === "person").map((s) => ({ funktion: s.funktion, segment: s.segment, anzahl: 1 }));
      const grund = bl.art === "kein_kandidat"
        ? `Kein zulässiger Kandidat für ${[...new Set(bl.slots.map((s) => slotText(s.slot)))].join(", ")}. Das ganze Team (${stundenText(serviceMinuten(e))}) ist verhindert.`
        : `Gemeinsam nicht möglich: umstrittene Mittel ${bl.umstritten.join(", ") || "unbekannt"}. Das ganze Team (${stundenText(serviceMinuten(e))}) ist verhindert.`;
      return verdikt({ engagementId: id, segment: e.segment, domaene: DOMAENE, zustand: "nicht_moeglich", quellen,
        gruende: [{ code: GRUND.TEAM_UNVOLLSTAENDIG, text: grund, quelle: "ziel" }], fehlend: zusammenfassen(fehlend) });
    }
    const zt = bw.jeEng.get(id);
    const offen = sortiert(new Set(zt.filter((z) => z.unsicher || (!istRbPerson(ctx.rid.get(z.ressourceId)) && eig(ctx.rid.get(z.ressourceId)).bestaetigt !== true)).map((z) => z.ressourceId)));
    const gruende = offen.map((r) => ({ code: "NICHT_BESTAETIGT", text: `${r} ist noch nicht bestätigt. Bis zur Bestätigung bleibt das Team nur möglich.`, quelle: "ziel" }));
    if (!ctx.pruefer) gruende.push(datenFehlen(["Personal- und Ressourcenprüfung (R-B/R-C)"], "ziel"));
    const zustand = offen.length || !ctx.pruefer ? "zu_bestaetigen" : "bereit";
    const k = `${id}|${zustand}|${offen.join(",")}`;          // même engagement, mêmes motifs : même verdict (16.4, réemploi)
    if (ctx.verdiktCache && ctx.verdiktCache.has(k)) return ctx.verdiktCache.get(k);
    const v = verdikt({ engagementId: id, segment: e.segment, domaene: DOMAENE, zustand, quellen, gruende });
    if (ctx.verdiktCache) ctx.verdiktCache.set(k, v);
    return v;
  });
}

function zusammenfassen(fehlend) {
  const m = new Map();
  for (const f of fehlend) {
    const k = `${f.funktion || ""}|${f.typ || ""}|${f.segment.von}|${f.segment.bis}`;
    const x = m.get(k);
    if (x) x.anzahl += 1; else m.set(k, { ...f });
  }
  return [...m.values()];
}

function folgenGegen(bw, ref, ctx) {
  if (!bw || !ref) return [];
  const out = [];
  for (const g of ctx.M.geschuetzt) {
    if (!ctx.eng.has(g)) continue;
    const a = ressourcenText(ref, ctx, g), b = ressourcenText(bw, ctx, g);
    if (!bw.jeEng.has(g)) out.push({ engagementId: g, art: "verloren", text: `${ctx.eng.get(g).baustelle}: feste Zusage nicht mehr gedeckt.` });
    else if (a !== b) out.push({ engagementId: g, art: "umbesetzt", vorher: a, nachher: b, text: `${ctx.eng.get(g).baustelle}: ${b} statt ${a}.` });
  }
  const neu = new Set(bw.loesung.zuteilungen.filter((z) => !ctx.gSet.has(z.engagementId)).map((z) => z.ressourceId));
  const ausReserve = ref.reserve.filter((id) => neu.has(id));
  if (ausReserve.length) out.push({ art: "reserve", ids: ausReserve, text: `Reserve verbraucht: ${ausReserve.join(", ")}.` });
  return out;
}

function varianteBauen(key, bw, ref, ctx, umfang) {
  const verd = verdikteVon(bw, umfang, ctx);
  const kosten = bw ? bw.kosten : kostenVon([], ctx.rid);
  return Object.freeze({
    key, titel: TITEL[key],
    abgedeckt: bw ? bw.abgedeckt : [],
    zuteilungen: bw ? bw.loesung.zuteilungen.map((z) => ({ ressourceId: z.ressourceId, engagementId: z.engagementId, segment: z.segment, rolle: z.rolle })) : [],
    volumen: { minuten: bw ? bw.minuten : 0, text: stundenText(bw ? bw.minuten : 0), bedingung: "möglich, wenn alle Abhängigkeiten bestätigt sind" },
    kosten,
    mehrGegenReferenz: key === "referenz" ? { betrag: 0, text: "Referenz" } : mehrkosten(kosten, ref && ref.kosten),
    mandat: mandatPruefen(kosten, ctx.M.obergrenze),
    abhaengigkeiten: bw ? bw.abh : [],
    reserve: bw ? bw.reserve : [],
    aenderungen: bw ? bw.aenderungen : 0,
    widersteht: bw ? ctx.M.robustheit.filter((s) => uebersteht(bw, s)).map((s) => s.id) : [],
    folgen: key === "referenz" ? [] : folgenGegen(bw, ref, ctx),
    verdikte: verd,
    zustand: schlechtester(verd.map((v) => v.zustand)),
    signatur: bw ? bw.signatur : "",
  });
}

/** Une variante tient-elle telle quelle face à une perturbation ? (aucune ressource retirée n'y sert) */
export function uebersteht(bw, stoerung) {
  if (stoerung.art === "engagement_weg") return true;
  const weg = new Set((stoerung.ids || []).map(txt));
  return !bw.ids.some((id) => weg.has(id));
}

/** Recherche gloutonne bornée d'une composante trop grande (16.4) : une solution, jamais présentée comme complète. */
function gierig(ids, ctx, reserviert = []) {
  const engs = ids.map((id) => ctx.eng.get(id));
  const ordnung = [...engs].sort((a, b) => (ctx.gSet.has(b.engagementId) ? 1 : 0) - (ctx.gSet.has(a.engagementId) ? 1 : 0) || a.segment.von - b.segment.von || (a.engagementId < b.engagementId ? -1 : 1));
  const lokal = belegtMap(reserviert), zuteilungen = [];
  for (const e of ordnung) {
    const r = alleLoesungen([e], ctx.ressourcen, { ...ctx.opt, belegtLokal: lokal, limit: 1 });
    if (!r.loesungen.length) continue;
    for (const z of r.loesungen[0].zuteilungen) { zuteilungen.push(z); const l = lokal.get(z.ressourceId); if (l) l.push(z.segment); else lokal.set(z.ressourceId, [z.segment]); }
  }
  return bewerten({ zuteilungen }, ctx);
}

/** Une composante : énumération exacte des sous-ensembles (≤ MAX_EXAKT engagements), sinon glouton borné. */
function komponenteSuchen(ids, globalCtx) {
  const { M, eng } = globalCtx;
  const gIds = ids.filter((id) => globalCtx.gSet.has(id));
  const ctx = { ...globalCtx, gSet: new Set(gIds) };      // « fermes tenus » se juge dans la composante
  const istGenau = (bw, l) => bw.abgedeckt.length === l.length && l.every((x) => bw.jeEng.has(x));
  if (ids.length > MAX_EXAKT) {
    const refBw = gierig(gIds, ctx);
    const voll = gierig(ids, ctx);
    const sparBw = voll.geschuetztOk && voll.minuten > refBw.minuten ? voll : null;
    return { ids, gIds, alle: [voll, refBw].filter(Boolean), refBw, sparBw, robBw: null, top: sparBw ? [sparBw] : [], gueltig: [refBw, sparBw].filter((b) => b && b.geschuetztOk), refMin: refBw.minuten, vollstaendig: false, gierig: true };
  }
  let vollstaendig = true, geprueft = 0, maxGueltig = -1;
  const n = ids.length, R = globalCtx.rang || rang, gSort = sortiert(gIds), gruppen = [], m = merkVon(ctx);
  // Toutes les solutions d'un même sous-ensemble couvrent les mêmes engagements, donc les mêmes heures, connues d'avance : le plus grand d'abord. Entières, on ne garde que
  // celles qui servent plus bas (la référence, la meilleure couverture admissible) ; d'un sous-ensemble qui viole une promesse, seulement la première selon `R` (le motif
  // d'un refus n'en montre pas d'autre) ; un sous-ensemble admissible plus petit est compté, pas jugé.
  const masken = Array.from({ length: (1 << n) - 1 }, (_, k) => k + 1).map((mask) => { const l = ids.filter((_, i) => mask & (1 << i)); return { mask, l, minuten: l.reduce((s, id) => s + minutenVon(id, ctx, m), 0) }; }).sort((a, b) => b.minuten - a.minuten || a.mask - b.mask);
  for (const { mask, l: sub, minuten } of masken) {
    const nurZahl = maxGueltig >= 0 && minuten < maxGueltig && gIds.every((g) => sub.includes(g)) && sub.some((id) => !ctx.gSet.has(id) && slotsVon(eng.get(id)).length > 0);
    const r = alleLoesungen(sub.map((id) => eng.get(id)), ctx.ressourcen, { ...ctx.opt, limit: ctx.limitJeTeilmenge, nurZahl });
    if (!r.vollstaendig) vollstaendig = false;
    geprueft += r.anzahl ?? r.loesungen.length;
    if (!r.loesungen.length) continue;
    const erste = bewerten(r.loesungen[0], ctx), gueltig = gIds.every((g) => erste.jeEng.has(g));
    if (gueltig && maxGueltig < 0) maxGueltig = minuten;
    if (istGenau(erste, gSort) || (gueltig && minuten === maxGueltig)) { gruppen.push({ mask, l: r.loesungen.map((l, i) => (i ? bewerten(l, ctx) : erste)) }); continue; }
    if (gueltig) continue;
    let best = erste; for (let i = 1; i < r.loesungen.length; i += 1) { const bw = bewerten(r.loesungen[i], ctx); if (R(bw, best) < 0) best = bw; }
    gruppen.push({ mask, l: [best] });
  }
  const alle = gruppen.sort((a, b) => a.mask - b.mask).flatMap((g) => g.l);
  alle.sort(R);
  let refBw = gIds.length ? alle.find((bw) => istGenau(bw, gSort)) || null : bewerten({ zuteilungen: [] }, ctx);
  if (!refBw && gIds.length) refBw = alle.filter((bw) => bw.abgedeckt.every((x) => gIds.includes(x))).sort((a, b) => b.minuten - a.minuten || R(a, b))[0] || null;
  const gueltig = alle.filter((bw) => gIds.every((g) => bw.jeEng.has(g)));
  const maxMin = gueltig.reduce((m, x) => Math.max(m, x.minuten), 0);   // jamais Math.max(...liste) : au-delà de cent mille solutions, il levait et le jumeau restait « nicht gelesen »
  const refMin = refBw ? refBw.minuten : 0;
  const top = gueltig.filter((bw) => bw.minuten === maxMin);
  const sparBw = maxMin > refMin ? top[0] : null;
  let robBw = null;
  if (sparBw && M.robustheit.length) robBw = [...top].sort((a, b) => M.robustheit.filter((s) => uebersteht(b, s)).length - M.robustheit.filter((s) => uebersteht(a, s)).length || R(a, b))[0];
  return { ids, gIds, alle, refBw, sparBw, robBw, top, gueltig, refMin, vollstaendig, gierig: false, geprueft };
}

const vereinen = (teile, ctx) => (teile.some(Boolean) ? bewerten({ zuteilungen: teile.filter(Boolean).flatMap((b) => b.loesung.zuteilungen) }, ctx) : null);

/**
 * Le jumeau inversé.
 * @param mandatRoh  voir mandat.js ; `planFest: true` garde chaque poste déjà tenu au plan (`zustand.bestehend`) à sa
 *                   personne tant qu'elle reste admissible (7.2 ④) — mode des données réelles.
 * @param zustand    voir schnittstelle.js ; `regeln.ruheMinuten` = repos entre deux slots d'une personne
 * @param o.analyse  false : pas de calcul des hypothèses décisives (usage interne)
 */
export function zielSuche(mandatRoh = {}, zustand = {}, { analyse = true, limitJeTeilmenge = LIMIT } = {}) {
  const M = mandatLesen(mandatRoh, zustand);
  const engagements = (zustand.engagements || []).filter(Boolean);
  const eng = new Map(engagements.map((e) => [txt(e.engagementId), e]));
  const ressourcen = (zustand.ressourcen || []).filter(Boolean);
  const rid = new Map(ressourcen.map((r) => [txt(r.id), r]));
  const quellen = { ...(zustand.quellen || {}) };
  const pruefer = zustand.pruefer || null;
  const bestehend = Array.isArray(zustand.bestehend) ? zustand.bestehend : [];
  const festJe = new Map();
  if (mandatRoh.planFest === true) for (const z of bestehend) { const l = festJe.get(z.engagementId) || []; l.push(z); festJe.set(z.engagementId, l); }
  const ruheMinuten = zustand.regeln && Number.isFinite(zustand.regeln.ruheMinuten) ? zustand.regeln.ruheMinuten : 0;
  const planFest = mandatRoh.planFest === true;
  const opt = { hebel: M.hebel, pruefer, cache: new Map(), index: typIndex(ressourcen), rIndex: new Map(ressourcen.map((r, i) => [r.id, i])), ruheMinuten,
    festVon: festJe.size ? (id) => festJe.get(id) || null : null, festVertrauen: planFest, belegtBasis: null, ...(zustand.regeln && zustand.regeln.fahrerRegel === true ? { fahrerRegel: true } : {}) };
  const zielIds = [...new Set([...M.geschuetzt, ...M.neue])].filter((id) => eng.has(id));
  const gSet = new Set(M.geschuetzt.filter((id) => eng.has(id)));
  // mode plan réel : une promesse ferme dont TOUS les postes sont tenus au plan n'entre pas dans la recherche ; ses
  // personnes sont réservées (7.2 ④, 16.4 « ne recalculer que les objets potentiellement modifiés »)
  const vorab = [];
  if (planFest) for (const g of gSet) {
    const sl = slotsVon(eng.get(g), festJe.get(g) || null);
    if (sl.length && sl.every((x) => x.fest && opt.rIndex.has(x.fest))) for (const x of sl) vorab.push({ ressourceId: x.fest, engagementId: g, segment: x.segment, rolle: x.art === "person" ? x.funktion : x.art, slot: x, unsicher: false });
  }
  // tout poste tenu au plan (même dans une promesse encore ouverte) réserve sa personne : un slot libre ne peut pas la
  // prendre ailleurs (rejeu C9 : 33 postes ouverts, chacun soluble seul, perdus ensemble). Sa propre place lui reste.
  const festAlle = [];
  const vorabSet = new Set(vorab.map((z) => z.engagementId));
  if (planFest) for (const g of zielIds) if (!vorabSet.has(g)) {
    for (const x of slotsVon(eng.get(g), festJe.get(g) || null)) if (x.fest && opt.rIndex.has(x.fest)) festAlle.push({ ressourceId: x.fest, segment: x.segment });
  }
  opt.belegtBasis = belegtMap([...vorab, ...festAlle]);
  const vorabIds = new Set(vorab.map((z) => z.engagementId));
  const suchIds = zielIds.filter((id) => !vorabIds.has(id));
  const hinweise = [];
  if (!pruefer) hinweise.push(PRUEFER_LIMIT);

  // réserve : ressources admissibles sur au moins un slot d'un engagement protégé
  const reservePool = new Set();
  for (const g of gSet) {
    const e = eng.get(g);
    for (const s of slotsVon(e, opt.festVon ? opt.festVon(g) : null)) for (const c of kandidatenVon(s, e, ressourcen, opt)) reservePool.add(c.r.id);
  }
  const ctx = { M, eng, rid, ressourcen, quellen, pruefer, opt, reservePool, bestehend, gSet, limitJeTeilmenge, verdiktCache: new Map(), neueSet: new Set(M.neue) };
  const mitPraeferenz = !!mandatRoh.praeferenz && typeof mandatRoh.praeferenz === "object";
  if (mitPraeferenz) ctx.rang = praeferenzRang(mandatRoh.praeferenz, zustand, rang); if (Array.isArray(mandatRoh.praeferenzenSaisie) && mandatRoh.praeferenzenSaisie.length) ctx.rang = saisieRang(mandatRoh.praeferenzenSaisie, zustand, ctx.rang || rang) || ctx.rang;   // 7.3 (concept:v2_praeferenzen_1220) : départage seulement ; absent → rien ne change
  if (typeof mandatRoh.vorzug === "function") ctx.rang = vorzugRang(mandatRoh.vorzug, ctx.rang || rang);   // JUMEAU-3 24.12 : un départage de plus (ziel/vorzugRang.js) ; absent : rien

  // 16.4 · découpe en composantes indépendantes, puis recherche par composante
  const teile = komponenten(suchIds.map((id) => eng.get(id)), ressourcen, opt).map((g) => komponenteSuchen(g.map((e) => e.engagementId), ctx));
  if (vorab.length) {                                       // la part fixe, identique dans toutes les variantes
    const fix = bewerten({ zuteilungen: vorab }, { ...ctx, gSet: vorabIds });
    teile.push({ ids: [...vorabIds], gIds: [...vorabIds], alle: [fix], refBw: fix, sparBw: null, robBw: null, top: [], gueltig: [fix], refMin: fix.minuten, vollstaendig: true, gierig: false, fix: true });
  }
  const vollstaendig = teile.every((t) => t.vollstaendig);
  if (teile.some((t) => t.gierig)) hinweise.push(`Suche begrenzt: ${teile.filter((t) => t.gierig).length} große Gruppe(n) schrittweise gerechnet. Beste gefundene Variante, weitere Lösungen sind möglich.`);
  else if (!vollstaendig) hinweise.push(UNTERBROCHEN);   // R36 : recherche coupée par sa limite → la variante montrée est qualifiée
  const gIds = [...gSet];
  const refBw = vereinen(teile.map((t) => t.refBw), ctx) || (gIds.length ? null : bewerten({ zuteilungen: [] }, ctx));
  const referenz = varianteBauen("referenz", refBw, null, ctx, gIds);
  const mitSpar = teile.some((t) => t.sparBw);
  const sparBw = mitSpar ? vereinen(teile.map((t) => t.sparBw || t.refBw), ctx) : null;
  const varianten = [referenz];
  let sparsam = null, robust = null;
  if (sparBw) {
    sparsam = varianteBauen("sparsam", sparBw, refBw, ctx, zielIds);
    varianten.push(sparsam);
    const gleich = teile.reduce((s, t) => s + (t.sparBw ? t.top.filter((bw) => bw !== t.sparBw && bw.signatur === t.sparBw.signatur).length : 0), 0);
    if (gleich) hinweise.push(`${gleich} weitere Zuteilung(en) mit gleicher Deckung, gleichen Kosten und gleichen Abhängigkeiten: als eine Variante gezeigt.`);
    if (M.robustheit.length) {
      const robBw = vereinen(teile.map((t) => t.robBw || t.sparBw || t.refBw), ctx);
      if (robBw.signatur === sparBw.signatur) hinweise.push("Die robuste Variante ist dieselbe wie die sparsame (gleiche Deckung, gleiche Kosten, gleiche Abhängigkeiten): sie wird nicht doppelt gezeigt.");
      else if (!M.robustheit.some((s) => uebersteht(robBw, s))) hinweise.push("Keine Variante mit voller Deckung übersteht die vorgegebene Störung unverändert.");
      else { robust = varianteBauen("robust", robBw, refBw, ctx, zielIds); varianten.push(robust); }
    }
  }

  // solutions rejetées, par composante (le motif se lit dans le périmètre qui se dispute les ressources)
  const abgelehnt = [];
  for (const t of teile) {
    const gesehen = new Set([t.refBw, t.sparBw, t.robBw].filter(Boolean).map((b) => b.signatur));
    const verletzt = new Map();
    for (const bw of t.alle) {
      if (t.gIds.every((g) => bw.jeEng.has(g)) || !bw.abgedeckt.some((id) => M.neue.includes(id))) continue;
      const k = bw.abgedeckt.join(",");
      if (!verletzt.has(k)) verletzt.set(k, bw);
    }
    for (const bw of verletzt.values()) {
      const fehlt = t.gIds.filter((g) => !bw.jeEng.has(g));
      const saldo = bw.minuten - t.refMin;
      abgelehnt.push({ art: "zusage_verletzt", abgedeckt: bw.abgedeckt, ids: bw.ids, saldoMinuten: saldo,
        motiv: `Verletzt die feste Zusage ${fehlt.map((g) => eng.get(g).baustelle).join(", ")}. Rechnerisch ${saldo > 0 ? "+" : saldo < 0 ? "−" : "±"}${stundenText(Math.abs(saldo))}, trotzdem ausgeschlossen.` });
    }
    const basis = t.sparBw || t.refBw;
    let zahl = 0;
    for (const bw of (t.sparBw ? t.top : t.gueltig.filter((b) => t.refBw && b.abgedeckt.join() === t.refBw.abgedeckt.join()))) {
      if (zahl >= 5) break;
      if (gesehen.has(bw.signatur)) continue;
      gesehen.add(bw.signatur);
      zahl += 1;
      const d = mehrkosten(bw.kosten, basis.kosten);
      const motiv = bw.reserve.length < basis.reserve.length ? `Gleiche Deckung, weniger Reserve (${bw.reserve.length} statt ${basis.reserve.length}).`
        : d.betrag != null && d.betrag > 0 ? `Gleiche Deckung, ${d.text} gegenüber „${t.sparBw ? TITEL.sparsam : TITEL.referenz}“.`
          : bw.kosten.summe == null ? `Gleiche Deckung, Kosten ${bw.kosten.text}.` : "Gleiche Deckung, mehr Änderungen oder offene Abhängigkeiten.";
      abgelehnt.push({ art: "schlechter", abgedeckt: bw.abgedeckt, ids: bw.ids, kosten: bw.kosten, motiv });
    }
  }
  if (M.hebel) for (const r of ressourcen) {
    const h = txt(eig(r).hebel) || "intern";
    if (!M.hebel.has(h)) abgelehnt.push({ art: "hebel", ids: [r.id], motiv: `Hebel nicht zugelassen: ${HEBEL[h] || h} (${r.id}).` });
  }

  // cible impossible : maximum démontré, contraintes et concessions
  const zielMin = zielIds.reduce((s, id) => s + serviceMinuten(eng.get(id)), 0);
  const besteMax = vereinen(teile.map((t) => t.sparBw || (t.gueltig.length ? t.refBw : t.alle[0] || t.refBw)), ctx);
  let maximum = null;
  const offenePosten = [];
  const nichtAbgedeckt = zielIds.filter((id) => !besteMax || !besteMax.jeEng.has(id));
  const teilVon = new Map(teile.flatMap((t) => t.ids.map((id) => [id, t])));
  for (const id of nichtAbgedeckt) {
    const e = eng.get(id);
    const t = teilVon.get(id);
    const mit = besteMax ? t.ids.filter((x) => besteMax.jeEng.has(x)).map((x) => eng.get(x)) : [];
    const bl = blockade([e], ressourcen, opt);
    const gemeinsam = bl.art === "konkurrenz" && mit.length && !t.gierig ? blockade([e, ...mit], ressourcen, opt) : bl;
    const p = { engagementId: id, baustelle: e.baustelle, minuten: serviceMinuten(e), blockade: gemeinsam,
      text: gemeinsam.art === "kein_kandidat"
        ? `${e.baustelle}: kein zulässiger Kandidat für ${[...new Set(gemeinsam.slots.map((s) => slotText(s.slot)))].join(", ")}.`
        : `${e.baustelle}: nur auf Kosten einer anderen Schicht möglich (umstritten: ${gemeinsam.umstritten ? gemeinsam.umstritten.slice(0, 6).join(", ") || "unbekannt" : "Suche begrenzt"}).` };
    if (gemeinsam.art === "konkurrenz" && mit.length && !t.gierig) {
      const ep = engpass(e, mit, ressourcen, opt);
      p.engpass = ep.map((s) => ({ art: s.art, funktion: s.funktion || null }));
      if (ep.length) p.text = `${e.baustelle}: es fehlt gleichzeitig ${ep.map(slotText).join(" oder ")}; die vorhandenen sind für feste Zusagen gebunden.`;
    }
    offenePosten.push(p);
  }
  if (nichtAbgedeckt.length) {
    const zugestaendnisse = [];
    if (M.hebel) {
      const frei = zielSuche({ ...mandatRoh, hebel: undefined, robustheit: [] }, zustand, { analyse: false, limitJeTeilmenge });
      const fm = frei.varianten ? Math.max(...frei.varianten.map((v) => v.volumen.minuten)) : 0;
      if (fm > (besteMax ? besteMax.minuten : 0)) zugestaendnisse.push(`Weitere Hebel zulassen: bis ${stundenText(fm)} möglich.`);
    }
    for (const a of abgelehnt.filter((x) => x.art === "zusage_verletzt").slice(0, 10)) zugestaendnisse.push(`Mit dem Kunden verhandeln: ${a.motiv}`);
    for (const p of offenePosten.slice(0, 20)) if (p.blockade.art === "kein_kandidat" || (p.engpass && p.engpass.length)) zugestaendnisse.push(`Andere Lösung suchen oder Termin verschieben: ${p.text}`);
    maximum = { minuten: besteMax ? besteMax.minuten : 0, text: vollstaendig ? `Höchstens ${stundenText(besteMax ? besteMax.minuten : 0)} von ${stundenText(zielMin)} nachgewiesen.`
      : `Bisher ${stundenText(besteMax ? besteMax.minuten : 0)} von ${stundenText(zielMin)} nachgewiesen; Suche nicht vollständig, mehr ist möglich.`,
      abgedeckt: besteMax ? besteMax.abgedeckt : [], zugestaendnisse, geschuetztGehalten: !!(refBw && gIds.every((g) => refBw.jeEng.has(g))) };
  }

  // lits à obtenir : tâche de recherche (Josan ne réserve jamais)
  const suchAuftraege = [];
  for (const v of varianten.slice(1)) for (const z of v.zuteilungen) {
    const r = rid.get(z.ressourceId);
    if (r.typ === "bett" && eig(r).bestaetigt !== true && !suchAuftraege.some((s) => s.ressourceId === r.id)) {
      suchAuftraege.push({ ressourceId: r.id, engagementId: z.engagementId, art: "bett_bestaetigen", zustand: "zu_bestaetigen",
        text: `Bett für die Nacht prüfen und bestätigen lassen (${r.id}). Suche mit den vorhandenen Links (suchLinks, suchFiche); Wily bucht nie selbst.` });
    }
  }
  for (const p of offenePosten) if (p.blockade.art === "kein_kandidat") for (const s of p.blockade.slots.filter((x) => x.slot.art === "bett")) {
    suchAuftraege.push({ engagementId: p.engagementId, nacht: s.slot.nacht, art: "bett_suchen", zustand: "zu_bestaetigen",
      text: `Kein Bett in den erfassten Unterkünften für die Nacht ${s.slot.nacht}. Suche mit suchLinks/suchFiche; Wily bucht nie selbst.` });
  }

  // hypothèses décisives : retirer chaque dépendance non confirmée de la variante retenue et recalculer (sa composante
  // seulement : les autres ne la voient pas ; au plus ANALYSE_MAX dépendances, le reste est signalé)
  const entscheidend = [];
  const gewaehlt = sparsam || referenz;
  if (analyse && gewaehlt.abhaengigkeiten.length) {
    const abh = gewaehlt.abhaengigkeiten.slice(0, ANALYSE_MAX);
    if (gewaehlt.abhaengigkeiten.length > ANALYSE_MAX) hinweise.push(`Entscheidende Annahmen: ${ANALYSE_MAX} von ${gewaehlt.abhaengigkeiten.length} offenen Abhängigkeiten nachgerechnet.`);
    for (const id of abh) {
      const t = teile.find((x) => (x.sparBw || x.refBw) && (x.sparBw || x.refBw).ids.includes(id));
      const ids = new Set(t ? t.ids : zielIds);
      const teilM = { ...mandatRoh, robustheit: [], geschuetzt: M.geschuetzt.filter((g) => ids.has(g)), ziel: { neue: M.neue.filter((x) => ids.has(x)) } };
      const teilZ = { ...zustand, engagements: engagements.filter((e) => ids.has(e.engagementId)), ressourcen: ressourcen.filter((r) => r.id !== id) };
      const ohne = zielSuche(teilM, teilZ, { analyse: false, limitJeTeilmenge });
      const vorher = t ? (t.sparBw || t.refBw) : null;
      const best = (t && t.sparBw ? ohne.sparsam : null) || ohne.referenz;
      const vorMin = vorher ? vorher.minuten : 0;
      const nachMin = best ? best.volumen.minuten : 0;
      const d = best && vorher ? mehrkosten(best.kosten, vorher.kosten) : { betrag: null, text: "nicht gemessen" };
      const refDelta = mehrkosten(ohne.referenz ? ohne.referenz.kosten : null, t && t.refBw ? t.refBw.kosten : null);
      if (nachMin !== vorMin || d.betrag !== 0 || refDelta.betrag !== 0) {
        entscheidend.push({ annahme: `${id} wird bestätigt`, ressourceId: id,
          folge: nachMin < vorMin ? `Ohne ${id}: höchstens ${stundenText(nachMin + gewaehlt.volumen.minuten - vorMin)} statt ${stundenText(gewaehlt.volumen.minuten)}`
            : `Ohne ${id}: gleiche Deckung, Kosten ${best ? best.kosten.text : "nicht gemessen"} (${d.text}); Referenz ${ohne.referenz ? ohne.referenz.kosten.text : "nicht gemessen"}.`,
          minutenOhne: nachMin + gewaehlt.volumen.minuten - vorMin, kostenOhne: best ? best.kosten.summe : null, referenzOhne: ohne.referenz ? ohne.referenz.kosten.summe : null });
      }
    }
  }

  return Object.freeze({
    mandat: { id: M.id, annahmen: M.annahmen, fragen: M.fragen, geschuetzt: M.geschuetzt, neue: M.neue, obergrenze: M.obergrenze },
    rangfolge: RANGFOLGE,
    ...(mitPraeferenz ? { praeferenzRegel: PRAEFERENZ_REGEL } : {}),
    referenz, sparsam, robust, varianten,
    abgelehnt, offenePosten, maximum, suchAuftraege,
    entscheidendeAnnahmen: entscheidend,
    vollstaendig, geprueft: teile.reduce((s, t) => s + (t.geprueft ?? t.alle.length), 0),
    gruppen: teile.map((t) => ({ engagements: t.ids.length, exakt: !t.gierig, vollstaendig: t.vollstaendig })),
    zielMinuten: zielMin,
    quellen, hinweise,
    satz: satzVon(referenz, sparsam, maximum, M, vollstaendig),
    kopie: true,
  });
}

function satzVon(referenz, sparsam, maximum, M, vollstaendig = true) {
  const g = M.geschuetzt.length > 3 ? `${M.geschuetzt.length} feste Zusagen` : M.geschuetzt.join(" und ") || "keine";
  // R36 : une recherche incomplète ne prouve aucune impossibilité ; la meilleure variante trouvée est dite « bisher »
  if (!vollstaendig) {
    if (referenz.zustand === "nicht_moeglich") return `Feste Zusagen (${g}): in der begrenzten Suche keine Lösung gefunden, Unmöglichkeit nicht bewiesen. ${maximum ? maximum.text : ""}`.trim();
    if (!sparsam) return `${g} bleiben geschützt. Neuer Auftrag: in der begrenzten Suche keine Lösung gefunden, Unmöglichkeit nicht bewiesen. ${maximum ? maximum.text : ""}`.trim();
    return `${g} bleiben geschützt. Beste bisher geprüfte Variante (Suche nicht vollständig): ${TITEL.sparsam}, ${sparsam.volumen.text} möglich unter Bedingungen, ${sparsam.kosten.text} modellierte Mehrkosten, ${sparsam.mehrGegenReferenz.text} gegenüber „${TITEL.referenz}“.`;
  }
  if (referenz.zustand === "nicht_moeglich") return `Feste Zusagen (${g}) sind nicht alle haltbar. ${maximum ? maximum.text : ""}`.trim();
  if (!sparsam) return `${g} bleiben geschützt. Der neue Auftrag ist so nicht haltbar. ${maximum ? maximum.text : ""}`.trim();
  return `${g} bleiben geschützt. ${TITEL.sparsam}: ${sparsam.volumen.text} möglich unter Bedingungen, ${sparsam.kosten.text} modellierte Mehrkosten, ${sparsam.mehrGegenReferenz.text} gegenüber „${TITEL.referenz}“.`;
}

