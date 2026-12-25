// WILY HANDELN (A6, 25.12.2026) — was die App schon kann und Wily noch nicht konnte : den Lohn als bezahlt eintragen, diese Zahlung zurücknehmen, eine Sicherung herunterladen.
// Jede Tür ist die des Schirms (Ablauf « Auszahlung », Diagnose) : sie prüft das Recht, der Server prüft noch einmal. Kein Geld geht von hier raus. Nichts geschieht ohne « Ja ».
import { txt, klein, nein, RUECKNAHME } from "../handelnBueroHilfe.js";
import { eine, monatText, kurz, wer, tagWort } from "./geldHilfe.js"; import { monatDesSatzes, lesenMonat } from "./geldMonat.js"; import { tagVorbei } from "./geldStundenA5.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { istAdmin } from "../../../lib/roles.js";

export const NEU_TUER = Object.freeze({ BEZAHLT: "lohnBezahltEintragen", BEZAHLT_WEG: "lohnBezahltWeg", SICHERUNG: "sicherungHolen" });
const NICHT = "Der Lohn dieses Monats ist nicht ganz gelesen. Es wird nichts geändert.", mz = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`, tuer = () => import("../../lohn/auszahlung1224.js");
const nachWort = (s) => txt((/(?::\s+|\bweil\s+|\bwegen\s+)(.+?)[.!]*$/iu.exec(s) || [])[1]);
/** Der Monat dieses Auftrags : der gesagte ; sonst der letzte, denn bezahlt wird nach dem Monat. */
const monatVon = (o) => monatDesSatzes(o.satz, o.jetzt) || berlinTagPlus(`${berlinTag(o.jetzt).slice(0, 7)}-01`, -1).slice(0, 7);
/** Wer freigegeben und noch nicht bezahlt ist, wer schon bezahlt ist : dieselbe Rechnung wie der Ablauf « Auszahlung ». */
async function lage(o, monat) {
  if (monat >= berlinTag(o.jetzt).slice(0, 7)) return { halt: `${monatText(monat)} läuft noch. Als bezahlt eintragen geht erst, wenn der Monat vorbei und der Lohn freigegeben ist.` };
  const D = await (o.lesen.lohnMonat || lesenMonat)(monat, o.kontext.drole); if (!D || D.darf === false || !D.res || D.planFehlt || D.planFrueher || !D.freigaben) return { halt: NICHT }; if (D.auszahlungen === undefined) return { halt: "Zahlungen bestätigen ist auf diesem Server noch nicht eingeschaltet. Es ist nichts geändert." };
  const { lohnKette } = await import("../../lohn/kette1223/kette.js"), s = (lohnKette(D, { monat, heute: berlinTag(o.jetzt), profil: o.kontext.drole }).schritte || []).find((x) => x.id === "auszahlung"); if (!s || s.stand === "nicht_gelesen" || !Array.isArray(s.bereite)) return { halt: "Die Zahlungen sind gerade nicht gelesen. Es wird nichts geändert." };
  return { bereite: s.bereite, bezahlt: s.bezahlt || [], warten: Math.max(0, (s.zahl || 0) - s.bereite.length - (s.bezahlt || []).length) };
}
async function bezahltLesen(o) {
  const kopf = o.satz.replace(/:\s.*$/u, ""), p = eine(kopf, o); if (p.halt) return p; const monat = monatVon(o), zeilen = [["Monat", monatText(monat)]], heute = berlinTag(o.jetzt), tag = tagVorbei(o.satz, o.jetzt) || heute, L = await lage(o, monat); if (L.halt) return { zeilen, halt: L.halt };
  const id = p.person && txt(p.person.maId), meint = (x) => !p.person || (id && x.id === id) || klein(x.name) === klein(p.person.name), da = L.bereite.filter(meint), schon = L.bezahlt.filter(meint); if (p.person) zeilen.push(["Person", p.person.name]);
  if (!da.length) return { zeilen, halt: schon.length ? `${p.person ? `Der Lohn von ${p.person.name} steht` : "Alle freigegebenen Löhne stehen"} für ${monatText(monat)} schon als bezahlt da.` : `Für ${monatText(monat)} ist ${p.person ? `der Lohn von ${p.person.name}` : "noch kein Lohn"} ${p.person ? "noch nicht " : ""}freigegeben. Das geht zuerst: Gib ${p.person ? `den Lohn von ${p.person.name}` : "alle Löhne"} im ${monatText(monat)} frei` };
  if (tag < `${monat}-01`) return { zeilen, halt: `Der ${tagWort(tag)} liegt vor dem Monat. Nenn bitte den Tag der Zahlung.` };
  return { zeilen: [...zeilen, ...(p.person ? [] : [[mz(da.length), kurz(da.map((x) => x.name), 6)]]), ["Bezahlt am", `${tagWort(tag)}${tag === heute ? " (heute)" : ""}`]], offen: ["Von hier geht kein Geld raus. Es wird nur eingetragen, dass überwiesen ist.", ...(tag === heute ? [`War es ein anderer Tag? Sag ihn dazu, zum Beispiel: am ${tagWort(berlinTagPlus(heute, -1))}`] : []), ...(L.warten && !p.person ? [`${mz(L.warten)} noch nicht freigegeben und nicht dabei.`] : [])],
    schritt: { porte: NEU_TUER.BEZAHLT, args: { monat, personen: da.map((x) => x.id), am: tag, ...wer(o) }, text: `${p.person ? `Den Lohn von ${p.person.name}` : `${da.length} ${da.length === 1 ? "Lohn" : "Löhne"}`} für ${monatText(monat)} als bezahlt eintragen` } };
}
async function bezahltWegLesen(o) {
  const kopf = o.satz.replace(/:\s.*$/u, ""), p = eine(kopf, o); if (p.halt) return p; const monat = monatVon(o), zeilen = [["Monat", monatText(monat)], ...(p.person ? [["Person", p.person.name]] : [])], L = await lage(o, monat); if (L.halt) return { zeilen, halt: L.halt }; const id = p.person && txt(p.person.maId), da = L.bezahlt.filter((x) => !p.person || (id && x.id === id) || klein(x.name) === klein(p.person.name));
  if (!da.length) return { zeilen, halt: `Für ${monatText(monat)} ist ${p.person ? `bei ${p.person.name} ` : ""}keine Zahlung eingetragen. Es gibt nichts zurückzunehmen.` }; const grund = nachWort(o.satz); if (grund.length < 3) return { zeilen, halt: `Dafür braucht es einen Grund. Zum Beispiel: Nimm die Zahlung${p.person ? ` von ${p.person.name}` : ""} im ${monatText(monat)} zurück: noch nicht überwiesen` };
  return { zeilen: [...zeilen, ...(p.person ? [] : [[mz(da.length), kurz(da.map((x) => x.name), 6)]]), ["Grund", grund]], offen: ["Das Geld selbst bewegt sich nicht. Nur der Eintrag „bezahlt“ geht weg."],
    schritt: { porte: NEU_TUER.BEZAHLT_WEG, args: { monat, personen: da.map((x) => x.id), am: [...new Set(da.map((x) => x.am))].length === 1 ? da[0].am : null, grund, ...wer(o) }, text: `Die Zahlung für ${monatText(monat)} bei ${p.person ? p.person.name : mz(da.length)} zurücknehmen` } };
}
const sicherungLesen = async (o) => ({ zeilen: [["Datei", "alles, was in der App steht"], ["Kommt auf", "dieses Gerät"]], offen: ["Darin stehen auch persönliche Daten. Heb die Datei an einem sicheren Ort auf.", "Die Geschäftsführung bekommt eine Nachricht, dass eine Sicherung geholt wurde."], schritt: { porte: NEU_TUER.SICHERUNG, args: { ...wer(o) }, text: "Eine Sicherung herunterladen" } });

const NUR_ADMIN = (d) => d === "master";   // wie darfAuszahlung (lohn/auszahlung1224.js)
const FRAGE = /\?\s*$|^(?:wer|wie|was|wann|welche|ist|sind|hat|haben|wurde)\b/iu;
export const NEU_GESTEN = Object.freeze([
  { id: "lohn-bezahlt", titel: "Lohn als bezahlt eintragen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], wer: NUR_ADMIN, re: /^(?:bitte\s+)?(?:trag|buch|setz|markier|vermerk)\S*\s.*\b(?:lohn|löhne|gehalt|gehälter)\b.*\b(?:als|auf)\s+(?:bezahlt|überwiesen|ausgezahlt)\b/iu, passt: (s) => !FRAGE.test(s) && !/\bnicht\b/iu.test(s), lesen: bezahltLesen },
  { id: "lohn-bezahlt-weg", titel: "Zahlung im Lohn zurücknehmen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], wer: NUR_ADMIN, re: /^(?:bitte\s+)?nimm\s+(?:die|den)\s+(?:lohn-?)?zahlung(?:en)?\b(?!.*\b(?:rechnung|kunde|mahnung)).*\bzurück\b/iu, passt: (s) => !FRAGE.test(s), lesen: bezahltWegLesen },
  { id: "sicherung-holen", titel: "Sicherung herunterladen", auftrag: "aufgabe-zuweisen", ansichten: ["diagnose"], wer: istAdmin, re: /^(?:bitte\s+)?lade\s+(?:eine|die)\s+sicherung\s+herunter\s*[.!]*$/iu, lesen: sicherungLesen },
]);
const darfNicht = async (profil) => ((await tuer()).darfAuszahlung(profil) ? null : nein("kein_recht", "Die Auszahlung bestätigt nur die Administration."));
const eintragen = async ({ monat, personen = [], am, profil } = {}) => { const h = await darfNicht(profil); if (h) return h; const r = await (await tuer()).auszahlungBestaetigen({ monat, personen, am }); return !r || r.fehler ? nein("nicht_gespeichert", txt(r && r.fehler) || "Nicht gespeichert.") : { ok: true, neu: Number(r.neu ?? personen.length) > 0, ...(r.schon ? { hinweis: `${mz(r.schon)} schon vorher eingetragen.` } : {}) }; };
const wegnehmen = async ({ monat, personen = [], grund, profil } = {}) => { const h = await darfNicht(profil); if (h) return h; const r = await (await tuer()).auszahlungZuruecknehmen({ monat, personen, grund }); return !r || r.fehler ? nein("nicht_gespeichert", txt(r && r.fehler) || "Nicht gespeichert.") : { ok: true, neu: true }; };
export const neuTueren = () => ({
  [NEU_TUER.BEZAHLT]: eintragen, [NEU_TUER.BEZAHLT_WEG]: wegnehmen,
  lohnBezahltEintragenZurueck: ({ ergebnis, ...a } = {}) => (!ergebnis || !ergebnis.neu ? nein("nichts", "Hier ist nichts zurückzunehmen: die Zahlung stand schon da.") : wegnehmen({ ...a, grund: RUECKNAHME })),
  lohnBezahltWegZurueck: ({ am, ...a } = {}) => (am ? eintragen({ ...a, am }) : nein("nichts", "Diese Zahlungen hatten verschiedene Tage. Trag sie bitte neu ein.")),
  [NEU_TUER.SICHERUNG]: async ({ profil, von } = {}) => { if (!istAdmin(profil)) return nein("kein_recht", "Eine Sicherung holt nur der Administrator."); try { const { backupHerunterladen } = await import("../../../lib/backup.js"), bk = await backupHerunterladen({ wer: von }); return { ok: true, hinweis: `Die Sicherung ist auf diesem Gerät${bk && bk.schluessel ? ` (${bk.schluessel} Einträge)` : ""}.` }; } catch (e) { return nein("abgelehnt", txt(e && e.message).slice(0, 160) || "Die Sicherung ist nicht entstanden."); } },
});
