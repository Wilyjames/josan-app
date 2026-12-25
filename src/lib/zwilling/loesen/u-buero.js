// ============================================================
//  DER ZWILLING LÖST · BÜRO (JUMEAU-3, 24.12.2026 ; Chef, 23:08) — `recht`, `konto`, `niemand`. PUR. Vertrag: vertrag.js ; Türen: u-buero-tueren.js.
//  recht   : « [stoerungen:]kompass:traeger_ohne_recht:tor:<Konto>:<Funktion>:<haupt|vertretung>:<Recht> »
//  konto   : « zugang:<Akte> » (kein Zugang), « doppelt:<Akte> » (zwei Zugänge), « konto:<Konto> » (Zugang ohne Akte)
//  niemand : eine Meldung oder ein Ablauf ohne Zuständigen
// ============================================================
import { darfRechteAendern, istAdmin } from "../../roles.js";
import { DIENST, ids, viele } from "./vertrag.js";

const art = (re) => (d) => re.test(d.id), txt = (v) => String(v ?? "").trim(), g1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const RECHT = { ursache: "recht", recht: null, passt: art(/^(?:stoerungen:)?kompass:traeger_ohne_recht:tor:/) };
const EINLADEN = ["verwaltung"];   // wer einladen darf, prüft die Tür noch einmal (darfMitarbeiterEinladen)
const OHNE = { ursache: "konto", recht: EINLADEN, passt: art(/^zugang:/) }, DOPPELT = { ursache: "konto", recht: EINLADEN, passt: art(/^doppelt:/) }, LOSE = { ursache: "konto", recht: EINLADEN, passt: art(/^konto:/) };

/** Was die Akten über den Zugang sagen (Tür bueroKontoWissen) : { [ding.id]: { ohneMail, weg } }. Der Knopf verspricht nur Einladungen, die auch hinausgehen. */
const WISSEN = new Map(); export const kontoWissenSetzen = (je) => { for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); };
const weg = (d) => !!(WISSEN.get(d.id) || {}).weg, ohneMail = (d) => !!(WISSEN.get(d.id) || {}).ohneMail, KW = "bueroKontoWissen";

const MAIL = { ...OHNE, haupt: false, einzeln: true, wissen: KW, passt: (d) => OHNE.passt(d) && ohneMail(d), porte: "bueroMailNachtragen", args: (dinge) => ({ dinge: ids(dinge) }) };

/** Zu welcher Abteilung gehört eine Sache, die niemandem gehört? Nach ihrem Namen ; ohne Treffer: die Teamleitung, sie verteilt. */
const WORTE = [[/lohn|vorschuss/iu, "lohn"], [/fahrgemeinschaft|mitfahr/iu, "fahrgemeinschaft"], [/tank|beleg|kraftstoff/iu, "kraftstoff"], [/fahrzeug|tüv|führerschein|panne|werkstatt|adac/iu, "fuhrpark"], [/unterkunft|bett|hotel|monteurzimmer/iu, "unterkunft"], [/material|lager|bestand|psa/iu, "material"],
  [/leistungsnachweis|\bLN\b|rücklauf/iu, "lnb"], [/rechnung|kosten|zahlung/iu, "statistiker"], [/abweichung|unfall|qualität|audit|maßnahme/iu, "qm"], [/projekt|nachtrag|\bLV\b|auftrag|angebot/iu, "projektmanager"], [/schicht|einsatz|wochenplan|sakra|zusage|absage|besetzung|ersatz|bestätig/iu, "einsatzleiter"], [/dokument|vertrag|antrag|abwesen|nachweis|akte|schulung|krank|urlaub/iu, "verwaltung"]];
export const abteilungVon = (d) => (WORTE.find(([re]) => re.test(txt(d && d.name))) || [])[1] || "teamleiter";
const zweite = (d) => (abteilungVon(d) === "teamleiter" ? "einsatzleiter" : "teamleiter");
/** Alle zur selben Abteilung: ihr Name ; sonst null. */
const eine = (l, f) => { const s = new Set(l.map(f)); return s.size === 1 ? [...s][0] : null; };
const nehmen = (dinge, f) => ({ dinge: ids(dinge), wer: Object.fromEntries(dinge.map((d) => [d.id, f(d)])), namen: Object.fromEntries(dinge.filter((d) => txt(d.name)).map((d) => [d.id, txt(d.name)])) });
const kurz = (p) => g1(DIENST[p].replace(/^(?:die|das|den) /u, ""));

export const LOESUNGEN = [
  // --- Recht fehlt : jemand trägt eine Aufgabe und kann ihren Bildschirm nicht öffnen
  { ...RECHT, id: "recht-person", haupt: true, einzeln: true, porte: "bueroAufgabeUebergeben",
    knopf: (n) => (n === 1 ? "Jemandem mit Recht geben" : `${n} Aufgaben an Personen mit Recht geben`),
    wirkung: (n) => `${n === 1 ? "Die Aufgabe geht" : "Jede Aufgabe geht"} ab heute an eine Person, die den Bildschirm dafür schon öffnen darf. Kein Recht ändert sich.`, args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...RECHT, id: "recht-wahl", haupt: false, einzeln: true, nurEinzeln: true, porte: "bueroAufgabeUebergeben", eingabe: { id: "an", art: "wahl", wort: "Person", quelle: "bueroMitRecht" },
    knopf: () => "Person selbst wählen", wirkung: () => "Zeigt alle Personen, die den Bildschirm dafür schon öffnen dürfen.", args: (dinge, { eingabe } = {}) => ({ dinge: ids(dinge).slice(0, 1), an: wert(eingabe, "an") }) },
  { ...RECHT, id: "recht-geben", haupt: false, einzeln: true, darf: (wer) => darfRechteAendern(wer.drole), porte: "bueroRechtGeben",
    knopf: (n) => (n === 1 ? "Recht geben" : `${n} Rechte geben`), wirkung: () => "Alle Personen mit diesem Profil dürfen den Bildschirm dann öffnen.", args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...RECHT, id: "recht-bitten", haupt: false, einzeln: true, darf: (wer) => istAdmin(wer.drole) && !darfRechteAendern(wer.drole), porte: "bueroRechtGeben",   // Rechte ändert nur der Administrator (Inhaber, 27.10.2026)
    knopf: (n) => (n === 1 ? "Administrator um das Recht bitten" : `Administrator um ${n} Rechte bitten`), wirkung: () => "Der Administrator bekommt es als Aufgabe, mit Frist morgen. Gibt er das Recht, dürfen alle Personen mit diesem Profil den Bildschirm öffnen.", args: (dinge) => ({ dinge: ids(dinge) }) },

  // --- Kein Zugang
  { ...OHNE, id: "konto-einladen", haupt: true, einzeln: true, wissen: KW, kann: "bueroEinladenKann", passt: (d) => OHNE.passt(d) && !ohneMail(d) && !weg(d), porte: "bueroEinladen",
    knopf: (n) => (n === 1 ? "Zur App einladen" : `${n} Personen zur App einladen`), wirkung: (n) => `${n === 1 ? "Die Person bekommt" : "Jede Person bekommt"} sofort eine E-Mail an die Adresse aus ihrer Akte. Die E-Mail lässt sich nicht zurückholen.`, args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...OHNE, id: "konto-einladen-mail", haupt: false, einzeln: true, nurEinzeln: true, kurz: "E-Mail eingeben", wissen: KW, porte: "bueroEinladen", eingabe: { id: "mail", art: "text", wort: "E-Mail" },
    knopf: () => "An andere E-Mail einladen", wirkung: () => "Die Einladung geht an diese Adresse. Der Zugang gehört zur Akte der Person.", args: (dinge, { eingabe } = {}) => ({ dinge: ids(dinge).slice(0, 1), mail: wert(eingabe, "mail") }) },
  { ...MAIL, id: "konto-mail-fehlt", darf: (wer) => wer.drole !== "verwaltung", knopf: (n) => (n === 1 ? "E-Mail eintragen lassen" : `${n} fehlende E-Mails eintragen lassen`),
    wirkung: (n) => `In ${n === 1 ? "der Akte" : `${n} Akten`} steht keine E-Mail. Die Verwaltung bekommt ${n === 1 ? "den Namen" : "die Namen"} als Aufgabe, mit Frist morgen. Danach geht die Einladung.` },
  { ...MAIL, id: "konto-mail-selbst", darf: (wer) => wer.drole === "verwaltung", knopf: (n) => (n === 1 ? "Fehlende E-Mail auf meine Liste" : `${n} fehlende E-Mails auf meine Liste`),
    wirkung: (n) => `In ${n === 1 ? "der Akte" : `${n} Akten`} steht keine E-Mail. ${n === 1 ? "Der Name kommt" : "Die Namen kommen"} in deine Aufgaben, mit Frist morgen. Danach geht die Einladung.` },
  // --- Zwei Zugänge
  { ...DOPPELT, id: "konto-doppelt", haupt: true, einzeln: true, porte: "bueroDoppeltSchliessen",
    knopf: (n) => (n === 1 ? "Doppelten Zugang schließen" : `${n} doppelte Zugänge schließen`), wirkung: () => "Der benutzte Zugang bleibt, der andere wird gesperrt. Gelöscht wird nichts. Ohne Rückgängig: je Person gibt es nur einen Zugang.", args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...DOPPELT, id: "konto-doppelt-wahl", haupt: false, einzeln: true, nurEinzeln: true, porte: "bueroDoppeltSchliessen", eingabe: { id: "bleibt", art: "wahl", wort: "Dieser Zugang bleibt", quelle: "bueroZugaenge" },
    knopf: () => "Selbst wählen, welcher bleibt", wirkung: () => "Der gewählte Zugang bleibt, der andere wird gesperrt. Gelöscht wird nichts. Ohne Rückgängig: je Person gibt es nur einen Zugang.", args: (dinge, { eingabe } = {}) => ({ dinge: ids(dinge).slice(0, 1), bleibt: wert(eingabe, "bleibt") }) },
  // --- Zugang ohne Personalakte
  { ...LOSE, id: "konto-akte", haupt: true, einzeln: true, porte: "bueroAkteVerbinden",
    knopf: (n) => (n === 1 ? "Mit Personalakte verbinden" : `${n} Zugänge mit ihrer Akte verbinden`), wirkung: () => "Verbindet den Zugang mit der Akte desselben Namens. Danach sieht die Person ihre Schichten. Passt keine Akte eindeutig, bleibt es offen. Ohne Rückgängig.", args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...LOSE, id: "konto-akte-wahl", haupt: false, einzeln: true, nurEinzeln: true, porte: "bueroAkteVerbinden", eingabe: { id: "akte", art: "wahl", wort: "Personalakte", quelle: "bueroFreieAkten" },
    knopf: () => "Akte selbst wählen", wirkung: () => "Zeigt alle Personalakten ohne Zugang. Ohne Rückgängig.", args: (dinge, { eingabe } = {}) => ({ dinge: ids(dinge).slice(0, 1), akte: wert(eingabe, "akte") }) },
  { ...LOSE, id: "konto-sperren", haupt: false, einzeln: true, porte: "bueroZugangSperren",
    knopf: (n) => (n === 1 ? "Zugang sperren" : `${n} Zugänge sperren`), wirkung: () => "Mit diesem Zugang kann sich niemand mehr anmelden. Gelöscht wird nichts.", args: (dinge) => ({ dinge: ids(dinge) }) },

  // --- Niemand zuständig
  { id: "niemand-passend", kurz: "Teamleitung", ursache: "niemand", recht: null, haupt: true, einzeln: true, porte: "bueroZustaendig",
    knopf: (n, l) => { const p = eine(l, abteilungVon); return p ? `${kurz(p)} zuständig machen` : `${viele(n, "Sache", "Sachen")} den Abteilungen geben`; },
    wirkung: (n, l) => { const p = eine(l, abteilungVon); return p ? `${g1(DIENST[p])} bekommt ${n === 1 ? "die Sache" : `diese ${viele(n, "Sache", "Sachen")}`} als Aufgabe, mit Frist morgen.` : "Jede Sache geht als Aufgabe an die Abteilung, zu der sie gehört, mit Frist morgen."; }, args: (dinge) => nehmen(dinge, abteilungVon) },
  { id: "niemand-zweite", kurz: "Einsatzleitung", ursache: "niemand", recht: null, haupt: false, einzeln: true, porte: "bueroZustaendig",
    knopf: (n, l) => `${kurz(eine(l, zweite) || "teamleiter")} zuständig machen`, wirkung: (n, l) => `${g1(DIENST[eine(l, zweite) || "teamleiter"])} bekommt ${n === 1 ? "die Sache" : `diese ${viele(n, "Sache", "Sachen")}`} als Aufgabe, mit Frist morgen.`, args: (dinge) => { const p = eine(dinge, zweite) || "teamleiter"; return nehmen(dinge, () => p); } },
  { id: "niemand-wahl", ursache: "niemand", recht: null, haupt: false, einzeln: true, porte: "bueroZustaendig", eingabe: { id: "an", art: "wahl", wort: "Zuständig", quelle: "bueroAbteilungen" },
    knopf: () => "Andere wählen", wirkung: () => "Du wählst, wer es bekommt. Es kommt als Aufgabe, mit Frist morgen.", args: (dinge, { eingabe } = {}) => nehmen(dinge, () => wert(eingabe, "an")) },
];
function wert(e, id) { return txt(e && typeof e === "object" ? e[id] : e); }
