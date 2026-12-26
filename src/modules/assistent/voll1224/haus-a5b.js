// JOSAN HANDELN 16 (A5, 24.12.2026) — Unterkunft und Fahrgemeinschaft, zweite Reihe : Treffpunkt und Abfahrt eines Autos ändern, eine Fahrgemeinschaft auflösen,
// das Bett wechseln, einen Aufenthalt stornieren. Jede Tür ist die des Bildschirms (aendern, statusSetzen, belegungAendern, aufenthaltEntfernen, freigeben) ; nichts geht ohne « Ja ».
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { txt, klein, nein, stand, nachrichten, tagLesen, TAGWORT, orteImSatz, RUECKNAHME } from "../handelnBueroHilfe.js";
import { antwortBauen } from "./rechnen.js"; import { kurz, spanne, profil, leuteIm } from "./haus-hilfe.js"; import { hausIm, hausSonst, UK_TUER } from "./haus-unterkunft.js"; import { wagenIm } from "./haus-a5c.js"; import { A5_TUER, A5_INNEN, A5_HAUS_GESTEN, neuesEnde } from "./haus-a5.js";

const { lebend, gleich, bildFg, KEINE_FRAGE, leute, fahrtText, autoWort, autos, UK_NICHT, FG_NICHT, GRUND, UK, FG, AUTO, tagVon } = A5_INNEN; const LEBT = ["Bestätigt", "Problem", "Änderung erforderlich"];
export const A5B_TUER = Object.freeze({ ANGABEN: "fahrtAngabenSetzen", BETT: "unterkunftBettSetzen", STORNO: "unterkunftAufenthaltStornieren", VERTRAG_BIS: "unterkunftVertragBis", VERTRAG_ENDE: "unterkunftVertragBeenden" });
const bildAngabe = (f) => [f.status, txt(f.treffpunkt), txt(f.abfahrtZeit)].join("|");

// ---- Fahrgemeinschaft : Treffpunkt und Abfahrt --------------------------------------------
const BSP_ZEIT = "Zum Beispiel: Verschiebe die Abfahrt von Max Muster morgen auf 5:30 Uhr"; const BSP_ORT = "Zum Beispiel: Ändere den Treffpunkt von Max Muster morgen auf Bahnhof Musterstadt";
/** « auf 5:30 Uhr », « um 6 Uhr », « auf 05.45 » → "05:30". `null` : keine Uhrzeit gesagt ; `""` : keine echte Uhrzeit. */
export function uhrIm(satz) {
  const m = /\b(?:auf|um)\s+(\d{1,2})(?:[:.](\d{2})(?:\s*uhr)?|\s*uhr)(?![\d.])/iu.exec(txt(satz)); if (!m) return null; const h = Number(m[1]), mi = Number(m[2] || 0);
  return h < 24 && mi < 60 ? `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}` : "";
}
/** Der neue Treffpunkt, so geschrieben wie gesagt. */
export function treffpunktIm(satz) {
  const s = txt(satz).replace(/[.!]+$/u, ""), punkt = /\btreffpunkt\b[^:]*:\s+(\S.*)$/iu.exec(s); if (punkt) return punkt[1].charAt(0).toUpperCase() + punkt[1].slice(1);   // « Treffpunkt der Fahrt nach … morgen: Parkplatz » : nach dem Doppelpunkt, nie die Baustelle
  const m = /\b[Tt]reffpunkt\b[^:]*?(?::\s*|\s(?:auf|nach|zu|zum|zur|an|am|ist|wird)\s+(?:den\s+|die\s+|das\s+|dem\s+|der\s+)?)(\p{Lu}.+)$/u.exec(s) || /\b(?:[Tt]reffen|[Tt]reffpunkt)\b.*\b(?:am|an|bei|vor)\s+(?:dem\s+|der\s+)?(\p{Lu}.+)$/u.exec(s);
  return m ? txt(m[1]).replace(new RegExp(`\\s+(?:${TAGWORT})$`, "iu"), "") : "";
}
async function einAuto(o, ohne = []) {
  const { personen, halt } = leuteIm(o.satz, o, ohne); if (halt) return { halt }; const A = await autos(o, personen); if (!A) return { halt: FG_NICHT }; const orte = orteImSatz(o.satz, o.welt).filter((x) => !ohne.some((y) => klein(x).includes(klein(y)) || klein(y).includes(klein(x)))), hin = (f) => !orte.length || orte.some((x) => klein(x) === klein(f.baustelle));
  if (orte.length && !A.gesagt && !personen.length) { const heute = berlinTag(o.jetzt), n = A.W.fgs.filter((f) => f && !f.deletedAt && LEBT.includes(f.status || "Bestätigt") && tagVon(f) >= heute && hin(f)).map(tagVon).sort()[0]; if (n) { A.tag = n; A.l = A.W.fgs.filter((f) => f && !f.deletedAt && LEBT.includes(f.status || "Bestätigt") && tagVon(f) === n); } }
  const { tag } = A, l = A.l.filter(hin), zeilen = [["Tag", anzeigeTag(tag)], ...(orte.length ? [["Baustelle", orte.join(", ")]] : [])];
  if (!l.length) return { zeilen, halt: `Am ${anzeigeTag(tag)} steht keine bestätigte Fahrgemeinschaft${orte.length ? ` nach ${orte.join(", ")}` : ""}. Das geht: Stell die Autos für diesen Tag zusammen.` };
  const wagen = wagenIm(o.satz, (A.W.fuhr || {}).fahrzeuge || []), imAuto = wagen.length ? l.filter((f) => wagen.some((v) => v.id === f.fahrzeugId)) : [];   // A4 26.12 : « die Abfahrt im Bus 5 » meint nur dieses Auto
  if (wagen.length && !imAuto.length && !personen.length) return { zeilen, halt: `${txt(wagen[0].bezeichnung || wagen[0].name) || "Dieses Auto"} steht am ${anzeigeTag(tag)} bei keiner bestätigten Fahrgemeinschaft. Es fahren: ${kurz(l.map((f) => txt((f.fahrer || {}).name) || "Fahrer offen"))}.` };
  const drin = personen.length ? l.filter((f) => personen.some((p) => leute(f).some((x) => gleich(x, p)))) : imAuto.length ? imAuto : l;
  if (!drin.length) return { zeilen, halt: `${personen.map((p) => p.name).join(", ")}: am ${anzeigeTag(tag)} in keiner bestätigten Fahrgemeinschaft. Es fahren: ${kurz(l.map((f) => txt((f.fahrer || {}).name) || "Fahrer offen"))}.` };
  if (drin.length > 1) return { zeilen, halt: `Welches Auto? Am ${anzeigeTag(tag)} fahren: ${kurz(drin.map((f) => txt((f.fahrer || {}).name) || "Fahrer offen"))}. Nenn bitte den Fahrer.` };
  return { f: drin[0], tag, zeilen: [...zeilen, ["Auto", autoWort(drin[0])]], personen };
}
async function angabenLesen(o) {
  const zeit = uhrIm(o.satz); const ort = /\b(?:treffpunkt|treffen)\b/iu.test(o.satz) ? treffpunktIm(o.satz) : ""; const A = await einAuto(o, ort ? [ort] : []); if (!A.f) return A; const { f, zeilen } = A;
  if (zeit === "") return { zeilen, halt: `Diese Uhrzeit verstehe ich nicht. ${BSP_ZEIT}` }; if (!zeit && !ort) return { zeilen, halt: /\btreffpunkt\b/iu.test(o.satz) ? `Wohin? ${BSP_ORT}` : `Auf wie viel Uhr? ${BSP_ZEIT}` };
  const patch = { ...(zeit ? { abfahrtZeit: zeit } : {}), ...(ort ? { treffpunkt: ort } : {}) }; const gleichGeblieben = (!zeit || txt(f.abfahrtZeit) === zeit) && (!ort || klein(f.treffpunkt) === klein(ort));
  if (zeit) zeilen.push(["Abfahrt bisher", f.abfahrtZeit ? `${txt(f.abfahrtZeit)} Uhr` : "nicht eingetragen"], ["Abfahrt neu", `${zeit} Uhr`]); if (ort) zeilen.push(["Treffpunkt bisher", txt(f.treffpunkt) || "nicht eingetragen"], ["Treffpunkt neu", ort]);
  if (gleichGeblieben) return { zeilen, halt: "Das steht schon so in der Fahrgemeinschaft." };
  const neu = { ...f, ...patch }; const post = nachrichten(leute(f).map((p) => ({ name: txt(p.name), maId: txt(p.maId), text: `Geändert. ${fahrtText(neu)}.` })), { ...o, zeilen: [], mitText: false });
  return { zeilen, offen: [`Im Auto: ${leute(f).map((x) => txt(x.name)).join(", ")}. Jede Person bekommt die neue Angabe.`, ...((post && post.offen) || [])],
    schritte: [{ porte: A5B_TUER.ANGABEN, args: { id: f.id, vorher: bildAngabe(f), patch, ...profil(o) }, text: [zeit ? `Die Abfahrt auf ${zeit} Uhr setzen` : "", ort ? `${zeit ? "den" : "Den"} Treffpunkt auf ${ort} setzen` : ""].filter(Boolean).join(", ") }, ...((post && post.schritte) || [])] };
}
async function aufloesenLesen(o) {
  const A = await einAuto(o); if (!A.f) return A; const { f, tag, zeilen } = A; const alle = leute(f);
  const post = nachrichten(alle.map((p) => ({ name: txt(p.name), maId: txt(p.maId), text: `Die Fahrgemeinschaft am ${anzeigeTag(tag)} nach ${txt(f.baustelle)} fällt aus. Du kommst an diesem Tag selbst zur Baustelle.` })), { ...o, zeilen: [], mitText: false });
  return { zeilen: [...zeilen, ["Im Auto", alle.map((x) => txt(x.name)).join(", ")], ["Danach", "Die Fahrgemeinschaft ist beendet"]], offen: ["Wie die Personen dann zur Baustelle kommen, entscheidest du. Neu einteilen geht mit: Stell die Autos zusammen.", ...((post && post.offen) || [])],
    schritte: [{ porte: A5_TUER.MITFAHRER, args: { id: f.id, vorher: bildFg(f), mitfahrer: [], ...profil(o) }, text: `Die Fahrgemeinschaft von ${txt((f.fahrer || {}).name) || "diesem Auto"} am ${anzeigeTag(tag)} beenden` }, ...((post && post.schritte) || [])] };
}

// ---- Unterkunft : Bett wechseln, stornieren ------------------------------------------------
const bettWort = (b) => (txt(b) ? (/^(?:bett|zimmer)\b/iu.test(txt(b)) ? txt(b) : `Bett ${txt(b)}`) : "ohne Bett");
/** Der Aufenthalt der genannten Person, der läuft oder kommt. */
async function aufenthalt(o, bsp) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: UK_NICHT }; const heute = berlinTag(o.jetzt); const h = hausIm(o.satz, q);
  const { personen, halt } = leuteIm(o.satz, o, h.haus ? [h.haus.name, h.wort] : []); if (halt) return { halt }; if (personen.length !== 1) return { halt: `Für wen? ${bsp}` }; const p = personen[0];
  const l = lebend(q).flatMap((u) => (u.belegungen || []).filter((b) => b && gleich(b, p) && (!b.bis || txt(b.bis).slice(0, 10) >= heute)).map((b) => ({ u, b }))).sort((x, y) => txt(x.b.von).localeCompare(txt(y.b.von)));
  if (!l.length) return { zeilen: [["Person", p.name]], halt: `${p.name} ist in keiner Unterkunft eingetragen, die noch läuft.` };
  const e = l.find((x) => txt(x.b.von).slice(0, 10) <= heute) || l[0]; return { ...e, p, q, h, heute, zeilen: [["Person", p.name], ["Unterkunft", txt(e.u.name)], ["Aufenthalt", spanne({ von: txt(e.b.von).slice(0, 10), bis: txt(e.b.bis).slice(0, 10) })]] };
}
const BSP_BETT = "Zum Beispiel: Leg Max Muster in Bett 2";
async function bettLesen(o) {
  const A = await aufenthalt(o, BSP_BETT); if (!A.b) return A; const { u, b, p, h, zeilen } = A; const L = await import("../../unterkunft/logic.js");
  if (h.haus && h.haus.id !== u.id) return { zeilen, halt: `${p.name} wohnt in ${txt(u.name)}, nicht in ${txt(h.haus.name)}. Ein Umzug in ein anderes Haus sind zwei Schritte: „Trag den Auszug von ${p.name} am … ein“, dann „Buche ${p.name} in ${txt(h.haus.name)} ab …“.` };
  const m = /\b(?:in|ins|auf|nach)\s+(?:das\s+|die\s+)?((?:bett|zimmer)\s*(?:nr\.?\s*|nummer\s+)?[\p{L}\d]{1,6})(?=[\s,.!]|$)(?!\s+um\b\s*\S)/iu.exec(o.satz); const roh = m ? txt(m[1]).replace(/\s*(?:nr\.?|nummer)\s*/iu, " ") : "";
  const neu = roh && !/\s(?:um|von|der|des|im|in)$/iu.test(roh) ? `${roh[0].toUpperCase()}${roh.slice(1)}`.replace(/^(Bett|Zimmer)(\S)/u, "$1 $2") : "";
  const andere = (u.belegungen || []).filter((x) => x && x.id !== b.id && txt(x.bett) && (!x.bis || txt(x.bis).slice(0, 10) >= A.heute)); zeilen.push(["Bett bisher", bettWort(b.bett)]);
  if (!neu) return { zeilen, halt: `In welches Bett? ${andere.length ? `Belegt sind: ${kurz(andere.map((x) => `${bettWort(x.bett)} (${txt(x.name)})`))}. ` : ""}${BSP_BETT.replace("Max Muster", p.name)}` };
  if (klein(bettWort(b.bett)) === klein(neu)) return { zeilen, halt: `${p.name} hat schon ${neu}.` }; zeilen.push(["Bett neu", neu]);
  const belegt = (bett) => L.bettKonflikte(u, { bett, von: b.von, bis: b.bis || "" }, { ausser: b.id }); const bk = belegt(neu);
  if (bk.length) { const frei = Array.from({ length: Number(u.plaetze) || 0 }, (_, i) => `Bett ${i + 1}`).filter((x) => klein(x) !== klein(bettWort(b.bett)) && !belegt(x).length); return { zeilen, halt: `${neu} ist in dieser Zeit schon belegt, mit ${bk.map((x) => x.wer).join(", ")}. ${frei.length ? `Frei ist: ${kurz(frei)}.` : "In diesem Haus ist in dieser Zeit kein anderes Bett frei."}` }; }
  return { zeilen, offen: ["Haus, Tage und Miete ändern sich nicht."],
    schritt: { porte: A5B_TUER.BETT, args: { unterkunftId: u.id, belegungId: b.id, bett: neu, vorher: { von: b.von, bis: b.bis || "", bett: txt(b.bett) }, ...profil(o) }, text: `${p.name} in ${neu} eintragen` } };
}
const BSP_STORNO = "Zum Beispiel: Storniere die Unterkunft von Max Muster";
/** « Drei Betten in der Pension am Freitag absagen » (MA-1 25.12) : wer dort eingetragen ist, steht zur Wahl ; Wily rät nie, wen es trifft. */
async function stornoHaus(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: UK_NICHT }; const h = hausIm(o.satz, q); if (!h.haus) return { halt: "In welchem Haus? Zum Beispiel: Storniere Betten in Pension Probe am Freitag" }; const heute = berlinTag(o.jetzt), m = new RegExp(`\\bam\\s+(\\d{2}\\.\\d{2}\\.\\d{4}|${TAGWORT})`, "iu").exec(o.satz), tag = (m && tagLesen(m[1], o.jetzt)) || heute;
  const l = (h.haus.belegungen || []).filter((b) => b && txt(b.name) && txt(b.von).slice(0, 10) <= tag && (!b.bis || txt(b.bis).slice(0, 10) >= tag)), zeilen = [["Unterkunft", txt(h.haus.name)], ["Tag", anzeigeTag(tag)], ["Eingetragen", l.length ? kurz(l.map((b) => txt(b.name))) : "niemand"]];
  if (!l.length) return { zeilen, halt: `Am ${anzeigeTag(tag)} ist in ${txt(h.haus.name)} niemand eingetragen. Betten, die nur beim Vermieter bestellt sind, sagst du dort ab.` };
  return { zeilen, weiter: antwortBauen(`Wen soll ich in ${txt(h.haus.name)} austragen?`, { mehr: [`Am ${anzeigeTag(tag)} sind eingetragen: ${kurz(l.map((b) => txt(b.name)))}.`, "Dem Vermieter sagst du selbst ab."], chips: l.slice(0, 6).map((b) => ({ text: txt(b.name), frage: txt(b.von).slice(0, 10) > heute ? `Storniere die Unterkunft von ${txt(b.name)}` : `Trag den Auszug von ${txt(b.name)} am ${anzeigeTag(tag)} ein` })) }) };
}
async function stornoLesen(o) {
  const A = await aufenthalt(o, BSP_STORNO); if (!A.b) return A; const { u, b, p, heute, zeilen } = A; const von = txt(b.von).slice(0, 10);
  // A5 25.12 : « Storniere das Zimmer von Cleo ab Montag » : die Nächte davor bleiben
  const abWort = /\bab\s+(?:dem\s+|dieser?\s+)?(\S+(?:\s+\S+)?)/iu.exec(o.satz), ab = abWort ? A5_INNEN.tagIm(abWort[1], o.jetzt) : null;
  if (ab && ab > heute && von < ab) {
    const letzte = berlinTagPlus(ab, -1), bis = txt(b.bis).slice(0, 10); if (bis && bis < ab) return { zeilen, halt: `Der Aufenthalt von ${p.name} endet schon am ${anzeigeTag(bis)}. Ab ${anzeigeTag(ab)} ist nichts reserviert.` };
    return { zeilen: [...zeilen, ["Frei ab", anzeigeTag(ab)], ["Letzte Nacht", anzeigeTag(letzte)]], offen: ["Die Nächte davor bleiben stehen.", "Vertrag und Miete der Unterkunft ändern sich nicht."], schritt: { porte: UK_TUER.AUSZUG, args: { unterkunftId: u.id, belegungId: b.id, tag: letzte, vorher: { von: b.von, bis: b.bis || "" }, ...profil(o) }, text: `Das Bett ab ${anzeigeTag(ab)} freigeben${txt(b.maId) ? "; die Person bekommt eine Nachricht" : ""}` } };
  }
  if (von <= heute) {   // schon begonnen : die Nächte bis heute bleiben, der Aufenthalt endet heute (Tür des Auszugs)
    if (txt(b.bis).slice(0, 10) === heute) return { zeilen, halt: `Der Aufenthalt von ${p.name} endet schon heute.` };
    return { zeilen: [...zeilen, ["Neu", `Auszug heute, ${anzeigeTag(heute)}`]], offen: [`Der Aufenthalt hat am ${anzeigeTag(von)} begonnen: die Nächte bis heute bleiben stehen. Soll er an einem anderen Tag enden, sag: Trag den Auszug von ${p.name} am … ein`],
      schritt: { porte: UK_TUER.AUSZUG, args: { unterkunftId: u.id, belegungId: b.id, tag: heute, vorher: { von: b.von, bis: b.bis || "" }, ...profil(o) }, text: `Den Auszug heute eintragen${txt(b.maId) ? "; die Person bekommt eine Nachricht" : ""}` } };
  }
  return { zeilen: [...zeilen, ["Neu", "Der Aufenthalt wird entfernt"]], offen: ["Der Aufenthalt hat noch nicht begonnen: er wird ganz entfernt, keine Nacht zählt.", "Vertrag und Miete der Unterkunft ändern sich nicht."],
    schritt: { porte: A5B_TUER.STORNO, args: { unterkunftId: u.id, belegungId: b.id, vorher: { maId: b.maId || null, name: txt(b.name), von: b.von, bis: b.bis || "", bett: txt(b.bett) }, ...profil(o) }, text: `Den Aufenthalt von ${p.name} entfernen` } };
}

// ---- Unterkunft : den Mietvertrag verlängern oder beenden ----------------------------------
const VERTRAG_KEY = "state:unterkunft_vertraege"; const VT_NICHT = "Die Verträge sind nicht gelesen. Es wird nichts geändert."; const BSP_VT = "Zum Beispiel: Verlängere den Vertrag von Pension Linde bis 31.03.2027"; const BSP_ENDE = "Zum Beispiel: Kündige den Vertrag von Pension Linde zum 31.01.2027: Baustelle beendet";
const vertraegeLesen = async () => { const x = await stand(VERTRAG_KEY, { vertraege: [] }); return x && !x.gefallen ? (Array.isArray(x.vertraege) ? x.vertraege : []) : null; };
const laeuft = (v) => v && !v.beendet && !/^(?:beendet|storniert)$/iu.test(txt(v.status));
async function vertragVon(o, bsp) {
  const [q, V] = await Promise.all([o.lesen.unterkuenfte(), vertraegeLesen()]); if (!q) return { halt: UK_NICHT }; if (!V) return { halt: VT_NICHT }; const h0 = hausIm(o.satz, q), h = h0.haus || h0.viele ? h0 : hausSonst(o, q);
  if (h.viele) return { halt: "Mehrere Unterkünfte passen. Nenn bitte den ganzen Namen.", zeilen: [["Passen", kurz(h.viele.map((u) => txt(u.name)))]] }; if (!h.haus) return { halt: `Welche Unterkunft? ${bsp}`, zeilen: lebend(q).length ? [["Deine Unterkünfte", kurz(lebend(q).map((u) => txt(u.name)))]] : [] };
  const l = V.filter((v) => v && v.unterkunftId === h.haus.id && laeuft(v)).sort((a, b) => txt(b.von).localeCompare(txt(a.von))); const zeilen = [["Unterkunft", txt(h.haus.name)]];
  if (!l.length) { const u = h.haus, bis = txt(u.vertragsEnde).slice(0, 10), von = txt(u.vertragsBeginn).slice(0, 10);   // kein eigener Vertrag : das Ende steht auf der Karte der Unterkunft, dort wird es geändert
    return { v: { karte: true, id: u.id, von, bis }, u, heute: berlinTag(o.jetzt), zeilen: [...zeilen, ["Ende bisher", bis ? `${anzeigeTag(bis)} (Karte der Unterkunft)` : "kein Ende eingetragen (Karte der Unterkunft)"]] }; }
  const v = l[0]; return { v, u: h.haus, heute: berlinTag(o.jetzt), zeilen: [...zeilen, ...(txt(v.partner) ? [["Vermieter", txt(v.partner)]] : []), ["Vertrag bisher", spanne({ von: txt(v.von).slice(0, 10), bis: txt(v.bis).slice(0, 10) })]] };
}
const wohntNach = (u, tag) => [...new Set((u.belegungen || []).filter((b) => b && txt(b.name) && (!b.bis || txt(b.bis).slice(0, 10) > tag)).map((b) => txt(b.name)))];
async function vertragBisLesen(o) {
  const A = await vertragVon(o, BSP_VT); if (!A.v) return A; const { v, u, zeilen } = A; const alt = txt(v.bis).slice(0, 10);
  if (!alt) return { zeilen, halt: `${v.karte ? `Für ${txt(u.name)} ist` : "Dieser Vertrag hat"} kein Ende eingetragen. ${v.karte ? "Die Unterkunft" : "Er"} läuft weiter, es gibt nichts zu verlängern.` };
  const neu = neuesEnde(o.satz, alt, o.jetzt); if (!neu) return { zeilen, halt: `Bis wann? ${BSP_VT.replace("Pension Linde", txt(u.name))}` };
  if (neu <= alt) return { zeilen, halt: `Der Vertrag geht schon bis ${anzeigeTag(alt)}. Soll er früher enden, sag: Kündige den Vertrag von ${txt(u.name)} zum ${anzeigeTag(neu)}: mit dem Grund` };
  return { zeilen: [...zeilen, ["Neu bis", anzeigeTag(neu)]], offen: ["Die Miete läuft bis zum neuen Ende weiter, zum selben Betrag.", "Mit dem Vermieter sprichst du selbst: Wily trägt nur das neue Ende ein."],
    schritt: { porte: A5B_TUER.VERTRAG_BIS, args: { id: v.id, bis: neu, ...(v.karte ? { karte: true } : {}), vorher: { von: v.von, bis: v.bis || "" }, ...profil(o) }, text: `${v.karte ? "Das Ende" : "Den Vertrag"} von ${txt(u.name)} bis ${anzeigeTag(neu)} verlängern` } };
}
async function vertragEndeLesen(o) {
  const i = o.satz.indexOf(":"); const grund = i > 0 ? txt(o.satz.slice(i + 1)).replace(/[.!]+$/u, "") : ""; const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const A = await vertragVon({ ...o, satz: kopf }, BSP_ENDE); if (!A.v) return A; const { v, u, heute, zeilen } = A;
  const m = new RegExp(`\\b(?:zum|bis(?:\\s+zum)?|am|per|ab)\\s+(${TAGWORT})`, "iu").exec(kopf); const tag = m ? tagLesen(m[1], o.jetzt) : null; const ende = neuesEnde(kopf.replace(/\bzum\s+ende\b/iu, "bis Ende"), "", o.jetzt) || tag || (/\b(?:nächstmöglich\S*|sofort|so\s+früh\s+wie\s+möglich|frühestens)\b/iu.test(kopf) && Number(v.kuendigungsfristTage) > 0 ? berlinTagPlus(heute, Number(v.kuendigungsfristTage)) : null);
  if (!ende) return { zeilen, halt: `${/\bnächstmöglich/iu.test(kopf) ? "Bei diesem Vertrag ist keine Kündigungsfrist eingetragen, den nächstmöglichen Tag kennt Wily deshalb nicht. " : ""}Zu welchem Tag? ${BSP_ENDE.replace("Pension Linde", txt(u.name))}` }; if (v.von && ende < txt(v.von).slice(0, 10)) return { zeilen, halt: "Dieser Tag liegt vor dem Beginn des Vertrags." };
  if (!grund) return { zeilen: [...zeilen, ["Ende neu", anzeigeTag(ende)]], halt: `Es fehlt der Grund. Schreib ihn nach einem Doppelpunkt. ${BSP_ENDE.replace("Pension Linde", txt(u.name)).replace("31.01.2027", anzeigeTag(ende))}` };
  const frist = Number(v.kuendigungsfristTage) || 0; const fruehestens = frist ? berlinTagPlus(heute, frist) : ""; const noch = wohntNach(u, ende);
  return { zeilen: [...zeilen, ["Ende neu", anzeigeTag(ende)], ["Dein Grund", grund]], offen: [...(fruehestens && ende < fruehestens ? [`Die Kündigungsfrist ist ${frist} Tage: nach dem Vertrag frühestens zum ${anzeigeTag(fruehestens)}. Wily trägt deinen Tag ein, die Frist klärst du mit dem Vermieter.`] : []), ...(noch.length ? [`Nach diesem Tag wohnen dort noch: ${kurz(noch)}. Ihre Aufenthalte ändert Wily nicht.`] : []), "Die Kündigung an den Vermieter schickst du selbst: Wily trägt nur das Ende ein."],
    schritt: { porte: A5B_TUER.VERTRAG_ENDE, args: { id: v.id, bis: ende, grund, ...(v.karte ? { karte: true } : {}), vorher: { von: v.von, bis: v.bis || "" }, ...profil(o) }, text: `${v.karte ? "Die Unterkunft" : "Den Vertrag von"} ${txt(u.name)} zum ${anzeigeTag(ende)} beenden` } };
}

export const A5B_HAUS_GESTEN = Object.freeze([
  { id: "fg_angaben", titel: "Abfahrt oder Treffpunkt ändern", ...FG, re: new RegExp(`^(?:bitte\\s+)?(?:(?:änder|verschieb|verleg|setz|leg|mach|stell)\\S*\\b.*\\b(?:abfahrt|abfahrten|abfahrtszeit(?:en)?|treffpunkt|losfahren|${AUTO})\\b.*|(?:der|die)\\s+(?:treffpunkt|abfahrt)\\b.*\\b(?:ist|wird)\\s+(?:jetzt|neu|ab\\s+jetzt)\\b.*|${AUTO}\\b.*\\b(?:fährt|startet)\\b.*\\b(?:früher|später|schon\\s+um|erst\\s+um)\\b.*)$`, "iu"), passt: (s) => KEINE_FRAGE(s) && (/\b(?:abfahrt|abfahrtszeit|treffpunkt)\b/iu.test(s) || uhrIm(s) != null) && !/\b(?:zum|als|zur)\s+fahrer/iu.test(s) && !/\b(?:in\s+(?:das|den|die)|ins)\s+(?:auto|wagen|bus)\b/iu.test(s), lesen: angabenLesen },
  { id: "fg_aufloesen", titel: "Fahrgemeinschaft auflösen", ...FG, re: /^(?:bitte\s+)?(?:(?:l[oö]s|stornier|streich|beend|lösch)\S*\b.*\b(?:fahrgemeinschaft|fahrt|auto)\b.*|sag\S*\b.*\b(?:fahrgemeinschaft|fahrt)\b.*\bab\s*[.!]*)$/iu, passt: (s) => KEINE_FRAGE(s) && !/\baus\s+(?:der|dem)\s+(?:fahrgemeinschaft|auto|wagen|bus|fahrt)\b/iu.test(s) && !/\b(?:fahrten|fahrgemeinschaften|autos)\b/iu.test(s), lesen: aufloesenLesen },
  { id: "uk_vertrag_bis", titel: "Mietvertrag verlängern", ...UK, re: /^(?:bitte\s+)?verl[aä]nger\S*\b.*\b(?:vertrag|mietvertrag|miete|mietverhältnis)\b.*$/iu, passt: KEINE_FRAGE, lesen: vertragBisLesen },
  { id: "uk_vertrag_ende", titel: "Mietvertrag beenden", ...UK, re: /^(?:bitte\s+)?(?:(?:kündig|beend)\S*\b.*\b(?:vertrag|mietvertrag|mietverhältnis)\b.*|kündig(?:e|en|t|st)?\s+(?:bitte\s+)?(?:(?:die|das|den|unsere?)\s+)?(?:unterkunft|pension|hotel|wohnung|ferienwohnung|haus|gasthof|monteurzimmer)\b.*)$/iu, passt: (s) => KEINE_FRAGE(s) && !/\b(?:leere[ns]?|freie[ns]?|ungenutzte[ns]?|unbenutzte[ns]?)\b/iu.test(s), lesen: vertragEndeLesen },
  { id: "uk_bett", titel: "Bett wechseln", ...UK, re: /^(?:bitte\s+)?(?:(?:zieh|verleg)\S*\b.*\b(?:bett|zimmer|um)\b.*|(?:gib|leg|setz|pack)\S*\b.*\b(?:(?:ein\s+)?(?:anderes|neues)\s+(?:bett|zimmer)|(?:in|ins|auf)\s+(?:das\s+)?(?:bett|zimmer)\s*(?:nr\.?\s*)?[\p{L}\d]{1,6})\b.*|\p{Lu}[\p{L}'’-]+(?:\s+\p{Lu}[\p{L}'’-]+)*\s+(?:zieht|wechselt|soll|kommt)\s+.*\b(?:in|ins|auf)\s+(?:das\s+|ein\s+)?(?:anderes\s+|neues\s+)?(?:bett|zimmer)\b.*)$/iu, passt: (s) => KEINE_FRAGE(s) && !/\b(?:auszug|zieht\s+.*\baus)\b/iu.test(s) && !/\b(?:buch|reservier)/iu.test(s), lesen: bettLesen },
  { id: "uk_storno_haus", titel: "Betten absagen", ...UK, re: /^(?:bitte\s+)?stornier\S*\s+(?:\S+\s+)?betten\s+in\s+\S/iu, passt: (s) => KEINE_FRAGE(s), lesen: stornoHaus },
  { id: "uk_storno", titel: "Aufenthalt stornieren", ...UK, re: /^(?:bitte\s+)?(?:(?:stornier|streich|lösch|entfern)\S*\b.*\b(?:unterkunft|buchung|aufenthalt|belegung|reservierung|zimmer|bett)\b.*|sag\S*\b.*\b(?:unterkunft|buchung|reservierung|zimmer)\b.*\bab\s*[.!]*)$/iu, passt: (s) => KEINE_FRAGE(s) && (/\b(?:von|für)\s+\p{Lu}/u.test(s) || /^Storniere\s+eine\s+Unterkunft$/u.test(s)), lesen: stornoLesen },
]);

export function a5bHausTueren() {
  const haeuser = async () => { const { UNTERKUNFT_KEY } = await import("../../unterkunft/repository.js"); const x = await stand(UNTERKUNFT_KEY, { unterkuenfte: [] }); return x && !x.gefallen ? (Array.isArray(x.unterkuenfte) ? x.unterkuenfte : []) : null; };
  const fgs = async () => { const x = await stand("state:fahrgemeinschaften", { fahrgemeinschaften: [] }); return x && !x.gefallen ? x.fahrgemeinschaften || [] : null; }; const R = async () => (await import("../../fahrgemeinschaft/repository.js")).fahrgemeinschaftenRepository;
  const U = async () => (await import("../../unterkunft/repository.js")).unterkunftRepository; const VR = async () => (await import("../../unterkunft/repository.js")).unterkunftVertragRepository; const beleg = (q, uid, bid) => ((q.find((u) => u.id === uid) || {}).belegungen || []).find((x) => x && x.id === bid);
  const karteEnde = async (id, soll, ist, wer) => { const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const u = q.find((x) => x && x.id === id); if (!u) return nein("weg", "Diese Unterkunft gibt es nicht mehr.");
      if (txt(u.vertragsEnde).slice(0, 10) === soll) return { ok: true, neu: false, hinweis: "Dieses Ende stand schon so." }; if (txt(u.vertragsEnde).slice(0, 10) !== txt(ist).slice(0, 10)) return nein("geaendert", "Die Unterkunft wurde inzwischen geändert. Es wird nichts überschrieben.");
      await (await U()).aendern(id, { vertragsEnde: soll }, wer); return { ok: true, neu: true }; };
  return {
    [A5B_TUER.ANGABEN]: async ({ id, vorher, patch = {}, von: wer } = {}) => {
      const l = await fgs(); if (!l) return nein("nicht_gelesen", FG_NICHT); const f = l.find((x) => x && x.id === id); if (!f) return nein("weg", "Diese Fahrgemeinschaft gibt es nicht mehr.");
      if (Object.keys(patch).every((k) => txt(f[k]) === txt(patch[k]))) return { ok: true, neu: false, hinweis: "Das stand schon so in der Fahrgemeinschaft." }; if (bildAngabe(f) !== vorher) return nein("geaendert", "Diese Fahrgemeinschaft wurde inzwischen geändert. Es wird nichts überschrieben: bitte noch einmal fragen.");
      await (await R()).aendern(id, patch, wer); return { ok: true, neu: true, alt: Object.fromEntries(Object.keys(patch).map((k) => [k, f[k] || ""])) };
    },
    fahrtAngabenSetzenZurueck: async ({ id, patch = {}, ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das stand schon vorher so."); const l = await fgs(); if (!l) return nein("nicht_gelesen", FG_NICHT); const f = l.find((x) => x && x.id === id);
      if (!f || !Object.keys(patch).every((k) => txt(f[k]) === txt(patch[k]))) return nein("geaendert", "Diese Fahrgemeinschaft wurde inzwischen geändert. Es wird nichts überschrieben."); await (await R()).aendern(id, ergebnis.alt, wer); return { ok: true };
    },
    [A5B_TUER.VERTRAG_BIS]: async ({ id, bis, karte = false, vorher = {}, von: wer } = {}) => { if (karte) return karteEnde(id, bis, vorher.bis, wer);
      const V = await vertraegeLesen(); if (!V) return nein("nicht_gelesen", VT_NICHT); const v = V.find((x) => x && x.id === id); if (!v) return nein("weg", "Diesen Vertrag gibt es nicht mehr."); if (txt(v.bis).slice(0, 10) === bis) return { ok: true, neu: false, hinweis: "Der Vertrag ging schon bis zu diesem Tag." };
      if (v.von !== vorher.von || (v.bis || "") !== vorher.bis || !laeuft(v)) return nein("geaendert", "Der Vertrag wurde inzwischen geändert. Es wird nichts überschrieben."); await (await VR()).aendern(id, { bis }, wer); return { ok: true, neu: true };
    },
    unterkunftVertragBisZurueck: async ({ id, bis, vorher = {}, karte = false, ergebnis, von: wer } = {}) => { if (karte) { if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das stand schon vorher so."); const r = await karteEnde(id, txt(vorher.bis).slice(0, 10), bis, wer); return r.ok ? { ok: true } : r; }
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das stand schon vorher so."); const V = await vertraegeLesen(); if (!V) return nein("nicht_gelesen", VT_NICHT); const v = V.find((x) => x && x.id === id);
      if (!v || txt(v.bis).slice(0, 10) !== bis || !laeuft(v)) return nein("geaendert", "Der Vertrag wurde inzwischen geändert. Es wird nichts überschrieben."); await (await VR()).aendern(id, { bis: vorher.bis }, wer); return { ok: true };
    },
    [A5B_TUER.VERTRAG_ENDE]: async ({ id, bis, grund, karte = false, vorher = {}, von: wer } = {}) => { if (karte) return karteEnde(id, bis, vorher.bis, wer);
      const V = await vertraegeLesen(); if (!V) return nein("nicht_gelesen", VT_NICHT); const v = V.find((x) => x && x.id === id); if (!v) return nein("weg", "Diesen Vertrag gibt es nicht mehr."); if (!laeuft(v) && txt(v.bis).slice(0, 10) === bis) return { ok: true, neu: false, hinweis: "Der Vertrag war zu diesem Tag schon beendet." };
      if (v.von !== vorher.von || (v.bis || "") !== vorher.bis || !laeuft(v)) return nein("geaendert", "Der Vertrag wurde inzwischen geändert. Es wird nichts überschrieben."); await (await VR()).beenden(id, bis, wer, grund); return { ok: true, neu: true };
    },
    unterkunftVertragBeendenZurueck: async ({ id, bis, vorher = {}, karte = false, ergebnis, von: wer } = {}) => { if (karte) { if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das stand schon vorher so."); const r = await karteEnde(id, txt(vorher.bis).slice(0, 10), bis, wer); return r.ok ? { ok: true } : r; }
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Vertrag war schon beendet."); const V = await vertraegeLesen(); if (!V) return nein("nicht_gelesen", VT_NICHT); const v = V.find((x) => x && x.id === id);
      if (!v || laeuft(v) || txt(v.bis).slice(0, 10) !== bis) return nein("geaendert", "Der Vertrag wurde inzwischen geändert. Es wird nichts überschrieben."); await (await VR()).wiederOeffnen(id, RUECKNAHME, wer); return { ok: true };
    },
    [A5B_TUER.BETT]: async ({ unterkunftId, belegungId, bett, vorher = {}, von: wer } = {}) => {
      const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const b = beleg(q, unterkunftId, belegungId); if (!b) return nein("weg", "Diesen Aufenthalt gibt es nicht mehr.");
      if (klein(b.bett) === klein(bett)) return { ok: true, neu: false, hinweis: "Dieses Bett stand schon so." }; if (b.von !== vorher.von || (b.bis || "") !== vorher.bis || txt(b.bett) !== vorher.bett) return nein("geaendert", "Der Aufenthalt wurde inzwischen geändert. Es wird nichts überschrieben.");
      await (await U()).belegungAendern(unterkunftId, belegungId, { bett }, wer); return { ok: true, neu: true };
    },
    unterkunftBettSetzenZurueck: async ({ unterkunftId, belegungId, bett, vorher = {}, ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: das Bett stand schon vorher so."); const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const b = beleg(q, unterkunftId, belegungId);
      if (!b || klein(b.bett) !== klein(bett)) return nein("geaendert", "Der Aufenthalt wurde inzwischen geändert. Es wird nichts überschrieben."); await (await U()).belegungAendern(unterkunftId, belegungId, { bett: vorher.bett }, wer); return { ok: true };
    },
    [A5B_TUER.STORNO]: async ({ unterkunftId, belegungId, vorher = {}, von: wer } = {}) => {
      const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const b = beleg(q, unterkunftId, belegungId); if (!b) return { ok: true, neu: false, hinweis: "Diesen Aufenthalt gab es schon nicht mehr." };
      if (b.von !== vorher.von || (b.bis || "") !== vorher.bis) return nein("geaendert", "Der Aufenthalt wurde inzwischen geändert. Es wird nichts entfernt."); const { aufenthaltRepository, aufenthaltKuenftig } = await import("../../unterkunft/aufenthaltEntfernen.js");
      if (!aufenthaltKuenftig(b)) return nein("begonnen", "Der Aufenthalt hat inzwischen begonnen. Trag bitte einen Auszug ein."); await aufenthaltRepository.aufenthaltEntfernen(unterkunftId, belegungId, GRUND, wer); return { ok: true, neu: true };
    },
    unterkunftAufenthaltStornierenZurueck: async ({ unterkunftId, vorher = {}, ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen."); const q = await haeuser(); if (!q) return nein("nicht_gelesen", UK_NICHT); const u = q.find((x) => x && x.id === unterkunftId); if (!u || u.deletedAt) return nein("weg", "Diese Unterkunft gibt es nicht mehr.");
      if ((u.belegungen || []).some((x) => x && gleich(x, vorher) && x.von === vorher.von)) return nein("nichts", "Der Aufenthalt steht schon wieder da."); await (await U()).belegen(unterkunftId, { maId: vorher.maId, name: vorher.name, von: vorher.von, bis: vorher.bis, bett: vorher.bett, grund: RUECKNAHME }, wer); return { ok: true };
    },
  };
}

/** Ein Satz, den einer dieser Aufträge schon so liest, wie er gesagt ist : niemand schreibt ihn vorher um (siebenOrdre1224.js). */
export const istA5HausOrdre = (s) => [...A5B_HAUS_GESTEN, ...A5_HAUS_GESTEN].some((g) => g.re.test(s) && (!g.passt || g.passt(s)));
