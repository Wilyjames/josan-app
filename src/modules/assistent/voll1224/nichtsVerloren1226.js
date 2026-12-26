// A4, 26.12.2026 — NICHTS GEHT VERLOREN. Der Satz einer Karte nennt alles, was gesagt wurde : wer, wohin, welches Haus, welches Auto, welcher Tag.
// « adresse probeheim an linus » schrieb an alle Fahrer ; « max mit arvid nach testdorf » legte die Fahrt ohne Arvid an. Die Tafel fand die richtige Karte, ließ aber den Wert liegen.
// PUR : hier wird nur ein Satz ergänzt. Was verneint oder abgelöst ist (« nicht », « statt », « ohne »), wird nie dazugenommen.
import { txt, klein } from "../handelnBueroHilfe.js"; import { werteImSatz } from "./werteImSatz1225.js"; import { hausDeutsch } from "./hausDeutsch1225.js"; import { dazuHaus, hausProfil } from "./auftragTafelHaus1225.js"; import { tage } from "./hausFrei1226.js";

const fest = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), da = (satz, wort) => !!wort && klein(satz).includes(klein(wort));
const ortDa = (satz, ort) => da(satz, ort) || (txt(ort).split(/\s+/u)[0].length > 3 && da(satz, txt(ort).split(/\s+/u)[0]));   // « Hotel Testdorf » nennt den Ort schon
const vorname = (n) => txt(n).split(/\s+/u)[0], reihe = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : l[0] || "");
const NIE = "(?:nicht(?:\\s+mehr)?|statt|anstatt|ohne|außer|nur|kein\\p{L}*|anstelle\\s+von)\\s+(?:(?:de[mnrs]|die|das|von|mit|bei|am)\\s+)*";
/** Diese Person ist gerade nicht gemeint : « statt Piet », « ohne Ida », « Joris nicht », « Max darf nicht fahren ». */
const verneint = (w, n) => new RegExp(`(?:^|[^\\p{L}])${NIE}${fest(vorname(n))}|(?:^|[^\\p{L}])${fest(vorname(n))}\\p{L}*(?:\\s+${fest(txt(n).split(/\s+/u).slice(1).join(" "))})?\\s+(?:(?:darf|kann|soll|will|fährt|kommt|muss)\\s+)?(?:\\p{L}+\\s+)?nicht(?!\\p{L})`, "iu").test(w.s);
const gesagte = (w) => (w.personen || []).filter((n) => !verneint(w, n));
/** Wer am Steuer sitzt : « Max fährt », « Mira am Steuer », sonst wer zuerst genannt ist (« Max mit Arvid »). */
const amSteuer = (w, l) => l.find((n) => new RegExp(`(?:^|[^\\p{L}])${fest(vorname(n))}(?:\\s+${fest(txt(n).split(/\s+/u).slice(1).join(" "))})?\\s+(?:fährt|fahren|lenkt|chauffiert|am\\s+steuer|ans\\s+steuer|holt|nimmt)|(?:fahrer(?:in)?|lenkt|fährt|fahrt)\\s*:?\\s+(?:(?:ist|die|der|d|de)\\s+)?${fest(vorname(n))}(?!\\p{L})`, "iu").test(w.s)) || l[0];
const HAUS = /(?:die|der|eine[rnm]?)\s+Unterkunft(?=\s|:|$)(?!\s+\p{Lu})/u;

/** Die Fahrt : Tag, Fahrer, Mitfahrer, Auto, Abfahrt. */
/** « neue fahrt mo hanau, … », « fahrt nach hanau » : ein Ort, den der Plan nicht kennt, steht trotzdem im Satz ; die Karte sagt, dass er fehlt. */
const fremderOrt = (w) => { const m = /(?:^|\s)fahrt\s+(?:(?:am|für|ab)\s+)?(?:(?:\p{L}+tag|mittwoch|mo|di|mi|do|fr|sa|so|morgen|heute|übermorgen|\d\d?\.\S*)\s+)?(nach\s+)?(\p{L}{4,})(?=\s*(?:,|$))/iu.exec(txt(w.gesagt)), x = m && m[2]; return x && !(w.personen || []).some((n) => klein(n).split(/\s+/u).includes(klein(x))) && !/^(?:\p{L}+tag|mittwoch|morgen|heute|übermorgen|anlegen|erstellen|eintragen|planen|machen|bitte|früh|abends?|hause|kombi|kastenwagen|kleinwagen|fahrer|fahrerin|mitfahrer|treffpunkt|abfahrt)$/iu.test(x) ? `${x[0].toUpperCase()}${x.slice(1)}` : ""; };
function fahrtNeu(s, w) {
  const erst = (/:\s*(?:de[rmn]\s+|die\s+)?(\p{L}+)\s+(?:mit|fährt|holt|nimmt)(?!\p{L})/iu.exec(w.s) || [])[1]; if (erst && !(w.personen || []).some((n) => klein(n).split(/\s+/u).includes(klein(erst)))) return s;   // « max mit arvid », und die App kennt keinen Max : der Fahrer bleibt offen, nie rückt Arvid nach
  const l = gesagte(w), fahrer = (/Fahrer(?:in)?\s+(\p{Lu}[\p{L}-]+(?:\s+\p{Lu}[\p{L}-]+)?)/u.exec(s) || /\bfür\s+(\p{Lu}[\p{L}-]+\s+\p{Lu}[\p{L}-]+)/u.exec(s) || [])[1] || "", vorn = l.find((n) => klein(n) === klein(fahrer)) || amSteuer(w, l), mit = l.filter((n) => n !== vorn && !da(s, n));
  const fremd = !w.ort && !/\snach\s/u.test(s) ? fremderOrt(w) : ""; let t = fremd ? s.replace(/^(Leg (?:eine|die) (?:neue )?Fahrt)/u, `$1 nach ${fremd}`) : s; if (vorn && !da(t, vorn)) t += `, Fahrer ${vorn}`; if (mit.length) t += `, Mitfahrer ${reihe(mit)}`;
  if (w.wagen && !w.wagen2 && !da(t, w.wagen)) t += `, Auto ${w.wagen}`; if (w.uhr && !/\d{1,2}:\d{2}/u.test(t)) t += `, Abfahrt ${w.uhr} Uhr`; return t;
}
const an = (s, wort) => `${s.replace(/[\s.!]+$/u, "")} ${wort}`;
/** Das genannte Haus steht im Satz der Karte ; ist nur der Ort oder der Bewohner genannt, steht er da, und die Karte findet das Haus. */
function mitHaus(id, s, w) {
  const h = w.h || "", wo = h || (w.ort && !ortDa(s, w.ort) && id !== "uk_buchen" ? `in ${w.ort}` : "") || (/^(?:uk_klaerung|uk_miete)$/u.test(id) && w.wer && !da(s, w.wer) ? `von ${w.wer}` : ""); if (!wo || da(s, wo)) return s;
  if (id === "uk_storno" && !w.wer) return s;   // ohne Person nimmt diese Karte nur ihren eigenen kurzen Satz und fragt
  if (id === "uk_umzug") return w.ziel2 && !da(s, w.ziel2) ? s.replace(/in eine andere Unterkunft(?= |$)/u, `in ${w.ziel2}`) : s;
  if (id === "uk_auszug" && /\sein[.!]*$/u.test(s)) return s.replace(/\sein[.!]*$/u, h ? ` aus ${h} ein` : " ein"); if (id === "uk_einzug") return h ? s.replace(/(\sEinzug von .+?)(?=\s+(?:auf|vom)\s)/u, `$1 in ${h}`) : s;
  if (id === "uk_bett" && h) return an(s, `in ${h}`); if (/^(?:uk_buchen|uk_neu|uk_adresse|uk_bett|uk_verlaengern|uk_noch_da)$/u.test(id) && !h) return s;
  return HAUS.test(s) ? s.replace(HAUS, (x) => `${x.replace(/^eine[rnm]?/u, "die")} ${wo}`) : s;
}
/** « die Abfahrt », « die Fahrt » : von welchem Auto, wenn es genannt ist. */
const mitAuto = (s, w) => (w.wagen && !w.wagen2 && !da(s, w.wagen) && !gesagte(w).some((n) => da(s, n)) ? s.replace(/(Abfahrt|Treffpunkt|Fahrgemeinschaft|Fahrt|Mitfahrern|Auto)(?!\p{L})/u, (x) => `${x} im ${w.wagen}`) : s);
const ABGELOEST = /(?:^|[^\p{L}])(?:getrunken|führerschein|lappen|müde|krank|ruht|ausgeruht|fällt\s+aus|ausgefallen|verschlafen|nicht|statt|raus)(?!\p{L})/iu;
/** Wer abgelöst wird, sagt, um welches Auto es geht. « Arvid ist als Fahrer drin, dabei sollte Enno ran » : Enno fährt, nicht Arvid. */
function fahrerStatt(s, w) {
  if (/\sstatt\s/u.test(s) || (w.personen || []).length !== 2) return s; const neu = w.personen.find((n) => da(s, n)), alt = w.personen.find((n) => n !== neu); if (!neu) return s;
  if (new RegExp(`${fest(vorname(neu))}(?:\\s+\\p{Lu}\\p{L}+)?\\s+(?:ist|steht)\\s+(?:noch\\s+)?(?:als\\s+fahrer(?:in)?\\s+)?(?:drin|eingetragen|als\\s+fahrer).*(?:sollte?|muss|gehört)\\s.*${fest(vorname(alt))}|${fest(vorname(neu))}(?:\\s+\\p{Lu}\\p{L}+)?\\s+(?:ist|steht)\\s.*fahrer.*(?:sollte?|muss)\\s+(?:doch\\s+)?${fest(vorname(alt))}`, "iu").test(w.s)) return an(s.replace(neu, alt), `statt ${neu}`);
  return verneint(w, alt) || (ABGELOEST.test(w.s) && !/tausch|daneben|sitzt/iu.test(w.s)) ? an(s, `statt ${alt}`) : s;
}
/** « Kombi 3 statt Bus 6 », « Bus 6 ist kaputt, nehmt den Kombi 3 » : das alte Auto sagt, welche Fahrt gemeint ist, wenn weder Person noch Baustelle genannt sind. */
const KAPUTT = "(?:ist|is|steht|sind)\\s+(?:(?:noch|gerade|grad|heute|morgen)\\s+)*(?:in\\s+(?:der\\s+)?werkstatt|kaputt|kapott|defekt|platt|gesperrt)";
function wagenStatt(s, w) {
  // A4 26.12 : « nehmt den kasten, bus 6 ist in der werkstatt » : der kaputte Wagen ist nie der neue
  { const neu = (/ bekommt (?:den|das|die) ((?:Bus|Kombi|Kastenwagen|Kleinwagen) \d+)/u.exec(s) || [])[1]; if (neu && new RegExp(`${fest(neu)}\\s+${KAPUTT}`, "iu").test(w.s)) { const anderer = [w.wagen, w.wagen2].find((x) => x && x !== neu); return anderer ? an(s.replace(neu, anderer), `statt ${neu}`) : `Wechsel das Auto der ${s.replace(/^Die\s+/u, "").replace(/ bekommt .*$/u, "")}`; } }
  if (/\sstatt\s/u.test(s) || !w.wagen2 || (w.personen || []).some((n) => da(s, n)) || (w.ort && da(s, w.ort))) return s; const alt = [w.wagen, w.wagen2].filter((x) => !da(s, x)); return alt.length === 1 ? an(s, `statt ${alt[0]}`) : s;
}
/** « start auf 6 30 » ist halb sieben, nicht sechs. */
function angabe(s, w) { const t = mitAuto(s, w); return w.uhr && /\d{1,2}:\d{2}/u.test(t) && w.getrennt ? t.replace(/\d{1,2}:\d{2}/u, w.uhr) : t; }
const REGEL = {
  uk_neu: (s, w) => hausNeu(s, w), auftrag_projekt_frage: auftragOrt, auftrag_projekt: auftragOrt, nachtrag: (s, w) => nachtragOrt(s, w), fg_neu: fahrtNeu, fg_fahrer: fahrerStatt, fg_wagen: wagenStatt, fg_angaben: angabe,
  fg_adresse: (s, w) => { const l = gesagte(w).filter((n) => !da(s, n)); if (!/den Fahrern/u.test(s)) return s; return l.length === 1 ? s.replace("den Fahrern", `dem Fahrer ${l[0]}`) : w.wagen && !w.wagen2 ? s.replace("den Fahrern", `dem Fahrer von ${w.wagen}`) : s; },
  uk_buchen: (s, w) => { const l = gesagte(w); let t = s; if (l.length && /^Buche eine Unterkunft(?= |$)(?! für)/u.test(t)) t = t.replace("Buche eine Unterkunft", `Buche eine Unterkunft für ${reihe(l)}`); return w.h && !da(t, w.h) ? an(t, `in ${w.h}`) : !w.h && w.ort && !w.ort2 && !ortDa(t, w.ort) ? an(t, `in ${w.ort}`) : t; },
  variante: (s, w) => (w.ort && !ortDa(s, w.ort) ? s.replace(/^(Speicher diese Variante)(?=:|$|,)/u, `$1 für ${w.ort}`) : s), var_annehmen: (s, w) => (w.ort && !ortDa(s, w.ort) ? s.replace(/^Nimm die Variante an/u, `Nimm die Variante für ${w.ort} an`) : s),
  // « Hanau fertig, Projekt zu » hieß « Schließ das Projekt Zu ab » : das Wort hinter « Projekt » ist kein Name
  projektab: (s0, w) => { const a = (/(?:^|[^\p{L}])A-?(\d{3,6})(?!\d)/iu.exec(w.s) || [])[1], s = a && !new RegExp(`(?:^|[^\\p{L}])P-?${a}`, "iu").test(w.s) ? s0.replace(`P-${a}`, `A-${a}`) : s0; return (w.ort && !ortDa(s, w.ort) && /^Schließ das Projekt (?:Kann|Dicht|Zu|Z|Fertig|Ist|Wird|Abgeschlossen|Beendet)? ?ab/u.test(s) ? `Schließ die Baustelle ${w.ort} ab` : s); },
};
/** Ein neues Projekt : wie genannt, mit Nummer und Auftrag. Steht der Satz schon so da, wie die Karte ihn liest, bleibt er (« Kunde Probe Gleis AG, Nummer P-77 »). */
function projektNeu(s, w) {
  const roh = txt(w.gesagt).replace(/[\s.!]+$/u, ""); if (/^(?:bitte\s+)?(?:erstell|leg)\p{L}*\s+ein\s+(?:neues\s+)?projekt(?:\s+an)?:\s+\S/iu.test(roh)) return roh;
  const heisst = (/(?:^|[\s,])name\s*:?\s+(\p{Lu}[^,.;]{2,50})/iu.exec(roh) || [])[1], name = (/:\s+([^,]+)/u.exec(s) || [])[1] || ""; let t = heisst && !da(s, heisst) ? `Lege ein Projekt an: ${txt(heisst)}` : s;
  const voll = name && !heisst ? (new RegExp(`${fest(name)}((?:\\s+\\p{Lu}[\\p{L}\\d-]+)+)`, "u").exec(roh) || [])[1] : ""; if (voll) t = t.replace(name, `${name}${voll}`);
  const a = (/(?:^|[^\p{L}])(A-\d{3,6})(?!\d)/u.exec(roh) || [])[1], p = (/(?:^|[^\p{L}])(P-\d{2,6})(?!\d)/u.exec(roh) || [])[1]; if (a && !da(t, a) && /:\s/u.test(t)) t += `, A-Nummer ${a}`; if (p && !da(t, p) && /:\s/u.test(t)) t += `, Nummer ${p}`; return t;
}
REGEL.projektneu = projektNeu;
for (const id of ["fg_aufloesen", "fg_voll", "fg_gefahren", "fg_spaet", "fg_verspaetung", "fg_stopp"]) REGEL[id] = mitAuto;
/** Welche Karte dieser Satz öffnet, an seinem Anfang erkannt : die Sätze der anderen Leser gehen denselben Weg. */
const KARTE = [["uk_neu", /^Lege? (?:eine neue|die) Unterkunft .*?an(?::|[.\s]*$)/u], ["auftrag_projekt_frage", /^Ordne einen Auftrag /u], ["nachtrag", /^Erfasse einen Nachtrag:/u], ["fg_neu", /^Leg (?:eine|die) (?:neue )?Fahrt/u], ["fg_adresse", /^Schick (?:de[mn]) Fahrern? .*Adresse/u], ["uk_buchen", /^Buche (?:eine Unterkunft|\p{Lu}.* in )/u], ["uk_klaerung", /^Die Mietzahlung /u], ["uk_miete_neu", /^Die Miete der Unterkunft ist jetzt/u], ["uk_miete", /^Trag die Miete /u], ["fg_angaben", /^Setz (?:die Abfahrt|den Treffpunkt)(?!.*\sfür alle)/u], ["fg_fahrer", /^Mach .+ zum Fahrer/u], ["variante", /^Speicher diese Variante/u], ["var_annehmen", /^Nimm die Variante/u],
  ["fg_aufloesen", /^(?:Löse die Fahrgemeinschaft|Sag die Fahrt)/u], ["fg_verspaetung", /^Die Fahrt .*später/u], ["fg_spaet", /^Verspätung melden/u], ["fg_gefahren", /^Die Fahrt .*gefahren/u], ["fg_wagen", /^Die Fahrt .*bekommt /u], ["fg_stopp", /^Sag den Mitfahrern/u], ["projektab", /^Schließ das Projekt (?:Kann|Dicht|Zu|Z|Fertig|Ist|Wird) ab/u], ["projektab", /^Schließ das Projekt P-/u], ["projektneu", /^(?:Leg|Erstell)\p{L}* ein (?:neues )?Projekt/u], ["uk_vertrag_bis", /^Verlängere den Vertrag/u], ["uk_vertrag_ende", /^Kündige den Vertrag/u], ["uk_auszug", /^Trag den Auszug|^Beende die Unterkunft/u], ["uk_storno", /^Storniere (?:eine|die) Unterkunft/u], ["uk_verlaengern", /^Verlängere die Unterkunft/u], ["uk_noch_da", /ist noch in der Unterkunft/u], ["uk_einzug", /^Verschieb den Einzug/u], ["uk_umzug", /^Zieh .* in eine andere Unterkunft/u], ["uk_bett", /^Gib .*anderes Zimmer/u], ["uk_problem_ok", /in der Unterkunft ist wieder/u], ["uk_notiz", /^Notier bei der Unterkunft/u], ["uk_bewohner", /^Schreib den Bewohnern in der Unterkunft/u]];
const TAGLOS = /^(?:fg_neu|fg_wagen|fg_angaben|fg_spaet|fg_verspaetung|fg_stopp|fg_fahrer|fg_aufloesen|uk_umzug|uk_auszug)$/u, HAT_TAG = /\d{2}\.\d{2}\.|(?:^|\s)(?:heute|morgen|übermorgen|\p{L}+tag|mittwoch|woche)(?!\p{L})/iu;
/** Der Ort der neuen Unterkunft : ohne Namen steht er in der Frage, mit Namen ist er die Baustelle. */
const hausNeu = (s, w) => (!w.ort || ortDa(s, w.ort) ? s : /eine neue Unterkunft an[.\s]*$/u.test(s) ? s.replace(/ an[.\s]*$/u, ` in ${w.ort} an`) : `${s.replace(/[\s.]+$/u, "")}${s.includes(":") ? "," : ":"} ${w.ort}`);
/** « der Auftrag aus Testdorf » ist die Herkunft, « bei Testdorf mitlaufen », « in Projekt Testdorf » das Ziel. */
function auftragOrt(s, w) {
  if (!w.ort || ortDa(s, w.ort) || !/^Ordne einen Auftrag /u.test(s)) return s; const kern = fest(klein(w.ort).split(/\s+/u)[0]);
  return new RegExp(`(?:projekt|vorhaben|baustelle|bei|unter)\\s+(?:das\\s+)?${kern}`, "iu").test(w.s) ? (/ dem Projekt /u.test(s) ? s : s.replace(/ zu[.\s]*$/u, ` dem Projekt ${w.ort} zu`)) : s.replace("einen Auftrag", `einen Auftrag aus ${w.ort}`);
}
const nachtragOrt = (s, w) => (w.ort && !ortDa(s, w.ort) ? s.replace(/^Erfasse einen Nachtrag:/u, `Erfasse einen Nachtrag für ${w.ort}:`) : s);
const GETRENNT = /(^|\s)(auf|um|ab|start|abfahrt)\s+(\d{1,2})\s+([0-5]\d)(?![\d.:]|\s*(?:min|euro|€|personen|leute|km))/iu;
const KURZ = { mo: "Montag", di: "Dienstag", mi: "Mittwoch", do: "Donnerstag", fr: "Freitag", sa: "Samstag" };
/** « fahrt do anderes auto », « di 5:30 », « mi früh », « fr abfahrt » : ein Tag, wenn eine Fahrt oder eine Uhrzeit daneben steht. « i ko mi net », « der is no do » bleiben, was sie sind. */
const kurzTag = (s) => s.replace(/(^|\s)(fahrt|tour|start|abfahrt|treffpunkt|fahrer|für|am|ab)\s+(mo|di|mi|do|fr|sa)(?=\s|$|[,.])/gu, (_, v, p, t) => `${v}${p} ${KURZ[t]}`).replace(/(^|\s)(mo|di|mi|do|fr|sa)(?=\s+(?:früh|abend|ändern|anders|\d{1,2}[:.]\d{2}|abfahrt|fahrt|tour)(?!\p{L}))/gu, (_, v, t) => `${v}${KURZ[t]}`);
/** Das Haus zählt nur, wenn es gesagt ist : « Max Muster » und « Herr Muster » sind nicht das Haus Muster, « eine Wohnung für vier Mann » ist nicht die Wohnung Modell. « Die Pension » ohne Namen gilt, wenn es nur eine gibt. */
function hausGenannt(w) {
  if (/\s(?:adresse|anschrift|rechnung|miete|vertrag|zimmer|bett|schlüssel|buchen|buchung)$/iu.test(w.h) || (w.orte || []).some((o) => klein(w.h).split(/\s+/u)[1] === klein(o).split(/\s+/u)[0])) return false; let rest = ` ${klein(w.s).replace(/[^\p{L}\d]+/gu, " ")} `; if (rest.includes(` ${klein(w.h)} `)) return true; for (const n of w.personen || []) rest = rest.replaceAll(` ${klein(n).replace(/[^\p{L}\d]+/gu, " ")} `, " "); rest = rest.replace(/ (?:herrn?|frau|bahnhof|firma|kunde) \p{L}+/gu, " ");
  const [art, ...eigen] = klein(w.h).split(/\s+/u); return eigen.some((x) => x.length > 3 && rest.includes(` ${x} `)) || (/^(?:pension|hotel|gasthof)$/u.test(art) && new RegExp(` (?:die|der|in|bei|aus|zur|von) ${art} `, "u").test(rest));
}
/** Alles, was in dem gesagten Satz steht. « di 5:30 », « 6 30 », nur der Nachname : gelesen wie überall in Unterkunft und Fahrten. */
export function werteVon(roh, { welt = null, jetzt = new Date() } = {}) { const q = kurzTag(tage(hausDeutsch(roh, welt))), g = GETRENNT.test(q); return { ...dazuHaus(werteImSatz(q.replace(GETRENNT, "$1$2 $3:$4 Uhr"), { welt, jetzt }), welt), getrennt: g, gesagt: txt(roh) }; }
/** Der Satz der Karte `ids`, mit allem, was gesagt wurde ; ohne Regel oder ohne Verlust derselbe Satz. */
export function nichtsVerloren(ids, satz, roh, o = {}) {
  const id = txt(ids).split("|")[0]; if (!satz || typeof satz !== "string" || !id) return satz;
  try {
    const w = werteVon(roh, o); if (w.h && !hausGenannt(w)) w.h = "";
    let t = REGEL[id] ? REGEL[id](satz, w) || satz : satz; if (/^uk_/u.test(id)) t = mitHaus(id, t, w); if (w.h && !da(t, w.h)) { const [art, ...rest] = w.h.split(" "); t = t.replace(new RegExp(`${fest(art)} \\p{Lu}[\\p{L}-]+ ${fest(rest.join(" "))}(?!\\p{L})`, "u"), w.h); }
    if (TAGLOS.test(id) && w.tag && (w.tageListe || []).length === 1 && !HAT_TAG.test(t)) t = id === "uk_auszug" ? t : id === "fg_fahrer" ? t.replace(/ zum Fahrer/u, ` ${w.am || w.ab} zum Fahrer`) : id === "uk_umzug" ? t.replace(/ in (?=eine |\p{Lu}|die )/u, ` ${w.am || w.ab} in `) : id === "fg_neu" ? `${t}, am ${w.tag}` : /^fg_(?:angaben|wagen)$/u.test(id) ? an(t, w.ab || w.am) : t;
    return t.replace(/\s+/gu, " ").trim();
  } catch { return satz; }
}
/** Dasselbe für einen Satz, dessen Karte niemand nennt (klartext1225.js). */
export function allesGesagt(satz, roh, o = {}) {
  const drole = o.kontext && o.kontext.drole; if (typeof satz !== "string" || !(hausProfil(drole) || ["chefin", "master"].includes(drole)) || satz.startsWith("⇢")) return satz;
  const k = KARTE.find(([, re]) => re.test(satz)); return k ? nichtsVerloren(k[0], satz, roh, o) : satz;
}
