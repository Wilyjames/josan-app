// ============================================================
//  DER ZWILLING LÖST · EIN FREIES FAHRZEUG (A4, 25.12.2026) — für « Fahrzeug fehlt im Wochenplan » und für das « Fahrzeug-Problem » einer Fahrgemeinschaft.
//  Gerechnet wird wie im Bildschirm « Fahrzeugbedarf aus dem Wochenplan » (fuhrpark/planBedarf.js) : fahrbereit, TÜV bis zum letzten Tag, genug Plätze, niemand sonst eingetragen.
//  Dazu, was dieser Bildschirm nicht sieht : eine offene Panne, und eine andere Fahrt, die dieses Auto an dem Tag schon hat. So steht nur zur Wahl, was wirklich frei ist.
//  Nur lesen und rechnen ; geschrieben wird mit `periode…` und `fahrt…` durch die Türen des Fuhrparks und der Fahrgemeinschaft.
// ============================================================
import { anzeigeTag, berlinTag, dayDate, isoDay } from "../../dates.js";
import { abHeute } from "../../abHeute1223.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), klein = (v) => txt(v).normalize("NFC").toLowerCase().replace(/\s+/gu, " ");
const kz = (f) => txt(f && f.kennzeichen) || txt(f && f.name) || "Fahrzeug", RUECK = "Im Zwilling zurückgenommen", ANDERS = "Das hat sich inzwischen geändert. Es wird nichts überschrieben.";
const FG = () => import("../../../modules/fahrgemeinschaft/repository.js"), BEDARF = () => import("../../../modules/fuhrpark/planBedarf.js"), LEBT = ["Bestätigt", "Problem", "Änderung erforderlich"];
const zeitraum = (b) => (b.von === b.bis ? anzeigeTag(b.von) : `${anzeigeTag(b.von)} bis ${anzeigeTag(b.bis)}`);

/** Welche Autos an welchem Tag schon in einer Fahrt stehen : [{ datum, fahrzeugId, fahrer, id }]. */
export async function fahrten() {
  const R = await FG(), [neu, hand] = await Promise.all([R.fahrgemeinschaftenRepository.liste(), R.fahrgemeinschaftRepository.liste()]);
  return [...L(neu).filter((f) => LEBT.includes(f.status)).map((f) => ({ id: f.id, datum: f.datum, fahrzeugId: f.fahrzeugId, fahrer: txt(f.fahrer && f.fahrer.maId) })), ...L(hand).filter((f) => !f.deletedAt && !f.storniert).map((f) => ({ id: f.id, datum: txt(f.datum).slice(0, 10), fahrzeugId: f.fahrzeugId, fahrer: txt(f.fahrerId), hand: true }))].filter((f) => f.fahrzeugId && f.fahrzeugId !== "privat");
}
/** Freie Autos für { von, bis, maId, plaetzeNoetig }, das passendste zuerst. `ausser` : Kennungen, die nicht in Frage kommen ; `fahrtId` : die Fahrt, für die gesucht wird. */
export async function frei({ q, F, b, ausser = [], fahrtId = "" }) {
  const [{ fahrzeugVorschlaege }, { offenePannen }] = await Promise.all([BEDARF(), import("../../../modules/assistent/voll1224/rsFuhrpark.js")]);
  const weg = new Set([...ausser, ...F.filter((f) => f.id !== fahrtId && f.datum >= b.von && f.datum <= b.bis && !(b.maId && f.fahrer === b.maId)).map((f) => f.fahrzeugId)]);
  return fahrzeugVorschlaege({ bedarf: b, fahrzeuge: L(q.fahrzeuge).filter((f) => !f.deletedAt && !weg.has(f.id) && !offenePannen(q, f.id).length), zuordnungen: L(q.zuordnungen), protokolle: L(q.protokolle), max: 50 });
}
const alsWahl = (l, q) => l.map((v) => { const f = L(q.fahrzeuge).find((x) => x.id === v.fahrzeugId) || v; return [v.fahrzeugId, [kz(f), txt(f.name) !== kz(f) ? txt(f.name) : ""].filter(Boolean).join(" · "), L(v.gruende).join(" · ")]; });

// ---------- Fahrzeug fehlt im Wochenplan ----------
/** Plan und Stamm einmal je Druck ; der Fuhrpark und die Fahrten vor jedem Schritt neu. */
let LAEUFT = null;   // drei Knöpfe fragen gleichzeitig : eine Lesung, die gerade läuft, gilt für alle ; danach wird wieder frisch gelesen
export async function bedarfWelt(HAUS, wer) {
  const lese = LAEUFT || (LAEUFT = Promise.all([HAUS.plan(), import("../../lohnsaetze.js").then((m) => m.stammdatenLesen())]).finally(() => { LAEUFT = null; })), [weeks, stamm] = await lese;
  return { weeks, stammdaten: stamm || {}, heute: berlinTag(wer.jetzt), jetzt: wer.jetzt };
}
/** Die offenen Bedarfe hinter einem Ding : « fz-bedarf:<Montag>:<Person>:<von>_<bis> » oder die Schicht, der das Auto fehlt. */
async function bedarfe({ art, id }, W, q) {
  const { fahrzeugBedarf, bedarfWochen } = await BEDARF(), alle = fahrzeugBedarf({ data: { weeks: W.weeks, stammdaten: W.stammdaten }, montage: bedarfWochen(W.jetzt), mitarbeiter: L(W.stammdaten.mitarbeiter), fahrzeuge: L(q.fahrzeuge).filter((f) => !f.deletedAt), zuordnungen: L(q.zuordnungen), protokolle: L(q.protokolle), fuehrerscheine: q.fuehrerscheine || {}, vorschlagMax: 0 }).filter((b) => b.bis >= W.heute);
  if (art === "alle") return alle; if (art === "schicht") {
    const m = /^(?:(\d{4}-\d\d-\d\d):)?(\d+)-([0-6])$/u.exec(id), montag = m && (m[1] || bedarfWochen(W.jetzt)[0]), w = m && W.weeks.find((x) => { const d = dayDate(x.monday, 0); return d && isoDay(d) === montag; }), b = w && L(w.blocks)[+m[2]], tag = w ? isoDay(dayDate(w.monday, +m[3])) : "", ort = klein(b && b.titles && b.titles[+m[3]]);
    return ort ? alle.filter((x) => x.tage.some((t) => t.datum === tag && klein(t.baustelle) === ort)) : [];
  }
  const m = /^(\d{4}-\d\d-\d\d):(.+):\d{4}-\d\d-\d\d_\d{4}-\d\d-\d\d$/u.exec(id); return m ? alle.filter((b) => b.montag === m[1] && (b.maId || klein(b.name)) === m[2]) : [];   // die Person in ihrer Woche : die Tage dürfen sich seither verschoben haben
}
/** Wily : alle, denen im Plan noch ein Fahrzeug fehlt. */
export async function offeneBedarfe(W, HAUS) { return (await bedarfe({ art: "alle" }, W, await HAUS.lesen("rsFuhrpark"))).filter((b) => b.status === "offen"); }
export const bedarfPerson = (id) => (/^\d{4}-\d\d-\d\d:(.+):\d{4}-\d\d-\d\d_\d{4}-\d\d-\d\d$/u.exec(id) || [])[1] || "";
const OHNE_SCHEIN = (b) => `${b.name} hat keinen gültigen Führerschein in der App. Fordere ihn zuerst an.`;
/** → { grund } oder { q, wahl: [{ b, l }] } : je Person die freien Autos. */
async function bedarfFrei(t, W, HAUS) {
  const q = await HAUS.lesen("rsFuhrpark"), l = await bedarfe(t, W, q), offen = l.filter((b) => b.status === "offen"); if (!offen.length) return { grund: l.length ? `${l[0].name} hat inzwischen ein Fahrzeug.` : "Dieser Bedarf steht nicht mehr im Plan." };
  if (offen.some((b) => b.motive.includes("unbekannt"))) return { grund: `${offen[0].name} steht nicht in der Mitarbeiterliste.` }; const ohne = offen.find((b) => b.motive.includes("fuehrerschein")); if (ohne) return { grund: OHNE_SCHEIN(ohne), schein: true };
  const F = await fahrten(), wahl = []; for (const b0 of offen) { const b = abHeute(b0), jetzt = b0.tage.map((x) => x.fahrzeugId).filter(Boolean); wahl.push({ b, l: await frei({ q, F, b, ausser: jetzt }) }); } return { q, wahl };
}
/** Ein Druck : jede Person bekommt das passendste freie Auto, keines zweimal am selben Tag. `selbst` : das gewählte ; `schon` : was vorher in derselben Runde vergeben wurde. */
export async function bedarfSchritte(t, W, HAUS, selbst = "", schon = []) {
  const x = await bedarfFrei(t, W, HAUS); if (x.grund) return x.grund; const vergeben = [...schon], schritte = [];
  for (const { b, l } of x.wahl) {
    const v = l.find((y) => !vergeben.some((z) => z.fahrzeugId === y.fahrzeugId && z.zeitVon <= b.bis && z.zeitBis >= b.von) && (!selbst || y.fahrzeugId === selbst)); if (!v) return selbst ? "Dieses Fahrzeug ist nicht mehr frei." : `Für ${b.name} ist ${zeitraum(b)} kein passendes Fahrzeug frei.`; vergeben.push({ fahrzeugId: v.fahrzeugId, zeitVon: b.von, zeitBis: b.bis });
    schritte.push({ porte: "rsPeriode", wer: `${b.name}: ${kz(v)}, ${zeitraum(b)}`, args: { fahrzeugId: v.fahrzeugId, maId: b.maId, name: b.name, zeitVon: b.von, zeitBis: b.bis, ruf: `zwilling-bedarf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}` } });
  }
  return schritte;
}
export async function bedarfWahl(t, W, HAUS) { const x = await bedarfFrei(t, W, HAUS); return x.grund || x.wahl.length !== 1 ? [] : alsWahl(x.wahl[0].l, x.q); }
/** Für die Aufgabe an die Einsatzleitung, nur gelesen : je Person das Auto, das der Druck nähme, keines zweimal ; sonst der Grund in einem Satz. */
export async function bedarfSaetze(ids, W, HAUS) {
  const schon = [], aus = []; for (const t of ids) { const s = await bedarfSchritte(t, W, HAUS, "", schon); if (typeof s === "string") { aus.push(s); continue; } for (const x of s) { schon.push(x.args); aus.push(`Vorschlag: ${x.wer}.`); } }
  return [...new Set(aus)];
}
/** "frei" : ein Druck geht ; "schein" : erst der Führerschein ; "" : nichts frei, oder schon erledigt. */
export async function bedarfKann(t, W, HAUS) { const x = await bedarfFrei(t, W, HAUS); return x.schein ? "schein" : !x.grund && x.wahl.every((y) => y.l.length) ? "frei" : ""; }

const re = (a) => ({ rolle: a.profil, schreibRechte: a.schreibRechte });
export async function periodeSetzen({ fahrzeugId, maId, name, zeitVon, zeitBis, ruf, von, ...a }, HAUS) { await (await HAUS.fuhr()).zuordnungPeriodeSpeichern({ fahrzeugId, mitarbeiterId: maId, mitarbeiterName: name, von: zeitVon, bis: zeitBis, akteur: von, clientRequestId: ruf, ...re(a) }); return { ok: true }; }
export async function periodeWeg({ ruf, ...a }, HAUS) { const R = await HAUS.fuhr(), z = L((await R.uebersicht()).zuordnungen).find((x) => x.clientRequestId === ruf); if (!z) throw new Error("Diese Zuteilung ist nicht mehr da."); await R.zuordnungPeriodeLoeschen({ id: z.id, grund: RUECK, ...re(a) }); return { ok: true }; }

// ---------- « … braucht ein Fahrzeug » : die Anfrage einer Person an den Fuhrpark ----------
export async function wunsch(id, HAUS, wer) {
  const q = await HAUS.lesen("rsFuhrpark"), a = L(q.fahrzeugAnfragen).find((x) => x.id === id && !x.deletedAt); if (!a) return { grund: "Diese Fahrzeug-Anfrage gibt es nicht mehr." }; if ((a.status || "offen") !== "offen") return { grund: `Die Anfrage von ${txt(a.maName)} ist schon beantwortet.` };
  const { fuehrerscheinSperrTextFuerZeitraum } = await import("../../../modules/fuhrpark/logic.js"), heute = berlinTag(wer.jetzt), ohne = !a.maId || !!fuehrerscheinSperrTextFuerZeitraum((q.fuehrerscheine || {})[a.maId], txt(a.maName), heute, heute); return { q, a, heute, ohne, maId: txt(a.maId), name: txt(a.maName) };
}
const wunschFrei = async (x, bis) => { const l = await frei({ q: x.q, F: await fahrten(), b: { von: x.heute, bis: bis || x.heute, maId: x.maId, plaetzeNoetig: 1 } }), will = l.findIndex((v) => v.fahrzeugId === x.a.fahrzeugId); return will > 0 ? [l[will], ...l.slice(0, will), ...l.slice(will + 1)] : l; };   // das gewünschte zuerst
export async function wunschWahl(id, HAUS, wer) { const x = await wunsch(id, HAUS, wer); return x.grund || x.ohne ? [] : alsWahl(await wunschFrei(x), x.q); }
export async function wunschSchritt(id, HAUS, wer, { fahrzeug = "", bis = "" } = {}) {
  const x = await wunsch(id, HAUS, wer); if (x.grund) return x.grund; if (!x.maId) return `${x.name} hat kein Konto in der App. Trag das Fahrzeug bitte im Fuhrpark ein.`; if (x.ohne) return OHNE_SCHEIN(x); if (bis && bis < x.heute) return "Dieses Datum ist schon vorbei.";
  const v = (await wunschFrei(x, bis)).find((y) => y.fahrzeugId === txt(fahrzeug)); if (!v) return "Dieses Fahrzeug ist in dieser Zeit nicht frei.";
  return { porte: "rsWunschJa", fest: true, wer: `${x.name}: ${kz(v)}`, hinweis: "Die Person hat die Zusage schon. Das Fahrzeug nimmst du im Fuhrpark wieder zurück.", args: { id, maId: x.maId, name: x.name, fahrzeugId: v.fahrzeugId, zeitVon: x.heute, zeitBis: bis || null, antwort: `Du bekommst ${kz(v)} ab heute${bis ? ` bis ${anzeigeTag(bis)}` : ""}. Bitte hol es beim Fuhrpark ab.`, ruf: `zwilling-wunsch-${id}-${Date.now().toString(36)}` } };
}
export async function wunschJa({ id, antwort, ...a }, HAUS) { await periodeSetzen(a, HAUS); try { await (await HAUS.fuhr()).fahrzeugAnfrageErledigen({ id, antwort, entscheidung: "bewilligt", ...re(a) }); } catch (e) { await periodeWeg(a, HAUS); throw e; } return { ok: true }; }

// ---------- Fahrzeug-Problem einer Fahrgemeinschaft ----------
/** → { grund } oder { fg, q, alle, hand? } : die Fahrt, ihre offenen Probleme, der Fuhrpark. Ein Ding ist das gemeldete Problem (`problem:`), die Fahrgemeinschaft (`fg:`) oder eine von Hand eingetragene Fahrt (`fahrt:`). */
async function fahrt({ art, id }, HAUS, wer) {
  const R = await FG(); if (art === "fahrt") { const f = L(await R.fahrgemeinschaftRepository.liste()).find((x) => x.id === id && !x.deletedAt); if (!f) return { grund: "Diese Fahrt gibt es nicht mehr." }; const datum = txt(f.datum).slice(0, 10); return datum < berlinTag(wer.jetzt) ? { grund: "Diese Fahrt ist schon vorbei." } : { hand: true, alle: [], fg: { ...f, datum, fahrer: { maId: f.fahrerId, name: f.fahrerName } }, q: await HAUS.lesen("rsFuhrpark") }; }
  if (["fg", "fahrgemeinschaft"].includes(art)) { const [l, pr] = await Promise.all([R.fahrgemeinschaftenRepository.liste(), R.fgProblemRepository.liste()]), fg = L(l).find((x) => x.id === id); return !fg ? { grund: "Diese Fahrt gibt es nicht mehr." } : txt(fg.datum) < berlinTag(wer.jetzt) ? { grund: "Diese Fahrt ist schon vorbei." } : !LEBT.includes(fg.status) ? { grund: `Diese Fahrt steht auf „${fg.status}“.` } : { fg, alle: L(pr).filter((x) => x.fgId === fg.id && x.status === "offen"), q: await HAUS.lesen("rsFuhrpark") }; }
  const [probleme, fgs] = await Promise.all([R.fgProblemRepository.liste(), R.fahrgemeinschaftenRepository.liste()]), p = L(probleme).find((x) => x.id === id);
  if (!p || p.typ !== "fahrzeug_problem") return { grund: "Dieses Fahrzeug-Problem gibt es nicht mehr." }; if (p.status !== "offen") return { grund: "Dieses Problem ist schon geklärt." }; const fg = L(fgs).find((x) => x.id === p.fgId); if (!fg) return { grund: "Zu diesem Problem steht keine Fahrt mehr." };
  if (txt(fg.datum) < berlinTag(wer.jetzt)) return { grund: "Diese Fahrt ist schon vorbei." }; if (!LEBT.includes(fg.status)) return { grund: `Diese Fahrt steht auf „${fg.status}“.` };
  return { p, fg, alle: L(probleme).filter((x) => x.fgId === fg.id && x.status === "offen"), q: await HAUS.lesen("rsFuhrpark") };
}
/** Wily : die Fahrten, deren Auto ausfällt ; jede einmal. */
export async function offeneFahrten(HAUS, wer) { const R = await FG(), m = new Map(); for (const p of L(await R.fgProblemRepository.liste())) if (p.typ === "fahrzeug_problem" && p.status === "offen" && !m.has(p.fgId)) { const x = await fahrt({ art: "problem", id: p.id }, HAUS, wer); if (!x.grund) m.set(p.fgId, x); } return [...m.values()]; }
async function fahrtFrei(x) {
  const { sitzplaetze } = await import("../../../modules/fahrgemeinschaft/logic.js"), n = L(x.fg.mitfahrer).length, b = { von: x.fg.datum, bis: x.fg.datum, maId: txt(x.fg.fahrer && x.fg.fahrer.maId), plaetzeNoetig: Math.max(1, n) };
  return (await frei({ q: x.q, F: await fahrten(), b, ausser: [x.fg.fahrzeugId], fahrtId: x.fg.id })).filter((v) => sitzplaetze(L(x.q.fahrzeuge).find((f) => f.id === v.fahrzeugId)) >= n);
}
const bild = (fg) => [fg.fahrzeugId || "", fg.plaetze ?? "", fg.status].join("|"), wo = (fg) => `${fg.baustelle}, ${anzeigeTag(fg.datum)}`;
/** Bleibt nur das Auto als Grund, dann ist die Fahrt danach wieder bestätigt. */
const wiederGut = (x) => !x.hand && x.fg.status === "Problem" && !x.fg.fahrerFehlt && x.alle.every((p) => p.typ === "fahrzeug_problem");
const NOCH = (x) => (x.fg.status === "Problem" && !wiederGut(x) ? "An dieser Fahrt ist noch etwas anderes offen. Sie steht deshalb weiter auf „Problem“." : "");
/** Das Kennzeichen geht mit : die Nachricht an Fahrer und Mitfahrer nennt sonst das alte Auto oder gar keins (SMART-4, 25.12.). */
const tafel = (x, id) => { const f = x.hand ? null : L(x.q.fahrzeuge).find((y) => y.id === id); return f && txt(f.kennzeichen) ? { kennzeichen: txt(f.kennzeichen) } : x.hand ? {} : { kennzeichen: null }; };
const schritt = (x, neu, wer) => ({ porte: "rsFahrtWagen", wer, hinweis: NOCH(x), args: { fgId: x.fg.id, hand: !!x.hand, bild: bild(x.fg), neu: { ...neu, ...tafel(x, neu.fahrzeugId) }, alt: { fahrzeugId: x.fg.fahrzeugId || null, plaetze: x.fg.plaetze ?? null, ...(x.hand ? {} : { kennzeichen: x.fg.kennzeichen || null }) }, gut: wiederGut(x), probleme: x.alle.filter((p) => p.typ === "fahrzeug_problem").map((p) => p.id) } });
export async function fahrtSchritt(t, HAUS, wer, selbst = "") {
  const x = await fahrt(t, HAUS, wer); if (x.grund) return x.grund; const l = await fahrtFrei(x), v = selbst ? l.find((y) => y.fahrzeugId === selbst) : l[0]; if (!v) return selbst ? "Dieses Fahrzeug ist nicht mehr frei." : `Für ${wo(x.fg)} ist kein Fahrzeug mit ${L(x.fg.mitfahrer).length + 1} Plätzen frei.`;
  const { sitzplaetze } = await import("../../../modules/fahrgemeinschaft/logic.js"); return schritt(x, { fahrzeugId: v.fahrzeugId, plaetze: sitzplaetze(L(x.q.fahrzeuge).find((f) => f.id === v.fahrzeugId)) }, `${wo(x.fg)}: ${kz(v)}`);
}
export async function fahrtWahl(t, HAUS, wer) { const x = await fahrt(t, HAUS, wer); return x.grund ? [] : alsWahl(await fahrtFrei(x), x.q); }
const fahrzeugeJetzt = async () => L((await (await import("../../../modules/fuhrpark/repository.js")).fuhrparkRepository.uebersicht()).fahrzeuge);
/** Die von Hand eingetragene Fahrt hat ihr eigenes Register ; ein Stand oder Problem gehört nicht dazu. */
async function handSetzen(id, stand, neu, { von, ...a }) { const R = (await FG()).fahrgemeinschaftRepository, f = L(await R.liste()).find((x) => x.id === id); if (!f || bild(f) !== stand) throw new Error(ANDERS); const n = await R.aendern(id, { ...neu, ...re(a) }, von); return { ok: true, bild: bild(n && n.id ? n : L(await R.liste()).find((x) => x.id === id)) }; }
export async function fahrtSetzen({ fgId, hand, bild: stand, neu, alt, gut, probleme, von, ...a }) {
  if (hand) return handSetzen(fgId, stand, { ...neu, fahrzeuge: await fahrzeugeJetzt() }, { von, ...a });
  const R = await FG(), fg = L(await R.fahrgemeinschaftenRepository.liste()).find((x) => x.id === fgId); if (!fg || bild(fg) !== stand) throw new Error(ANDERS);
  const warum = "Anderes Fahrzeug eingesetzt"; let nach = await R.fahrgemeinschaftenRepository.aendern(fgId, { ...neu, fahrzeuge: await fahrzeugeJetzt() }, von);
  try { if (gut) nach = await R.fahrgemeinschaftenRepository.statusSetzen(fgId, "Bestätigt", von, warum); } catch (e) { await R.fahrgemeinschaftenRepository.aendern(fgId, alt, von); throw e; }   // nie halb : entweder Auto und Stand, oder nichts
  for (const id of probleme) await R.fgProblemRepository.geklaert(id, von, warum);
  return { ok: true, bild: bild(nach) };
}
export async function fahrtZurueck({ fgId, hand, alt, gut, probleme, ergebnis, von, ...a }) {
  if (hand) return handSetzen(fgId, ergebnis && ergebnis.bild, alt, { von, ...a });
  const R = await FG(), fg = L(await R.fahrgemeinschaftenRepository.liste()).find((x) => x.id === fgId); if (!fg || bild(fg) !== (ergebnis && ergebnis.bild)) throw new Error(ANDERS);
  if (gut) await R.fahrgemeinschaftenRepository.statusSetzen(fgId, "Problem", von, RUECK); await R.fahrgemeinschaftenRepository.aendern(fgId, alt, von); for (const id of probleme) await R.fgProblemRepository.wiederOeffnen(id, RUECK, von); return { ok: true };
}
/**
 * Eine Person bekommt statt `alt` das Auto `neu` (ZWILLING-SMART-4, 25.12.2026) : die eingetragenen Fahrten ab heute, die noch mit `alt` stehen, gehen im selben Druck mit. Vorher blieben sie beim defekten Auto.
 * Passt `neu` an einem Tag nicht (Plätze, TÜV, andere Fahrt), nimmt die Fahrt ein anderes freies ; gibt es keins, nennt `offen` sie.
 * @param sperrt  `alt` darf nicht fahren : beim Zurücknehmen steht die Fahrt dann ohne Auto da, nie wieder mit dem gesperrten
 */
export async function fahrtenMit({ alt, neu, maId, sperrt }, HAUS, wer) {
  const R = await FG(), heute = berlinTag(wer.jetzt), [l, hand, F, { sitzplaetze }, { fahrzeugNutzungssperre }] = await Promise.all([R.fahrgemeinschaftenRepository.liste(), R.fahrgemeinschaftRepository.liste(), fahrten(), import("../../../modules/fahrgemeinschaft/logic.js"), import("../../../modules/fuhrpark/logic.js")]);
  const meine = [...L(l).filter((f) => f.fahrzeugId === alt && LEBT.includes(f.status)).map((f) => ["fg", f]), ...L(hand).filter((f) => f.fahrzeugId === alt && !f.deletedAt && !f.storniert).map((f) => ["fahrt", f])].filter(([, f]) => txt(f.datum).slice(0, 10) >= heute).sort((a, b) => txt(a[1].datum).localeCompare(txt(b[1].datum)));
  const schritte = [], offen = [];
  for (const [art, f] of meine) {
    const x = await fahrt({ art, id: f.id }, HAUS, wer); if (x.grund) continue; const n = L(x.fg.mitfahrer).length, tag = txt(x.fg.datum).slice(0, 10), auto = (id) => L(x.q.fahrzeuge).find((y) => y.id === id), wagen = auto(neu);
    const passt = wagen && sitzplaetze(wagen) >= n && !fahrzeugNutzungssperre(wagen, new Date(`${tag}T12:00:00`)) && !F.some((y) => y.fahrzeugId === neu && y.datum === tag && y.id !== f.id && y.fahrer !== maId), nimm = passt ? neu : ((await fahrtFrei(x)).find((v) => v.fahrzeugId !== neu) || {}).fahrzeugId;
    if (!nimm) { offen.push(wo(x.fg)); continue; }
    const s = schritt(x, { fahrzeugId: nimm, plaetze: sitzplaetze(auto(nimm)) }, `${wo(x.fg)}: ${kz(auto(nimm))}`); schritte.push({ ...s, dazu: wo(x.fg), ...(sperrt ? { args: { ...s.args, alt: { ...s.args.alt, fahrzeugId: null, ...(art === "fg" ? { kennzeichen: null } : {}) } } } : {}) });
  }
  return { schritte, offen };
}
/** Das passendste freie Auto für eine Person, deren Auto `alt` nicht fahren darf : zuerst eins, das alle ihre eingetragenen Fahrten trägt, sonst eins für heute (die übrigen Fahrten findet `fahrtenMit`). → Kennung oder "". */
export async function ersatzFuer({ q, alt, maId, heute }) {
  const R = await FG(), F = await fahrten(), meine = [...L(await R.fahrgemeinschaftenRepository.liste()).filter((f) => LEBT.includes(f.status)), ...L(await R.fahrgemeinschaftRepository.liste()).filter((f) => !f.deletedAt && !f.storniert)].filter((f) => f.fahrzeugId === alt && txt(f.datum).slice(0, 10) >= heute);
  const ganz = { von: heute, bis: meine.map((f) => txt(f.datum).slice(0, 10)).sort().at(-1) || heute, maId, plaetzeNoetig: Math.max(1, ...meine.map((f) => L(f.mitfahrer).length + 1)) }, ohneHalter = (l) => l.find((v) => !txt((L(q.fahrzeuge).find((x) => x.id === v.fahrzeugId) || {}).mitarbeiterId));
  const v = ohneHalter(await frei({ q, F, b: ganz, ausser: [alt] })) || ohneHalter(await frei({ q, F, b: { von: heute, bis: heute, maId, plaetzeNoetig: 1 }, ausser: [alt] })); return v ? v.fahrzeugId : "";
}
