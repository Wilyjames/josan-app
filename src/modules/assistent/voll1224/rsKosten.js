// ============================================================
//  JOSAN HANDELN 17 (A4, 24.12.2026) — die fehlenden Kosten eintragen, wie man spricht : « Setz den Preis von Warnweste auf 12 Euro »,
//  « Trag für den Bus 5 Reparatur 340 Euro ein », « Versicherung für den Bus 5, Nummer …, 480 Euro ab 1.1. bis 31.12. ».
//  Fehlt etwas, fragt Wily danach ; die Antwort setzt den Satz fort (`weiter`). Geschrieben wird erst nach dem « Ja », durch die Türen der
//  Schirme (inventarFeld, kfzKostenSpeichern, versicherungSpeichern) : ihre Rechte, ihr abgeschlossener Monat, ihre Spur. Alles nimmt sich zurück.
// ============================================================
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { fahrzeugWort } from "../../../lib/assistent/fahrzeugImSatz.js";
import { txt, klein, nein, rufNeu, RUECKNAHME } from "../handelnBueroHilfe.js"; import { betragIm, euro } from "./geldHilfe.js"; import { autoVon } from "./rsFuhrpark.js";
import { holen, frisch, schreiben, recht, ohneRecht, GEAENDERT } from "./rsLesen.js";

export const KO_TUER = Object.freeze({ PREIS: "artikelPreisSetzen", KOSTEN: "fahrzeugKostenEintragen", POLICE: "versicherungEintragen" });
const matRepo = async () => (await import("../../material/repository.js")).materialRepository, fuRepo = async () => (await import("../../fuhrpark/repository.js")).fuhrparkRepository;
const FRAGE_JE = "Schreib einfach die Zahl.", ohnePunkt = (s) => txt(s).replace(/(^|\D)[\s.,!]+$/u, "$1");
/** Wily fragt nach, was fehlt ; `weiter` : der Anfang, an den die Antwort kommt. */
const nachfragen = (kopf, frage, weiter, chips = []) => ({ zeilen: [], weiter: { sprache: "de", art: "praezisierung", kurz: true, saetze: [{ text: kopf, kopf: true }, { text: frage }], gesten: [], ...(chips.length ? { vorschlaege: chips } : { weiter }) } });
const EINE = "Du hast mehrere Beträge genannt. Sag bitte nur einen.";
/** « 12 Euro », « 12 € », sonst die Zahl nach « auf » oder « Betrag » : 12 | null | NaN (mehrere). */
export function kostenBetrag(satz) {
  const b = betragIm(satz); if (b != null) return b;
  const m = /\b(?:auf|betrag|kostet|kosten|für)\s+(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?![\d.,]*\d|\s*\p{L})/iu.exec(txt(satz)); if (!m) return null;
  return Number((/\.\d{3}(?:,|$)/.test(m[1]) ? m[1].replace(/\./g, "") : m[1]).replace(",", "."));
}
const gueltig = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso; };
/** « 03.12. » ohne Jahr : ein bezahlter Betrag liegt zurück (`"war"`) ; ein Vertrag fängt am nächstgelegenen Tag an (`"nah"`). `null` : kein Tag, "" : diesen Tag gibt es nicht. */
export function tagMitJahr(wort, heute, art = "war") {
  const s = klein(wort); if (/\bvorgestern\b/u.test(s)) return berlinTagPlus(heute, -2); if (/\bgestern\b/u.test(s)) return berlinTagPlus(heute, -1); if (/\bheute\b/u.test(s)) return heute;
  const m = /(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2}(?!\d))?/u.exec(s); if (!m) return null; const iso = (j) => `${j}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`, J = Number(heute.slice(0, 4));
  if (m[3]) { const t = iso(m[3].length === 2 ? `20${m[3]}` : m[3]); return gueltig(t) ? t : ""; }
  const l = [J - 1, J, J + 1].map(iso).filter(gueltig); if (!l.length) return ""; if (art === "war") return l.filter((t) => t <= heute).at(-1) || l[0];
  const weit = (t) => Math.abs(new Date(`${t}T12:00:00Z`) - new Date(`${heute}T12:00:00Z`)); return l.sort((a, b) => weit(a) - weit(b))[0];
}

// ---- Material : der Preis ---------------------------------------------------------------------
export async function preisLesen(o0, h) {
  const r = await holen(o0, "rsMaterial"); if (r.halt) return r; const { q } = r, o = { ...o0, welt: { ...o0.welt, wissen: { ...((o0.welt && o0.welt.wissen) || {}), r_material: q } } };
  const fehlt = h.fehlt(o.satz, o.welt), l = h.artikel(o.satz, o.welt); if (!l.length) return { halt: fehlt || "Diesen Artikel finde ich nicht im Material. Nenn ihn bitte so, wie er dort steht." };
  if (l.length > 1) return { halt: "Mehrere Artikel heißen so. Nenn bitte den ganzen Namen.", zeilen: l.slice(0, 8).map((a) => [txt(a.name), Number(a.preis) > 0 ? euro(a.preis) : "kein Preis"]) };
  const [a] = l, alt = Number(a.preis) > 0 ? Number(a.preis) : 0, einheit = txt(a.einheit) || "Stück", ohne = txt(o.satz).replace(new RegExp(txt(a.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "iu"), " "), wert = kostenBetrag(ohne); if (Number.isNaN(wert)) return { halt: EINE };
  if (wert == null) return nachfragen(`${txt(a.name)}: ${alt ? `heute ${euro(alt)}` : "noch kein Preis"}`, `Was kostet 1 ${einheit}? ${FRAGE_JE}`, `Setz den Preis von ${txt(a.name)} auf `);
  if (!(wert > 0)) return { halt: "Der Preis muss größer als 0 sein." }; if (alt === wert) return { halt: `${txt(a.name)} kostet schon ${euro(wert)}.` };
  const raus = q.bewegungen.filter((b) => b && b.artikelId === a.id && b.typ === "ausgabe" && !b.storniert && b.preis == null).length;
  return { zeilen: [["Artikel", txt(a.name)], ["Preis bisher", alt ? euro(alt) : "keiner"], ["Preis neu", `${euro(wert)} je ${einheit}`]], offen: [...(raus ? [alt ? "Was schon ausgegeben ist, behält den alten Preis." : "Was schon ausgegeben ist, zählt in der Statistik jetzt mit diesem Preis."] : [])],
    schritt: { porte: KO_TUER.PREIS, args: { id: a.id, alt, wert, ...recht(o) }, text: `Den Preis von ${txt(a.name)} auf ${euro(wert)} setzen` } };
}

// ---- Fuhrpark : Kosten eines Fahrzeugs ---------------------------------------------------------------
const G = (s) => new RegExp(`(?:^|[^\\p{L}])(?:${s})(?!\\p{L})`, "iu");
const ARTEN = Object.freeze([["kfz_steuer", G("(?:kfz-?)?steuern?"), "Kfz-Steuer"], ["leasing", G("leasing\\p{L}*"), "Leasing"],
  ["reparatur", G("\\p{L}*reparatur\\p{L}*|werkstatt\\p{L}*|inspektion|ölwechsel|bremsen?"), "Reparatur"], ["sonstiges", G("reifen\\p{L}*|tüv|hauptuntersuchung|wäsche|waschen|maut|parken|parkgebühr\\p{L}*|zubehör|sonstige[sn]?"), "Sonstiges"]]);
export const KOSTEN_WORT = new RegExp(`${ARTEN.map(([, re]) => re.source).join("|")}|${G("kosten").source}`, "iu"), POLICE_WORT = G("versicherung(?:en|s\\p{L}*)?|police");
const kostenArt = (s) => ARTEN.find(([, re]) => re.test(s)) || null;
const kurzAuto = (f) => txt(f.kennzeichen) || fahrzeugWort(f);
export async function kostenLesen(o) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const { q } = r, a = await autoVon(o, q); if (a.halt) return a; const { f } = a, heute = berlinTag(o.jetzt), ka = kostenArt(o.satz), wert = kostenBetrag(o.satz); if (Number.isNaN(wert)) return { halt: EINE };
  const betrag = wert == null ? "" : ` ${euro(wert)}`, tagT = /\b(?:vom|am|von)\s+(\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2})?|gestern|vorgestern|heute)/iu.exec(o.satz), am = tagT ? ` vom ${tagT[1]}` : "";
  if (!ka) return nachfragen(fahrzeugWort(f), "Wofür sind die Kosten?", "", ARTEN.map(([, , name]) => ({ text: name, frage: `Trag für ${kurzAuto(f)} ${name === "Sonstiges" ? "sonstige Kosten" : name}${am}${betrag} ein` })));
  const datum = tagT ? tagMitJahr(tagT[1], heute) : heute; if (datum === "") return { halt: "Diesen Tag gibt es nicht. Nenn bitte das Datum noch einmal." }; if (datum > heute) return { halt: "Das Datum liegt in der Zukunft. Trag bezahlte Kosten mit dem Tag der Rechnung ein." };
  if (wert == null) return nachfragen(`${fahrzeugWort(f)}, ${ka[2]}${tagT ? ` vom ${anzeigeTag(datum)}` : ""}`, `Wie viel hat das gekostet? ${FRAGE_JE}`, `Trag für ${kurzAuto(f)} ${ka[0] === "sonstiges" ? "sonstige Kosten" : ka[2]}${am} ein, Betrag `);
  if (!(wert > 0)) return { halt: "Der Betrag muss größer als 0 sein." };
  // Eine erledigte Panne desselben Tages ohne Betrag : die Kosten gehören zu ihr, sonst bliebe sie in der Liste « ohne Betrag ».
  const K = q.kfzKosten || [], P = ka[0] === "reparatur" ? q.ereignisse.filter((e) => e && !e.deletedAt && e.fahrzeugId === f.id && ["panne", "unfall"].includes(e.typ) && !(Number(e.kosten) > 0) && !K.some((k) => k && k.ereignisId === e.id) && txt(e.datum).slice(0, 10) === datum) : [], p = P.length === 1 ? P[0] : null;
  const doppelt = K.some((k) => k && k.fahrzeugId === f.id && k.art === ka[0] && Number(k.betrag) === wert && txt(k.datum).slice(0, 10) === datum), { kostenPlausibelFrage } = await import("../../fuhrpark/logic.js"), hoch = kostenPlausibelFrage(wert);
  const wort = ka[0] === "sonstiges" ? txt((ka[1].exec(o.satz) || [])[0]) : "", bez = wort && !/^sonstig/iu.test(wort) ? wort : null;
  return { zeilen: [["Fahrzeug", fahrzeugWort(f)], ["Wofür", bez || ka[2]], ["Betrag", euro(wert)], ["Datum", anzeigeTag(datum)], ...(p ? [["Gehört zu", `${p.typ === "unfall" ? "Unfall" : "Panne"} vom ${anzeigeTag(txt(p.datum).slice(0, 10))}`]] : [])],
    offen: [...(doppelt ? ["Genau diese Kosten stehen an diesem Tag schon da. Dann stünden sie zweimal."] : []), ...(hoch ? [hoch.replace(/ Wirklich so speichern\?$/u, "")] : []), ...(tagT ? [] : ["Du hast keinen Tag genannt, deshalb steht heute da."])],
    schritt: { porte: KO_TUER.KOSTEN, args: { fahrzeugId: f.id, art: ka[0], betrag: wert, datum, bezeichnung: bez, ereignisId: p ? p.id : null, ruf: rufNeu(), ...recht(o) }, text: `${bez || ka[2]} ${euro(wert)} für ${kurzAuto(f)} eintragen` } };
}

// ---- Fuhrpark : Versicherung ----------------------------------------------------------------------------
const NUMMER = /\b(?:versicherungsnummer|vertragsnummer|policennummer|nummer|nr\.?|police)\s+(?=[\p{L}\d/-]*\d)([\p{L}\d][\p{L}\d./-]*[\p{L}\d]|\d)/iu;
const lebt = (v) => v && !v.deletedAt && !v.geloescht;
export async function policeLesen(o) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const { q } = r, a = await autoVon(o, q); if (a.halt) return a; const { f } = a, heute = berlinTag(o.jetzt), wert = kostenBetrag(o.satz); if (Number.isNaN(wert)) return { halt: EINE };
  const T = "(\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2}(?!\\d))?|heute)", vonW = (new RegExp(`\\b(?:ab|vom|von)\\s+(?:dem\\s+)?${T}`, "iu").exec(o.satz) || [])[1], bisW = (new RegExp(`\\bbis\\s+(?:zum\\s+)?${T}`, "iu").exec(o.satz) || [])[1];
  const von = vonW ? tagMitJahr(vonW, heute, "nah") : null; let bis = bisW ? tagMitJahr(bisW, von || heute, "nah") : null; if (von === "" || bis === "") return { halt: "Diesen Tag gibt es nicht. Nenn bitte das Datum noch einmal." };
  if (bis && von && bis < von && !/\d{1,2}\.\d{1,2}\.\d{2}/u.test(bisW)) bis = `${Number(bis.slice(0, 4)) + 1}${bis.slice(4)}`; if (bis && von && bis < von) return { halt: "Das Ende liegt vor dem Anfang. Nenn bitte beide Tage noch einmal." };
  const nr = txt((NUMMER.exec(o.satz) || [])[1]), V = (q.versicherungen || []).filter((v) => lebt(v) && v.fahrzeugId === f.id), leer = V.filter((v) => !(Number(v.beitrag) > 0) && !(Number(v.beitragBisJanuar) > 0));
  const alt = nr ? V.find((v) => klein(v.versicherungsnummer) === klein(nr)) || null : leer.length === 1 ? leer[0] : null, rest = ohnePunkt(o.satz), kopf = `${fahrzeugWort(f)}, Versicherung${alt ? ` ${txt(alt.versicherungsnummer)}` : ""}`;
  if (!nr && !alt && leer.length > 1) return { halt: "Für dieses Fahrzeug stehen mehrere Verträge ohne Beitrag da. Nenn bitte die Versicherungsnummer.", zeilen: leer.slice(0, 8).map((v) => [txt(v.versicherungsnummer), v.von ? `ab ${anzeigeTag(txt(v.von).slice(0, 10))}` : "ohne Datum"]) };
  if (!nr && !alt) return nachfragen(kopf, "Welche Versicherungsnummer steht auf dem Vertrag?", `${rest}, Nummer `);
  if (wert == null) return nachfragen(kopf, `Wie hoch ist der Beitrag? ${FRAGE_JE}`, `${rest}, Betrag `); if (!(wert > 0)) return { halt: "Der Beitrag muss größer als 0 sein." };
  const neu = { von: von || (alt && alt.von) || null, bis: bis || (alt && alt.bis) || null, beitrag: wert }; if (alt && Number(alt.beitrag) === wert && (alt.von || null) === neu.von && (alt.bis || null) === neu.bis) return { halt: "Das steht genau so schon da." };
  const wer = txt((/(?:^|[\s,:])(allianz|huk(?:-coburg)?|axa|devk|ergo|lvm|vhv|generali|zurich|gothaer|r\+v|signal\s+iduna|württembergische|provinzial|debeka|hdi)(?!\p{L})/iu.exec(o.satz) || [])[1]);   // Z1 25.12 : der Name der Versicherung ging still verloren
  const { kostenPlausibelFrage } = await import("../../fuhrpark/logic.js"), hoch = kostenPlausibelFrage(wert), tagW = (t) => (t ? anzeigeTag(txt(t).slice(0, 10)) : "");
  return { zeilen: [["Fahrzeug", fahrzeugWort(f)], ["Versicherungsnummer", alt ? txt(alt.versicherungsnummer) : nr], ["Beitrag", `${euro(wert)}${alt && Number(alt.beitrag) > 0 ? `, bisher ${euro(alt.beitrag)}` : ""}`], ["Zeitraum", neu.von || neu.bis ? [neu.von ? `ab ${tagW(neu.von)}` : "", neu.bis ? `bis ${tagW(neu.bis)}` : ""].filter(Boolean).join(" ") : "nicht genannt"]],
    offen: [...(wer ? [`Für den Namen „${wer}“ hat die App kein Feld. Er wird nicht gespeichert.`] : []), alt ? "Der Vertrag steht schon da. Er wird ergänzt, nicht neu angelegt." : "Der Vertrag wird neu angelegt.", ...(neu.von && neu.bis ? [] : ["Ohne Anfang und Ende zählt der ganze Beitrag in einem einzigen Monat. Mit beiden Tagen verteilt er sich."]), ...(hoch ? [hoch.replace(/ Wirklich so speichern\?$/u, "")] : [])],
    schritt: { porte: KO_TUER.POLICE, args: { fahrzeugId: f.id, id: alt ? alt.id : null, stand: alt ? standVon(alt) : null, nummer: alt ? txt(alt.versicherungsnummer) : nr, ab: neu.von, bis: neu.bis, beitrag: wert, ruf: rufNeu(), ...recht(o) }, text: `Versicherung ${alt ? txt(alt.versicherungsnummer) : nr} mit ${euro(wert)} für ${kurzAuto(f)} ${alt ? "ergänzen" : "eintragen"}` } };
}
const FELDER = ["versicherungsnummer", "von", "bis", "beitrag", "beitragBisJanuar", "status", "statusBisJanuar"], standVon = (v) => JSON.stringify(FELDER.map((k) => (v[k] == null || v[k] === 0 ? "" : v[k])));

export const koTueren = () => ({
  [KO_TUER.PREIS]: async ({ id, alt, wert, ...re } = {}) => {
    const zu = ohneRecht("material", re); if (zu) return zu; const f = await frisch("rsMaterial"); if (f.zu) return f.zu; const a = f.q.inventar.find((x) => x && x.id === id && !x.deletedAt); if (!a) return nein("weg", "Diesen Artikel gibt es nicht mehr."); if ((Number(a.preis) || 0) !== alt) return nein("geaendert", GEAENDERT);
    const R = await matRepo(); return schreiben(async () => { await R.inventarFeld(id, "preis", wert, { rolle: re.profil, schreibRechte: re.schreibRechte }); return { ok: true, id }; });
  },
  artikelPreisSetzenZurueck: async ({ id, alt, wert, profil, schreibRechte } = {}) => {
    const zu = ohneRecht("material", { profil, schreibRechte }); if (zu) return zu; const f = await frisch("rsMaterial"); if (f.zu) return f.zu; const a = f.q.inventar.find((x) => x && x.id === id && !x.deletedAt); if (!a) return nein("weg", "Diesen Artikel gibt es nicht mehr."); if ((Number(a.preis) || 0) !== wert) return nein("geaendert", "Der Preis ist inzwischen ein anderer. Er bleibt stehen.");
    const R = await matRepo(); return schreiben(async () => { await R.inventarFeld(id, "preis", alt, { rolle: profil, schreibRechte, ohneEinfrieren: true }); return { ok: true }; });   // der falsche Preis darf an keiner alten Ausgabe hängen bleiben
  },
  [KO_TUER.KOSTEN]: async ({ fahrzeugId, art, betrag, datum, bezeichnung, ereignisId, ruf, profil: rolle, schreibRechte } = {}) => {
    const f = await frisch("rsFuhrpark"); if (f.zu) return f.zu; if (!f.q.fahrzeuge.some((x) => x && x.id === fahrzeugId && !x.deletedAt)) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr.");
    const R = await fuRepo(); return schreiben(async () => { const k = await R.kfzKostenSpeichern({ art, fahrzeugId, bezeichnung, betrag, datum, ereignisId, clientRequestId: ruf, rolle, schreibRechte }); return { ok: true, id: k.id }; });
  },
  fahrzeugKostenEintragenZurueck: async ({ betrag, profil: rolle, schreibRechte, ergebnis } = {}) => {
    const id = (ergebnis || {}).id, f = await frisch("rsFuhrpark"); if (f.zu) return f.zu; const k = (f.q.kfzKosten || []).find((x) => x && x.id === id); if (!k) return nein("weg", "Diese Kosten sind nicht mehr eingetragen."); if (Number(k.betrag) !== betrag) return nein("geaendert", "Der Betrag ist inzwischen ein anderer. Er bleibt stehen.");
    const R = await fuRepo(); return schreiben(async () => { await R.kfzKostenLoeschen({ id, grund: RUECKNAHME, rolle, schreibRechte }); return { ok: true }; });
  },
  [KO_TUER.POLICE]: async ({ fahrzeugId, id, stand, nummer, ab, bis, beitrag, ruf, profil: rolle, schreibRechte } = {}) => {
    const q0 = await frisch("rsFuhrpark"); if (q0.zu) return q0.zu; const f = q0.q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr."); const alt = id ? (q0.q.versicherungen || []).find((v) => lebt(v) && v.id === id) : null; if (id && (!alt || standVon(alt) !== stand)) return nein("geaendert", GEAENDERT);
    const R = await fuRepo(); return schreiben(async () => { const n = await R.versicherungSpeichern({ ...(alt || { kennzeichen: f.kennzeichen, status: "aktiv", quelle: "Wily", clientRequestId: ruf }), fahrzeugId, versicherungsnummer: nummer, von: ab, bis, beitrag, rolle, schreibRechte }); return { ok: true, id: n.id, vorher: alt || null, nachher: standVon(n) }; });
  },
  versicherungEintragenZurueck: async ({ profil: rolle, schreibRechte, ergebnis } = {}) => {
    const g = ergebnis || {}, q0 = await frisch("rsFuhrpark"); if (q0.zu) return q0.zu; const v = (q0.q.versicherungen || []).find((x) => lebt(x) && x.id === g.id); if (!v) return nein("weg", "Diese Versicherung ist nicht mehr eingetragen."); if (standVon(v) !== g.nachher) return nein("geaendert", "Der Vertrag ist inzwischen geändert. Er bleibt stehen.");
    const R = await fuRepo(); return schreiben(async () => { if (g.vorher) await R.versicherungSpeichern({ ...g.vorher, rolle, schreibRechte }); else await R.versicherungLoeschen({ id: g.id, grund: RUECKNAHME, rolle, schreibRechte }); return { ok: true }; });
  },
});
export const policeStand = (v) => standVon(v);   // A4 24.12 : dieselbe Fassung für den Zwilling (zwilling/loesen/u-ressourcen-tueren.js)
