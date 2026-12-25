// ============================================================
//  DER ZWILLING LÖST · TANKBELEG UND LEISTUNGSNACHWEIS, DIE TÜREN (JUMEAU-1, 24.12.2026). Frisch gelesen, genau die gezeigten Dinge, eine Glocke je Person (erinnern.js).
//  Tankbeleg : dieselbe Regel wie der Schirm Kraftstoff (belegFehlt). Die Mahnstufe steigt hier nicht.
//  Leistungsnachweis : dieselbe Anforderung wie im LN-Management (lnAnfrageRepository.anfordern), ihre Glocke geht gesammelt hinaus und fällt, wenn der Nachweis da ist.
// ============================================================
import { anzeigeTag, berlinTag, dayDate, isoDay, montagLokal, montagVonWeekTag } from "../../dates.js";
import { erinnern, erinnernZurueck } from "./erinnern.js";
import { lnWissenSetzen } from "./u-erinnern.js";
import { ids, nichts } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), UNGELESEN = "Gerade nicht gelesen. Es wurde nichts gesendet.";
const spur = async (e) => { try { const { logEreignis, ohneWarten } = await import("../../verlauf.js"); await ohneWarten(logEreignis(e)); } catch (err) { console.warn("[zwilling-loesen] Verlauf", err && err.message); } };

async function belegErinnern({ dinge }, wer) {
  const [{ kraftstoffRepository }, { belegFehlt }, { euro }] = await Promise.all([import("../../../modules/kraftstoff/repository.js"), import("../../../modules/kraftstoff/logic.js"), import("../../format.js")]);
  const { leseFehlerFuer } = await import("../../leseFehler.js"), s = await kraftstoffRepository.leitstand(), alle = Array.isArray(s) ? s : s && s.anfragen; if (!Array.isArray(alle) || (leseFehlerFuer && leseFehlerFuer("state:fuelreq"))) return nichts(dinge, UNGELESEN);
  const je = new Map(alle.map((a) => [txt(a.id), a])), zeilen = [], nicht = [], von = new Map();
  for (const id of dinge) {
    const a = je.get(id.replace(/^anfrage:/, "")); if (!a) { nicht.push([id, "Diese Tankanfrage gibt es nicht mehr."]); continue; } if (!belegFehlt(a, wer.jetzt)) { nicht.push([id, "Der Beleg ist schon da oder wird nicht mehr gebraucht."]); continue; }
    if (!txt(a.maId)) { nicht.push([id, "Zu dieser Anfrage ist keine Person eingetragen."]); continue; }
    const b = a.beleg || {}, t = a.transaktion || {}, tag = berlinTag(a.schichtDatum || a.datum || t.gesendetAm || a.createdAt), eur = b.betragGesendet ?? t.betrag ?? a.betragFreigegeben;
    zeilen.push({ ding: id, an: `ma:${txt(a.maId)}`, name: txt(a.name || a.maName), text: [eur == null ? "" : euro(eur), tag ? `vom ${anzeigeTag(tag)}` : ""].filter(Boolean).join(" ") || "Tankbeleg", ...(b.id ? { glocke: `beleg-fehlt:${b.id}` } : {}) }); von.set(id, { a, b, eur });
  }
  const r = await erinnern({ ursache: "beleg", zeilen, nicht, meldung: { typ: "tankbeleg_fehlt", prioritaet: "wichtig", titel: "Tankbeleg fehlt", titel_mehr: "{n} Tankbelege fehlen", kopf: "Bitte Foto und Betrag einreichen:", ziel: { tab: "antr" } } }, wer);
  for (const id of r.getan) { const { a, b, eur } = von.get(id); spur({ domaene: "kraftstoff", aktion: "tankbeleg_erinnert", ref: b.id || a.id, details: { mitarbeiter: txt(a.maId) || null, betrag: eur == null ? null : euro(eur), aus: "Digitaler Zwilling" } }); }
  return r;
}

const ANFRAGE = /^lnanfrage:(.+)$/u;
/** « ln:<Montag>:<Kasten>-<Tag> » ; ohne Montag : die laufende Woche ; « ln-woche:<Montag>:<Kasten>:… » : alle fehlenden Tage dieser Baustelle in ihrer Woche (d: null). */
export function stelleVon(id, jetzt = new Date()) {
  const g = /^ln-woche:(\d{4}-\d\d-\d\d):(\d+)(?::|$)/.exec(txt(id)); if (g) return { montag: g[1], bi: +g[2], d: null };
  const m = /^(?:ln|schicht):(?:(\d{4}-\d\d-\d\d):)?(\d+)-(\d)$/.exec(txt(id)); if (!m) return null; if (m[1]) return { montag: m[1], bi: +m[2], d: +m[3] };
  const t = new Date(`${berlinTag(jetzt)}T12:00:00`); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return { montag: isoDay(t), bi: +m[2], d: +m[3] };
}
/** Die Dokumente der Ablage : daraus weiß man, welcher Nachweis schon ausgefüllt ist und nur noch die Unterschrift braucht. Nicht gelesen : null, dann gilt er als fehlend, wie bisher. */
const dokumente = async () => { try { const { dokumenteListeAbfrage } = await import("../../dokument/listenLeser.js"), l = await dokumenteListeAbfrage().queryFn(); return Array.isArray(l) ? l : null; } catch (e) { console.warn("[zwilling-loesen] Dokumente", e && e.message); return null; } };
/** Zurückgegeben : was daran nicht stimmt, so wie es im LN-Management steht. */
const mangel = (rec) => txt(rec && (rec.grundId === "sonstiges" ? rec.note || rec.motiv : [rec.motiv, rec.note].map(txt).filter(Boolean).join(", ")));
/** Frisch gelesen : wo der Nachweis fehlt, zurückgegeben wurde oder auf die Unterschrift wartet, und wer ihn schuldet ; null : nicht gelesen.
 *  `montage` : dazu jede Baustelle dieser Wochen (Vernetzung, lnFehlt1225.js). */
export async function lnFehlt(dinge, wer, montage = []) {
  const [{ planungRepository, wochenLesen }, M, { lnRepository }, { stammdatenLesen }, { lnVorhanden }, { schichtBeendet }, { lnEinreicherName }, { maByName }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../../modules/ln/management.js"), import("../../../modules/ln/repository.js"), import("../../lohnsaetze.js"), import("../../../modules/ln/logic.js"), import("../../../modules/abschluss/offen.js"), import("../../../modules/ln/einreicher.js"), import("../../lohn.js")]);
  const montag = (t) => { const m = montagVonWeekTag(t); return m ? isoDay(new Date(m)) : ""; }, alt = dinge.some((id) => ANFRAGE.test(id)) ? L(await (await import("../../../modules/ln/anfrageRepository.js")).lnAnfrageRepository.list()) : [];
  // eine Anforderung, die schon läuft (« lnanfrage:<id> ») : ihre Baustelle, ihre Woche
  const stelle = (id) => { const m = ANFRAGE.exec(id); if (!m) return stelleVon(id, wer.jetzt); const a = alt.find((x) => txt(x.id) === m[1]); return a && a.status === "offen" && montag(a.tag) ? { montag: montag(a.tag), bi: +a.bi, d: null } : { zu: a ? "Diese Anforderung ist schon erledigt." : "Diese Anforderung gibt es nicht mehr." }; };
  const ort = new Map(dinge.map((id) => [id, stelle(id)])), monate = new Set([...[...ort.values()].filter((s) => s && s.montag).map((s) => s.montag), ...montage]), tags = await planungRepository.listWeeks();
  const brauch = L(tags).filter((t) => monate.has(montag(t))), [wochen, ln, sd, dok] = await Promise.all([wochenLesen(brauch, { basis: false }), lnRepository.list(), stammdatenLesen(), dokumente()]);
  if (!wochen || !ln || !sd) return null;
  const je = new Map(L(wochen).map((w) => [isoDay(montagLokal(w.monday)), w])), boxen = new Map(), tagVon = new Map(), nicht = [], los = [];
  for (const m of montage) L((je.get(m) || {}).blocks).forEach((_, bi) => { const id = `ln-woche:${m}:${bi}:`; ort.set(id, stelleVon(id, wer.jetzt)); });
  for (const id of ort.keys()) {
    const s = ort.get(id), w = s && je.get(s.montag); if (s && s.zu) { nicht.push([id, s.zu]); continue; } if (!w) { nicht.push([id, s ? "Diese Woche ist gerade nicht gelesen." : "Zu dieser Sache ist keine Schicht genannt."]); continue; }
    if (!boxen.has(w)) { boxen.set(w, new Map(M.lnBaustellenboxen(w, ln, sd, dok).map((b) => [b.bi, b]))); tagVon.set(w, new Map(M.lnManagementListe(w, ln, sd, dok, wer.jetzt).map(({ bi, d, lnStatus, rec, dokument: blatt, sakra, team }) => [`${bi}|${d}`, { lnStatus, rec, dokument: blatt, sakra, team }]))); } const b = boxen.get(w).get(s.bi), tage = !b ? [] : b.tage.map((x) => ({ ...x, ...tagVon.get(w).get(`${s.bi}|${x.d}`) })).filter((x) => b.zaehlendTage.includes(x.d) && (s.d === null || x.d === s.d)), isoT = (x) => isoDay(dayDate(w.monday, x.d));
    if (!tage.length) { nicht.push([id, "Diese Schicht braucht keinen Nachweis mehr."]); continue; } const vorbei = tage.filter((x) => { const [von, bis] = txt(x.uhrzeit).split(/\s*[-–]\s*/); return schichtBeendet(isoT(x), von, bis, wer.jetzt.getTime()); });   // heute zählt, sobald das Ende der Schicht vorbei ist, wie in der Stadt
    if (!vorbei.length) { nicht.push([id, `Die Schicht vom ${anzeigeTag(isoT(tage[0]))} ist noch nicht vorbei.`]); continue; }
    const fehlt = b.lnStatus === "akzeptiert" ? [] : vorbei.filter((x) => (x.lnStatus === "abgeleitet" || !lnVorhanden(x.lnStatus)) && x.lnStatus !== "eingereicht");
    if (!fehlt.length) { nicht.push([id, vorbei.some((x) => x.lnStatus === "eingereicht") ? "Der Nachweis ist eingereicht und wartet auf die Prüfung." : "Der Nachweis ist schon da."]); continue; }
    const v = M.verantwortlicheDerBox(w, b.bi, sd), stand = [...new Set(fehlt.map((x) => (x.lnStatus === "abgelehnt" ? "abgelehnt" : x.lnStatus === "abgeleitet" ? "unterschrift" : "fehlt")))], unten = stand.length === 1 ? stand[0] : "";
    // zurückgegeben : wer ihn geschickt hat, schickt auch den neuen ; ist die Person nicht bekannt, wie sonst Sakra oder Team
    const einer = unten === "abgelehnt" ? [...new Set(fehlt.map((x) => lnEinreicherName(x, (n) => !!maByName(sd, n))))].map((n) => maByName(sd, n)).filter((m) => m && m.id).map((m) => ({ id: m.id, name: m.name })) : [], wen = einer.length ? einer : v.personen.filter((p) => p.id);
    const leer = unten === "unterschrift" ? fehlt.map((x) => x.dokument).find((x) => x && x.offen) : null; if (leer) { nicht.push([id, `Im ausgefüllten Nachweis ${leer.offen === 1 ? "fehlt noch eine Angabe" : `fehlen noch ${leer.offen} Angaben`}. Erst danach kann er unterschrieben werden.`]); continue; }
    if (!wen.length) { nicht.push([id, `Keine eindeutige Person für ${b.title} gefunden.`]); continue; }
    const warum = [...new Set(fehlt.map((x) => (x.lnStatus === "abgelehnt" ? mangel(x.rec) : "")).filter(Boolean))].join(", ");
    los.push({ id, b, w, stand: unten, blatt: (fehlt.find((x) => x.dokument) || {}).dokument || null, tag: `${fehlt.map((x) => anzeigeTag(isoT(x))).join(", ")}${fehlt.some((x) => x.lnStatus === "abgelehnt") ? ` (zurückgegeben${warum ? `: ${warum}` : ""})` : ""}`, wen, team: v.ganzesTeam, ende: isoT(tage[tage.length - 1]), vorbei: vorbei.length === tage.length });
  }
  return { los, nicht, dokumente: !!dok };
}
async function lnWissen({ dinge }, wer) { const r = await lnFehlt(ids(dinge), wer); if (r) lnWissenSetzen({ ...Object.fromEntries(r.nicht.map(([id, grund]) => [id, /nicht gelesen/.test(grund) ? null : { grund }])), ...Object.fromEntries(r.los.map((x) => [x.id, { an: x.wen.map((p) => [p.id, p.name]) }])) }); }
const HOCHLADEN = { tab: "antr", bereich: "ln" }, MELDUNG = Object.freeze({
  fehlt: { typ: "ln_angefordert", prioritaet: "wichtig", titel: "Leistungsnachweis fehlt", titel_mehr: "{n} Leistungsnachweise fehlen", kopf: "Bitte hochladen:", ziel: HOCHLADEN },
  abgelehnt: { typ: "ln_angefordert", prioritaet: "wichtig", titel: "Leistungsnachweis korrigieren", titel_mehr: "{n} Leistungsnachweise korrigieren", kopf: "Bitte einen neuen schicken:", ziel: HOCHLADEN },
  unterschrift: { typ: "ln_unterschrift_angefordert", prioritaet: "wichtig", titel: "Leistungsnachweis: Unterschrift fehlt", titel_mehr: "{n} Leistungsnachweise: Unterschrift fehlt", kopf: "Schon ausgefüllt, bitte in der App unterschreiben:", ziel: { tab: "heute" } },
  gemischt: { typ: "ln_angefordert", prioritaet: "wichtig", titel: "Leistungsnachweis offen", titel_mehr: "{n} Leistungsnachweise offen", kopf: "Bitte schicken oder unterschreiben:", ziel: HOCHLADEN },
});
async function lnErinnern({ dinge }, wer) {
  const r0 = await lnFehlt(dinge, wer); if (!r0) return nichts(dinge, UNGELESEN); const { los, nicht } = r0, heute = berlinTag(wer.jetzt), { lnAnfrageRepository } = await import("../../../modules/ln/anfrageRepository.js");
  const anfrage = new Map(), vorher = new Set(L(await lnAnfrageRepository.list()).filter((a) => a.status === "offen").map((a) => a.key)), neu = [];
  for (const { b, w, wen, team, stand } of los) if (stand !== "unterschrift" && !anfrage.has(b.key)) {   // eine Anforderung je Baustelle und Woche, wie im LN-Management
    try { anfrage.set(b.key, { a: await lnAnfrageRepository.anfordern({ key: b.key, tag: w.tag, bi: b.bi, titel: b.title, anr: b.anr, von: isoDay(b.von), bis: isoDay(b.bis), empfaenger: wen.map(({ id, name }) => ({ id, name })), ganzesTeam: team, wer: wer.name, clientRequestId: `zwilling:${b.key}:${heute}`, glocke: false }) }); if (!vorher.has(b.key)) neu.push(b.key); }
    catch (e) { anfrage.set(b.key, { grund: txt(e && e.message) || "Nicht angefordert." }); }
  }
  const zeilen = []; for (const { id, b, tag, wen, stand, blatt } of los) { const q = anfrage.get(b.key) || {}; if (stand === "unterschrift") { for (const p of wen) zeilen.push({ ding: id, an: `ma:${p.id}`, name: p.name, text: `${b.title}, ${tag}`, ...(blatt && blatt.id ? { glocke: `ln-zur-unterschrift:${blatt.id}:v${blatt.version || 1}:ma:${p.id}` } : {}) }); continue; } if (q.grund) { nicht.push([id, q.grund]); continue; } for (const p of wen) zeilen.push({ ding: id, an: `ma:${p.id}`, name: p.name, text: `${b.title}, ${tag}`, glocke: `ln-anfrage:${q.a.id}:${p.id}` }); }
  const stand = new Set(los.map((x) => x.stand)), r = await erinnern({ ursache: "ln", zeilen, nicht, meldung: MELDUNG[stand.size === 1 ? [...stand][0] : ""] || MELDUNG.gemischt }, wer);
  return r.zurueck ? { ...r, zurueck: { porte: "lnErinnernZurueck", args: { ...r.zurueck.args, neu } } } : r;
}
async function lnErinnernZurueck({ neu, ...args }, wer) {
  const r = await erinnernZurueck(args, wer); if (!r.getan.length) return r;
  const { lnAnfrageRepository } = await import("../../../modules/ln/anfrageRepository.js"); for (const key of L(neu)) await lnAnfrageRepository.erledigen({ key, grund: "Im Zwilling zurückgenommen" }); return r;
}
/** Vor dem Druck (rechnung-nachweise) : bei welchen Sachen wird wirklich jemand gefragt ; nicht gelesen : null. */
async function lnErinnernKann({ dinge }, wer) { const r = await lnFehlt(ids(dinge), wer); return r ? r.los.map((x) => x.id) : null; }
export const TUEREN = { belegErinnern, lnErinnern, lnErinnernKann, lnWissen, lnErinnernZurueck, erinnernZurueck };
