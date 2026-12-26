// WILY UND DIE KARTEN DES LN-MANAGEMENTS (ZWILLING-SMART-4, 25.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par projekt.js.
// Six boutons sans phrase : Leistungszeitraum akzeptieren, manuell zuordnen, anderer Baustelle zuordnen ; Leistungsnachweis neu zuordnen, entkoppeln, Datei löschen.
// Les listes et les conditions sont celles de l'écran (ln/management.js, BoxKarte.jsx, EintragKarte.jsx) ; la croix du plan suit la porte, comme dans hooks.js. Rien ne part au Kunde.
import { grundWahl } from "./grundWahl1225.js"; import { txt, klein, nein, RUECKNAHME, sdVon, maVon, orteIm } from "../handelnBueroHilfe.js"; import { anzeigeTag, dayDate, isoDay } from "../../../lib/dates.js";
import { enthaelt, nennt, kurz, planWochen, PLAN_FEHLT, zeitDit } from "./projektHilfe.js"; import { eintraege, haken, recJetzt, spanne } from "./lnPruefen.js"; import { grundIm, eins } from "./lnEingang.js";

export const KASTEN_TUER = Object.freeze({ ZEIT: "lnZeitraumUebernehmen", ZEIT_UM: "lnZeitraumUmhaengen", UM: "lnUmhaengen", LOS: "lnEntkoppeln", DATEI: "lnDateiLoeschen", WIEDER: "lnDateiWieder" });
const NICHT = "Die Leistungsnachweise sind nicht gelesen. Es wird nichts geändert.", iso = (d) => (d instanceof Date ? isoDay(d) : txt(d).slice(0, 10) || null), tagIso = (w, d) => iso(dayDate(w.monday, d));
const zeitraum = (a, b) => (a === b ? anzeigeTag(a) : `${anzeigeTag(a)} bis ${anzeigeTag(b)}`), da = (s, x) => nennt(s, x.title) || (txt(x.anr) && enthaelt(s, x.anr));
/** « … von Hanau auf Kassel um » : d'où, et vers où. */
const nach = (kopf) => { const m = /^(.*?)\s+(?:auf|zu|zur|nach|an)\s+((?:(?!\s(?:auf|nach)\s).)+?)\s+(?:um|zu)[.!]*$/iu.exec(kopf); return m ? { von: m[1], ziel: m[2] } : { von: kopf, ziel: "" }; };
const falsch = (bsp) => ({ halt: `Diesen Zeitraum verstehe ich nicht. ${bsp}` });

// ---- der Leistungszeitraum einer Baustelle -------------------------------------------------------------------------
export async function kaesten(o) {
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const [st, dok, M] = await Promise.all([o.lesen.lnStand(), o.lesen.pjDokumente(), import("../../ln/management.js")]); if (!st) return { halt: NICHT };
  return { l: weeks.flatMap((w) => M.lnBaustellenboxen(w, st, sdVon(o.welt), dok).filter((b) => b.zaehlt).map((b) => ({ ...b, week: w, ab: iso(b.von), ende: iso(b.bis) }))) };
}
const kastenZeile = (b) => [b.title, txt(b.anr), zeitraum(b.ab, b.ende)].filter(Boolean).join(", ");
/** Un seul Kasten, par la Baustelle et le moment dits. */
function kasten(s, l, wann, bsp) {
  const orte = l.filter((b) => da(s, b)); if (!orte.length) return { halt: `Wily braucht die Baustelle. ${bsp}`, zeilen: l.length ? [["Baustellen", kurz([...new Set(l.map((b) => b.title))])]] : [] };
  const r = wann ? orte.filter((b) => b.ab <= wann.bis && b.ende >= wann.ab) : orte; if (!r.length) return { halt: "In dieser Zeit steht die Baustelle nicht im Plan.", zeilen: orte.slice(0, 4).map((b) => ["Im Plan", kastenZeile(b)]) }; return eins(r, s, kastenZeile, `Mehrere passen. Nenn bitte die Woche. ${bsp}`);
}
async function zeitLesen(o) {
  const bsp = "Zum Beispiel: Übernimm den Leistungszeitraum für Hanau in KW 51"; const { kopf } = grundIm(o.satz), wann = zeitDit(kopf, o.jetzt); if (wann && wann.falsch) return falsch(bsp); const K = await kaesten(o); if (K.halt) return K; const w = kasten(kopf, K.l, wann, bsp); if (w.halt) return w; const b = w.x;
  if (!b.needsLn) return { halt: b.bestaetigt ? "Dieser Leistungszeitraum ist schon bestätigt." : "Für diese Baustelle ist der Leistungsnachweis schon angenommen.", zeilen: [["Baustelle", kastenZeile(b)]] };
  if (!b.tage.some((t) => ["eingereicht", "abgelehnt"].includes(t.lnStatus))) return { halt: "Dafür ist noch kein Leistungsnachweis da. Erst wenn einer kommt, lässt sich der Zeitraum übernehmen.", zeilen: [["Baustelle", kastenZeile(b)]] };
  const enger = wann && (wann.ab > b.ab || wann.bis < b.ende), tage = b.zaehlendTage.filter((d) => !enger || (tagIso(b.week, d) >= wann.ab && tagIso(b.week, d) <= wann.bis)); if (!tage.length) return { halt: "An diesen Tagen wurde dort nicht gearbeitet.", zeilen: [["Baustelle", kastenZeile(b)]] };
  const weg = b.zaehlendTage.filter((d) => !tage.includes(d)), vonD = tage[0], bisD = tage.at(-1); if (vonD > bisD) return falsch(bsp);
  return { zeilen: [["Baustelle", [b.title, txt(b.anr)].filter(Boolean).join(", ")], ["Leistungszeitraum", `${zeitraum(tagIso(b.week, vonD), tagIso(b.week, bisD))}, ${tage.length === 1 ? "1 Tag" : `${tage.length} Tage`}`], ...(weg.length ? [["Nicht dabei", weg.map((d) => anzeigeTag(tagIso(b.week, d))).join(", ")]] : [])],
    offen: ["Diese Tage gelten danach als nachgewiesen und können abgerechnet werden. An den Kunden geht nichts."],
    schritt: { porte: KASTEN_TUER.ZEIT, args: { weekTag: b.week.tag, bi: b.bi, ab: tagIso(b.week, vonD), bis: tagIso(b.week, bisD), vonD, bisD, tage, weg, hand: !!enger, titel: b.title, lnId: b.lnId || null, stand: txt((b.boxRec || {}).ts), profil: o.kontext.drole, schreibRechte: o.kontext.schreibRechte || null }, text: enger ? "Diesen Leistungszeitraum festlegen" : "Den Leistungszeitraum übernehmen" } };
}
async function zeitUmLesen(o) {
  const bsp = "Zum Beispiel: Häng den Leistungszeitraum von Hanau in KW 51 auf Kassel um"; const { kopf } = grundIm(o.satz), T = nach(kopf); if (!T.ziel) return { halt: `Wily braucht die neue Baustelle. ${bsp}` }; const wann = zeitDit(kopf, o.jetzt); if (wann && wann.falsch) return falsch(bsp); const K = await kaesten(o); if (K.halt) return K;
  const w = kasten(T.von, K.l.filter((b) => b.bestaetigt), wann, bsp); if (w.halt) return { ...w, halt: /braucht die Baustelle/u.test(w.halt) ? `Dafür ist noch kein Leistungszeitraum bestätigt. ${bsp}` : w.halt }; const a = w.x;
  const z = kasten(T.ziel, K.l.filter((b) => b.week.tag === a.week.tag && b.bi !== a.bi), null, bsp); if (z.halt) return { ...z, halt: /braucht die Baustelle/u.test(z.halt) ? "Die neue Baustelle steht in dieser Woche nicht im Plan." : z.halt }; const b = z.x;
  if (b.bestaetigt || b.boxRec) return { halt: "Auf der neuen Baustelle steht schon ein Leistungszeitraum. Es wird nichts überschrieben.", zeilen: [["Bisher", kastenZeile(a)], ["Neu", kastenZeile(b)]] };
  return { zeilen: [["Bisher", kastenZeile(a)], ["Neu", kastenZeile(b)]], offen: [`Die Haken im Plan ziehen mit: ${a.title} verliert sie, ${b.title} bekommt sie.`], schritt: { porte: KASTEN_TUER.ZEIT_UM, args: { weekTag: a.week.tag, vonBi: a.bi, zielBi: b.bi, vonKey: a.key, zielKey: b.key, vonTage: a.zaehlendTage, zielTage: b.zaehlendTage, vonTitel: a.title, zielTitel: b.title, ab: a.ab, stand: txt(a.boxRec.ts) }, text: `Den Leistungszeitraum auf ${b.title} umhängen` } };
}

// ---- ein einzelner Leistungsnachweis ---------------------------------------------------------------------------------
const nwZeile = (e) => [e.title, zeitraum(...spanne(e)), txt(e.sakra) ? `von ${txt(e.sakra)}` : "", txt(e.rec.fname)].filter(Boolean).join(", ");
async function nachweis(o, s, stufen, passt, bsp, leer) {
  const wann = zeitDit(s, o.jetzt); if (wann && wann.falsch) return falsch(bsp); const E = await eintraege(o, stufen); if (E.halt) return E; const l = E.l.filter(passt); if (!l.length) return { halt: leer };
  const leute = maVon(o.welt).filter((m) => m && txt(m.name) && enthaelt(s, m.name)).map((m) => klein(m.name)), orte = l.filter((e) => da(s, e)), basis = orte.length ? orte : l.filter((e) => leute.includes(klein(e.sakra || e.rec.wer)));
  const r = basis.filter((e) => { const [a, b] = spanne(e); return !wann || (a <= wann.bis && b >= wann.ab); }); if (!r.length) return { halt: `Dazu passt kein Leistungsnachweis. ${bsp}`, zeilen: l.slice(0, 5).map((e, i) => [`${i + 1}`, nwZeile(e)]) }; return eins(r, s, nwZeile, `Mehrere passen. Nenn bitte den Tag. ${bsp}`);
}
const posten = (e) => ({ key: e.key0, st: e.rec.st || "", ts: txt(e.rec.ts), fileId: e.rec.fileId || null, titel: e.title, iso: e.iso, weekTag: e.week.tag, bi: e.bi, d: e.d });
async function umLesen(o) {
  const bsp = "Zum Beispiel: Häng den Leistungsnachweis von Hanau vom 15.12. auf Kassel um"; const { kopf } = grundIm(o.satz), T = nach(kopf); if (!T.ziel) return { halt: `Wily braucht die neue Baustelle. ${bsp}` };
  const w = await nachweis(o, T.von, ["eingereicht"], () => true, bsp, "Es wartet gerade kein Leistungsnachweis auf eine Prüfung. Ein angenommener muss zuerst zurückgenommen werden."); if (w.halt) return w; const e = w.x;
  const M = await import("../../ln/management.js"), st = await o.lesen.lnStand(); if (!st) return { halt: NICHT }; const alle = M.reZuordnungZiele(e.week, e, st, sdVon(o.welt)).filter((z) => nennt(T.ziel, z.title)), wann = zeitDit(T.ziel, o.jetzt) || { ab: e.iso, bis: e.iso }, z = wann.falsch ? [] : alle.filter((x) => iso(x.dd) >= wann.ab && iso(x.dd) <= wann.bis);
  if (!z.length) return { halt: alle.length ? `Am ${anzeigeTag(e.iso)} ist dort nichts geplant. Nenn den Tag dazu: … auf ${alle[0].title} am ${anzeigeTag(iso(alle[0].dd))} um` : "Die neue Baustelle steht in dieser Woche nicht im Plan.", zeilen: [["Bisher", nwZeile(e)], ...alle.slice(0, 5).map((x) => ["Möglich", `${x.title}, ${anzeigeTag(iso(x.dd))}`])] };
  if (z.length > 1) return { halt: "Mehrere Tage passen. Nenn bitte einen.", zeilen: z.slice(0, 5).map((x) => ["Möglich", `${x.title}, ${anzeigeTag(iso(x.dd))}`]) }; const x = z[0]; if (st[x.key]) return { halt: "Auf der neuen Baustelle liegt an diesem Tag schon ein Leistungsnachweis. Es wird nichts überschrieben.", zeilen: [["Neu", `${x.title}, ${anzeigeTag(iso(x.dd))}`]] };
  return { zeilen: [["Bisher", nwZeile(e)], ["Neu", `${x.title}, ${anzeigeTag(iso(x.dd))}`]], offen: ["Danach wartet er bei der neuen Baustelle auf die Prüfung."], schritt: { porte: KASTEN_TUER.UM, args: { p: posten(e), zielKey: x.key, zielTitel: x.title, zielIso: iso(x.dd) }, text: `Den Leistungsnachweis auf ${x.title} umhängen` } };
}
async function losLesen(o) {
  const bsp = "Zum Beispiel: Entkopple den Leistungsnachweis Hanau vom 15.12.: Baustelle abgesagt"; const { kopf, grund } = grundIm(o.satz); const w = await nachweis(o, kopf, ["akzeptiert"], (e) => e.rec.st === "geprueft", bsp, "Es gibt keinen angenommenen Leistungsnachweis, der sich entkoppeln lässt."); if (w.halt) return w; const e = w.x;
  if (!grund) return grundWahl("Es fehlt der Grund.", [["Leistungsnachweis", nwZeile(e)]], bsp, ["Falsche Baustelle", "Baustelle abgesagt", "Falsch zugeordnet"]); const { lnEinreicherName } = await import("../../ln/einreicher.js"), finde = (n) => maVon(o.welt).find((m) => m && klein(m.name) === klein(n)) || null, wer = txt(lnEinreicherName(e, (n) => !!finde(n))), m = finde(wer);
  return { zeilen: [["Leistungsnachweis", nwZeile(e)], ["Grund", grund]], offen: ["Der Leistungsnachweis bleibt gültig und wartet auf eine neue Baustelle. Der Haken im Plan fällt weg.", ...(m ? [`${m.name} bekommt eine Mitteilung.`] : [])],
    schritt: { porte: KASTEN_TUER.LOS, args: { p: posten(e), grund, wer: wer || null, maId: m ? m.id : null, sprache: (m && m.sprache) || "de", profil: o.kontext.drole, schreibRechte: o.kontext.schreibRechte || null }, text: "Den Leistungsnachweis von der Baustelle lösen" } };
}
async function dateiLesen(o) {
  const bsp = "Zum Beispiel: Lösch die Datei am Leistungsnachweis Hanau vom 15.12.: falsches Foto"; const { kopf, grund } = grundIm(o.satz); const w = await nachweis(o, kopf, ["eingereicht", "akzeptiert", "abgelehnt"], (e) => !!e.rec.fileId, bsp, "An keinem Leistungsnachweis hängt eine Datei."); if (w.halt) return w; const e = w.x;
  if (!grund) return grundWahl("Es fehlt der Grund.", [["Leistungsnachweis", nwZeile(e)]], bsp, ["Falsche Datei", "Unleserlich", "Doppelt hochgeladen"]);
  return { zeilen: [["Leistungsnachweis", nwZeile(e)], ["Grund", grund]], offen: ["Die Datei kommt in den Papierkorb und lässt sich zurückholen. Der Leistungsnachweis selbst bleibt."], schritt: { porte: KASTEN_TUER.DATEI, args: { p: posten(e), grund }, text: "Die Datei in den Papierkorb legen" } };
}

/** Der Papierkorb des LN-Managements : dieselbe Liste, derselbe Knopf « Wiederherstellen ». */
async function wiederLesen(o) {
  const E = await eintraege(o, ["eingereicht", "akzeptiert", "abgelehnt", "angefordert", "abgeleitet", "unterschrieben", "offen", "fehlt"]); if (E.halt) return E; const l = E.l.filter((e) => e.rec && e.rec.dateiPapierkorb && e.rec.dateiPapierkorb.fileId).sort((a, b) => b.iso.localeCompare(a.iso)); if (!l.length) return { halt: "Im Papierkorb der Leistungsnachweise liegt keine Datei." };
  const s = grundIm(o.satz).kopf, wann = zeitDit(s, o.jetzt), orte = l.filter((e) => da(s, e)), gesagt = orteIm(o.welt).some((x) => nennt(s, x)), r = (orte.length || gesagt ? orte : l).filter((e) => { const [a, b] = spanne(e); return !wann || wann.falsch || (a <= wann.bis && b >= wann.ab); });
  const wahl = (x) => [["Zur Auswahl", x.slice(0, 6).map((e) => `${e.title} am ${anzeigeTag(e.iso)}`).join(" · ")]]; if (r.length !== 1) return { halt: r.length ? "Mehrere passen. Welcher ist gemeint?" : "Dazu liegt keine Datei im Papierkorb. Welcher ist gemeint?", zeilen: wahl(r.length ? r : l) }; const e = r[0], k = e.rec.dateiPapierkorb;
  return { zeilen: [["Leistungsnachweis", nwZeile(e)], ["Datei", txt(k.fname) || "ohne Namen"], ...(txt(k.grund) ? [["Gelöscht, weil", txt(k.grund)]] : [])], offen: [e.rec.fileId ? "Dort hängt inzwischen eine andere Datei. Sie kommt dafür in den Papierkorb, und der Leistungsnachweis wird neu geprüft." : "Danach hängt die Datei wieder am Leistungsnachweis."], schritt: { porte: KASTEN_TUER.WIEDER, args: { p: posten(e), ts: k.ts, datei: k.fileId }, text: "Die Datei aus dem Papierkorb zurückholen" } };
}

const LN = "(?:leistungsnachweis\\S*|lnw?s?|stundennachweis\\S*)", LNRE = new RegExp(`(?:^|\\s)${LN}(?=[\\s,.:]|$)`, "iu"), ZR = /\bleistungszeitr[aä]um/iu, UM = /^(?:bitte\s+)?(?:häng\S*\s.*\bum\b|ordne\S*\s.*\bzu\b|umhängen\b)/iu;
const g = (id, titel, recht, re, passt, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["ln"], recht, re, passt: (s) => !/\?\s*$/u.test(s) && passt(s), lesen });
export const KASTEN_GESTEN = Object.freeze([
  g("ln-zeit-um", "Leistungszeitraum umhängen", ["ln"], UM, (s) => ZR.test(s), zeitUmLesen),
  g("ln-zeit", "Leistungszeitraum übernehmen", ["ln", "dateien"], /^(?:bitte\s+)?(?:übernimm|akzeptier|bestätig|setz|leg|nimm)\S*\s/iu, (s) => ZR.test(s) && !/\brechnung/iu.test(s), zeitLesen),
  g("ln-los", "Leistungsnachweis entkoppeln", ["ln"], /^(?:bitte\s+)?(?:entkoppel\S*|entkopple\S*|lös\S*)\s/iu, (s) => LNRE.test(s) && !/\blösch/iu.test(s), losLesen),
  g("ln-datei", "Datei löschen", ["dateien"], /^(?:bitte\s+)?(?:lösch|entfern)\S*\s.*\b(?:datei|foto|bild|pdf|scan)\b/iu, (s) => LNRE.test(s), dateiLesen),
  g("ln_datei_wieder", "Gelöschte Datei zurückholen", ["dateien"], /^(?:bitte\s+)?(?:hol|stell)\S*\s.*\b(?:gelöscht\S*|papierkorb)\s.*\b(?:zurück|her)\b/iu, (s) => LNRE.test(s), wiederLesen),
  g("ln-um", "Leistungsnachweis neu zuordnen", ["ln"], UM, (s) => LNRE.test(s) && !/\b(?:scan|rechnung)\b/iu.test(s), umLesen),
]);

const mgmt = async () => (await import("../../ln/managementRepository.js")).lnManagementRepository, GEAENDERT = "Das hat sich inzwischen geändert. Es wird nichts überschrieben. Frag bitte noch einmal.", monat = (t) => txt(t).slice(0, 7) || null;
const versuch = async (f) => { try { return await f(); } catch (e) { return nein("abgelehnt", txt(e && e.message) || "Das wurde nicht gespeichert."); } };
/** La croix du plan ; sa panne se dit, le Nachweis reste écrit. */
const kreuz = async (p, tage, an) => { try { return { tage: tage.length ? await haken(p, tage, an) : [] }; } catch { return { tage: [], fehlt: true }; } }, OHNE = "Im Wochenplan stehen die Haken noch wie vorher. Bitte dort nachsehen.";
export const kastenTueren = () => ({
  [KASTEN_TUER.ZEIT]: async ({ weekTag, bi, ab, bis, vonD, bisD, tage, weg, hand, titel, lnId, stand, von: wer } = {}) => versuch(async () => {
    const R = await mgmt(), key = `${weekTag}|${bi}|box`, jetzt = (await R.list())[key] || null; if (txt((jetzt || {}).ts) !== stand || (jetzt && jetzt.bestaetigt)) return nein("geaendert", GEAENDERT);
    const r = await R[hand ? "boxManuellZuordnen" : "boxAkzeptieren"]({ tag: weekTag, bi, von: ab, bis, vonD, bisD, tage, baustelle: titel, akteur: wer, lnId, monat: monat(ab) }); const ohne = (r.rec.abgelehnteTage || []).filter((d) => tage.includes(d));
    const an = await kreuz({ weekTag, bi }, tage.filter((d) => !ohne.includes(d)), true), aus = await kreuz({ weekTag, bi }, [...weg, ...ohne], false);
    return { ok: true, key, ts: r.rec.ts, an: an.tage, aus: aus.tage, hinweis: [ohne.length ? (ohne.length === 1 ? "Ein abgelehnter Tag ist nicht dabei." : `${ohne.length} abgelehnte Tage sind nicht dabei.`) : "", an.fehlt || aus.fehlt ? OHNE : ""].filter(Boolean).join(" ") || null };
  }),
  lnZeitraumZurueck: async ({ weekTag, bi, ab, titel, profil, schreibRechte, ergebnis, von: wer } = {}) => versuch(async () => {
    const e = ergebnis || {}, R = await mgmt(), jetzt = (await R.list())[e.key]; if (!jetzt || !jetzt.bestaetigt || jetzt.ts !== e.ts) return nein("geaendert", GEAENDERT);
    await R.boxZuordnungAufheben({ tag: weekTag, bi, grund: RUECKNAHME, akteur: wer, rolle: profil, schreibRechte, monat: monat(ab), baustelle: titel }); const a = await kreuz({ weekTag, bi }, e.an || [], false), b = await kreuz({ weekTag, bi }, e.aus || [], true); return { ok: true, hinweis: a.fehlt || b.fehlt ? OHNE : null };
  }),
  [KASTEN_TUER.ZEIT_UM]: async ({ weekTag, vonBi, zielBi, vonKey, zielKey, vonTage, zielTage, vonTitel, zielTitel, ab, stand, von: wer } = {}) => versuch(async () => {
    const R = await mgmt(), st = await R.list(), rec = st[vonKey]; if (!rec || !rec.bestaetigt || txt(rec.ts) !== stand || st[zielKey]) return nein("geaendert", GEAENDERT);
    const r = await R.boxNeuZuordnen({ vonBoxKey: vonKey, zielBoxKey: zielKey, rec, akteur: wer, vonBaustelle: vonTitel, zielBaustelle: zielTitel, monat: monat(ab), zielMonat: monat(ab) }), ohne = r.rec.abgelehnteTage || [];
    const aus = await kreuz({ weekTag, bi: vonBi }, vonTage, false), an = await kreuz({ weekTag, bi: zielBi }, zielTage.filter((d) => !ohne.includes(d)), true); return { ok: true, am: r.rec.umgehaengtAm, vorher: rec, aus: aus.tage, an: an.tage, hinweis: an.fehlt || aus.fehlt ? OHNE : null };
  }),
  lnZeitraumUmhaengenZurueck: async ({ weekTag, vonBi, zielBi, vonKey, zielKey, vonTitel, zielTitel, ab, ergebnis, von: wer } = {}) => versuch(async () => {
    const e = ergebnis || {}, R = await mgmt(), st = await R.list(), rec = st[zielKey]; if (!rec || !rec.bestaetigt || !e.am || rec.umgehaengtAm !== e.am || st[vonKey]) return nein("geaendert", GEAENDERT);
    await R.boxNeuZuordnen({ vonBoxKey: zielKey, zielBoxKey: vonKey, rec: e.vorher, akteur: wer, vonBaustelle: zielTitel, zielBaustelle: vonTitel, monat: monat(ab), zielMonat: monat(ab) }); const a = await kreuz({ weekTag, bi: zielBi }, e.an || [], false), b = await kreuz({ weekTag, bi: vonBi }, e.aus || [], true); return { ok: true, hinweis: a.fehlt || b.fehlt ? OHNE : null };
  }),
  [KASTEN_TUER.UM]: async ({ p, zielKey, zielTitel, zielIso, von: wer } = {}) => versuch(async () => {
    const R = await mgmt(), rec = await recJetzt(R, p); if (!rec || (await R.list())[zielKey]) return nein("geaendert", GEAENDERT);
    const r = await R.neuZuordnen({ vonKey: p.key, zielKey, rec, akteur: wer, vonBaustelle: p.titel, zielBaustelle: zielTitel, monat: monat(p.iso), zielMonat: monat(zielIso) }), aus = await kreuz(p, [Number(p.key.split("|")[2])], false); return { ok: true, am: r.rec.umgehaengtAm, vorher: rec, aus: aus.tage, hinweis: aus.fehlt ? OHNE : null };
  }),
  lnUmhaengenZurueck: async ({ p, zielKey, zielTitel, zielIso, ergebnis, von: wer } = {}) => versuch(async () => {
    const e = ergebnis || {}, R = await mgmt(), st = await R.list(), rec = st[zielKey]; if (!rec || !e.am || rec.umgehaengtAm !== e.am || rec.st === "geprueft" || rec.st === "abgelehnt" || st[p.key]) return nein("geaendert", GEAENDERT);
    await R.neuZuordnen({ vonKey: zielKey, zielKey: p.key, rec: e.vorher, akteur: wer, vonBaustelle: zielTitel, zielBaustelle: p.titel, monat: monat(zielIso), zielMonat: monat(p.iso) }); const a = await kreuz(p, e.aus || [], true); return { ok: true, hinweis: a.fehlt ? OHNE : null };
  }),
  [KASTEN_TUER.LOS]: async ({ p, grund, wer: ziel, maId, sprache, profil, schreibRechte, von: wer } = {}) => versuch(async () => {
    const R = await mgmt(), rec = await recJetzt(R, p); if (!rec) return nein("geaendert", GEAENDERT); const [{ hakenTageZurueck }, { planungRepository }] = await Promise.all([import("../../ln/management.js"), import("../../../data/repositories/planung.js")]);
    const w = await planungRepository.readWeek(p.weekTag, { basis: false }), tage = w ? hakenTageZurueck(w, p.bi, p.key, rec.zeitraum, await R.list()) : [];
    const r = await R.entkoppeln({ key: p.key, rec, grund, akteur: wer, rolle: profil, schreibRechte, monat: monat(p.iso), baustelle: p.titel, wer: ziel, maId, sprache }), aus = await kreuz(p, tage, false); return { ok: true, am: r.rec.entkoppelt.ts, aus: aus.tage, hinweis: aus.fehlt || !w ? OHNE : null };
  }),
  lnEntkoppelnZurueck: async ({ p, wer: ziel, ergebnis, von: wer } = {}) => versuch(async () => {
    const e = ergebnis || {}, R = await mgmt(), rec = (await R.list())[p.key]; if (!rec || rec.st !== "hochgeladen" || !e.am || (rec.entkoppelt || {}).ts !== e.am) return nein("geaendert", GEAENDERT);
    await R.akzeptieren({ key: p.key, rec, akteur: wer, baustelle: p.titel, wer: ziel, monat: monat(p.iso), hakenVorher: rec.hakenVorher || null }); const a = await kreuz(p, e.aus || [], true);
    try { await (await import("../../notifications/repository.js")).notificationsRepository.zurueckziehenAlle([`ln-entkoppelt:${p.key}`]); } catch { /* der Nachweis steht wieder */ } return { ok: true, hinweis: a.fehlt ? OHNE : null };
  }),
  [KASTEN_TUER.DATEI]: async ({ p, grund, von: wer } = {}) => versuch(async () => { const R = await mgmt(), rec = await recJetzt(R, p); if (!rec) return nein("geaendert", GEAENDERT); const r = await R.dateiLoeschen({ key: p.key, rec, akteur: wer, baustelle: p.titel, grund }); return { ok: true, ts: r.rec.dateiPapierkorb.ts }; }),
  // Hängt inzwischen eine andere Datei dort, tauscht der Speicher beide : « Rückgängig » tauscht sie wieder.
  [KASTEN_TUER.WIEDER]: async ({ p, ts, datei, von: wer } = {}) => versuch(async () => { const R = await mgmt(), rec = (await R.list())[p.key]; if (!rec || !rec.dateiPapierkorb || rec.dateiPapierkorb.ts !== ts || rec.dateiPapierkorb.fileId !== datei) return nein("geaendert", GEAENDERT); const r = await R.dateiWiederherstellen({ key: p.key, akteur: wer, baustelle: p.titel }); return { ok: true, getauscht: !!r.rec.dateiPapierkorb }; }),
  lnDateiWiederZurueck: async ({ p, datei, ergebnis, von: wer } = {}) => versuch(async () => { const R = await mgmt(), rec = (await R.list())[p.key]; if (!rec || rec.fileId !== datei) return nein("geaendert", GEAENDERT); if ((ergebnis || {}).getauscht) await R.dateiWiederherstellen({ key: p.key, akteur: wer, baustelle: p.titel }); else await R.dateiLoeschen({ key: p.key, rec, akteur: wer, baustelle: p.titel, grund: RUECKNAHME }); return { ok: true }; }),
  lnDateiZurueck: async ({ p, ergebnis, von: wer } = {}) => versuch(async () => { const R = await mgmt(), rec = (await R.list())[p.key]; if (!rec || rec.fileId || !rec.dateiPapierkorb || rec.dateiPapierkorb.ts !== (ergebnis || {}).ts) return nein("geaendert", GEAENDERT); await R.dateiWiederherstellen({ key: p.key, akteur: wer, baustelle: p.titel }); return { ok: true }; }),
});
