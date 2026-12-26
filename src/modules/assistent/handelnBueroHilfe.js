// ============================================================
//  JOSAN HANDELN (S2-HANDELN, 23.12.2026) — LES OUTILS COMMUNS DES GESTES DU BUREAU : lire un jour, une période, un service, un nom ; dire
//  qui reçoit quoi. Rien n'est écrit ici. Les gestes : handelnBuero.js et handelnBueroMehr.js.
// ============================================================
import { wocheFinden, leuteVon } from "./handelnEmpfaenger.js"; import { laufIdNeu } from "./handelnKonto.js";
import { darfSchreiben } from "../../lib/roles.js"; import { merk, wort } from "../../lib/assistent/lauf1226.js";
import { zeitpunkt } from "../../lib/assistent/wacheSatz.js";
import { isoWeek, dayDate, berlinTag, berlinTagPlus } from "../../lib/dates.js";

export const txt = wort((v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim());
export const klein = wort((v) => txt(v).toLowerCase());
export const nurZeichen = (v) => klein(v).replace(/[^a-z0-9äöü]+/g, "");
/** Une carte, un geste : le double envoi de la même carte est reconnu par la porte. */
/** Die Nummer des Vorgangs (« josan-1798…-9rq2 ») ist gewürfelt : ihre Ziffern sagen nichts über die Karte (MA-1 26.12). */
export const RUF = /^josan-\d{10,}-[a-z\d]+$/u;
export const rufNeu = () => `josan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
export const VERLAUF = "Den Vorgang im Verlauf eintragen";
export const homonym = (l) => `Mehrere Personen heißen so: ${l.join(", ")}. Bitte Vor- und Nachnamen nennen.`;
export const ICH = /^(?:bitte\s+)?(?:erinner\S*|sag\S*|frag\S*)\s+(?:mich|mir)\b/iu;
export const NICHT_GELESEN = "Das ist gerade nicht gelesen. Es wird nichts gesendet.";
export const nein = (code, text) => ({ ok: false, refus: { code, text } });
export const RUECKNAHME = "Über Wily zurückgenommen";
/** L'écran le permet aussi : le même droit d'écriture que ses boutons (la porte et le serveur jugent encore après). */
export const darf = (bereiche, kontext) => (bereiche || []).some((b) => { try { return darfSchreiben(b, kontext.drole, kontext.schreibRechte || undefined); } catch { return false; } });

// ---- les petits lecteurs de phrase ------------------------------------------
export const ABTEILUNG = Object.freeze([
  ["lohn", /\blohn(?:buchhaltung|büro|abteilung)?\b/iu], ["verwaltung", /\bverwaltung\b/iu], ["einsatzleiter", /\beinsatzleit(?:ung|er)\b|\bdispo(?:sition)?\b/iu], ["fuhrpark", /\bfuhrpark(?:abteilung)?\b/iu],
  ["kraftstoff", /\bkraftstoff(?:abteilung)?\b|\btankstelle\b/iu], ["material", /\bmaterial(?:wirtschaft|abteilung)?\b|\blager\b/iu], ["lnb", /\bln-?management\b|\bln-?abteilung\b/iu], ["projektmanager", /\bprojektmanage(?:r|ment)\b/iu],
  ["unterkunft", /\bunterkunft(?:sabteilung)?\b/iu], ["fahrgemeinschaft", /\bfahrgemeinschaft(?:en)?\b/iu], ["qm", /\bqualitäts?management\b|\bqualitaetsmanagement\b|\bqm\b/iu], ["statistiker", /\bstatistik(?:er)?\b/iu],
  ["teamleiter", /\bteamleit(?:er|ung)\b/iu], ["chefin", /\bgeschäftsführung\b|\bgeschaeftsfuehrung\b|\bchef(?:in)?\b/iu], ["master", /\badministrator(?:in)?\b/iu]]);
/** « Aufgabe an den Fuhrpark: … », « Gib der Verwaltung eine Aufgabe: … » : der Auftrag ist fertig. Was nach dem Doppelpunkt steht, ist der Titel, kein neuer Satz (FONCTIONS-1 25.12. : « Führerschein von … anfordern » wurde sonst zu einer Nachricht an die Person). */
export const FERTIGE_AUFGABE = /^(?:bitte\s+)?(?:(?:weis|gib|erteil|stell|leg)\S*\s(?!mir\b|uns\b)[^:]*\baufgabe\b[^:]*|(?:neue\s+)?aufgabe\s+(?:an|für)\s(?!mich\b|uns\b)[^:]*):\s/iu;
/** Le service nommé, un seul ; deux services dans la tête de phrase : aucun. */
export function abteilungIm(kopf) {
  const l = ABTEILUNG.filter(([, re]) => re.test(kopf)).map(([p]) => p);
  return l.length === 1 ? l[0] : null;
}
/** Das Wort endet dort, wo es endet : « Morgental » ist ein Name, nicht « morgen » (S2 25.12 : eine Schulung bekam so ein falsches Datum) ; « Montagfrüh » bleibt ein Tag. */
export const TAGWORT = "(?:(?:heute|morgen|übermorgen|(?:nächsten?\\s+|kommenden?\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))(?=$|[^\\p{L}]|früh|abend|mittag|vormittag|nachmittag|nacht)|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?)";
const MONATE = ["jan(?:uar)?", "feb(?:ruar)?", "märz|maerz", "apr(?:il)?", "mai", "juni", "juli", "aug(?:ust)?", "sept?(?:ember)?", "okt(?:ober)?", "nov(?:ember)?", "dez(?:ember)?"];
const MIT_MONAT = new RegExp(`\\b(\\d{1,2})\\.\\s*(${MONATE.join("|")})(?![\\p{L}])\\.?(?:\\s+(20\\d{2}))?`, "giu");
/** S1 25.12 : « stell die Abfahrten …, Silvester » bekam den Tag von heute. Der Name des Tages ist sein Datum. */
const FESTTAG = /\b(?:silvester|heiligabend|neujahr)(?![\p{L}-])(?!\s*(?:nacht|abend|party|feier))/giu;
/** « vom 11. bis 15. Januar » → « vom 11.01. bis 15.01. » : les lecteurs ne connaissent que des chiffres. Le texte après « : » reste tel qu'il est dit. */
export function datumZahlen(satz) {
  const s = txt(satz), i = s.search(/:\s/u), kopf = i > 0 ? s.slice(0, i) : s, rest = i > 0 ? s.slice(i) : "";
  const zahl = kopf.replace(/\b(bis\s+(?:zum\s+)?)(?:ende\s+(?:der|dieser)\s+woche|wochenende)(?![\p{L}])/giu, "$1Sonntag").replace(FESTTAG, (w) => (/^s/iu.test(w) ? "31.12." : /^h/iu.test(w) ? "24.12." : "01.01.")).replace(MIT_MONAT, (_, t, m, j) => `${t.padStart(2, "0")}.${String(MONATE.findIndex((x) => new RegExp(`^(?:${x})$`, "iu").test(m)) + 1).padStart(2, "0")}.${j || ""}`);
  return zahl.replace(/(^|[^\d.])(\d{1,2})\.(\s*(?:bis(?:\s+zum)?|und|-|–)\s*\d{1,2}\.(\d{1,2})\.(\d{4})?)/giu, (_, v, t, r, m, j) => `${v}${t.padStart(2, "0")}.${m.padStart(2, "0")}.${j || ""}${r}`) + rest;
}
/** Z0 24.12 — « Weise die Aufgabe „Adresse erfassen“ der Verwaltung zu » : le titre entre guillemets vaut le texte après « : ». Une phrase qui a déjà son « : » reste telle quelle. */
export function mitZitat(satz) {
  const s = txt(satz); if (/:\s/u.test(s)) return s; const m = /[„“"»«‚‘]\s*([^„“”"»«‚‘’]{2,}?)\s*[“”"«»‘’]/u.exec(s); if (!m) return s;
  const kopf = txt(`${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`.replace(/\s+/gu, " ")).replace(/[.!]+$/u, "");
  return `${kopf}: ${txt(m[1])}`;
}
/** Un jour dit, en ISO, jamais passé ; sinon `null`. */
export function tagLesen(wort, jetzt = new Date()) {
  const z = zeitpunkt(`${txt(wort)} um 23:59`, jetzt), iso = z.am ? berlinTag(new Date(z.am)) : null;
  return iso && iso === berlinTag(jetzt) && /(?:^|\s)(?:nächste|kommende)[nrsm]?\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)/iu.test(txt(wort)) ? berlinTagPlus(iso, 7) : iso;   // « nächsten Freitag », gesagt an einem Freitag : nie heute
}
export const kwIm = (s) => { const m = /\bkw\s*(\d{1,2})\b/iu.exec(s); return m ? Number(m[1]) : null; };
export const kwVon = (w) => { const d = dayDate(w && w.monday, 0); return d ? isoWeek(d) : null; };
export const sdVon = (welt) => (welt && welt.data && welt.data.stammdaten) || null;
export const maVon = (welt) => leuteVon(welt);
/** « für Dezember », « im November 2026 » → « 2026-12 » ; sans année, le dernier déjà commencé. Une date (« 15. Dezember ») n'est pas un mois. */
function monatIm(satz, jetzt) {
  const m = new RegExp(`(?:^|\\s)(${MONATE.filter((x) => x !== "mai").join("|")}|mai)(?![\\p{L}])(?:\\s+(20\\d{2}))?`, "iu").exec(datumZahlen(satz)); if (!m) return null; const n = MONATE.findIndex((x) => new RegExp(`^(?:${x})$`, "iu").test(m[1])) + 1, h = berlinTag(jetzt), j = m[2] ? Number(m[2]) : n > Number(h.slice(5, 7)) ? Number(h.slice(0, 4)) - 1 : Number(h.slice(0, 4)); return `${j}-${String(n).padStart(2, "0")}`;
}
/** La KW dite ; le mois dit, jusqu'à aujourd'hui ; sinon cette semaine et la précédente. `null` : la semaine demandée n'est pas dans l'app. */
export function wochenLesen(satz, welt, jetzt) {
  const kw = kwIm(satz); if (kw != null) { const w = wocheFinden(welt, { kw }, jetzt); return w ? [w] : null; }
  const mo = monatIm(satz, jetzt); if (mo) { const bis = berlinTag(jetzt), l = ((welt && welt.data && welt.data.weeks) || []).filter((x) => { const a = x && dayDate(x.monday, 0) && berlinTag(dayDate(x.monday, 0)), z = a && berlinTagPlus(a, 6); return a && a <= bis && (a.slice(0, 7) === mo || z.slice(0, 7) === mo); }); return l.length ? l : null; }
  const l = [wocheFinden(welt, { kw: isoWeek(new Date(jetzt.getTime() - 7 * 864e5)) }, jetzt), wocheFinden(welt, {}, jetzt)].filter(Boolean);
  return l.length ? l : null;
}
/** Ein Wort aus den Daten, wie es in ein Muster darf : « Saarburg) » bricht sonst den ganzen Satz ab (Testumgebung, 25.12.2026). */
export const alsMuster = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
/** Die Wörter eines Namens ohne Klammern und Zeichen am Rand : « Halle (Nord Saarburg) » → Halle, Nord, Saarburg. */
export const namensWorte = (n, trenner = /\s+/u) => String(n).split(trenner).map((x) => x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter(Boolean);
const orteLesen = (weeks) => { const roh = new Set(); for (const w of weeks) for (const b of (w && w.blocks) || []) for (const t of [(b && b.titles) || []].flat()) roh.add(t); return [...new Set([...roh].map(txt).filter(Boolean))].sort((a, b) => b.length - a.length); };   // Z2 26.12 : jeder Name einmal geputzt, nicht jede Zelle
export const orteIm = (welt) => { const weeks = (welt && welt.data && welt.data.weeks) || []; return [...merk("orte", [weeks], () => orteLesen(weeks))]; };
const erstesWort = (x) => klein(x).split(/[\s\-/]+/u)[0] || "";
/** Z0 et S2, 24.12 — les Baustellen dites dans la phrase : le nom entier ; sinon son premier mot (« Musterstadt » pour « Musterstadt Gbf », dès 4 lettres), s'il ne désigne qu'UNE Baustelle du plan. Deux Baustellen du même premier mot : aucune n'est devinée, on demande. */
export function orteImSatz(satz, welt) { return [...merk("orteImSatz", [satz, (welt && welt.data && welt.data.weeks) || null], () => orteImSatzLesen(satz, welt))]; }
const BAHNWORT = /^(?:gleise?|bahnhof|bahnsteig|bahnübergang|strecke|tunnel|brücke|baustelle|werk|halle|depot|hafen|haus|straße|kunde|projekt|nord|süd|ost|west)$/u;
function orteImSatzLesen(satz, welt) {
  const k = klein(satz), alle = orteIm(welt), ganz = alle.filter((x) => k.includes(klein(x))), schon = new Set(ganz.flatMap((x) => klein(x).split(/[^\p{L}\p{N}]+/u)));
  const w = new Set([...k.split(/[^\p{L}\p{N}-]+/u), ...k.split(/[^\p{L}\p{N}]+/u)].filter((x) => x.length >= 4)), kurz = alle.filter((x) => { const erst = erstesWort(x); return erst.length >= 4 && w.has(erst) && !schon.has(erst); });
  const eigen = ganz.length + kurz.length > 1 ? kurz.filter((x) => !BAHNWORT.test(erstesWort(x))) : kurz;   // « in Bahnhof Muster … am Gleis 2 » : « Gleis » ist dort kein zweiter Ort
  return [...ganz, ...eigen.filter((x) => kurz.filter((y) => erstesWort(y) === erstesWort(x)).length === 1)];   // Z0 26.12 : « dario modellingen, falk beispielhausen » nennt zwei Baustellen ; beide gingen verloren
}
/** Une seule Baustelle, ou null. */
/** S1 26.12 : « Nimm zwei Posten weg in Bahnhof Muster » meint die Baustelle, nicht Max Muster : ein Ort aus mehreren Worten nennt keine Person. */
export const ohneOrte = (satz, welt) => orteImSatz(satz, welt).filter((o) => /\S\s+\S/u.test(o)).reduce((t, o) => { const i = klein(t).indexOf(klein(o)); return i < 0 ? t : `${t.slice(0, i)}§${t.slice(i + o.length)}`; }, txt(satz));
export const ortGenannt = (satz, welt) => orteImSatz(satz, welt)[0] || null;
export const KEIN_NAME = /^(?:kombi|bus|(?:klein|kasten)wagen|transporter|kw|woche|diese\w*|letzte\w*|heute|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|mitarbeiter\w*|person\w*|leuten?|team|kolleg\w*|baustellen?|alle\w*|fahrer\w*|ist|zeiten|kunden?)$/iu;
/** Un nom dit après « von / bei / für » que l'app ne connaît pas. Sans ce mot, la demande partait à tout le monde. */
export function unbekannt(satz, welt) {
  const orte = orteImSatz(satz, welt).map(klein); const teil = orteIm(welt).map(erstesWort).filter((w) => w.length >= 4); const leute = maVon(welt).flatMap((m) => klein(m && m.name).split(/[\s-]+/u));
  for (const m of satz.matchAll(/(?:^|\s)(?:von|bei|für)\s+(?:(?:der|dem|den|die)\s+)?(?:(?:Baustelle|Herrn?|Frau)\s+)?(\p{Lu}[\p{L}'’]+)/gu)) { const w = klein(m[1]); if (!KEIN_NAME.test(w) && !leute.includes(w) && !orte.some((x) => x.includes(w)) && !teil.includes(w)) return m[1]; }
  return null;
}
export const unbekanntText = (w) => `Wily findet „${w}“ weder bei den Personen noch auf den Baustellen. Schreib den Namen bitte so wie in der App.`;
export const wochenWort = (l) => [...new Set(l.map((w) => `KW ${kwVon(w)}`))].join(", ");
/** Une panne : relire tout de suite ce qui est tombé, une fois. `keys` : ces magasins ; sans eux, tout ce qui est tombé, semaines du plan comprises. */
export async function neuLesen(keys = null) {
  try { const [{ leseFehlerErneut }, { planNeuLesen, wochenUngelesen }] = await Promise.all([import("../../lib/leseFehler.js"), import("../../lib/planUngelesen.js")]); await leseFehlerErneut(keys); if (!keys && wochenUngelesen().length) await planNeuLesen(); } catch { /* la seconde lecture dira la vérité */ }
}
/** `leer` : ce que vaut un magasin LU qui n'a encore rien (jamais une panne). */
export async function stand(schluessel, leer = null) {
  const { sGetStand } = await import("../../lib/storage.js");
  let x = await sGetStand(schluessel, leer); if (x && x.gefallen) { await neuLesen([schluessel]); x = await sGetStand(schluessel, leer); }   // ordre du Chef, 24.12 : une seconde lecture toute seule, avant de dire « nicht gelesen »
  return x && !x.gefallen && x.wert && typeof x.wert === "object" ? x.wert : null;
}

export const PERIODE = new RegExp(`\\bvo[nm]\\s+(${TAGWORT})\\s+bis\\s+(?:zum\\s+)?(${TAGWORT})`, "iu");
export const EIN_TAG = new RegExp(`\\b(?:am\\s+|für\\s+)?(${TAGWORT})`, "iu");
/** La période dite : un jour, « von … bis … », une KW, « nächste Woche ». Toujours bornée : le conducteur courant ne change pas. */
export function periodeLesen(satz, jetzt = new Date()) {
  const p = PERIODE.exec(satz); if (p) { const von = tagLesen(p[1], jetzt); let bis = tagLesen(p[2], jetzt); if (von && bis && bis < von && !/\d/.test(p[2])) bis = berlinTagPlus(bis, 7); return von && bis && bis >= von ? { von, bis } : null; }
  const heute = berlinTag(jetzt); const kw = kwIm(satz); const naechste = /\bnächste[rn]?\s+woche\b/iu.test(satz);
  if (kw != null || naechste || /\bdiese[rn]?\s+woche\b/iu.test(satz)) {
    let mo = heute; while (mo && new Date(`${mo}T12:00:00Z`).getUTCDay() !== 1) mo = berlinTagPlus(mo, -1);
    if (naechste) mo = berlinTagPlus(mo, 7); if (kw != null) { let n = 0; while (isoWeek(new Date(`${mo}T12:00:00Z`)) !== kw && n < 53) { mo = berlinTagPlus(mo, 7); n += 1; } if (n >= 53) return null; }
    return { von: mo < heute ? heute : mo, bis: berlinTagPlus(mo, 6) };
  }
  const e = EIN_TAG.exec(satz); const t = e ? tagLesen(e[1], jetzt) : null; return t ? { von: t, bis: t } : null;
}

// ---- des nouvelles, une par personne (la cloche ; le retour propose une seconde nouvelle) ----
/** leute : [{ maId, name, text }]. Sans adresse sûre : nommé, et rien ne lui part. */
export function nachrichten(leute, { kontext, welt, erinnern = false, zeilen, mitText = true }) {
  const wer = txt(kontext.person && kontext.person.name); const titel = erinnern ? "Erinnerung" : wer ? `Nachricht von ${wer}` : "Nachricht"; const da = new Map(); const ohne = []; const lauf = laufIdNeu();   // la clé de la cloche : ce brouillon et cette personne ; un second envoi du même brouillon ne sonne pas deux fois
  for (const p of leute) {
    const gleich = maVon(welt).filter((m) => m && klein(m.name) === klein(p.name)); const id = txt(p.maId) || (gleich.length === 1 ? txt(gleich[0].id) : "");
    if (!id) { if (!ohne.includes(p.name)) ohne.push(p.name || "ohne Namen"); } else if (!da.has(id)) da.set(id, { ...p, id });
  }
  const ziel = [...da.values()]; const offen = ohne.length ? [`Bekommt nichts, weil keine eindeutige Person gefunden ist: ${ohne.join(", ")}`] : [];
  if (!ziel.length) return { halt: "Empfänger unbekannt: niemand bekäme die Nachricht.", zeilen, offen };
  return { offen, zeilen: [...zeilen, ...(mitText ? [[ziel.length === 1 ? "An" : `An (${ziel.length})`, ziel.map((p) => p.name).join(", ")], ["Text", ziel[0].text]] : ziel.map((p) => [p.name, p.text]))],
    schritte: ziel.map((p) => ({ porte: "sende", args: { id: `josan-nachricht:${lauf}:${p.id}`, an: `ma:${p.id}`, anName: p.name, typ: erinnern ? "erinnerung" : "mitteilung", titel, text: p.text, betreff: p.text }, text: `Senden an ${p.name}` })) };
}

/** Der Punkt am Satzende geht weg, der eines Datums bleibt : « … am 28.12. » */
export const ohneEndpunkt = (s) => { const t = txt(s).replace(/[\s!]+$/u, ""); return /(?:^|\D)\d{1,2}\.\d{1,2}\.$/u.test(t) ? t : t.replace(/[\s.!]+$/u, ""); };
/** Was erst nach dem « Ja » gewählt wird (Foto, Datei). */
export const GLEICH_WAHL = "wählst du gleich aus";
