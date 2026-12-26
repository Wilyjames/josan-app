// ============================================================
//  WILY · L'ORDRE DIT EN TROIS MOTS (S5, 25.12.2026 ; demandé par COORD : « erinner alle tankbeleg », « schick plan morgen » → la carte et un seul « Ja »). PUR, sans IA.
//  « enno raus morgen » n'a ni « ? » ni mot de question : c'est un ordre. Chaque règle le redit dans la forme que Wily lit déjà ; la carte, les droits et le « Ja » restent les siens.
//  Rien n'est ajouté : un jour, un montant ou un nom qui manque reste manquant, et la carte le demande.
// ============================================================
import { pseudonymisieren, zuruecksetzen } from "../ki/pseudonym.js"; import { isoWeek } from "../dates.js";

const FRAGE = /\?|^(?:wer|wen|wem|wessen|was|wie|wo|wohin|woher|wann|warum|wieso|welche\w*|ist|sind|war|hat|haben|kann|darf|soll|muss|gibt|zeig\w*|sag mir|nenn\w*|liste|öffne\w*|such\w*|ich|wir|mein\w*)\b/iu, NEIN = /\b(?:nicht|kein\w*|ohne|noch|schon|bereits|warum|wieso|wann|wer|ob)\b/iu;
const P = "⟦P\\d+⟧", B = "⟦B\\d+⟧", MONAT = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
const TAG = `(?:(?:am|ab|für|vom|bis|im)\\s+)?(?:heute|morgen|übermorgen|(?:nächsten\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|\\d{1,2}\\.\\s?(?:\\d{1,2}\\.?(?:\\d{2,4})?|(?:${MONAT})))`;
const WOCHE = "(?:(?:für|in|der|die|diese|nächste|kommende)\\s+)*(?:woche|kw\\s?\\d{1,2})", WANN = `(?:${TAG}|${WOCHE})`;
const AUTO = "(?:(?:bus|kombi|kleinwagen|kastenwagen|transporter|sprinter|caddy|vito)(?:\\s?\\d{1,3}|\\s(?:eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn))?|[a-zäöü]{1,3}-[a-z]{1,2}\\s?\\d{1,4})";
const Rx = (s) => new RegExp(`^${s}$`, "iu"), am = (t) => (/^(?:heute|morgen|übermorgen|am|ab|für|vom|bis|im)\b/iu.test(t) ? t : `am ${t}`), ohneVor = (t) => t.replace(/^(?:am|ab|für|vom|bis|im)\s+/iu, "");
const STUNDE = Object.fromEntries("null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig einundzwanzig zweiundzwanzig dreiundzwanzig".split(" ").map((w, i) => [w, i]));
const ENDE = { januar: 31, februar: 28, märz: 31, april: 30, mai: 31, juni: 30, juli: 31, august: 31, september: 30, oktober: 31, november: 30, dezember: 31 }, MONATE = Object.keys(ENDE);
/** « bis märz » : le dernier jour du prochain mois de ce nom. */
const monatsEnde = (m, jetzt) => { const i = MONATE.indexOf(m.toLowerCase()), d = new Date(jetzt), j = d.getFullYear() + (i < d.getMonth() ? 1 : 0), tag = i === 1 ? new Date(j, 2, 0).getDate() : ENDE[MONATE[i]]; return `${tag}.${String(i + 1).padStart(2, "0")}.${j}`; };

/** [les formes, la phrase entière]. Les groupes nommés : p, p2, b, t (jour), a (auto), x (chose), n (nombre), m (mois). */
const REGELN = [
  // le plan
  [[`(?:schick\\w*|send\\w*)\\s+(?:den\\s+)?(?:dienst|wochen)?plan(?:\\s+(?<t>${WANN}))?(?:\\s+(?:raus|an\\s+alle|allen))?`, `(?:dienst|wochen)?plan\\s+(?:(?<t>${WANN})\\s+)?(?:raus|rausschicken|(?:ver)?schicken|(?:ver)?senden)(?:\\s+an\\s+alle)?(?:\\s+(?<t2>${WANN}))?`], (g) => !g.t ? "Schick den Plan an alle" : `Schick den Plan für ${/morgen|heute|tag|\d/iu.test(g.t || "") && !/kw/iu.test(g.t) ? ohneVor(g.t) : /nächste|kommende/iu.test(g.t || "") ? "nächste Woche" : /kw/iu.test(g.t || "") ? `die ${/kw\s?\d+/iu.exec(g.t)[0].toUpperCase()}` : "diese Woche"}.`],
  [[`(?<p>${P})\\s+(?:(?<t>${TAG})\\s+)?(?:raus|weg|rausnehmen|raus\\s+aus\\s+(?:dem\\s+)?plan|streichen)(?:\\s+(?:von\\s+)?(?<t2>${TAG})(?:s?schi(?:ch|ck)t|\\s+schi(?:ch|ck)t)?)?`], (g) => `Nimm ${g.p} ${g.t ? `${am(g.t)} ` : ""}aus dem Plan.`],
  [[`(?<p>${P})\\s+(?<t>${TAG})\\s+(?:(?:nach|in|auf)\\s+)?(?<b>${B})(?:\\s+(?:ein)?planen|\\s+einteilen)?`, `(?<p>${P})\\s+(?:nach|in|auf|einteilen|einplanen)?\\s*(?<b>${B})\\s+(?<t>${TAG})(?:\\s+(?:ein)?planen|\\s+einteilen)?`], (g) => `Plane ${g.p} ${am(g.t)} in ${g.b} ein.`],
  [[`(?:schicht\\s+)?(?:(?:in|auf)\\s+)?(?<b>${B})\\s+(?<t>${TAG})\\s+(?:absagen|streichen|fällt\\s+aus)`, `schicht\\s+(?:absagen|streichen)\\s+(?:(?:in|auf)\\s+)?(?<b>${B})\\s+(?<t>${TAG})`, `schicht\\s+(?<t>${TAG})\\s+(?:(?:in|auf)\\s+)?(?<b>${B})\\s+(?:absagen|streichen)`], (g) => `Sag die Schicht in ${g.b} ${am(g.t)} ab.`],
  [[`(?:(?:den\\s+)?plan\\s+(?:von\\s+)?)?(?:diese[r]?\\s+)?woche\\s+kopier\\w*\\s+(?:für|auf|in)\\s+(?:die\\s+)?nächste(?:\\s+woche)?`, `kopier\\w*\\s+(?:den\\s+)?(?:plan|woche)\\s+(?:für|auf|in)\\s+(?:die\\s+)?nächste(?:\\s+woche)?`], (g, z) => { const d = new Date(z.jetzt), n = new Date(d); n.setDate(n.getDate() + 7); return `Kopiere die KW ${isoWeek(d)} auf die KW ${isoWeek(n)}.`; }],
  [[`neue\\s+(?<x>nacht)?schi(?:ch|ck)t\\s+(?:(?:in|auf|für)\\s+)?(?<b>${B})\\s+(?<t>${TAG})(?:\\s+(?:(?:ab|um|von)\\s+)?(?<n>\\p{L}+|\\d{1,2})(?:\\s+uhr)?)?`], (g) => {
    const h = g.n ? STUNDE[g.n.toLowerCase()] ?? Number(g.n) : g.x ? 22 : 7; if (!(h >= 0 && h < 24)) return null;
    const satz = (mit) => `Plane ${g.b} ${am(g.t)} von ${h} bis ${(h + 8) % 24} Uhr mit ${mit}`; return { frage: `Wer soll dort arbeiten? ${g.b}, ${ohneVor(g.t)}, ${h} bis ${(h + 8) % 24} Uhr.`, wahl: [["Eine SA", satz("einer SA")], ["Eine SA und ein SI", satz("einer SA und einem SI")], ["Eine SA und zwei SI", satz("einer SA und zwei SI")]] }; }],
  [[`(?:plane?|setze?|pack\\w*|teile?|tu)\\s+(?<p>${P})\\s+(?<t>${TAG})\\s+(?:nach|in|auf|bei)\\s+(?<b>${B})(?:\\s+ein)?`], (g) => `Plane ${g.p} ${am(g.t)} in ${g.b} ein.`],
  // écrire
  [[`frag\\w*\\s+(?<p>${P})\\s+wegen\\s+(?:de[mnrs]\\s+)?(?<x>.+)`], (g) => (/^tank\s?belege?$/iu.test(g.x) ? `Schick ${g.p} eine Nachricht: Bitte reich deinen Tankbeleg ein.` : `Schick ${g.p} eine Nachricht: Bitte melde dich bei mir wegen ${g.x}.`)],
  [[`(?:schick\\w*|schreib\\w*|mach\\w*)\\s+(?:eine\\s+)?mahnung\\s+(?:an|für)\\s+(?<x>.+)`, `mahnung\\s+(?:an|für)\\s+(?<x>.+?)(?:\\s+schicken)?`], (g) => `Mach eine Mahnung für ${g.x}`],
  [[`(?:neue\\s+)?aufgabe\\s+(?:für|an)\\s+(?<p>${P})\\s+(?<x>.+)`], (g) => `Lege eine Aufgabe für ${g.p} an: ${g.x[0].toUpperCase()}${g.x.slice(1)}`],
  // le lit
  [[`(?<p>${P})\\s+(?:schläft|schlafen|schlaf|wohnt|pennt|zieht)\\s+(?<t>ab\\s+${TAG})\\s+(?:in|im)\\s+(?<x>[^,]+)(?:,.*)?`, `(?<p>${P})\\s+(?:schläft|schlafen|schlaf|wohnt|pennt|zieht)\\s+(?:in|im)\\s+(?<x>.+?)\\s+(?<t>ab\\s+${TAG})`], (g) => `Buche ${g.p} in ${g.x}, ${g.t}, Ende offen`],
  // rappeler
  [["erinner\\w*\\s+(?:alle[n]?\\s+)?(?:an\\s+)?(?:die\\s+|den\\s+)?tank\\s?(?:belege?|quittung(?:en)?|bons?)", "tank\\s?(?:belege?|quittung(?:en)?|bons?)\\s+(?:alle\\s+)?(?:erinnern|anfordern|einfordern)"], () => "Fordere die fehlenden Tankbelege an."],
  [["erinner\\w*\\s+(?:alle\\s+)?(?:an\\s+)?(?:die\\s+)?bestätigung(?:en)?", "bestätigung(?:en)?\\s+(?:alle\\s+)?erinnern"], () => "Erinnere alle, die noch nicht bestätigt haben."],
  [["erinner\\w*\\s+(?:alle\\s+)?(?:an\\s+)?(?:die\\s+|den\\s+)?(?:führerscheine?|nachweise?|scheine?|papiere)", "(?:führerscheine?|nachweise?|scheine?|papiere)\\s+(?:alle\\s+)?erinnern"], () => "Erinnere alle, deren Nachweis bald abläuft."],
  [["erinner\\w*\\s+(?:alle\\s+)?(?:an\\s+)?(?:die\\s+)?(?:unterweisung(?:en)?)", "unterweisung(?:en)?\\s+(?:alle\\s+)?erinnern"], () => "Schick allen eine Nachricht: Bitte mach deine Unterweisung in der App."],
  // l'équipe et les papiers
  [[`(?:mach\\w*|trag\\w*|meld\\w*|schreib\\w*)\\s+(?<p>${P})\\s+(?:krank\\s+(?<t>${TAG})|(?<t2>${TAG})\\s+krank)(?:\\s+ein)?`], (g) => `Trag eine Krankmeldung für ${g.p} ein ${g.t}`],
  [[`(?:krank(?:meldung|schreibung)?|au)\\s+(?:für\\s+|von\\s+)?(?<p>${P})(?:\\s+(?<t>.+))?`], (g) => `Trag eine Krankmeldung für ${g.p} ein${g.t ? ` ${g.t}` : ""}`],
  [["(?:neuer?|neuen)\\s+(?:mitarbeiter|person|kollegen?|mann)\\s+(?:anlegen|aufnehmen|eintragen)", "(?:mitarbeiter|person)\\s+(?:neu\\s+)?anlegen"], () => "Leg einen neuen Mitarbeiter an"],
  [[`(?<x>adresse|telefonnummer|nummer|telefon|e-?mail|geburtstag)\\s+(?:von\\s+)?(?<p>${P})\\s+ändern`, `(?<p>${P})\\s+(?<x>adresse|telefonnummer|nummer|telefon|e-?mail|geburtstag)\\s+ändern`], (g) => `Ändere ${/^(?:adresse|telefonnummer|nummer|e)/iu.test(g.x) ? "die" : /^geb/iu.test(g.x) ? "den" : "die"} ${/^(?:nummer|telefon)$/iu.test(g.x) ? "Telefonnummer" : g.x[0].toUpperCase() + g.x.slice(1)} von ${g.p}.`],
  // la paie
  [[`(?:stundensatz|stundenlohn)\\s+(?:von\\s+|für\\s+)?(?<p>${P})\\s+(?:auf\\s+)?(?<n>⟦G\\d+⟧|\\d+(?:,\\d+)?)(?:\\s+(?<t>.+))?`, `(?<p>${P})\\s+(?:stundensatz|stundenlohn)\\s+(?:auf\\s+)?(?<n>⟦G\\d+⟧|\\d+(?:,\\d+)?)(?:\\s+(?<t>.+))?`], (g) => `Setz den Stundensatz von ${g.p} auf ${g.n}${/^\d/u.test(g.n) ? " €" : ""}${g.t ? ` ${g.t}` : ""}`],
  [[`(?:alle\\s+)?l[oö]hne?\\s+(?:(?:im|für|vom)\\s+)?(?:(?<m>${MONAT})\\s+)?freigeben(?:\\s+(?<m2>${MONAT}))?`], (g) => (g.m ? `Gib alle Löhne im ${g.m} frei` : null)],
  [[`(?:lohn)?abrechnung(?:en)?\\s+(?:an\\s+)?(?:(?<p>${P})\\s+)?(?:ver)?schicken(?:\\s+(?:an\\s+)?(?:alle[n]?|(?<p2>${P})))?`, `schick\\w*\\s+(?:alle[n]?\\s+)?(?<p>${P})?\\s*(?:lohn)?abrechnung(?:en)?(?:\\s+(?:an\\s+)?alle[n]?)?`, "(?:lohn)?abrechnung(?:en)?\\s+an\\s+alle\\s+(?:ver)?schicken"], (g) => (g.p || g.p2 ? `Schick ${g.p || g.p2} seine Lohnabrechnung.` : "Schick allen ihre Lohnabrechnung")],
  // véhicules et trajets
  [[`(?<a>${AUTO})\\s+(?:muss\\s+|soll\\s+)?(?:in\\s+(?:die\\s+)?|zur\\s+)werkstatt(?:\\s+(?<t>${TAG}))?`, `werkstatt\\s+(?<a>${AUTO})\\s+(?<t>${TAG})`, `(?<a>${AUTO})\\s+werkstatt\\s+(?<t>${TAG})`], (g) => `Lege einen Werkstatt-Termin für ${g.a} an${g.t ? ` ${am(g.t)}` : ""}`],
  [[`(?:schlüssel\\s+)?(?<a>${AUTO})\\s+(?:von\\s+)?(?<p>${P})\\s+(?:zurück|wegnehmen|abnehmen)`, `(?<p>${P})\\s+(?<a>${AUTO})\\s+(?:zurück|wegnehmen|abnehmen)`], (g) => `Nimm ${g.a} von ${g.p} zurück.`],
  [[`(?<p>${P})\\s+(?:fährt|mitfahren|fahren)\\s+(?:(?<t>${TAG})\\s+)?(?:mit|bei)\\s+(?<p2>${P})(?:\\s+(?<t2>${TAG}))?`, `(?<p>${P})\\s+(?:zu|ins\\s+auto\\s+von|bei)\\s+(?<p2>${P})\\s+(?:ins\\s+auto\\s+)?(?<t>${TAG})`], (g) => `Setz ${g.p} ${g.t ? `${am(g.t)} ` : ""}in das Auto von ${g.p2}.`],
  [[`abfahrt\\s+(?<t>${TAG})\\s+(?:(?:auf|um)\\s+)?(?<n>\\d{1,2}[:.]\\d{2}|\\d{1,2}(?=\\s+uhr))(?:\\s+uhr)?\\s+(?:nach\\s+)?(?<b>${B})`, `abfahrt\\s+(?:nach\\s+)?(?<b>${B})\\s+(?<t>${TAG})\\s+(?:(?:auf|um)\\s+)?(?<n>\\d{1,2}[:.]\\d{2}|\\d{1,2}(?=\\s+uhr))(?:\\s+uhr)?`], (g) => `Verschiebe die Abfahrt nach ${g.b} ${am(g.t)} auf ${g.n.replace(".", ":")} Uhr.`],
  [[`(?<p>${P})\\s+(?:fährt|nimmt|bekommt|kriegt)\\s+(?:den\\s+)?(?<a>${AUTO})\\s+(?<t>${TAG})`, `(?<p>${P})\\s+(?:fährt|nimmt|bekommt|kriegt)\\s+(?<t>${TAG})\\s+(?:den\\s+)?(?<a>${AUTO})`], (g) => `Gib ${g.p} ${am(g.t)} den ${g.a}.`],
  // le matériel
  [[`(?<n>\\d{1,3})\\s+(?<x>\\p{L}[\\p{L}-]{2,})\\s+(?:für|an)\\s+(?<p>${P})(?:\\s+ausgeben)?`, `(?<p>${P})\\s+(?<n>\\d{1,3})\\s+(?<x>\\p{L}[\\p{L}-]{2,})(?:\\s+(?:aus)?geben)?`], (g) => (/^(?:uhr|stunden?|std|tage?|euro|nächte|liter|km)$/iu.test(g.x) ? null : `Bereite die Ausgabe vor: ${g.n} ${g.x[0].toUpperCase()}${g.x.slice(1)} für ${g.p}`)],
  [[`rückgabe\\s+(?<x>\\p{L}[\\p{L}-]{2,})\\s+(?:von\\s+)?(?<p>${P})`, `(?<x>\\p{L}[\\p{L}-]{2,})\\s+(?:von\\s+)?(?<p>${P})\\s+(?:zurück|zurückgegeben)`], (g) => `Hol ${g.x[0].toUpperCase()}${g.x.slice(1)} von ${g.p} zurück`],
  [[`(?:gib|zahl|gebe?)\\w*\\s+(?<p>${P})\\s+(?:einen?\\s+)?vorschuss\\s+(?:von\\s+)?(?<n>⟦G\\d+⟧|\\d+(?:,\\d+)?)`, `vorschuss\\s+(?:für\\s+)?(?<p>${P})\\s+(?<n>⟦G\\d+⟧|\\d+(?:,\\d+)?)`, `(?<p>${P})\\s+vorschuss\\s+(?<n>⟦G\\d+⟧|\\d+(?:,\\d+)?)`], (g) => `Zahl ${g.p} einen Vorschuss von ${g.n}${/^\d/u.test(g.n) ? " Euro" : ""}`],
  // clients, projets, rapports
  [[`(?:ln|leistungsnachweise?)\\s+(?<b>${B})\\s+(?:(?<t>${WOCHE})\\s+)?(?:(?:ver)?schicken|vorbereiten|fertig\\s*machen)`, `(?:ln|leistungsnachweise?)\\s+(?:(?:ver)?schicken|vorbereiten)\\s+(?<b>${B})(?:\\s+(?<t>${WOCHE}))?`], (g) => `Bereite die Leistungsnachweise für ${g.b} vor${g.t && /kw\s?\d+/iu.test(g.t) ? `, ${/kw\s?\d+/iu.exec(g.t)[0].toUpperCase()}` : ""}.`],
  [[`projekt\\s+(?<x>.+?)\\s+(?:verlängern\\s+)?bis\\s+(?<t>[\\p{L}\\d. ]+?)(?:\\s+verlängern)?`], (g, z) => (/verlänger/iu.test(z.q) ? `Verlängere das Projekt ${g.x.replace(/\s+verlängern$/iu, "")} bis ${Object.hasOwn(ENDE, g.t.toLowerCase()) ? monatsEnde(g.t, z.jetzt) : g.t}.` : null)],
  [[`(?:monats)?bericht\\s+(?:für\\s+)?(?:den\\s+)?(?:(?<m>${MONAT}|monat)\\s+)?(?:erstellen|schreiben|machen|vorbereiten)`], (g) => (g.m && g.m.toLowerCase() !== "monat" ? `Bereite den Monatsbericht für ${g.m} vor.` : "Bereite den Monatsbericht für die Geschäftsführung vor.")],
];
// t2 et m2 : le même jour ou mois, dit à une autre place de la même forme.
const GEBAUT = REGELN.map(([formen, bau]) => [formen.map(Rx), bau]);
const MA = [[/^(?:urlaub)(?:\s+(?:im\s+)?(\p{L}+))?$/iu, (m) => (m[1] && MONATE.includes(m[1].toLowerCase()) ? `Ich möchte Urlaub im ${m[1][0].toUpperCase()}${m[1].slice(1)}` : m[1] ? null : "Ich möchte Urlaub")]];

/** « muster statt », « test dorf » : le nom de lieu dit en deux morceaux ; « Kombi 3 (Übung) » : le véhicule sans sa parenthèse. */
const zusammen = (q, w) => { let s = q.replace(/(\b(?:bus|kombi|kleinwagen|kastenwagen|transporter|sprinter|caddy|vito)\s?\d{1,3})\s\([^)]*\)/giu, "$1");
  for (const o of new Set(((w && w.baustellen) || []).flatMap((n) => String(n).split(/[\s,/()]+/u)).filter((x) => x.length >= 7))) { const f = klang(o); s = s.replace(/(\p{L}{3,})\s+(\p{L}{3,})/gu, (g, a, b) => (klang(a + b) === f ? o : g)); } return s; };
const klang = (x) => x.toLowerCase().replace(/dt|tt/gu, "t").replace(/ss|ß/gu, "s");
/** La phrase entière d'un ordre dit court, ou `null`. `woerter` : les noms de la maison (woerterDerWelt). */
export function ordreKurz(roh, { woerter = null, drole = null, jetzt = new Date() } = {}) {
  const q = String(roh || "").replace(/\s+/g, " ").replace(/^(?:(?:hey\s+)?wily|bitte|mal|also|so)[,\s]+/iu, "").replace(/[\s.!]+$/u, "").replace(/\s+(?:bitte|mal)$/iu, "").replace(/ fur /giu, " für ").trim();
  if (!q || q.split(" ").length > 9 || q.includes(":") && !/\d:\d\d/u.test(q)) return null;
  if (!drole) { for (const [re, bau] of MA) { const m = re.exec(q); if (m) return bau(m); } return null; }
  const alle = !/^(?:teamleiter|einsatzleiter)$/u.test(drole) && /^(?:sag|schreib|schick)\w*\s+(?:an\s+)?alle[n]?(?:\s+(?:leuten?|mitarbeitern?|kollegen))?\s+(?!(?:in|im|auf|am|bei|von|vom|aus|die|der|den|das|ihre?n?|bescheid|eine?|abrechnung\w*|nachricht|plan|lohn\w*|dass|teamleiter\w*|bauleiter\w*|fahrer\w*)\b)(\S+\s+.+)$/iu.exec(q);
  const kann = /^wer\s+(?:kann|macht)\s+(?:als\s+)?bahn\s?über\s?gang(?:sposten)?(?:\s+(?:machen|arbeiten))?\??$/iu.exec(q); if (kann) return "Wer kann als Bahnübergangsposten arbeiten?";
  if (alle && !/\?/u.test(q)) return `Schick allen eine Nachricht: ${alle[1][0].toUpperCase()}${alle[1].slice(1)}`;   // « sag alle morgen keine arbeit » : à toute la maison ; chez qui mène une équipe, l'équipe
  if (FRAGE.test(q) || NEIN.test(q)) return null;
  const { text, karte } = pseudonymisieren(zusammen(q, woerter), woerter);
  // le prénom seul devient le nom entier quand une seule personne le porte
  for (const [j, wort] of Object.entries(karte)) { if (new RegExp(`(?:^|\\s)(?:haus|pension|wohnung|hotel|firma|kunde)\\s+${wort.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}`, "iu").test(q)) continue; /* A4 26.12 : « Haus Muster » wurde « Haus Max Muster » */ const l = /^⟦P/u.test(j) ? woerter && woerter.personen : /^⟦B/u.test(j) ? woerter && woerter.baustellen : null, w = wort.toLowerCase(), da = [...new Set((l || []).filter((n) => String(n).toLowerCase() === w || String(n).toLowerCase().split(/[\s,/()]+/u).includes(w)))]; if (da.length === 1) karte[j] = da[0]; }
  for (const [formen, bau] of GEBAUT) for (const re of formen) { const m = re.exec(text); if (!m) continue; const g = { ...m.groups }; g.t = g.t || g.t2; g.m = g.m || g.m2; const s = bau(g, { q, jetzt }), voll = (t) => zuruecksetzen(t, karte).replace(/(€) €/u, "$1"); if (s) return typeof s === "string" ? voll(s) : { frage: voll(s.frage), wahl: s.wahl.map(([t, x]) => [t, voll(x)]) }; }
  return null;
}
