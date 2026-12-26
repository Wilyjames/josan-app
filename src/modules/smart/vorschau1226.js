// ============================================================
//  K7 · 26.12.2026 — DIE VORSCHAU SIEHT NACH VORN (Heute, Diese Woche, Dieser Monat). PUR, keine Lesung mehr.
//
//  Gemessen in Produktion : « Was kommt » kannte nur Dinge, die schon eine offene Meldung sind. 14 Nachweise standen da, die eine geplante Schicht
//  treffen ; dass 69 Scheine am 31.12. enden, dass nach dem 03.01. noch nichts geplant ist und welcher Urlaub beginnt, stand nirgends in der Vorschau.
//  « Ohne Datum: 8 » war eine Zahl, die sich nicht öffnen ließ, und keine Zeile sagte, bis wann.
//
//  `kommtNoch` : was die App schon gelesen hat und was ein Datum in den nächsten 29 Tagen trägt, je Profil nach denselben Rechten wie seine Schirme :
//    · Scheine, die enden   dieselbe Rechnung wie die Karte « Scheine, die bald enden » (scheineZwischen) ; nie ein medizinisches Papier ;
//    · Wochen ohne Plan     die erste kommende Woche, in der noch keine Schicht steht ; nur für den, der den Plan schreibt ;
//    · Plätze ohne Person   je Tag ; nur, wenn die Liste den Tag nicht schon trägt ;
//    · Urlaub               genehmigter Urlaub, der beginnt, und Anträge, die vor ihrem ersten Tag noch keine Antwort haben ; nie eine Krankmeldung ;
//    · Feiertage            mit der Zahl der geplanten Schichten.
//  Was nicht gelesen ist, steht in `nichtGelesen`, nie als leere Liste.
//  Schalter `read_from["smart:vorschau_1226"] = "an"`, STANDARD AUS : AUS ist jede Zeile wie vorher.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { ansichtenVon, darfSchreiben, istProfil, schreibRechteAktuell } from "../../lib/roles.js";
import { berlinTagPlus, dayDate, isoDay, isoJahr, isoWeek } from "../../lib/dates.js";
import { geplanteSchicht, weekEinsaetze } from "../../lib/woche.js";
import { offenePosten } from "../../lib/planung/wochenVorschlag.js";
import { feiertageJahr } from "../../lib/feiertagListe.js";
import { planZeitraumUngelesen } from "../../lib/planUngelesen.js";
import { scheineZwischen } from "../verwaltung/scheineEnde1224.js";
import { siehtAltAntrag } from "../antraege/logic.js";
import { berlinJetzt, bisText, tagWort } from "../zwillingNeu/kern/zeit.js";
import { HORIZONT } from "../../lib/smart/lage.js";
import { DIMENSION, dimensionVonRegel } from "../../lib/smart/dimensionen.js";
import { sachenVon, sachenZahl } from "./lageListe.js";

export const VORSCHAU_1226 = "smart:vorschau_1226";
export function vorschauAn() { try { return schalterAn(VORSCHAU_1226) === true; } catch { return false; } }

/** Heute und die 29 folgenden Tage : dieselben Fenster wie `horizontVon` (lib/smart/lage.js). */
export const WOCHE_BIS = 6, MONAT_BIS = 29;
const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
const n1 = (n, ein, viele) => `${n} ${n === 1 ? ein : viele}`;
const namen = (l, max = 2) => { const u = [...new Set(l.map(s).filter(Boolean))]; return u.length <= max ? u.join(", ") : `${u.slice(0, max).join(", ")} und ${u.length - max} weitere`; };
const wochenOrt = (iso) => { const d = new Date(`${iso}T12:00:00`); return `/plan/kw${isoWeek(d)}-${isoJahr(d)}`; };

/** Eine Zeile in der Form der gemeinsamen Liste (kern/liste.js), damit sie sich öffnet, färbt und zählt wie jede andere. */
const zeile = (heute, { id, was, wo = null, tag, ziel, geste, schwere = "info", anzahl = 1 }) => ({
  id: `vorschau:${id}`, art: "kommt", regel: "vorschau", was, wo, wann: tagWort(tag), bis: bisText(tag, heute), tag, schwere, dringend: false, anzahl, rang: 0,
  ids: [`vorschau:${id}`], ziel: { anker: null, reiter: null, pfad: `/${ziel.view}`, ...ziel, text: geste }, geste, person: null, meins: true, kommt: true, quelle: "Vorschau", warumDu: null, folge: null, warum: null, such: [], spaeter: [],
});

/** Wer die Karte « Scheine, die bald enden » sieht (SCHEINE_WER der Schale), sieht sie auch hier. */
const SCHEINE_WER = new Set(["verwaltung", "einsatzleiter", "chefin", "master"]), FEIERTAG_WER = new Set(["einsatzleiter", "lohn", "chefin", "master"]);

/**
 *  @param plan   { weeks, sd, antraege, vw } : was die Schale diesem Profil schon gibt (lagePlan) ; vw : useVerwaltung()
 *  @param liste  die gemeinsame Liste : ein Tag, den sie für dieselbe Sache schon trägt, kommt nicht zweimal
 *  @returns { zeilen, nichtGelesen }
 */
export function kommtNoch({ profil, plan = null, liste = null, jetzt }) {
  const aus = { zeilen: [], nichtGelesen: [] }; if (!istProfil(profil) || profil === "mitarbeiter") return aus;
  const heute = berlinJetzt(jetzt).tag, ende = berlinTagPlus(heute, MONAT_BIS), auf = ansichtenVon(profil), P = plan || {}, alle = [...L(liste && liste.eintraege), ...L(liste && liste.danach)], dazu = (z) => aus.zeilen.push(zeile(heute, z));
  const versuch = (wort, f) => { try { if (f() === false) aus.nichtGelesen.push(wort); } catch (e) { console.warn("[vorschau]", wort, e && e.message); aus.nichtGelesen.push(wort); } };

  if (SCHEINE_WER.has(profil)) versuch("Scheine und Nachweise", () => {
    const v = P.vw; if (!v || v.laedt || v.lesefehler || v.ohneWert || !L(P.sd && P.sd.mitarbeiter).length) return false;
    const je = new Map(); for (const x of scheineZwischen({ maDokumente: v.maDokumente, dokumentTypen: v.dokumentTypen, mitarbeiter: P.sd.mitarbeiter, jetzt: new Date(jetzt), von: heute, bis: ende })) je.set(x.bis, [...(je.get(x.bis) || []), x]);
    const papiere = auf.includes("dokumente"), genannt = new Set(alle.filter((e) => /^(nachweis_laeuft_ab|pflicht_vor_einsatz)$/.test(e.regel) && e.tag >= heute).map((e) => s(e.person)).filter(Boolean));
    for (const [tag, l] of je) if (l.length > 2 || !l.every((x) => genannt.has(x.name))) dazu({ id: `scheine:${tag}`, tag, anzahl: l.length, was: l.length === 1 ? `${l[0].typ} endet` : `${l.length} Scheine von ${n1(new Set(l.map((x) => x.maId)).size, "Person", "Personen")} enden`,
      wo: l.length === 1 ? l[0].name : namen([...l.reduce((m, x) => m.set(x.typ, (m.get(x.typ) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).map(([t]) => t)), schwere: "orange", ziel: papiere ? { view: "dokumente" } : { view: "lage", anker: "scheine.ende" }, geste: papiere ? "Dokumente öffnen" : "Ansehen" });
    return true;
  });

  const weeks = L(P.weeks), planer = auf.includes("plan") && darfSchreiben("plan", profil, schreibRechteAktuell());
  const planDa = weeks.length > 0 && !planZeitraumUngelesen(weeks, heute, ende), tage = new Map(), offen = new Map();
  const planen = () => {   // nur die Wochen des Fensters werden entfaltet
    for (const w of weeks) {
      const mo = isoDay(dayDate(w.monday, 0)); if (!mo || mo > ende || berlinTagPlus(mo, 6) < heute) continue;
      for (const e of weekEinsaetze(w)) if (geplanteSchicht(e) && s(e.name)) { const t = berlinTagPlus(mo, Number(e.tag)); tage.set(t, (tage.get(t) || 0) + 1); }
      for (const o of offenePosten(w)) { const t = berlinTagPlus(mo, Number(o.d)); offen.set(t, [...(offen.get(t) || []), o]); }
    }
  };
  if (planer || FEIERTAG_WER.has(profil)) versuch("Wochenplan", () => {
    if (!planDa) return false; planen();
    if (planer) {
      const wt = (new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7;
      for (let mo = berlinTagPlus(heute, 7 - wt); mo <= ende; mo = berlinTagPlus(mo, 7)) {
        if (Array.from({ length: 7 }, (_, i) => berlinTagPlus(mo, i)).some((t) => tage.has(t) || offen.has(t))) continue;
        const d = new Date(`${mo}T12:00:00`); dazu({ id: `plan:${mo}`, tag: mo, was: `Ab KW ${isoWeek(d)} ist noch nichts geplant`, schwere: "orange", ziel: { view: "plan" }, geste: "Wochenplan öffnen" }); break;
      }
      const schon = new Set(alle.filter((e) => e.tag && (e.regel === "ausfall" || /unbesetzt|niemand eingeteilt|ohne besetzung/i.test(`${e.was} ${e.regel}`))).map((e) => e.tag));
      for (const [t, l] of offen) if (t > heute && t <= ende && !schon.has(t)) dazu({ id: `offen:${t}`, tag: t, anzahl: l.length, was: n1(l.length, "Platz ist noch ohne Person", "Plätze sind noch ohne Person"), wo: namen(l.map((o) => o.baustelle)), schwere: "orange", ziel: { view: "plan", pfad: wochenOrt(t) }, geste: "Wochenplan öffnen" });
    }
    if (FEIERTAG_WER.has(profil)) for (const j of new Set([heute, ende].map((t) => Number(t.slice(0, 4))))) for (const f of feiertageJahr(P.sd, j).tage) if (f.datum > heute && f.datum <= ende && tage.has(f.datum))
      dazu({ id: `feiertag:${f.datum}`, tag: f.datum, was: `Feiertag${f.name ? `: ${f.name}` : ""}`, wo: `${n1(tage.get(f.datum), "Schicht", "Schichten")} geplant`, ziel: { view: "plan", pfad: wochenOrt(f.datum) }, geste: "Wochenplan öffnen" });
    return true;
  });

  const urlaubSchirm = ["antr", "abwesenheiten"].filter((v) => auf.includes(v));
  if (urlaubSchirm.length && siehtAltAntrag(profil, "urlaub")) versuch("Urlaub", () => {
    if (!Array.isArray(P.antraege)) return false; const je = new Map(), kalender = urlaubSchirm.includes("abwesenheiten") ? { view: "abwesenheiten" } : { view: "antr" };
    for (const a of P.antraege) {
      if (!a || a.typ !== "urlaub" || a.geloescht || a.deletedAt) continue; const von = s(a.von).slice(0, 10); if (!(von > heute && von <= ende)) continue;
      if (a.status === "genehmigt") je.set(von, [...(je.get(von) || []), a]);
      else if (urlaubSchirm.includes("antr") && ["beantragt", "eingereicht", "offen"].includes(a.status) && !alle.some((e) => e.regel === "abwesenheit_offen" && L(e.ids).concat(L(e.such)).some((i) => s(a.id) && s(i).includes(s(a.id))))) dazu({ id: `antrag:${a.id}`, tag: von, was: "Urlaub beginnt, der Antrag wartet noch auf eine Antwort", wo: s(a.name), schwere: "orange", ziel: { view: "antr" }, geste: "Antrag öffnen" });
    }
    for (const [tag, l] of je) dazu({ id: `urlaub:${tag}`, tag, was: l.length === 1 ? "Urlaub beginnt" : `Urlaub beginnt für ${l.length} Personen`, wo: namen(l.map((a) => a.name)), ziel: kalender, geste: "Abwesenheiten öffnen" });
    return true;
  });
  return aus;
}

/** Was die Lage zuletzt für dieses Profil in der Hand hatte (useKommt1226.js) : damit Wily aus denselben Quellen antwortet. */
let PLAN = null;
export const vorschauPlanMerken = (profil, plan) => { PLAN = { profil, plan }; };
export const vorschauPlan = (profil) => (PLAN && PLAN.profil === profil ? PLAN.plan : null);

const abstand = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
/** Was noch kommt, in derselben Form wie die Sachen der Liste (sachenVon, lageListe.js). */
const kommtSachen = (kommt) => L(kommt && kommt.zeilen).map((e) => ({ id: e.id, eintraege: [e], n: 1, dazu: true, danach: false }));
const ersterTag = (x) => x.eintraege.map((e) => s(e.tag)).filter(Boolean).sort()[0] || null;
const fach = (tag, heute) => { if (!tag) return HORIZONT.OHNE; const d = abstand(heute, tag); return d <= 0 ? HORIZONT.HEUTE : d <= WOCHE_BIS ? HORIZONT.WOCHE : d <= MONAT_BIS ? HORIZONT.MONAT : HORIZONT.SPAETER; };
const rot = (e) => e.schwere === "rot" || e.dringend;

/**
 *  Die Fächer der Vorschau : die gemeinsame Liste und was sonst noch kommt, jede Sache einmal.
 *  Heute : die Reihenfolge der Liste (was am meisten eilt). Danach : Dringendes zuerst, dann der Tag, dann das Gewicht.
 *  Dieselbe Sache am selben Tag mit demselben Knopf (vierzigmal « Nachweis läuft ab ») ist EINE Zeile, die sich aufklappt ; die Zahl zählt jede Sache.
 */
export function vorschauFaecher(liste, kommt, jetzt) {
  const heute = berlinJetzt(jetzt).tag, aus = Object.fromEntries(Object.values(HORIZONT).map((h) => [h, []]));
  // gezählt wie der Satz oben (« Bei dir liegen 34 Sachen ») : eine Sache mit vier Fällen ist eine. Jeder Fall steht in dem Fach seines Tages : 8 Nachweise fehlen heute, 46 diese Woche,
  // und die 46 gehören nicht unter « Heute ». Reicht eine Sache in zwei Fächer, zählt sie in beiden.
  const zahl = {}; for (const x of [...sachenVon(liste || {}), ...kommtSachen(kommt)]) { const je = new Map(); for (const e of x.eintraege) { const h = fach(e.tag, heute); je.set(h, [...(je.get(h) || []), e]); }
    for (const [h, l] of je) { aus[h].push(...l); (zahl[h] ||= []).push(je.size === 1 ? x : { ...x, n: Math.min(x.n, l.length), mehrfach: true }); } }
  for (const h of [HORIZONT.WOCHE, HORIZONT.MONAT, HORIZONT.SPAETER]) aus[h] = aus[h].map((e, i) => [e, i]).sort(([a, i], [b, j]) => rot(b) - rot(a) || s(a.tag || "9").localeCompare(s(b.tag || "9")) || (b.rang || 0) - (a.rang || 0) || i - j).map(([e]) => e);
  return Object.fromEntries(Object.entries(aus).map(([h, l]) => [h, { anzahl: sachenZahl(zahl[h]), mehrfach: L(zahl[h]).some((x) => x.mehrfach), zeilen: zusammen(l) }]));
}
/** Ab drei gleichen Sachen : eine Zeile mit ihren Gliedern, am Platz der ersten. */
function zusammen(l) {
  const g = new Map(); for (const e of l) { const k = e.kommt ? e.id : [e.regel, e.zustand, e.was, e.geste, e.ziel && e.ziel.view, rot(e)].map(s).join("|"); g.set(k, [...(g.get(k) || []), e]); }
  return [...g.values()].flatMap((x) => (x.length < 3 ? x : [{ ...x[0], id: `gruppe:${x[0].id}`, glieder: x }]));
}
/** « bis Fr 01.01.2027 » : was « Diese Woche » und « Dieser Monat » meinen. */
export const fensterText = (h, jetzt) => { const heute = berlinJetzt(jetzt).tag, bis = h === HORIZONT.WOCHE ? WOCHE_BIS : h === HORIZONT.MONAT ? MONAT_BIS : null; return bis === null ? "" : `${tagWort(berlinTagPlus(heute, h === HORIZONT.WOCHE ? 1 : WOCHE_BIS + 1))} bis ${tagWort(berlinTagPlus(heute, bis))}`; };
/** Die Dimension « Fehlt in den nächsten Tagen » : was noch bevorsteht, nicht, was schon überfällig ist oder kein Datum hat. */
export function vorschauDimension(liste, kommt, jetzt) {
  const heute = berlinJetzt(jetzt).tag, bis = berlinTagPlus(heute, MONAT_BIS);
  const vorn = (e) => e.art !== "ablauf" && dimensionVonRegel(e.regel).id === DIMENSION.VORSCHAU && e.tag && e.tag >= heute && e.tag <= bis, dringend = (x) => x.eintraege.some(rot);
  return sachenVon(liste || {}).map((x) => ({ ...x, eintraege: x.eintraege.filter(vorn) })).filter((x) => x.eintraege.length).map((x) => ({ ...x, id: x.eintraege[0].id }))
    .concat(kommtSachen(kommt)).sort((a, b) => dringend(b) - dringend(a) || ersterTag(a).localeCompare(ersterTag(b)));
}
