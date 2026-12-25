// ============================================================
//  UN DOSSIER, DU PROBLÈME À LA PREUVE · DAS DOSSIER WANDERT (V7, FONCTIONS-1, 25.12.2026 ; ordre du Chef de 01:56). Schlüssel : zwilling:dossier_1225 (AUS : alles wie gestern).
//  Das Relais gibt es schon : die Aufgabe der Koordination. Wer sie bekommt, hat eine Glocke ; ist sie erledigt, hat sie der, der sie gegeben hat. Hier steht nur der Faden dazwischen :
//    hin      relaisFeld(wer) : die Aufgabe merkt sich ihre Sachen (refTabelle « zwilling », refId : je Zeile Ursache, Nummer, bei wenigen auch Name und Grund). ausfuehren.js legt sie in `wer.relais`.
//    dort     sachenVon(aufgabe) : der Dienst sieht auf seiner Aufgabe die echten Knöpfe der Sache (meldung.js) ; löst er sie, geht die Aufgabe mit zu (ausfuehren.js, u-relais-tueren.js).
//    zurück   relaisStand : « Liegt bei Kraftstoff seit 10:20 » → « Zurück von Kraftstoff, 11:05 ». « geprüft » steht nur da, wo jemand geprüft hat.
//  PUR bis auf relaisLesen (liest nur).
// ============================================================
import { dossierAn } from "./beweis-lauf.js";
import { DIENST } from "./vertrag.js";
import { wann } from "./erinnern.js";

export const RELAIS_REF = "zwilling"; const MELDUNG = "=";
const MAX = 200, AUSFUEHRLICH = 10, L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).replace(/[\t\n]+/gu, " ").trim();
/** Die Sachen eines Drucks : die der Tür, und die Meldungen, unter denen die Seite sie kennt. */
export function relaisVon(ursache, dinge) {
  const m = new Map(), dazu = (u, d, id) => { const k = `${u}|${id}`; if (!/^aufgabe:/u.test(id) && !m.has(k)) m.set(k, { u, id, zu: d.id, name: txt(d.name).slice(0, 80), grund: txt(d.grund).slice(0, 160) }); };
  for (const d of L(dinge)) { dazu(d.u || ursache, d, d.id); for (const v of L(d.von)) dazu(ursache, d, v); }
  for (const d of L(dinge)) if (d.statt && L(dinge).filter((x) => x.statt && x.statt.id === d.statt.id).length >= d.statt.n) dazu(d.statt.u, d, d.statt.id);   // die Aufgabe trägt nur die Meldung : gelöst ist sie, wenn alles dahinter gelöst ist
  return [...m.values()];
}
/** Was eine Tür in ihre neue Aufgabe schreibt : `...relaisFeld(wer)` ; `nur` : die Sachen dieser einen Aufgabe, wenn eine Tür mehrere schreibt. */
export function relaisFeld(wer, nur = null, an = dossierAn) {
  const l = L(wer && wer.relais).filter((x) => !nur || nur.includes(x.zu)).slice(0, MAX); if (!l.length || !an()) return {}; const lang = l.length <= AUSFUEHRLICH;
  return { refTabelle: RELAIS_REF, refId: l.map((x) => { const nur = x.zu !== undefined && x.zu !== x.id, wort = lang && (x.name || x.grund); return [x.u, txt(x.id), ...(wort || nur ? [wort ? x.name || "" : "", wort ? x.grund || "" : ""] : []), ...(nur ? [MELDUNG] : [])].join("\t"); }).join("\n") };
}
/** Eine Aufgabe → ihre Sachen [{ u, id, name, grund, meldung? }] ; `meldung` : nur die Zeile, unter der die Sache daneben gemeldet war. Sie zählt nicht als eigene Sache, sonst ginge die Aufgabe nie zu. */
export const sachenVon = (t) => (t && t.refTabelle === RELAIS_REF ? String(t.refId || "").split("\n").map((z) => { const [u, id, name = "", grund = "", m = ""] = z.split("\t"); return { u, id, name, grund, ...(m === MELDUNG ? { meldung: true } : {}) }; }).filter((x) => x.u && x.id) : []);

export const OFFEN = Object.freeze(["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"]);
/** Nach diesen Türen ist die Sache selbst zu Ende. Bitten, weitergeben, erinnern, eine neue Frist, ein Zwischenschritt stehen nicht hier : dann bleibt die Aufgabe offen. */
export const LOEST = new Set(`planZusageBestaetigen planZusageErsatz ersatzEinsetzen rsBelegFreigeben rsBelegAblehnen rsBelegSelbst rsBelegVerloren rsTankgeldFrei rsTankgeldNein rsRueckgabeAnnehmen rsRueckgabeBuchen rsTuev rsSchein rsVersicherung rsFahrzeugBereit
  rsBedarfGeben rsWunschGeben rsWunschNein rsLieferung rsRepariert vwNachweisDatum vwNachweisGeprueft vwAntragGenehmigen vwAntragAblehnen lohnSatzEintragen lohnPnrEintragen lohnVorschussEntscheiden lohnAbzuegeEntscheiden lohnKlaerungGeklaert lohnBezahltBestaetigen
  geldRechnungBezahlt geldKostenEntscheiden geldKostenBaustelle nwLnAnnehmen nwNichtStattgefunden nwProjektAnlegen nwProjektZuordnen nwProjektErgaenzen nwNachtrag pbVormerken ukMietende wfBettBuchen wfKeinBett wfAuszug stammAdresse stammAdressePlan
  btFreiesBett btGilt btProblemFertig btUmzug btVertragAuszug btVertragBis btVertragEnde wfWohntNoch wfZeileAdresse wfZeileStart stammStartadresse bueroAkteVerbinden bueroDoppeltSchliessen bueroZugangSperren faAuto faFahrzeugGeben faProblemKlar faVorschlagWeg faZusageEintragen
  geldRechnungNummer lohnMonatSchliessen nwDurchgefuehrt nwProjektWert planSakra planUhrzeit rsAusbuchen rsMeldungAusgeben rsMeldungWeg rsMieteBis rsMieteZurueck rsReparaturFrei rsRueckgabeAblehnen rsStueckStorno rsUebergabeNicht rsUmbuchen rsVerloren rsVerlustAblehnen rsVerlustUebernehmen
  rsFahrtWagen rsFahrzeugWeg meldungBestaetigen meldungGelesen nachrichtAntworten nachrichtLesen schrittErledigen vorgangErsatz vorgangGeklaert`.split(/\s+/u));
/** Türen mit mehreren Schritten : hier zählt der Knopf. */
export const LOEST_KNOPF = new Set("nk-massnahme nk-massnahme-eigene nk-schliessen unfall-fertig schulung-termin massnahme-fertig massnahme-ablehnen recht-geben".split(" "));
export const loestWirklich = (porte, knopf = "") => LOEST.has(String(porte || "")) || LOEST_KNOPF.has(String(knopf || ""));
const WEG = ["storniert", "verworfen"], dienst = (p) => txt(DIENST[p]).replace(/^(?:die|den|das) /u, "");
/** « beim Fuhrpark », « bei der Verwaltung », « bei Kraftstoff » ; « vom … », « von der … », « von … ». */
const bei = (p, name) => (/^die /u.test(DIENST[p] || "") ? `bei der ${name}` : /^(?:den|das) /u.test(DIENST[p] || "") ? `beim ${name}` : `bei ${name}`), von = (p, name) => bei(p, name).replace(/^beim/u, "vom").replace(/^bei/u, "von");
const zeit = (v) => { const d = new Date(v || ""); return Number.isNaN(d.getTime()) ? null : d; };
/** Wo die Sache gerade liegt, aus ihrer letzten Aufgabe. → { stand: 'liegt' | 'zurueck' | 'geprueft', dienst, am, von, wort } | null */
function standVon(t, wer, jetzt) {
  const s = t.status || "offen", wo = dienst(t.besitzerRolle) || txt(t.besitzerName), mein = !!wer && !!t.besitzerRolle && t.besitzerRolle === wer.drole; if (!wo || WEG.includes(s) || t.geloescht) return null; const w = (v) => { const d = zeit(v); return d ? wann(d, jetzt) : ""; }, seit = w(t.nachbesserungAm || t.uebergabeAm || t.createdAt);
  const B = bei(t.besitzerRolle, wo), V = von(t.besitzerRolle, wo), kern = { dienst: t.besitzerRolle || "", name: wo, bei: B, vonWem: V, aufgabe: t.id };
  if (s === "geprueft") return { ...kern, stand: "geprueft", am: t.geprueftAm || t.updatedAt, wort: `Zurück ${V}: geprüft, ${w(t.geprueftAm || t.updatedAt)}` };
  if (s === "erledigt") return { ...kern, stand: "zurueck", am: t.erledigtAm || t.updatedAt, wort: `Zurück ${V}, ${w(t.erledigtAm || t.updatedAt)}`, antwort: txt(t.nachweis).slice(0, 160) };
  if (s === "blockiert") return { ...kern, stand: "zurueck", am: t.blockiertAm || t.updatedAt, wort: `Zurück ${V}, ${w(t.blockiertAm || t.updatedAt)}`, antwort: txt(t.blockGrund).slice(0, 160) };
  return { ...kern, stand: "liegt", am: t.nachbesserungAm || t.uebergabeAm || t.createdAt, wort: mein ? `In deinen Aufgaben seit ${seit}` : `Liegt ${B} seit ${seit}` };
}
/** { [ding.id]: STAND } für die Dinge einer Stelle (Nummern, oder { id, auch: [{ u, id }] } aus meldung.js#mitGemeint) ; die jüngste Aufgabe gilt. */
export function relaisStand(todos, ursache, dinge, { wer = null, jetzt = new Date() } = {}) {
  const je = new Map(); for (const t of L(todos)) for (const x of sachenVon(t)) { const k = `${x.u}|${x.id}`, a = je.get(k); if (!a || String(a.createdAt || "") < String(t.createdAt || "")) je.set(k, t); }
  const aus = {}; if (!je.size) return aus; const S = (u, id) => { const t = je.get(`${u}|${id}`); return t ? standVon(t, wer, jetzt) : null; };
  for (const d of L(dinge)) { const id = d.id || d, auch = L(d.auch).map((x) => S(x.u, x.id)), s = S(ursache, id) || (auch.length && auch.every(Boolean) ? auch.find((x) => x.stand === "liegt") || auch[0] : null); if (s) aus[id] = s; } return aus;
}
export const RELAIS_HAUS = Object.freeze({ async todos(wer) { const s = await (await import("../../../modules/koordination/repository.js")).koordinationRepository.uebersicht({ drole: wer.drole }); return s && !s.leseFehler && Array.isArray(s.todos) ? s.todos : null; } });
/** Liest, wo jede Sache liegt. Aus, nicht gelesen oder nichts : {}. */
export async function relaisLesen(ursache, dinge, wer, { H = RELAIS_HAUS, an = dossierAn, jetzt = new Date() } = {}) {
  if (!an() || !L(dinge).length || !wer || !wer.drole) return {}; try { const t = await H.todos(wer); return t ? relaisStand(t, ursache, dinge, { wer, jetzt }) : {}; } catch (e) { console.warn("[zwilling-loesen] Relais", e && e.message); return {}; }
}
/** Für die Stadt (« loesung-schon ») : je Ding der letzte Stand, Erinnerung oder Relais. Was zurück ist, behält seine Knöpfe (`offen`). */
export function schonMit(erinnert, relais, jetzt = new Date()) {
  const aus = { ...erinnert }; for (const [id, s] of Object.entries(relais || {})) { const e = aus[id]; if (e && String(e.am || "") > String(s.am || "")) continue; aus[id] = { am: s.stand === "liegt" ? jetzt.toISOString() : s.am, von: s.name, wort: s.antwort ? `${s.wort}: ${s.antwort}` : s.wort, relais: s.stand, offen: s.stand !== "liegt" }; } return aus;
}
/** Ein Satz für die ganze Stelle : alle Dinge am selben Ort, sonst wie viele. */
export function relaisSatz(je, anzahl) {
  const l = Object.values(je || {}); if (!l.length) return ""; const w = [...new Set(l.map((x) => x.wort))], a = l.length === 1 && l[0].antwort ? `: ${l[0].antwort}` : ""; if (w.length === 1 && l.length >= anzahl) return `${w[0]}${a}`;
  const n = new Map(); for (const x of l) { const k = x.stand === "liegt" ? `liegt ${x.bei}` : `zurück ${x.vonWem}`; n.set(k, (n.get(k) || 0) + 1); } return [...n].map(([k, z]) => `${z} ${k}`).join(", ");
}
/** V7 im Dossier (dossier1225.js, `liegtBei`) : liegt etwas davon bei einem Dienst, steht dort, bei wem und seit wann ; sonst null. */
export function dossierMitRelais(dossier, je) { if (!dossier) return dossier; const l = L(dossier.dinge).map((d) => (je || {})[d.id]).filter((x) => x && x.stand === "liegt" && x.dienst).sort((a, b) => String(a.am).localeCompare(String(b.am))); return { ...dossier, liegtBei: l.length ? { dienst: l[0].dienst, seit: l[0].am } : null }; }
