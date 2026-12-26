// WILY UND DIE LETZTEN KNÖPFE OHNE SATZ (ZWILLING-SMART-4, 25.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par projekt.js.
// Verlauf richtigstellen (VerlaufView.jsx), Grund einer Ablehnung (NotificationBell.jsx), System-Vorschlag übernehmen (TodoEcke.jsx), Leistungszeitraum einer Rechnung (StatistikBereich.jsx),
// Tagesbericht : Auftrag übernehmen, Datenschutzhinweis, Vorschlag aus und an, Verlauf eines Tages schwärzen. Chaque lecture est celle de l'écran ; la porte juge le droit ; ce qui ne revient pas est dit avant le Ja.
import { txt, klein, nein, RUECKNAHME, stand } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { enthaelt, kurz, zeitDit, ohneEnde } from "./projektHilfe.js"; import { grundIm, eins } from "./lnEingang.js";

export const REST_TUER = Object.freeze({ VERLAUF: "verlaufRichtigstellen", ABLEHNUNG: "ablehnungsgrundAendern", VORSCHLAG: "vorschlagAlsAufgabe", RE_ZEIT: "rechnungZeitraumSetzen", AUFTRAG: "tbAuftragUebernehmen", HINWEIS: "tbHinweisGelesen", ABWAHL: "tbVorschlagSchalten", SCHWARZ: "tbVerlaufSchwaerzen" });
const L = (x) => (Array.isArray(x) ? x : []), FINAL = "Das lässt sich nicht zurücknehmen.", rolleVon = (o) => o.kontext.drole;
const LEER = /^(?:der|die|das|den|dem|des|ein|eine|einen|einer|zu|zum|zur|für|über|von|vom|mit|bei|auf|in|im|am|an|und|oder|bitte|eintrag|zeile|verlauf|richtig|richtigstellen|stell|grund|ablehnung|meldung|korrigier|korrigiere|änder|ändere|vorschlag|aufgabe|als|übernimm|auftrag|tagesbericht|heute|gestern|nummer|nr|jan\w*|letzte\w*)$/iu;
const worte = (s) => klein(s).split(/[^\p{L}\p{N}-]+/u).filter((w) => w.length >= 3 && !LEER.test(w) && !/^\d+$/u.test(w));
/** Ce que la phrase désigne : le plus de mots dits ; aucun mot dit : tout. */
function treffer(s, l, text) { const w = worte(s.replace(/\bnummer\s+\d+\s*$/iu, "")); if (!w.length) return l; const p = l.map((x) => ({ x, n: w.filter((y) => klein(text(x)).includes(y)).length })), max = Math.max(0, ...p.map((x) => x.n)); return max ? p.filter((x) => x.n === max).map((x) => x.x) : []; }
const versuch = async (f) => { try { return await f(); } catch (e) { return nein("abgelehnt", txt(e && e.message) || "Das wurde nicht gespeichert."); } };

// ---- 1. Verlauf : eine Zeile richtigstellen --------------------------------------------------------------------------
async function verlaufLesen(o) {
  const bsp = "Zum Beispiel: Stell im Verlauf den Eintrag zu Hanau vom 15.12. richtig: Falsche Uhrzeit, richtig ist 07:00"; const teil = grundIm(o.satz), r = /[,;]?\s*richtig\s+ist:?\s+(.+)$/iu.exec(teil.grund), grund = ohneEnde(r ? teil.grund.slice(0, r.index) : teil.grund), richtig = r ? ohneEnde(r[1]) : "";
  const wann = /\bgestern\b/iu.test(teil.kopf) ? { ab: berlinTag(new Date(o.jetzt.getTime() - 864e5)), bis: berlinTag(new Date(o.jetzt.getTime() - 864e5)) } : /\bheute\b/iu.test(teil.kopf) ? { ab: berlinTag(o.jetzt), bis: berlinTag(o.jetzt) } : zeitDit(teil.kopf, o.jetzt); if (!wann || wann.falsch) return { halt: `Wily braucht den Tag des Eintrags. ${bsp}` };
  const [alle, { verlaufZeile }, { istKorrektur }] = await Promise.all([o.lesen.restVerlauf(wann, rolleVon(o)), import("../../../lib/assistent/wissen/fragen/leser/planung.js"), import("../../../lib/konsequenzen.js")]); if (!alle) return { halt: "Der Verlauf ist nicht gelesen. Es wird nichts geändert." };
  const zeile = (e) => [verlaufZeile(e), typeof e.vorher === "string" || typeof e.nachher === "string" ? `${txt(typeof e.vorher === "string" ? e.vorher : "") || "leer"} → ${txt(typeof e.nachher === "string" ? e.nachher : "") || "leer"}` : ""].filter(Boolean).join(": ");
  const da = alle.filter((e) => e && e.id && !istKorrektur(e).korrektur && !e.ueberholt), l = treffer(teil.kopf.replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " "), da, (e) => `${zeile(e)} ${JSON.stringify(e.details || {})}`); if (!l.length) return { halt: da.length ? "Dazu steht an diesem Tag nichts im Verlauf." : "An diesem Tag steht nichts im Verlauf." };
  const w = eins(l, teil.kopf, zeile, `Welcher Eintrag? Häng „Nummer 1“ vor den Doppelpunkt. ${bsp}`); if (w.halt) return w; const zeilen = [["Eintrag", zeile(w.x)], ...(grund ? [["Was falsch ist", grund]] : []), ...(richtig ? [["Richtig ist", richtig]] : [])]; if (!grund) return { halt: `Es fehlt, was falsch ist. ${bsp}`, zeilen };
  return { zeilen, offen: ["Der alte Eintrag bleibt stehen und bekommt einen Hinweis darauf.", `Eine Richtigstellung bleibt im Verlauf. ${FINAL}`], schritt: { porte: REST_TUER.VERLAUF, args: { id: String(w.x.id), grund, richtig, profil: rolleVon(o) }, text: "Den Eintrag richtigstellen" } };
}
// ---- 2. der Grund einer Ablehnung ----------------------------------------------------------------------------------------
async function ablehnungLesen(o) {
  const bsp = "Zum Beispiel: Korrigier den Grund der Ablehnung zur Schicht Hanau: Max ist im Urlaub"; const m = /^(.*?):\s+(.+)$/su.exec(o.satz), kopf = m ? m[1] : o.satz, grund = m ? ohneEnde(m[2]) : ""; const alle = await o.lesen.restMeldungen(rolleVon(o)); if (!alle) return { halt: "Deine Mitteilungen sind nicht gelesen. Es wird nichts geändert." };
  const wann = (n) => txt(n.abgelehnt_am || n.bestaetigt_am), da = alle.filter((n) => n && (n.abgelehnt_am || n.ablehnung_grund)).sort((a, b) => wann(b).localeCompare(wann(a))); if (!da.length) return { halt: "Du hast keine Mitteilung abgelehnt." }; const zeile = (n) => [txt(n.titel), txt(n.text), wann(n) ? `abgelehnt am ${anzeigeTag(berlinTag(new Date(wann(n))))}` : "abgelehnt"].filter(Boolean).join(", ");
  const l = treffer(kopf, da, zeile); if (!l.length) return { halt: `Dazu passt keine abgelehnte Mitteilung. ${bsp}`, zeilen: da.slice(0, 5).map((n) => ["Abgelehnt", zeile(n)]) }; const w = eins(l, kopf, zeile, `Welche Mitteilung? ${bsp}`); if (w.halt) return w; const alt = txt(w.x.ablehnung_grund);
  const zeilen = [["Mitteilung", zeile(w.x)], ["Bisher", alt || "ohne Grund"], ["Neu", grund || "fehlt"]]; if (!grund) return { halt: `Es fehlt der neue Grund. ${bsp}`, zeilen }; if (grund === alt) return { halt: "Dieser Grund steht schon da.", zeilen };
  return { zeilen, offen: ["Die Ablehnung selbst bleibt. Nur der Text ändert sich.", ...(alt ? [] : ["Vorher stand kein Grund da, deshalb gibt es kein Zurück."])], schritt: { porte: REST_TUER.ABLEHNUNG, args: { id: w.x.id, neu: grund, alt, profil: rolleVon(o) }, text: "Den Grund ändern" } };
}
// ---- 3. ein Vorschlag der App wird zur Aufgabe --------------------------------------------------------------------------
async function vorschlagLesen(o) {
  const bsp = "Zum Beispiel: Übernimm den Vorschlag „Leistungsnachweis Hanau“ als Aufgabe"; const V = await o.lesen.restVorschlaege(o); if (!V) return { halt: "Die Aufgaben sind nicht gelesen. Es wird nichts übernommen." }; const l0 = V.vorschlaege, luecke = V.fehlt.length ? `Nicht gelesen: ${V.fehlt.join(", ")}.` : ""; if (!l0.length) return { halt: luecke ? `Ich sehe keinen Vorschlag. ${luecke}` : "Gerade gibt es keinen Vorschlag für deine Aufgaben." };
  const zeile = (d) => [d.titel, d.deadline ? `bis ${anzeigeTag(berlinTag(new Date(d.deadline)))}` : "", d.fristAusEreignis === false ? "Frist geschätzt" : ""].filter(Boolean).join(", "), l = treffer(o.satz.replace(/\b(?:nummer|nr\.?)\s*\d+/iu, " ").replace(/(?:\b|\B(?=[äöüÄÖÜ]))(?:übernimm|nimm|mach)\S*|\bvorschl[aä]g\S*|\baufgaben?\b/giu, " "), l0, (d) => `${d.titel} ${d.beschreibung || ""}`); if (!l.length) return { halt: `Diesen Vorschlag gibt es nicht. ${bsp}`, zeilen: l0.slice(0, 6).map((d) => ["Vorschlag", zeile(d)]) };
  const w = eins(l, txt(o.satz).replace(/^([^"„“]*?)\b(?:nummer|nr\.?)\s*(\d+)\b([^"„“]*)$/iu, "$1$3 Nummer $2"), zeile, `Welcher Vorschlag? ${bsp}`); if (w.halt) return w; const d = w.x; const { DROLE_LABEL } = await import("../../../lib/roles.js");
  return { zeilen: [["Aufgabe", d.titel], ...(d.beschreibung ? [["Dazu", txt(d.beschreibung)]] : []), ["Für", DROLE_LABEL[d.besitzerRolle] || "alle, die Vorschläge sehen"], ["Bis", d.deadline ? anzeigeTag(berlinTag(new Date(d.deadline))) : "ohne Frist"]], offen: [...(d.fristAusEreignis === false ? ["Die Frist ist geschätzt, weil das Datum des Ereignisses fehlt."] : []), ...(luecke ? [luecke] : [])], schritt: { porte: REST_TUER.VORSCHLAG, args: { vorschlag: d, profil: rolleVon(o) }, text: "Den Vorschlag als Aufgabe übernehmen" } };
}
// ---- 4. der Leistungszeitraum einer Rechnung -----------------------------------------------------------------------------
const isoTag = (v) => (v instanceof Date ? berlinTag(v) : /^\d{4}-\d{2}-\d{2}/u.test(txt(v)) ? txt(v).slice(0, 10) : null), spanne = (z) => (z && (z.von || z.bis) ? `${z.von ? anzeigeTag(z.von) : "offen"} bis ${z.bis ? anzeigeTag(z.bis) : "offen"}` : "fehlt");
async function reZeitLesen(o) {
  const bsp = "Zum Beispiel: Setze den Leistungszeitraum der Rechnung RE-12 auf 01.12. bis 15.12."; const [R, fin, { ausgangNummern }] = await Promise.all([o.lesen.pjRechnungen(), o.lesen.restFinanzen(), import("../../ln/rechnung.js")]); if (!R || !fin) return { halt: "Die Rechnungen sind nicht gelesen. Es wird nichts geändert." };
  const alle = ausgangNummern({ rows: R.reg }), da = alle.filter((r) => enthaelt(o.satz, r.nr)).sort((a, b) => txt(b.nr).length - txt(a.nr).length), r = da[0], regZeit = fin.regZeit || {}; if (!r) return { halt: `Welche Rechnung? ${bsp}`, zeilen: alle.length ? [["Noch nicht bestätigt", kurz(alle.filter((x) => !regZeit[x.nr]).map((x) => txt(x.nr))) || "keine"]] : [["Rechnungen", "keine im Register"]] };
  const { kopf, grund } = grundIm(o.satz), ohneNr = kopf.replace(txt(r.nr), " ").replace(/\bauf\s+(?:den\s+)?(?=\d)/iu, "vom "), z = zeitDit(ohneNr, o.jetzt); if (z && z.falsch) return { halt: `Diesen Zeitraum verstehe ich nicht. „Von“ muss vor „bis“ liegen. ${bsp}` };
  const alt = regZeit[r.nr] || null, neu = z ? { von: z.ab, bis: z.bis } : { von: isoTag(r.von), bis: isoTag(r.bis) }, zeilen = [["Rechnung", [txt(r.nr), txt(r.kunde)].filter(Boolean).join(", ")], ["Bisher", alt ? `${spanne(alt)}${alt.akzeptiert ? ", bestätigt" : ""}` : `Vorschlag ${spanne({ von: isoTag(r.von), bis: isoTag(r.bis) })}`], ["Neu", spanne(neu)]];
  if (!neu.von || !neu.bis) return { halt: `Auf der Rechnung steht kein Zeitraum. Nenn ihn bitte. ${bsp}`, zeilen }; if (alt && alt.akzeptiert && alt.von === neu.von && alt.bis === neu.bis) return { halt: "Dieser Zeitraum ist schon bestätigt.", zeilen }; if (alt && alt.akzeptiert && !grund) return { halt: `Der alte Zeitraum war bestätigt. Es fehlt der Grund: Setze … auf ${spanne(neu)}, weil …`, zeilen };
  return { zeilen: [...zeilen, ...(grund ? [["Grund", grund]] : [])], offen: ["Der Betrag der Rechnung verteilt sich danach auf die Baustellen in diesem Zeitraum. An Lexoffice geht nichts."], schritt: { porte: REST_TUER.RE_ZEIT, args: { nr: r.nr, ab: neu.von, bis: neu.bis, grund, vorher: alt, profil: rolleVon(o) }, text: "Den Leistungszeitraum der Rechnung festlegen" } };
}
// ---- 5. Tagesbericht : was mir gehört ------------------------------------------------------------------------------------
const fehlt = (r) => (r && typeof r.fehler === "string" ? { halt: r.fehler } : !r ? { halt: "Der Tagesbericht ist nicht gelesen. Es wird nichts geändert." } : null);
async function auftragLesen(o) {
  const bsp = "Zum Beispiel: Übernimm den Auftrag „Belege sortieren“"; const [r, { offeneFuerMich, fristText }] = await Promise.all([o.lesen.restAuftraege(), import("../../tagesbericht/auftrag.js")]), f = fehlt(r); if (f) return f; if (r.aufgabenGelesen === false) return { halt: "Die Aufgaben sind nicht gelesen. Es wird nichts übernommen." };
  const da = offeneFuerMich(r.auftraege).filter((a) => !a.empfang && a.todo); if (!da.length) return { halt: "Kein Auftrag wartet darauf, dass du ihn übernimmst." }; const zeile = (a) => [a.titel, txt(a.funktion), `bis ${fristText(a.frist)}`].filter(Boolean).join(", "), l = treffer(o.satz, da, zeile); if (!l.length) return { halt: `${/\sauftrag(?:\s+(?:aus|in)\s+(?:dem|den|meinen)\s+tagesbericht)?[.!]*$/iu.test(txt(o.satz)) ? "Welchen Auftrag?" : "Diesen Auftrag gibt es nicht."} ${bsp}`, zeilen: da.slice(0, 5).map((a) => ["Offen", zeile(a)]) };
  const w = eins(l, o.satz, zeile, `Welcher Auftrag? ${bsp}`); if (w.halt) return w; return { zeilen: [["Auftrag", zeile(w.x)]], offen: ["Die Geschäftsführung sieht danach, dass du ihn übernommen hast.", FINAL], schritt: { porte: REST_TUER.AUFTRAG, args: { id: w.x.id }, text: "Den Auftrag übernehmen" } };
}
/** L'information se lit AVANT le oui : la carte porte le texte entier, avec les Angaben de la Geschäftsführung. */
async function hinweisLesen(o) {
  const [H, { hinweisTextMit }, { HINWEIS_TEXT_FASSUNG }] = await Promise.all([o.lesen.restHinweis(), import("../../tagesbericht/hinweisAngaben.js"), import("../../tagesbericht/konstanten.js")]); const f = !H ? fehlt(null) : fehlt(H.angaben) || fehlt(H.hinweis); if (f) return f; const { angaben: a, hinweis: h } = H;
  if (a.vollstaendig !== true) return { halt: "Der Datenschutzhinweis ist noch nicht fertig. Die Geschäftsführung muss ihn zuerst ausfüllen." }; if (h.fassung != null && Number(h.fassung) >= Number(a.fassung) && Number(h.text) >= HINWEIS_TEXT_FASSUNG) return { halt: "Du hast diesen Hinweis schon bestätigt.", fertig: true };
  const zeilen = hinweisTextMit(a.felder).split(/\n+/u).map(txt).filter(Boolean).map((p, i) => { const m = /^([A-ZÄÖÜ][^:[]{0,30}):\s(.*)$/su.exec(p); return m ? [m[1], m[2]] : [`Absatz ${i + 1}`, p]; });
  return { zeilen, offen: ["Bitte lies den Text. Dein Ja heißt nur: Ich habe ihn gelesen. Es ist keine Einwilligung.", FINAL], schritt: { porte: REST_TUER.HINWEIS, args: { fassung: a.fassung, text: HINWEIS_TEXT_FASSUNG }, text: "Bestätigen, dass du den Hinweis gelesen hast" } };
}
async function abwahlLesen(o) {
  const an = /\bwieder\b|\bein(?:schalten)?[.!]*$|\ban[.!]*$/iu.test(o.satz) && !/\bkeine\b/iu.test(o.satz), v = await o.lesen.restTbVorschlag(berlinTag(o.jetzt)), f = fehlt(v); if (f) return f; if (!!v.abgewaehlt === !an) return { halt: an ? "Der Vorschlag ist schon eingeschaltet." : "Der Vorschlag ist schon abgeschaltet." };
  return { zeilen: [["Vorschlag im Tagesbericht", an ? "wird eingeschaltet" : "wird abgeschaltet"]], offen: [an ? "Die App schlägt dir danach wieder vor, was du heute gemacht hast. Geschrieben wird nur, was du übernimmst." : "Die App schaut danach nicht mehr nach, was du heute gemacht hast. Deinen Bericht schreibst du selbst."], schritt: { porte: REST_TUER.ABWAHL, args: { aus: !an }, text: an ? "Den Vorschlag einschalten" : "Den Vorschlag abschalten" } };
}
async function schwarzLesen(o) {
  const bsp = "Zum Beispiel: Schwärze den Verlauf in meinem Tagesbericht vom 15.12."; const wann = zeitDit(o.satz, o.jetzt); if (!wann || wann.falsch || wann.ab !== wann.bis) return { halt: `Wily braucht einen Tag. ${bsp}` }; const a = await o.lesen.restAuskunft(Number(wann.ab.slice(0, 4))), f = fehlt(a); if (f) return f;
  const g = L(a.tage).find((x) => x && txt(x.datum).slice(0, 10) === wann.ab); if (!g) return { halt: `Für den ${anzeigeTag(wann.ab)} hast du keinen Tagesbericht.` }; const k = L(g.korrekturen).filter((x) => x && x.art !== "geschwaerzt"); if (!k.length) return { halt: "An diesem Tag gibt es keine früheren Angaben zum Löschen." };
  return { zeilen: [["Tag", anzeigeTag(wann.ab)], ["Frühere Angaben", String(k.length)]], offen: ["Frühere Status- und Zeitangaben dieses Tages werden endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt.", FINAL], schritt: { porte: REST_TUER.SCHWARZ, args: { datum: g.datum, version: g.version }, text: "Den Verlauf dieses Tages endgültig schwärzen" } };
}

const frage = (s) => /\?\s*$/u.test(s), g = (id, titel, x, re, passt, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, ...x, re, passt: (s) => !frage(s) && passt(s), lesen });
export const REST_GESTEN = Object.freeze([
  g("verlauf-richtig", "Verlauf richtigstellen", { ansichten: ["verlauf"], recht: ["verlauf"] }, /^(?:bitte\s+)?(?:stell\S*\s.*\brichtig\b|korrigier\S*\s|berichtig\S*\s)/iu, (s) => /\bverlauf/iu.test(s) && !/\btagesbericht/iu.test(s), verlaufLesen),
  g("ablehnung-grund", "Grund der Ablehnung ändern", {}, /^(?:bitte\s+)?(?:korrigier|änder|berichtig)\S*\s.*\bgrund\b/iu, (s) => /\bablehnung/iu.test(s), ablehnungLesen),
  g("vorschlag-aufgabe", "Vorschlag als Aufgabe übernehmen", { ansichten: ["todos"] }, /^(?:bitte\s+)?(?:übernimm|nimm|mach)\S*\s.*\bvorschl[aä]g/iu, (s) => /\b(?:als|in|zu|zur|meine\w*)\s+(?:\S+\s+)?aufgaben?\b/iu.test(s), vorschlagLesen),
  g("re-zeitraum", "Leistungszeitraum der Rechnung", { ansichten: ["statzuord", "rentab", "finanzen"], recht: ["kosten"] }, /^(?:bitte\s+)?(?:setz|leg|übernimm|änder|bestätig|akzeptier)\S*\s.*\bleistungszeitr[aä]um/iu, (s) => /\brechnung/iu.test(s), reZeitLesen),
  g("tb-auftrag", "Auftrag übernehmen", {}, /^(?:bitte\s+)?(?:übernimm|nimm)\S*\s+(?:den|meinen|diesen)\s+auftrag\b/iu, () => true, auftragLesen),
  g("tb-hinweis", "Datenschutzhinweis bestätigen", {}, /^(?:bitte\s+)?(?:(?:bestätig|zeig)\S*\s.*\bdatenschutzhinweis|ich\s+habe\s+den\s+datenschutzhinweis\s.*gelesen)/iu, () => true, hinweisLesen),
  g("tb-vorschlag", "Vorschlag im Tagesbericht", {}, /^(?:bitte\s+)?(?:schalt|stell|mach)\S*\s.*\bvorschl[aä]g/iu, (s) => /\btagesbericht/iu.test(s), abwahlLesen),
  g("tb-schwarz", "Tagesbericht schwärzen", {}, /^(?:bitte\s+)?schwärz\S*\s.*\b(?:tagesbericht|verlauf)/iu, () => true, schwarzLesen),
]);

const tb = async () => (await import("../../tagesbericht/repository.js")).tagesberichtRepository, melder = async () => (await import("../../notifications/repository.js")).notificationsRepository, ich = (profil) => ({ art: "dispo", drole: profil });
async function verlaufZeilen(spanne, profil, ids = null) {
  const [V, { gehaltMaskieren }] = await Promise.all([import("../../../lib/verlauf.js"), import("../../verlauf/lohnMaske.js")]); const l = ids ? await V.verlaufListeGezielt({ ids }) : await V.verlaufListe(null, spanne); if (!Array.isArray(l) || l.unvollstaendig) return null; return l.map((e) => gehaltMaskieren(e, profil));
}
export const REST_LESEN = Object.freeze({
  restVerlauf: ({ ab, bis }, profil) => verlaufZeilen({ von: ab, bis }, profil),
  restMeldungen: async (profil) => { const l = await (await melder()).list(ich(profil)); return Array.isArray(l) ? l : null; },
  restFinanzen: async () => { const [f, { leseFehlerFuer }] = await Promise.all([stand("state:finanzen", {}), import("../../../lib/leseFehler.js")]); return leseFehlerFuer(["state:finanzen"]) ? null : f || {}; },
  restAuftraege: async () => (await import("../../tagesbericht/auftragDienst.js")).auftraegeLaden({}),
  restHinweis: async () => { const r = await tb(), [angaben, hinweis] = await Promise.all([r.hinweisAngabenLesen(), r.hinweisLesen()]); return { angaben, hinweis }; },
  restTbVorschlag: async (datum) => (await tb()).vorschlagLesen({ datum }), restAuskunft: async (jahr) => (await tb()).auskunft({ jahr }),
  restVorschlaege: async (o) => (await import("../../todo/vorschlaege.js")).vorschlaegeLaden(o),
});

const antwort = (r, mehr = {}) => (r && typeof r.fehler === "string" ? nein("abgelehnt", r.fehler) : { ok: true, ...mehr }), GEAENDERT = "Das hat sich inzwischen geändert. Es wird nichts überschrieben. Frag bitte noch einmal.", FIN = "state:finanzen";
/** La période dans `state:finanzen`, relue dans la file ; la porte de la Statistik a déjà dit oui et écrit le Verlauf. `false` : quelqu'un est passé entre-temps. */
async function finSchreiben(nr, war, neu) {
  const [{ sGet, sSet, sSeriell }, { nachSchreibenNeuLesen }] = await Promise.all([import("../../../lib/storage.js"), import("../../../lib/leseFehler.js")]); let ok = true;
  await sSeriell(FIN, async () => { const F = (await sGet(FIN, null)) || {}, regZeit = { ...(F.regZeit || {}) }; if (JSON.stringify(regZeit[nr] || null) !== JSON.stringify(war || null)) { ok = false; return; } if (neu) regZeit[nr] = neu; else delete regZeit[nr]; await sSet(FIN, { ...F, regZeit }); }); nachSchreibenNeuLesen([FIN]); return ok;
}
const finJetzt = async (nr) => { const f = await REST_LESEN.restFinanzen(); return f ? (f.regZeit || {})[nr] || null : undefined; }, gleich = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
export const restTueren = () => ({
  [REST_TUER.VERLAUF]: async ({ id, grund, richtig, profil, von } = {}) => versuch(async () => { const l = await verlaufZeilen(null, profil, [id]), original = L(l).find((e) => e && String(e.id) === id); if (!original) return nein("weg", "Dieser Eintrag ist nicht mehr zu lesen. Es wird nichts geändert."); const { verlaufRepository } = await import("../../verlauf/repository.js"); const r = await verlaufRepository.richtigstellen({ original, grund, richtig, akteur: von, drole: profil }); return r.ok ? { ok: true, hinweis: r.doppelt ? "Diese Richtigstellung stand schon da." : null } : nein("abgelehnt", r.fehler); }),
  [REST_TUER.ABLEHNUNG]: async ({ id, neu, alt, profil } = {}) => versuch(async () => { const M = await melder(), n = L(await M.list(ich(profil))).find((x) => x && x.id === id); if (!n || txt(n.ablehnung_grund) !== alt) return nein("geaendert", GEAENDERT); await M.ablehnungGrundKorrigieren(ich(profil), id, { neuerGrund: neu, grund: "Grund der Ablehnung korrigieren" }); return { ok: true }; }),
  ablehnungsgrundZurueck: async ({ id, neu, alt, profil } = {}) => versuch(async () => { if (!alt) return nein("nichts", "Vorher stand kein Grund da. Der neue bleibt stehen."); const M = await melder(), n = L(await M.list(ich(profil))).find((x) => x && x.id === id); if (!n || txt(n.ablehnung_grund) !== neu) return nein("geaendert", GEAENDERT); await M.ablehnungGrundKorrigieren(ich(profil), id, { neuerGrund: alt, grund: RUECKNAHME }); return { ok: true }; }),
  [REST_TUER.VORSCHLAG]: async ({ vorschlag } = {}) => versuch(async () => { const t = await (await import("../../todo/repository.js")).todoRepository.vorschlagUebernehmen(vorschlag); return t ? { ok: true, id: t.id } : nein("schon", "Diese Aufgabe gibt es schon."); }),
  [REST_TUER.RE_ZEIT]: async ({ nr, ab, bis, grund, vorher, profil, von: wer } = {}) => versuch(async () => {
    const jetzt = await finJetzt(nr); if (jetzt === undefined) return nein("nicht_gelesen", "Die Rechnungen sind nicht gelesen. Es wird nichts geändert."); if (!gleich(jetzt, vorher)) return nein("geaendert", GEAENDERT); const { statistikRepository: S } = await import("../../statistik/repository.js");
    const neu = { ...(vorher || {}), ...(await S.rechnungZeitraumSetzen({ nr, von: ab, bis, akteur: wer, drole: profil, grund, vorher })) }; return (await finSchreiben(nr, vorher, neu)) ? { ok: true, neu } : nein("geaendert", GEAENDERT);
  }),
  rechnungZeitraumZurueck: async ({ nr, vorher, profil, ergebnis, von: wer } = {}) => versuch(async () => {
    const neu = (ergebnis || {}).neu; if (!neu || !gleich(await finJetzt(nr), neu)) return nein("geaendert", GEAENDERT); const { statistikRepository: S } = await import("../../statistik/repository.js");
    if (vorher) await S.rechnungZeitraumSetzen({ nr, von: vorher.von, bis: vorher.bis, akteur: wer, drole: profil, grund: RUECKNAHME, vorher: neu, akzeptiert: !!vorher.akzeptiert }); else await S.rechnungZeitraumZuruecksetzen({ nr, akteur: wer, drole: profil, grund: RUECKNAHME, vorher: neu }); return (await finSchreiben(nr, neu, vorher)) ? { ok: true } : nein("geaendert", GEAENDERT);
  }),
  [REST_TUER.AUFTRAG]: async ({ id } = {}) => antwort(await (await import("../../tagesbericht/auftragDienst.js")).auftragQuittieren({ id })),
  [REST_TUER.HINWEIS]: async ({ fassung, text } = {}) => antwort(await (await tb()).hinweisBestaetigen(fassung, text)),
  [REST_TUER.ABWAHL]: async ({ aus } = {}) => antwort(await (await tb()).vorschlagAbwahl(aus)), tbVorschlagZurueck: async ({ aus } = {}) => antwort(await (await tb()).vorschlagAbwahl(!aus)),
  [REST_TUER.SCHWARZ]: async ({ datum, version } = {}) => antwort(await (await tb()).schwaerzen({ profil: null, datum, thema_id: null, feld: "verlauf", version })),
});
