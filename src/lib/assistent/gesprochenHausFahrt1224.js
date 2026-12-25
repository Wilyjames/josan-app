// ============================================================
//  WILY · UNTERKUNFT UND FAHRGEMEINSCHAFT, WIE MAN SPRICHT (A5, 24.12.2026 ; Clé josan:zwilling_eins_1223 : der Aufrufer liest sie). PUR.
//  Das Examen (Z0) : « schlüssel wohnung modell wer hat den » bekam die Belegung. Hier zählt nicht der Satz, sondern sein THEMA (Schlüssel, Küche, Storno …) und worum es geht (Haus, Person, Baustelle, Auto).
//   · « die Pension » ist das einzige Haus dieser Art : der ganze Name wird eingesetzt, bevor jemand anderes « Probe » für eine Person hält ;
//   · « ⇢unt-f18 … #kueche » nennt die Frage ; der ganze Satz bleibt dahinter, für Namen und Zeit ;
//   · ein Auftrag (« Storniere … ») ist keine Frage und bleibt, wie er ist. Gelesen von gesprochen.js, eine Zeile.
// ============================================================
import { flachSatz, siebenWorte, FRAGE_AUFTRAG } from "./gesprochenSieben1224.js";

const ART = ["pension", "hotel", "wohnung", "hostel", "gasthof", "apartment", "ferienwohnung", "haus"];
const HAUS = /\b(?:haus|hauser|hausern|pension|pensionen|hotels?|wohnung|wohnungen|unterkunft|unterkunfte|unterkunften|hostel|gasthof|apartment|ferienwohnung|zimmer)\b/, AUTO = /\b(?:autos?|wagen|bus|busse|fahrzeuge?|transporter|sprinter|kombi|kleinwagen|kastenwagen|fahrt|fahrten)\b/;
/** « die Pension » → « die Pension Probe » : nur wenn genau ein Haus so heißt, und nur wenn sein Name nicht schon dasteht. */
export function hausEinsetzen(satz, haeuser = []) {
  const N = (haeuser || []).map(String).filter(Boolean), t = ` ${flachSatz(satz)} `; if (!N.length || N.some((n) => t.includes(` ${flachSatz(n)} `))) return satz;
  for (const a of ART) { const l = N.filter((n) => flachSatz(n).split(" ").includes(a)); if (l.length !== 1) continue; const neu = satz.replace(new RegExp(`(^|[^\\p{L}-])(${a})(?![\\p{L}-])`, "iu"), (g, v, _w, i) => (/(?:^|\s)(?:welche[srnm]?|jede[srnm]?|kein|ein|alle|ganze[srnm]?|andere[srnm]?|neue[srnm]?|freie[srnm]?|was für (?:ein|eine))$/iu.test(satz.slice(0, i)) ? g : `${v}${l[0]}`)); if (neu !== satz) return neu; }
  return satz;
}
const r = (id, re, x = {}) => ({ id, re, ...x });
/** `wenn(t, da)` : was sonst noch im Satz stehen muss ; `nur` : bloß im eigenen Profil, weil das Wort anderswo etwas anderes heißt. */
const REGELN = [
  r("pers-f11", /\b(?:handy|telefon|mobil)? ?nummer\b|\b(?:handy|telefon|mobil)nummer\b/, { wenn: (t, da) => da.person, nur: 1, nicht: /\b(?:haus|zimmer|konto|personal|kenn|auftrags?)nummer\b/ }),
  r("pers-f1", /\bg ?(?:20|25|26|37|39|41)\b|\btauglichkeit\w*/, { wenn: (t, da) => da.person, nur: 1 }),
  r("plan-f5", /\bruhezeit\w*|\bgenug ruhe\b/, { wenn: (t, da) => da.person, nur: 1 }),
  r("dok-f3", /\bwer hat\b.*\b(?:geandert|verschoben|eingetragen|geloscht)\b/, { nur: 1, wenn: (t) => /\b(?:abfahrt\w*|treffpunkt\w*|fahrt|fahrten|belegung\w*|unterkunft|auszug|einzug|mitfahrer)\b/.test(t) }),
  r("unt-f18", /\b(?:heizung|dusche|toilette|klo|wasser|strom|herd|schimmel|mangel|schaden|problem\w*|defekt\w*|kaputt\w*|meldung\w*)\b/, { rest: "#mangel", wenn: (t, da) => da.haus && /\b(?:gemeldet|offen\w*|erledigt|schon|bekannt|gibt es|welche\w*|ist)\b/.test(t) }),
  r("unt-f18", /\b(?:wlan|wifi|internet|kuche|kochen|waschmaschine|trockner|fernseher|parkplatz|parkplatze|kuhlschrank|bettwasche|handtucher|ausstattung|ausgestattet)\b/, { rest: "#ausstattung", wenn: (t, da) => da.haus }),
  r("unt-f18", /\bcheck ?in\b|\beinchecken\b|\b(?:ab wann|wie viel uhr|um wie viel uhr|wann)\b.*\brein\b|\banreisezeit\b/, { rest: "#checkin", wenn: (t, da) => da.haus }),
  r("unt-f18", /\bstorn\w*|\babsagen\b|\babbestellen\b/, { rest: "#storno", wenn: (t, da) => da.haus }),
  r("unt-f18", /\bputz\w*|\breinig\w*|\bsauber ?gemacht\b/, { rest: "#reinigung", wenn: (t, da) => da.haus }),
  r("unt-f18", /\b(?:tur|zugangs|haus)?code\b|\bschlusselkasten\b/, { rest: "#tuercode", wenn: (t, da) => da.haus }),
  r("unt-f18", /\b(?:hausordnung|hausregeln|nachtruhe|rauchen|haustiere?)\b/, { rest: "#regeln", wenn: (t, da) => da.haus }),
  r("unt-f14", /\bschlussel\w*/, { rest: "#schluessel", wenn: (t, da) => da.haus || /\b(?:wer|wo|welche\w*|wie viele)\b/.test(t), nicht: /\bschlusselkasten\b|\bauto|\bfahrzeug/ }),
  r("nb-f3", /\bwie viele? (?:nachte|ubernachtungen|mal)\b/, { wenn: (t, da) => da.person && /\bnachte\b|\bubernacht/.test(t) }),
  r("unt-f19", /\bwie viele? (?:nachte|ubernachtungen|mal)\b.*|\bubernachtungen\b/, { rest: "#naechte", wenn: (t) => /\bnachte\b|\bubernacht/.test(t) && !/\bfrei|\b(?:hat|war|schlief|wohnte) (?!en?\b|wir\b|die\b)/.test(t) }),
  r("unt-f19", /\bauslastung\b|\bausgelastet\b/, { rest: "#auslastung", wenn: (t, da) => da.haus || da.uk }),
  r("unt-f19", /\b(?:billiger|gunstiger|teurer|billigste\w*|gunstigste\w*)\b/, { rest: "#vergleich", wenn: (t, da) => da.haus && /\boder\b|\b(?:mann|leute|personen|wochen|nachte)\b/.test(t), nicht: /\b(?:fahren|fahrt|pendeln|heimfahren)\b/ }),
  r("unt-f19", /\bausgezogen\b|\bwann\b.*\b(?:raus|weg) (?:aus|gegangen)\b/, { rest: "#auszug", wenn: (t, da) => da.person }),
  r("unt-f17", /\b(?:pro|je|per) (?:nase|kopf|person|mann|bett|nacht|ubernachtung)\b/, { wenn: (t, da) => (da.haus || da.uk) && /\bkost\w*|\bpreis\b|\bzahlen\b|\bteuer\b/.test(t) }),
  r("unt-f9", /\bmietrechnung\w*\b|\brechnung\w*\b.*\bvermieter\w*|\bvermieter\w*\b.*\brechnung\w*/, { wenn: (t) => /\b(?:offen\w*|bezahlt|unbezahlt\w*|fallig\w*|welche\w*)\b/.test(t) }),
  r("unt-f15", /\bkundig\w*|\bkundbar\b|\bkundigungsfrist\w*/, { wenn: (t, da) => da.haus }),
  r("unt-f2", /\buberbuch\w*|\buberbeleg\w*|\bzu viele leute\b/, { rest: "überbelegt", wenn: (t, da) => da.haus }),
  r("unt-f2", /\b(?:einzel|doppel)(?:zimmer|bett|betten)\b/, { rest: "frei #einzel" }),
  r("unt-f18", /\bwie viele\b.*\b(?:zimmer|betten|schlafplatze)\b|\bwie gross\b/, { rest: "#zimmer", wenn: (t, da) => da.hausName, nicht: /\b(?:frei\w*|belegt|voll|noch)\b/ }),
  r("unt-f8", /\breis(?:t|en|e)\b.*\ban\b|\banreis\w*|\bzieh(?:t|en)\b.*\bein\b|\beinz(?:ug|uge)\b/, { rest: "anreise", nicht: /\bab\b|\baus\b|\babreis/ }),
  r("unt-f8", /\breis(?:t|en|e)\b.*\bab\b|\babreis\w*|\bzieh(?:t|en)\b.*\baus\b/, { rest: "abreise", nicht: /\bwann zieht\b/ }),
  r("unt-f3", /\bwo (?:schlafe|penne|wohne|ubernachte) ich\b|\bwo\b.*\bich\b.*\b(?:pennen|schlafen|ubernachten|wohnen)\b/, { rest: "#ich", nicht: /\bbuche/ }),
  r("unt-f3", /\b(?:pennt|pennen|schlaft|schlafen|wohnt|wohnen|zimmer|zimmergenosse\w*|mitbewohner\w*)\b/, { wenn: (t, da) => da.person && /\bmit\b|\bzimmergenoss|\bmitbewohner|\bheim\b/.test(t), nicht: /\bnahe\b/ }),
  r("unt-f3", /\b(?:jeder|jede|alle|alles)\b.*\b(?:bett|betten|unterkunft|schlafplatz|untergebracht)\b/, { wenn: (t, da) => da.baustelle && !da.person }),
  r("unt-f12", /\b(?:weihnachten|feiertage\w*|silvester|neujahr|jahreswechsel|zwischen den jahren)\b/, { wenn: (t, da) => da.haus && /\b(?:wer|jemand|irgendwer|irgendjemand|belegt|da)\b/.test(t) && !/\bfrei/.test(t) }),
  r("unt-f3", /\b(?:irgendwer|jemand|irgendjemand|wer|einer|welche leute)\b.*\bin\b/, { wenn: (t, da) => da.hausName && !da.baustelle && !/\b(?:frei|vermieter|kontakt|hausmeister)\b/.test(t) }),
  r("unt-f3", /\bwer (?:pennt|schlaft)\b/, { wenn: (t, da) => da.hausName }),
  r("unt-f11", /\badresse\b|\banschrift\b|\bwo (?:ist|liegt|finde ich)\b/, { wenn: (t, da) => da.hausName && !da.person && !/vertrag|schlussel|rechnung/.test(t) }),
  r("fg-f10", /\bwie weit\b|\bam nachsten\b|\bwie lange\b|\bentfernung\b|\bfahrzeit\b|\bnaheste\w*/, { rest: "#weg", wenn: (t, da) => da.baustelle && da.haus && (!da.uk || /\bwie lange\b|\bam nachsten\b|\bfahrzeit\b/.test(t)), nicht: /\bwohnt\b|\bgemietet\b|\bbleibt\b/ }),
  // Fahrten
  r("fg-f10", /\btreffpunkt\w*\b.*\b(?:fehl\w*|ohne|kein\w*)\b|\b(?:fehl\w*|ohne|kein\w*)\b.*\btreffpunkt\w*/, { rest: "#ohnetreffpunkt", wenn: (t, da) => AUTO.test(t) || (da.fg && !/\bbaustellen?\b/.test(t)) }),
  r("fg-f10", /\btreffpunkt\w*/, { nur: 1, rest: "#treffpunkt", wenn: (t, da) => !da.person && (da.baustelle || /\bgeandert\b|\bimmer noch\b/.test(t)) }),
  r("fg-f10", /\b(?:fruhe?ste\w*|als erste[rs]?|zuerst)\b/, { rest: "#frueheste", wenn: (t) => /\b(?:fahrt|fahren|los|abfahrt|uhr)\b/.test(t) }),
  r("fg-f10", /\bhalb ?leer\w*|\bzusammenleg\w*|\b(?:zwei|mehrere) (?:autos|wagen|fahrzeuge|busse)\b.*\b(?:selbe\w*|gleiche\w*|dieselbe)\b/, { rest: "#zusammenlegen" }),
  r("fg-f10", /\b(?:zwei|mehreren|verschiedenen) (?:autos|wagen|fahrzeugen|fahrten)\b.*\b(?:gleichzeitig|steht|stehen|eingetragen)\b|\bdoppelt\b/, { rest: "#doppelt", wenn: (t) => AUTO.test(t) }),
  r("fg-f5", /\bzu viele?\b|\buberfull\w*|\buberladen\b|\buberbesetzt\b/, { rest: "#voll", wenn: (t) => AUTO.test(t), nur: 1 }),
  r("fg-f10", /\b(?:bescheid gesagt|bestatigt|zugesagt|geantwortet|rueckmeldung|ruckmeldung)\b/, { rest: "#bestaetigt", wenn: (t) => /\b(?:alle|jeder|haben|hat)\b/.test(t) && !/\bnicht\b/.test(t), nur: 1 }),
  r("fz-f15", /\bwie viele?\b.*\b(?:passen|sitze|sitzplatze|platze)\b/, { wenn: (t, da) => da.fahrzeug && !/\bfrei/.test(t) }),
  r("fz-f1", /\b(?:welche|gibt es|sind)\b.*\b(?:wagen|autos|fahrzeuge|busse)\b.*\b(?:kein\w*|ohne) fahrer\b/, { rest: "frei", nur: 1 }),
  r("fg-f10", /\bwie viele?\b.*\b(?:autos|wagen|fahrzeuge|fahrten|busse)\b|\bwie viele?\b.*\bautos?\b/, { rest: "#anzahl", wenn: (t, da) => /\bfahren\b|\bfahrt\b|\bfahrten\b/.test(t) && da.baustelle, nicht: /\bbrauch|\bfrei/ }),
  r("fg-f10", /\bwer (?:kann|konnte|darf|kame)\b.*\bfahren\b|\bwer .*\bals fahrer\b/, { rest: "#fahrerfrei", nur: 1, nicht: /\bnicht\b|\bmitfahren\b/ }),
  r("fg-f10", /\bzusammen\b|\bin der nahe\b|\bgleiche\w* schicht\b/, { rest: "#zusammen", wenn: (t, da) => da.person && /\bfahr\w*|\bauto\b|\bfahrt\b/.test(t), nur: 1 }),
  r("fg-f1", /\bsteigt\b.*\bein\b|\bselbe[rs]\b.*\b(?:oder|mit)\b|\bfahrt \w+ mit\b|\bmitfahrer\b/, { wenn: (t, da) => da.person, nur: 1 }),
  r("koo-f7", /\b(?:nimmt|nehmen|bringt|transportiert|ladt|ladung)\b.*\bmit\b|\bladung\b/, { rest: "#ladung", wenn: (t, da) => da.fg && !da.person && /\b(?:gitter|absperr\w*|material|werkzeug|schild\w*|leuchte\w*|ladung|gerat\w*)/.test(t) }),
];
const KEIN = new Set(["mitarbeiter", null, undefined, ""]);
/** Der Satz mit seiner Frage davor (« ⇢unt-f18 … ») ; "" : kein Thema dieser beiden Bereiche. */
export function hausFahrtFrage(text, woerter, drole) {
  const roh = String(text == null ? "" : text); if (KEIN.has(drole) || !roh.trim() || roh.startsWith("⇢") || roh.length > 200) return "";
  const w = woerter || {}, eigen = drole === "unterkunft" || drole === "fahrgemeinschaft", mitHaus = hausEinsetzen(roh, w.haeuser), klar = siebenWorte(mitHaus, w), t = flachSatz(klar).replace(/^(?:(?:und|also|sag mal|du|hey|hallo|wily|mal|ah|ach|sag mir) )+/, "");
  if (!t || FRAGE_AUFTRAG.test(t)) return ""; const wort = ` ${t} `;
  const hat = (l, teil) => (l || []).some((n) => { const k = flachSatz(n).split(" ").filter((z) => z.length > 2 && !/^(?:bahnhof|gleis|baustelle|haus|halle|strecke|nord|sud|west|ost|der|die|das|von|und|pension|hotel|wohnung)$/.test(z)); return k.length && k.some((z) => teil.includes(z) || teil.includes(`${z}s`)); });
  const hausName = (w.haeuser || []).some((n) => flachSatz(n) && wort.includes(` ${flachSatz(n)} `)) || /\b(?:haus|pension|hotel|wohnung) [a-z]{3,}\b/.test(t) && !(w.haeuser || []).length, ohneHaus = (w.haeuser || []).reduce((s, n) => s.replace(` ${flachSatz(n)} `, "  "), wort).replace(/ (?:haus|pension|hotel|wohnung) [a-z]{3,}(?= )/g, " ").split(" ");
  const paare = klar.match(/\p{Lu}[\p{L}-]+ \p{Lu}[\p{L}-]+/gu) || [], halb = paare.some((p) => { const k = flachSatz(p).split(" "), P = (w.personen || []).map((n) => flachSatz(n).split(" ")); return P.some((n) => n.includes(k[k.length - 1])) && !P.some((n) => k.every((z) => n.includes(z))); });   // « Karl Muster » ist nicht « Max Muster »
  const person = !halb && (w.personen || []).some((n) => flachSatz(n).split(" ").some((z) => z.length > 2 && (ohneHaus.includes(z) || ohneHaus.includes(`${z}s`)))), da = { haus: hausName || HAUS.test(t), hausName, person, baustelle: hat((w.baustellen || []).filter((b) => !(w.haeuser || []).includes(b)), ohneHaus), fahrzeug: AUTO.test(t), uk: drole === "unterkunft", fg: drole === "fahrgemeinschaft" };
  for (const x of REGELN) if ((!x.nur || eigen) && x.re.test(t) && !(x.nicht && x.nicht.test(t)) && !(x.wenn && !x.wenn(t, da))) return `⇢${x.id} ${klar.replace(/[?!.\s]*$/, "")}${x.rest ? ` ${x.rest}` : ""}`;
  return mitHaus !== roh ? klar : "";
}
