// ============================================================
//  JOSAN · CHAQUE QUESTION DU CATALOGUE A SA RÉPONSE (S1-FRAGEN, 23.12.2026 ; V5 §4.2 et §6). Clé josan:zwilling_eins_1223, AUS : jamais appelé.
//  fragenStellen(text, kontext, welt) → null (ce n'est pas une question du catalogue : le Faktenraum d'hier répond) ou un `ergebnis` au format de frageStellen :
//   · le DROIT est celui de la ligne du catalogue (son `ansicht`), lu dans le menu vivant du profil : rien n'est élargi ;
//   · les sources manquantes sont nommées dans `laedt` ; l'hôte les lit, puis repose la même question ;
//   · une source refusée ou tombée : « nicht gelesen », jamais zéro ;
//   · `verstanden` dit les cases comprises ; `frageStand` porte la question suivante (« und am Samstag? »).
//  welt.fragen = { nom ou « nom|case » : { wert, stand } }, rempli par modules/assistent/wissen/fragenLaden.js. PUR ici.
// ============================================================
import { auftragNr } from "./leser/werWann1226.js"; import { ausgenommen, ohneSie, mitAusnahme } from "./ausgenommen1226.js"; import { nurDas } from "./nurDas1226.js"; import { planFrage } from "../../planFrage1225.js";
import { darfKrankZahl } from "./leser/mehrLohn.js";
import { istKatalogSatz } from "../../katalogWort1225.js";
import { aehnlich, aehnlichSicher, zweiNahe } from "../../aehnlich1225.js";
import { ansichtenVon } from "../../../roles.js"; import { zieleFein } from "./zielFein1226.js";
import { BUERO_PROFILE } from "../szenario.js";
import { readFromKarte } from "../../../schalterKarte.js";
import { berlinTag } from "../../../dates.js";
import { zielFuerId } from "../../../smart/katalogZiel1214.js";
import { SMART_KATALOG } from "../../../smart/katalog.js";
import { FRAGEN_NEU } from "../../../smart/katalogNeu1223.js";
import { erkennen, istAuftrag, waereWenn, naechste, nameFinden, fremdeNummer, teile, flach, FIRMA } from "./erkennen.js";
import { panne } from "../../selbstLesen1224.js"; import { LESER } from "./leser/index.js"; import { berichtZeit, vertretungZeit } from "./leser/leitwerk1225.js"; import { bauZeit } from "./leser/bautagebuch1226.js"; import { woherZeit } from "./leser/lnWoher1226.js"; import { auftragAmEnde, rechtSetzen, themaWaehlen, themenNah, lose, sicher } from "../../themaWahl1224.js"; import { themaSatz } from "../../themenSatz1224.js"; import { freiFinden } from "./leser/frei.js";
import { schreibRollen } from "../../../roles.js"; import { chipFuellen } from "../../chipSatz1225.js"; import { statFrage, statFolge, statSchluessel, brauchtGeld, brauchtStunden } from "./statFrage1224.js"; import { txt, liste, zeitpunkt, sehenKann, zeitraum, plusTage, datum } from "./werkzeug.js";
import { bueroZiel } from "../../bueroVerstehen1224.js"; import { nachfrageFuer } from "./nachfrage1224.js"; import { geldSchluessel, geldUmleiten } from "./geldZeit1224.js"; import { betriebFrage, betriebFolge, betriebSchluessel, betriebStark, BETRIEB_STATT } from "./betriebFrage1225.js"; import { betriebRechte } from "../../../../modules/statistik/betriebLesen1225.js"; import { ausweg } from "./ausweg1224.js"; import { wasJetzt } from "./folgen.js"; import { loesungFuer } from "./loesung1224.js"; import { nurOffene } from "./leser/zahl1224.js"; export { folgeLesen, gemerkt } from "./faden1224.js";
import { fremdeFrage, unbekannteFrage, nichtGefunden, LISTE_FEHLT, namenImSatz, aehnliche, mitName, namensForm } from "./personFrage.js";
import { zwillingDazu } from "../../gesprochenZwilling1224.js"; import { zwillingZeile, ZWILLING_QUELLE } from "./leser/zwilling.js";

/** Une lecture vaut une minute ; après, la question la redemande. */
export const FRISCH_MS = 60000;
export const ALLE_FRAGEN = Object.freeze([...SMART_KATALOG.filter((e) => e.art === "frage"), ...FRAGEN_NEU]);
const KATALOG = new Map(ALLE_FRAGEN.map((e) => [e.id, e]));
/** Les phrases du catalogue, telles que l'écran les envoie (allemand). */
const SAETZE = ALLE_FRAGEN.map((e) => [e.id, e.satz]);

/** « Überstunden Stand jetzt ? » (A6, 26.12) : les heures d'aujourd'hui sont dans le mois en cours, pas dans le dernier mois fini. */
const stundenJetzt = (f) => { const t = `${f.roh || ""} ${f.text || ""}`; return /(?:über|ueber|uber)st|(?:stunden|zeit)konto|\bazk\b|(?:plus|minus)stunden/i.test(t) && /\b(?:jetzt|aktuell\w*|heute|derzeit|momentan|im moment|gerade)\b/i.test(t); };
/** Le mois d'une question de paie : le mois dit ; sinon le dernier mois fini. Et celui d'avant. */
export function lohnGeldMonate(f) {
  const davor = (m) => { const [j, n] = m.split("-").map(Number); return n === 1 ? `${j - 1}-12` : `${j}-${String(n - 1).padStart(2, "0")}`; };
  const mk = f.zeit.genannt ? f.zeit.monat : stundenJetzt(f) ? f.zeit.heute.slice(0, 7) : davor(f.zeit.heute.slice(0, 7)); return { mk, vor: davor(mk) };
}

/** Ab wann die Meldungen « Vor Ort » gelesen werden : der gesagte Tag, der Anfang der gesagten Zeit, sonst der Montag dieser Woche (Z0 25.12 : « diese Woche zu spät » sah nur heute). */
export const checkinSeit = (z) => (!z ? "" : z.genannt === "tag" ? z.tag : z.genannt === "spanne" && z.spanne ? z.spanne.von : z.genannt === "monat" && z.monat ? `${z.monat}-01` : (z.woche && z.woche.montag && (z.genannt === "woche" || z.woche.montag < z.heute) ? z.woche.montag : z.heute));
/** Une source peut dépendre d'une case de la question (le jour, le mois, la Baustelle) : sa clé la porte. */
export function quellenSchluessel(name, f) {
  const z = f && f.zeit;
  if (!z) return name;
  const seit = z.genannt === "tag" ? z.tag : z.genannt === "woche" ? z.woche.montag : "gestern";
  if (name === "verlauf") return `${name}|${!z.genannt && f.verlaufSeit ? f.verlaufSeit : seit}`;
  if (name === "zahlDetail") return f.zahlOffen ? `${name}|offen` : name;   // FONCTIONS-1 24.12 : die offene Zahl hat der Schirm schon gerechnet
  if (name === "lohnGeld" || name === "lohnAzk") return `${name}|${lohnGeldMonate(f).mk}`;
  if (name === "tagesberichte" || name === "vertretungsplan") { const t = name === "vertretungsplan" ? vertretungZeit(f) : berichtZeit(f); return `${name}|${t.von}|${t.bis}`; }
  if (name === "bautagebuch") { const t = bauZeit(f); return `${name}|${t.von}|${t.bis}`; }
  if (name === "betriebZahlen") return `${name}|${betriebSchluessel(f)}`;
  if (name === "statistikZahlen") return `${name}|${statSchluessel(f)}`;
  if (name === "lohnJahr") return `${name}|${txt(f.person)}|${(/\b(20\d\d)\b/.exec(f.text || "") || [])[1] || z.heute.slice(0, 4)}`;
  if (name === "statistikZeit") return `${name}|${geldSchluessel(f)}`;
  if (name === "checkin") return `${name}|${checkinSeit(z)}`;
  if (name === "lnDeckung") { const t = woherZeit(f); return `${name}|${txt(f.baustelle)}|${t.von}|${t.bis}`; }
  if (name === "bauChat") return `${name}|${txt(f.baustelle)}|${seit}`;
  return name;
}

function woerterVon(welt) {
  const weeks = weeksVon(welt) || [], sd = (welt.data && welt.data.stammdaten) || {}, orte = new Set(), kunden = new Map(liste(sd.kunden).map((k) => txt(k && k.name ? k.name : k)).filter(Boolean).map((k) => [k.toLowerCase(), k]));
  for (const w of weeks) for (const b of liste(w && w.blocks)) { for (const t of liste(b.titles)) if (txt(t)) orte.add(txt(t)); for (const d of liste(b.days)) { const k = txt(d.kunde); if (k.length > 2 && !kunden.has(k.toLowerCase())) kunden.set(k.toLowerCase(), k); } }   // S1 24.12 : ein Kunde, der nur im Wochenplan steht, ist auch ein Kunde
  const fr = (n) => { const e = welt.fragen && welt.fragen[n]; return e ? e.wert : null; }, W = welt.wissen || {};   // W : ce que l'hôte a déjà lu à l'ouverture (les noms, avant la première question)
  const fz = fr("fuhrpark") || W.r_fuhrpark, mat = fr("material") || W.r_material, uk = fr("unterkunft") || { liste: W.r_unterkuenfte };
  return {
    baustellen: [...orte], kunden: [...kunden.values()], personen: liste(sd.mitarbeiter).map((m) => txt(m.name)),
    fahrzeugNamen: liste(fz && fz.fahrzeuge).filter((v) => v && !v.deletedAt).map((v) => txt(v.name) || txt(v.kennzeichen)).filter(Boolean),
    fahrzeuge: liste(fz && fz.fahrzeuge).flatMap((v) => [txt(v.kennzeichen), txt(v.name), txt([v.marke, v.modell].filter(Boolean).join(" "))]).filter(Boolean),
    projekte: liste((fr("projekteListe") || {}).projekte).map((p) => txt(p.titel)).filter(Boolean),
    artikel: liste(mat && mat.inventar).map((a) => txt(a.name || a.bezeichnung)), haeuser: liste(uk && uk.liste).map((u) => txt(u.name)),
  };
}
const weeksVon = (welt) => (welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : Array.isArray(welt.maWochen) ? welt.maWochen : null);

const menuVon = (drole) => { try { return ansichtenVon(drole) || []; } catch { return []; } };
export function darfFrage(id, kontext) {
  const L = LESER[id], k = KATALOG.get(id); if (!L || (L.darf && !L.darf(kontext && kontext.drole))) return false;
  if (id.startsWith("ma-")) return !!(kontext && kontext.person && kontext.person.name);
  const menu = menuVon(kontext && kontext.drole), ansicht = L.ansicht || (k && k.ansicht);
  // Chef 24.12., 18:44 (ORDRES-CHEF-1224.md, Rechte 5 bis 8) : `auchFrei` nennt die Profile, denen die zweite Ansicht für GENAU DIESE Frage erlassen ist ; die erste bleibt Pflicht, der Leser hält die Grenze (nur der eigene Bereich).
  if ([].concat(L.ansichtFrei || []).includes(kontext && kontext.drole)) return true;   // `ansichtFrei` : das Profil hat die Ansicht nicht, die Frage ist ihm trotzdem gegeben ; der Leser und der Server halten die Grenze
  return [].concat(ansicht || []).some((a) => menu.includes(a)) && ([].concat(L.auch || []).every((a) => menu.includes(a)) || [].concat(L.auchFrei || []).includes(kontext && kontext.drole));
}
rechtSetzen((id, drole) => (drole ? darfFrage(id, { drole }) : true));
/** La vue qui porte le droit d'une question (le Relais va au profil qui l'a) ; quand il en faut deux, la seconde est la plus étroite. */
export const frageAnsicht = (id) => [].concat((LESER[id] || {}).auch || [])[0] || [].concat((LESER[id] || {}).ansicht || (KATALOG.get(id) || {}).ansicht || [])[0] || null;

/** Ce que la réponse a sous la main pour une source : undefined = pas encore lue, null = pas lisible. */
function quelleLesen(name, f, welt, ms) {
  if (name === "plan") return weeksVon(welt) || null;
  if (name === "stammdaten") return (welt.data && welt.data.stammdaten) || null;
  if (name === "antraege" && Array.isArray(welt.antraege)) return welt.antraege;
  if (name === "file") return welt.file || null;
  const e = welt.fragen && welt.fragen[quellenSchluessel(name, f)];
  if (!e || (e.stand && ms - Date.parse(e.stand) > FRISCH_MS)) return undefined;
  return e.wert === undefined ? null : e.wert;
}

const standVon = ({ id, zeit, person, baustelle, kunde, fahrzeug, artikel, haus, auftrag, kostenart = null, stat = null, betrieb = null, text = "", suite = false, vorText = "" }) => ({ text: suite ? vorText : text, id, zeit, person, baustelle, kunde, fahrzeug, artikel, haus, auftrag, kostenart, ...(stat ? { stat } : {}), ...(betrieb ? { betrieb } : {}) });

/** « Ich bin krank » est un ordre dès que josan.antrag_arten est allumé (il ouvre le formulaire) : la question lui laisse la place, sauf « Wie … ? » et « Wo … ? ». */
const krankAuftrag = (t) => readFromKarte()["josan.antrag_arten"] === "ein" && !/\?|^\s*(wie|wo|comment|how|nasıl|jak|cum)\b/i.test(String(t));

const FUERWORT = /\b(?:hat|ist|verdient|bekommt|arbeitet|wohnt|schläft|fährt|kommt|war|braucht|von|mit) (?:er|sie|ihm|ihr)(?=\s|[?!.,]|$)|\b[Mm]ein(?:e|en|em)? [Kk]olleg/;   // « Sie » avec majuscule n'est personne d'ici
/** Pas de lecture, pas de chiffre : seulement la phrase qui dit de qui Josan ne parle pas. */
const WENIG = /\b(?:kaum|sehr wenig|wenig) (?:gearbeitet|geschafft)\b|\b(?:am|die|den|das|der) (?:wenigsten?|niedrigsten?|geringsten?|kleinsten?|gunstigsten?|billigsten?|seltensten?)\b/;
const VIEL = /\b(?:am|die|den|das|der) (?:meisten?|hochsten?|grossten?|teuersten?|haufigsten?|besten?)\b/;
/** Qui sait ranger dans l'autre sens, ou par date ; les autres le disent, au lieu de rendre l'inverse de ce qui est demandé. */
const KANN_ZEIT = { zuletzt: new Set(["lohn-f23", "lohn-f24", "lohn-f26", "wi-f34", "sys-f4", "lohn-f10", "qm-f14", "qm-f13", "koo-f7", "mat-f12", "fz-f11", "fz-f10", "ln-f8", "fuel-f6", "plan-f11", "pers-f15", "unt-f6", "unt-f18", "unt-f19", "kom-f1", "kom-f2", "kom-f3"]), zuerst: new Set(["fg-f10", "wi-f34", "qm-f14", "koo-f7", "fuel-f6", "plan-f11", "pers-f15", "pers-f1", "fz-f3", "fz-f4", "unt-f7", "unt-f9", "koo-f1", "koo-f3"]) };
const KANN_WENIG = new Set(["lohn-f17", "lohn-f23", "lohn-f24", "lohn-f26", "wi-f34", "wi-f12", "wi-f13", "fg-f8", "plan-f25", "mat-f15", "fz-f15", "fz-f9", "lohn-f19", "wi-f1", "lohn-f14", "plan-f18", "pro-f7", "fuel-f4", "fuel-f6", "koo-f5", "fz-f5", "unt-f10"]);
/** Les noms possibles, à toucher : la même question avec le nom entier. */
const vorschlagNamen = (name, personen, roh) => (name ? aehnliche(name, personen).map((p) => ({ text: p, ersetzen: mitName(roh, teile(name), p) })) : []);
/** « Wer wohnt im Haus Muster? », ein Haus, das es nicht gibt : es wird ein Haus gesucht, keine Person ; die eingetragenen Häuser stehen zum Antippen da, sobald sie gelesen sind. */
const HAUSWORT = /^(haus|pension|hotel|wohnung|ferienwohnung|apartment|appartement|monteurzimmer|unterkunft|gasthof|gästehaus|hostel)\b/i;
const hausAntwort = (name, haeuser, roh) => ({ kopf: `„${name}“: Diese Unterkunft finde ich nicht.${haeuser.length ? " Meinst du eine davon?" : ""}`, zeilen: haeuser.slice(0, 8).map((h) => ({ text: h, ersetzen: mitName(roh, teile(name), h) })) });
const personAntwort = (kopf, zeilen = []) => ({ erkannt: true, spracheDerFrage: "de", frage: "wissen:frage_person", parameter: {}, fehlend: [], praezisierung: null, refus: null, verstanden: [], antwort: { art: "wissen", domain: "frage_person", titel: "Person", quelle: "Stammdaten", gemessen: true, rueckfrage: true, kopf, zeilen } });

/** Was die Statistik besser weiß als der Leser, den ein einzelnes Wort gefunden hat ; ohne Recht oder ohne Leser : immer sie, wenn das Profil ihren Schirm hat. */
const STAT_STATT = /^(?:wi-f(?:1|2|3|5|6|7|8|9|12|13|15|18|31|32|33|35)|plan-f(?:1|3|9|11|12|13|18|21|23|25|26|40)|frei-f\d+|pro-f(?:3|7|11)|lohn-f(?:4|8|9|14)|fuel-f(?:4|6)|fz-f5|unt-f(?:4|10)|mat-f15|sm-f\d+|dok-f\d+|koo-f7)$/;
/** Die Themen von S1 über dieselben Zahlen : sie lesen Rechnungen und Plan, nicht den Schirm der Statistik ; ist jedes Wort verstanden, gilt der Schirm. */
const THEMA_ZAHL = /^wi-f3[123]$/;   // plan-f40 (Stunden und Schichten) bleibt bei S1, außer die Frage braucht den Schirm (stark)
/** « 01.07. bis 30.09.2026 » : ganze Monate heißen für die Statistik « von Juli bis September 2026 » ; andere Tage kann sie nicht zählen, dann gilt der Leser des Plans. null : keine Spanne, "" : nicht ganze Monate. */
const MONATSWORT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export function ganzeMonate(text, heute) {
  const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})?\s*(?:bis(?: zum)?|–|-)\s*(\d{1,2})\.(\d{1,2})\.(\d{4})?/u.exec(String(text)); if (!m) return null;
  const j2 = +(m[6] || m[3] || heute.slice(0, 4)), j1 = +(m[3] || (+m[2] > +m[5] ? j2 - 1 : j2)), ende = new Date(Date.UTC(j2, +m[5], 0)).getUTCDate(), iso = `${j2}-${String(m[5]).padStart(2, "0")}-${String(m[4]).padStart(2, "0")}`;
  if (+m[1] !== 1 || !(+m[4] === ende || iso === heute) || j1 !== j2) return ""; const a = MONATSWORT[+m[2] - 1], b = MONATSWORT[+m[5] - 1]; if (!a || !b) return "";
  return String(text).replace(/(?:\b(?:vom|von|zwischen|im|in der Zeit vom)\s+)?\d{1,2}\.\d{1,2}\.(?:\d{4})?\s*(?:bis(?: zum)?|–|-)\s*\d{1,2}\.\d{1,2}\.(?:\d{4})?/u, a === b ? `im ${a} ${j2}` : +m[2] === 1 && iso === heute ? `im Jahr ${j2}` : `von ${a} bis ${b} ${j2}`);
}
function statistikStatt(f, text0, roh, { namen, woerter, jetzt, alt = null, direkt = false }, kontext) {
  if (/^⇢wi-f1 nebeneinander\b/.test(String(text0))) return null; const monate = ganzeMonate(text0, berlinTag(jetzt)); if (monate === "" && f && darfFrage(f.id, kontext)) return null; const text = monate || text0; if (f && f.person && f.id === "plan-f40" && darfFrage(f.id, kontext) && !/(?:pro|je|nach) monat|monatlich|tabelle|vergleich|prozent/i.test(text)) return null;   // S1 25.12 : die Tage, die der Satz nennt, und eine Person bleiben beim Leser des Plans
  const projektStunden = !!f && f.id === "pro-f20" && /\bstunden\b/i.test(text) && !/budget|soll|reich|übrig|rest/i.test(text), weiter = !!(alt && alt.stat); if (!weiter && f && darfFrage(f.id, kontext) && (istKatalogSatz(roh) || SAETZE.some(([id, t]) => id === f.id && flach(t) === flach(text)))) return null;   // der Satz des Katalogs selbst
  if (f && !STAT_STATT.test(f.id) && !projektStunden && darfFrage(f.id, kontext)) return null; if (!darfFrage("wi-f35", kontext)) return null;
  const nackt = String(text).replace(/^⇢\S+\s*/, "").replace(/[〔〕]/g, " "), g = erkennen(`⇢wi-f35 ${nackt}`, { namen, woerter, jetzt, saetze: SAETZE }); if (!g) return null; g.roh = String(roh).replace(/^⇢wi-f3[56]\s*/u, ""); g.personen = woerter.personen;
  const folge = alt && alt.stat ? statFolge(alt.stat, g, woerter) : null, s = folge || statFrage(g, woerter) || (/^⇢wi-f35 /.test(String(text0)) && nackt !== g.roh ? statFrage(Object.assign(g, { roh: nackt }), woerter) : null); /* S2 26.12 : eine Regel hat den Satz schon klar gesagt */ if (s && !folge && f && f.id === "unt-f10" && !s.je && /unterk|pension|hotel|wohnung|zimmer/iu.test(nackt) && darfFrage(f.id, kontext)) return null;   /* S2 25.12 : das Geld für die Häuser rechnet die Unterkunft selbst, Monat für Monat */ if (!s || (f && darfFrage(f.id, kontext) && !s.stark && ((!THEMA_ZAHL.test(f.id) && !projektStunden) || geldUmleiten(f)))) return null; if (direkt && /\b\d{1,2}\.\s?\d{1,2}\./u.test(nackt) && !s.zeiten.some((p) => p.art === "tag")) return null;   /* ein einzelner Tag ist nicht das Jahr */ if (!f && !s.stark && !direkt) { const id = freiFinden(nackt, g.verstanden.filter((v) => v.feld !== "zeit").flatMap((v) => teile(v.text))); if (id && darfFrage(id, kontext)) return null; } const menu = menuVon(kontext.drole); if ((brauchtGeld(s) && !(menu.includes("rentab") && (!f || /^wi-f3[13]$/.test(f.id) || menu.includes("statkosten")))) || (brauchtStunden(s) && !menu.includes("monat"))) return null; const zeitwort = s.zeiten.map((p) => p.wort).join(" und "); return Object.assign(g, { stat: s, unbekannt: null, offen: null, fahrzeug: null, artikel: null, haus: null, verstanden: [...s.namen.map((n) => ({ feld: n.art === "baustelle" ? "ort" : n.art, wert: n.n, text: n.n })), ...(s.warZeit ? [{ feld: "zeit", wert: zeitwort, text: zeitwort }] : [])], person: (s.namen.find((n) => n.art === "person") || {}).n || null });
}

/** Krankenstand, Unfälle, Fahrzeuge, Zahlungsdauer, Schichtliste (wi-f36) : wenn sonst niemand antwortet oder der Satz mehr will als der andere Leser kann ; der Satz des Katalogs bleibt bei seinem Leser. */
function betriebStatt(f, text, roh, { namen, woerter, jetzt, alt = null }, kontext) {
  if (!darfFrage("wi-f36", kontext) || (f && darfFrage(f.id, kontext) && (!BETRIEB_STATT.test(f.id) || SAETZE.some(([id, t]) => id === f.id && flach(t) === flach(text))))) return null;
  const g = erkennen(`⇢wi-f36 ${String(text).replace(/^⇢\S+\s*/, "").replace(/[〔〕]/g, " ")}`, { namen, woerter, jetzt, saetze: SAETZE }); if (!g) return null; g.roh = String(roh).replace(/^⇢wi-f3[56]\s*/u, ""); g.personen = woerter.personen;
  const folge = alt && alt.betrieb ? betriebFolge(alt.betrieb, g) : null, s = folge || betriebFrage(g, woerter); if (!s || (f && !folge && !betriebStark(s, f) && darfFrage(f.id, kontext))) return null; const R = betriebRechte(kontext.drole); if (f && !R[s.thema] && !darfFrage(f.id, kontext)) return null;   // beide nein : das Nein von gestern
  const zeit = s.zeiten.map((p) => p.wort).join(" und "); return Object.assign(g, { betrieb: s, unbekannt: null, offen: null, artikel: null, haus: null, baustelle: null, person: s.person || null, verstanden: [...(s.person ? [{ feld: "person", wert: s.person, text: s.person }] : []), ...s.namen.map((n) => ({ feld: n.art === "baustelle" ? "ort" : n.art, wert: n.n, text: n.n })), ...(s.warZeit ? [{ feld: "zeit", wert: zeit, text: zeit }] : [])] });
}

/** « Welchen Umsatz haben wir mit <Name>? » */
const UMSATZ_MIT = /^(?:(?:Welchen|Wie viel) Umsatz (?:haben|machen|hatten) wir mit|Wie viel Umsatz (?:macht|bringt)) (?:dem Kunden |der Kunde |der Firma |die Firma )?(?!(?:Woche|Monat|Jahr|Quartal|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Rechnung|Nachtr|Kunde|Auftr|Material|Baustell|Miet|Steuer|Mehrwert|Personal|Projekt|Leistung|Sicherung)\p{L}*)(\p{Lu}[\p{L}\d-]{2,}(?: \p{Lu}[\p{L}\d-]*)*)\?*$/u;
export function fragenStellen(text, kontext = null, welt0 = null, { vorher = null, tages = null, roh = text, anders = false } = {}) {
  if (kontext && kontext.drole && /^⇢koo-f7 #?krankheit\b/u.test(String(text)) && darfKrankZahl(kontext.drole)) return fragenStellen(`⇢pers-f32 ${String(roh || "").replace(/^⇢\S+\s*/u, "")}`, kontext, welt0, { vorher, tages, roh, anders });   // COORD 26.12 : Wily sagt, was der Schirm dieses Profils zeigt ; wer die Krankmeldungen liest, bekommt die Zahl der Tage
  if (/^⇢koo-f7 #?kundenpreis(?![\p{L}\d])/u.test(String(text)) && kontext && kontext.drole && darfFrage("pro-f23", kontext)) return fragenStellen(`⇢pro-f23 ${String(roh || "").replace(/^⇢\S+\s*/u, "")}`, kontext, welt0, { vorher, tages, roh, anders });   // COORD 26.12 : der Preiskatalog steht unter Projekte ; wer ihn sieht, bekommt die Zahl
  const welt = welt0 || {}, ma = !(kontext && kontext.drole), jetzt = welt.jetzt ? new Date(welt.jetzt) : new Date();
  const woerter = woerterVon(welt); if (!ma) text = nurDas(text, () => woerter, jetzt); if (!ma && kontext && !vorher) { const A = /^⇢pers-f14\b/u.test(String(text)) || /(?:darf|dürfen|kann|können|könnte).*\bals\s/iu.test(String(text)) ? null : ausgenommen(text, [...woerter.personen, ...woerter.baustellen, ...woerter.fahrzeugNamen, ...woerter.kunden.map((k) => txt(k && k.name ? k.name : k))], woerter.personen); if (A) {   // Z0 26.12 : « wer arbeitet morgen außer Enno »
    const nackt = A.rest.replace(/^⇢\S+\s*/u, ""), p = planFrage(nackt, { orte: woerter.baustellen, personen: woerter.personen, jetzt }), ziel = !p && /^⇢fz-f20\b/u.test(A.rest) && bueroZiel(nackt, woerter, kontext.drole), r = fragenStellen(p ? `⇢plan-f50 ${nackt}` : ziel || A.rest, { ...kontext, ausgenommen: A.namen }, welt0, { tages, roh: nackt, anders }); if (r) return r; } }
  const klammer = (/〔([^〕]*)〕/.exec(text) || [])[1], namen = [...(klammer ? namenImSatz(`hat ${klammer}`, woerter.personen).flatMap((n) => n.worte) : []), ...namenImSatz(text, woerter.personen).flatMap((n) => n.worte)];
  if (!ma && /^⇢plan-f(?:5\d|6\d|7[0-2])\s/u.test(String(text))) { const g = erkennen("⇢plan-f50", { woerter, jetzt, saetze: SAETZE }); return g ? frageAntworten({ ...g, text, roh, personen: woerter.personen }, kontext, welt, jetzt) : null; }   // Z0 25.12 : die Frage an den Plan, Wort für Wort gelesen (lib/assistent/planFrage1225.js) ; ihr Leser liest den Satz selbst
  let f = erkennen(text, { namen, woerter, jetzt, ma, vorher: vorher || welt.fragenVorher || null, saetze: SAETZE });
  const direkt = !ma && !!f && /^⇢wi-f3[56]\b/u.test(String(text)); if (direkt) f = null;   // S2 25.12 : « ⇢wi-f35 … » nannte den Leser, aber keine Zahl und keine Zeit ; er sagte dann « nicht gelesen »
  const stat = !ma && !(f && f.offen) ? statistikStatt(f, text, roh, { namen, woerter, jetzt, direkt, alt: direkt ? null : vorher || welt.fragenVorher || null }, kontext) : null; if (stat) f = stat; else if (f && f.suite && f.id === "wi-f35") f = erkennen(text, { namen, woerter, jetzt, ma, saetze: SAETZE });   // Z2 24.12 : ein Satz über die Zahlen der Statistik, jedes Wort verstanden
  const betrieb = !ma && !stat && !(f && f.offen) ? betriebStatt(f, text, roh, { namen, woerter, jetzt, alt: vorher || welt.fragenVorher || null }, kontext) : null; if (betrieb) f = betrieb;   // Z2 25.12
  const einTag = direkt && namen.length && /\d{1,2}\.\s?\d{1,2}\./u.test(String(text)); if (direkt && !stat && !betrieb) return anders ? null : einTag ? fragenStellen(String(text).replace(/^⇢\S+/u, "⇢lohn-f24"), kontext, welt0, { vorher, tages, roh }) : fragenStellen(String(text).replace(/^⇢\S+\s*/u, ""), kontext, welt0, { vorher, tages, roh, anders: true });
  const alt = vorher || welt.fragenVorher; if (f && !stat && !betrieb && !ma && alt && f.id === alt.id && !/^\s*(?:und|oder|auch)\b/iu.test(text) && !erkennen(text, { namen, woerter, jetzt, ma, saetze: SAETZE }) && bueroZiel(text, woerter, kontext.drole)) f = null;   // « nummer von joris » nach einer Urlaubsfrage : eine neue Frage, nicht die Fortsetzung
  if (!f && !ma && !freiFinden(text, namen)) { const z = bueroZiel(text, woerter, kontext.drole); if (z) { text = z; f = erkennen(z, { namen, woerter, jetzt, ma, saetze: SAETZE }); } }   // MA-1 24.12 : niemand kennt den Satz ; dann nach Ideen (woerterbuch1224.js#BUERO_WORTE)
  const fremd = !ma && f && f.id !== "koo-f7" ? fremdeNummer(roh || text, woerter.fahrzeuge) : ""; if (fremd && darfFrage(f.id, kontext)) { const art = flach(fremd).split(" ")[0], N = [...new Set(liste(woerter.fahrzeugNamen))], nah = N.filter((n) => flach(n).startsWith(art)), l = nah.length ? nah : N; const r = personAntwort(`„${fremd}“ gibt es im Fuhrpark nicht.${l.length ? " Meinst du eines davon?" : ""}`, l.slice(0, 8).map((n) => ({ text: n, ersetzen: mitName(roh || text, teile(fremd), n) }))); return { ...r, antwort: { ...r.antwort, titel: "Fahrzeug", quelle: "Fuhrpark (Fahrzeuge)" } }; }   // Z1 25.12
  const Lx = f && LESER[f.id]; if (Lx && Lx.ohnePerson) { f.person = null; f.unbekannt = null; if (f.offen && f.offen.feld === "person") f.offen = null; } if (Lx && Lx.mehrere && f.offen && f.offen.feld === "person") { f.mehrere = f.offen.namen; f.offen = null; }   // S1 24.12 : diese Leser filtern mehrere Personen selbst, oder gar keine
  if (Lx && Lx.mehrereOrte && f && f.offen && f.offen.feld === "baustelle") f.offen = null;
  const statt = stat || betrieb || (Lx && Lx.ohnePerson) ? null : ma ? fremdeFrage(text, kontext && kontext.person && kontext.person.name, (f && f.person) || (nameFinden(teile(text), woerter.personen, { teil: false }) || {}).wert, woerter) : ((n) => n && (woerter.personen.length ? nichtGefunden(n) : LISTE_FEHLT(n)))(unbekannteFrage(text, woerter, f && MIT_PERSON.has(f.id) ? f.person : null, !!(f && (f.person || (f.offen && f.offen.feld === "person")))));
  const hausName = !ma && statt && !(Lx && Lx.nenntSelbst) ? unbekannteFrage(text, woerter, f && MIT_PERSON.has(f.id) ? f.person : null, !!(f && (f.person || (f.offen && f.offen.feld === "person")))) : ""; if (hausName && HAUSWORT.test(hausName)) { const h = hausAntwort(hausName, liste(woerter.haeuser).filter(Boolean), roh); return personAntwort(h.kopf, h.zeilen); }
  if (statt && !(Lx && Lx.eigenePerson)) return personAntwort(statt, ma ? [] : vorschlagNamen(unbekannteFrage(text, woerter, f && MIT_PERSON.has(f.id) ? f.person : null, !!(f && (f.person || (f.offen && f.offen.feld === "person")))), woerter.personen, roh));
  if (!ma && woerter.kunden.length && f && f.id === "wi-f8" && !f.baustelle) { const kunde = (UMSATZ_MIT.exec(txt(roh)) || UMSATZ_MIT.exec(txt(text)) || [])[1]; if (kunde && ![...woerter.kunden, ...(woerter.baustellen || [])].some((k) => flach(k).includes(flach(kunde)))) return personAntwort(`„${kunde}“ finde ich nicht. Schreib den Namen bitte so, wie er in der App steht.`); }   // MA-3 25.12 (Z0) : vorher kam der Umsatz aller Baustellen, als wäre es seiner
  if (!ma && !f && woerter.kunden.length && /^(?:wie|welche[rsnm]?|wer|was|wann|wo|gibt|haben|hat|ist|sind|zeig|zeige)\b/i.test(txt(text))) { const firma = (FIRMA.exec(text) || [])[1]; if (firma && !woerter.kunden.some((k) => flach(k).includes(flach(firma)))) return personAntwort(`„${firma}“ finde ich nicht. Schreib den Namen bitte so, wie er in der App steht.`); }   // S1 24.12 : eine Firma, die niemand kennt
  if (f) { const r = flach(roh); f.wenig = WENIG.test(r); f.viel = VIEL.test(r); f.zuletzt = /\bzuletzt\b|\bals letzte(?!\w* (?:jahr|monat|woche|quartal)\b)/.test(r); f.zuerst = /\bzuerst\b|\bals erste|\bam l(?:a|ae|ä)ngsten (?:bei uns|dabei|hier|im betrieb|in der firma)|\bdienst(?:a|ae|ä)ltest/.test(r); f.roh = roh; f.personen = woerter.personen; }
  if (!ma && f && !f.person && !f.offen && !(Lx && Lx.ohnePerson) && EIGENES.test(flach(roh)) && MIT_PERSON.has(f.id === "pers-f6" ? "pers-f33" : f.id)) {   // S1 25.12 : « mein Urlaub » aus dem Büro meint den, der fragt, nie die Liste aller
    const ich = txt(kontext && kontext.person && kontext.person.name), n = ich && woerter.personen.find((p) => flach(p) === flach(ich)); if (n) { f.person = n; f.unbekannt = null; if (f.id === "pers-f6") f.id = "pers-f33"; } else if (ich && woerter.personen.length) return personAntwort("Zu deinem Konto finde ich keine Personalakte. Deshalb kann ich dir deine eigenen Daten nicht zeigen. Frag die Verwaltung.");
  }
  if (!ma && f && f.id !== "koo-f7" && !(Lx && Lx.ohnePerson) && !f.person && !f.offen && FUERWORT.test(roh) && !/^\s*(?:und\s+)?wer\b.+\b(?:u|und)\s+(?:was|wann|wo|wie\w*|warum|womit)\b.+\b(?:er|sie)\b/i.test(roh)) {   // « und was verdient er? » : celui de la question d'avant, jamais tout le monde
    const alt = vorher || welt.fragenVorher; if (alt && alt.person) { f.person = alt.person; f.unbekannt = null; } else if (!alt || !["fahrzeug", "artikel", "kunde", "baustelle", "haus"].some((k) => alt[k])) return personAntwort("Wen meinst du? Schreib bitte den Namen.");
  }
  if (!f || !LESER[f.id]) return null;
  if (f.id === "pro-f1" && f.zeit.genannt && !["auftrag", "baustelle", "kunde", "projekt", "unbekannt"].some((k) => f[k]) && darfFrage("plan-f29", kontext)) f.id = "plan-f29";   // « noch einen Auftrag annehmen » ohne Namen : sind Leute frei ? « Welchen Auftrag meinst du? » half niemandem
  if (!ma && f.id === "pro-f14" && /\b[ap]-?\s?\d{3,6}\b/i.test(roh) && /\blv\b|position/i.test(roh) && darfFrage("pro-f20", kontext)) f.id = "pro-f20";   // S1 25.12 : die Nummer nennt ein Projekt, nie alle
  if (!ma && geldUmleiten(f) && darfFrage("wi-f34", kontext)) f.id = "wi-f34";   // Z2 24.12 : die Woche, der Monat oder der Vergleich, den der Satz nennt, statt der Zahl über Jahre
  if (!ma && !darfFrage(f.id, kontext) && !/^(?:lohn-|pers-(?!f7\b))/.test(f.id)) {   // S1 24.12 : vor dem Nein ein erlaubtes Thema, das dieselbe Frage beantwortet
    const t = anders || /^⇢(?:koo-f22|pers-f15|pers-f1|pers-f4|qm-f10|(?:qm-f15|qm-f23|plan-f49)(?=\s#))\s/u.test(String(text)) ? null : themaWaehlen(roh, { woerter, drole: kontext.drole }), neu = ausweg(f, flach(roh), (id) => darfFrage(id, kontext)) || (t && t.darf && t.id !== f.id && t.alle[0].id !== f.id && (sicher(t) || lose(t)) && !f.person ? t.id : null);
    if (neu && !anders) return fragenStellen(`⇢${neu} ${t && t.id === neu && t.text ? `${t.text} ` : ""}${roh}`, kontext, welt0, { vorher, tages, roh, anders: true });
  }
  if (f.id === "ma-f15" && krankAuftrag(text)) return null;
  const L = LESER[f.id];
  if (L.familie && !L.nurWenn(f)) {   // un jour : la famille « tageslage » du Faktenraum répond, avec le jour compris (aujourd'hui si aucun n'est dit)
    const r = tages ? tages({ id: f.id, datum: f.zeit.tag || f.zeit.heute }) : null;
    return r ? { erkannt: true, spracheDerFrage: "de", fehlend: [], praezisierung: null, refus: null, antwort: null, verstanden: f.verstanden, frageStand: standVon(f), ...r } : null;
  }
  const r = frageAntworten(f, kontext, welt, jetzt), luecke = ma && r && r.antwort ? nachfrageFuer(f.id, r.antwort) : null; return luecke ? { ...r, antwort: { ...r.antwort, nachfrage: luecke, ...(/^Frag(?:en dazu beantwortet| bei der| im (?:Büro|Chat))/u.test(txt(r.antwort.grenze)) ? { grenze: "" } : {}) } } : r;   // MA-1 24.12 : gelesen und leer, Wily bietet an, das Büro zu fragen
}

/** Was einem selbst gehört : nur Persönliches, nie « mein Team », « meine Baustelle », « meine Aufgaben ». */
const EIGENES = /\b(?:mein|meine|meinen|meinem|meiner|mei)(?: \S+)? (?:urlaub\w*|resturlaub\w*|uberstunden|stundenkonto|bett|unterkunft|zimmer|fuhrerschein\w*|krankmeldung\w*|unterweisung\w*|schulung\w*|vertrag|vorschuss\w*|lohnabrechnung\w*)\b|\b(?:urlaub|urlaubstage|resturlaub|uberstunden)(?: \S+)? (?:habe?|hatte) ich\b|\b(?:habe?|hatte) ich(?: \S+){0,2} (?:urlaub|urlaubstage|resturlaub|uberstunden)\b|\b(?:schlafe?|wohne?|penne?) ich\b/;
/** Les guillemets de l'écran sont allemands, quelle que soit la source du texte. */
/** Wer das Register der Abweichungen aus dem Stand der App liest. */
const ABW_LESER = /^(qm-|frei-f4|plan-f31|dok-)/;
const zeichen = (v) => (typeof v === "string" ? v.replace(/« ?([^«»]*?) ?»/g, "„$1“") : v);
const deutsch = (a) => ({ ...a, kopf: zeichen(a.kopf), ...(a.grenze ? { grenze: zeichen(a.grenze) } : {}), ...(Array.isArray(a.zeilen) ? { zeilen: a.zeilen.map((z) => (z && z.text ? { ...z, text: zeichen(z.text) } : z)) } : {}) });

/** Les lecteurs qui filtrent sur la personne dite (le banc person-1224 les relit dans la source) : même quand ils n'ont trouvé personne à filtrer. */
export const MIT_PERSON = new Set("fg-f5 plan-f49 pers-f40 mat-f13 pers-f14 plan-f23 lohn-f4 lohn-f23 lohn-f24 lohn-f25 lohn-f26 lohn-f27 pers-f30 pers-f31 pers-f32 pers-f33 pers-f34 pers-f35 pers-f36 pers-f37 plan-f40 plan-f43 sys-f20 dok-f20 koo-f20 nb-f3 nb-f5 pers-f2 sm-f10 frei-f1 frei-f2 frei-f6 plan-f30 pers-f22 pers-f23 qm-f12 ln-f10 fuel-f8 fuel-f9 fuel-f10 unt-f12 fz-f11 lohn-f21 lohn-f22 pers-f18 pers-f20 pers-f21 plan-f21 plan-f22 plan-f24 pers-f17 lohn-f19 lohn-f20 dok-f3 fg-f1 fg-f2 fg-f8 fz-f4 fz-f6 fz-f7 kom-f2 kom-f3 koo-f3 koo-f5 fuel-f1 fuel-f2 fuel-f3 fuel-f5 fuel-f6 fuel-f7 lohn-f3 lohn-f5 lohn-f7 lohn-f8 lohn-f11 lohn-f12 lohn-f13 lohn-f14 lohn-f15 lohn-f16 lohn-f17 lohn-f18 mat-f4 mat-f5 pers-f1 pers-f3 pers-f5 pers-f6 pers-f8 pers-f11 pers-f12 pers-f15 plan-f1 plan-f3 plan-f4 plan-f5 plan-f8 plan-f9 plan-f11 plan-f12 plan-f13 plan-f14 plan-f15 plan-f16 plan-f17 qm-f2 unt-f1 unt-f3 unt-f4 unt-f5 unt-f6 unt-f19 fg-f10".split(" "));
/** Une personne est dite : la réponse la nomme, ou dit qu'elle vaut pour tous. */
function zurPerson(a, wer, nachPerson) {
  const namen = wer.toLowerCase().split(/[\s,]+/).filter((w) => w.length >= 3), kopf = String(a.kopf || "");
  if (namen.some((w) => kopf.toLowerCase().includes(w))) return a;
  return { ...a, kopf: nachPerson ? `${wer}: ${kopf}` : `Nur für ${wer} kann ich das nicht sagen. Für alle: ${kopf}` };
}

/** « Max Muster und Beispiel Ben » : wer mit « und » oder Komma direkt neben der gelesenen Person steht. Vorher zählte nur der eine, ohne ein Wort. */
function undDazu(f) {
  const s = ` ${flach(f.roh || f.text).replace(/[^\p{L}\d,]+/gu, " ").replace(/,/g, " , ").replace(/\s+/g, " ")} `, t = (n) => flach(n).split(/[^\p{L}\d]+/u).filter(Boolean), alle = liste(f.personen), wie = (n) => { const k = t(n), eigen = k.filter((w) => w.length >= 3 && !alle.some((m) => m !== n && t(m).includes(w))); return [k.join(" "), ...eigen]; };
  const l = [f.person]; for (const n of alle) if (n !== f.person && l.length < 5 && l.some((m) => wie(m).some((a) => wie(n).some((b) => s.includes(` ${a} und ${b} `) || s.includes(` ${b} und ${a} `) || s.includes(` ${a} , ${b} `) || s.includes(` ${b} , ${a} `))))) l.push(n); return l;
}
/** Mehrere Personen, jede selbst genannt : jede bekommt ihre Antwort, statt « Wen meinst du? ». Ein Name, den zwei tragen, bleibt eine Rückfrage. */
function fuerJeden(f, kontext, welt, jetzt) {
  const l = f.offen && f.offen.feld === "person" ? f.offen.namen : f.person && !f.offen ? undDazu(f) : []; if (l.length < 2 || l.length > 4) return null; const wort = (n) => flach(n).split(/[\s-]+/).filter((w) => w.length >= 3), da = new Set(flach(f.roh || f.text).split(/[^\p{L}\d]+/u).flatMap((w) => [w, w.replace(/s$/, "")]));
  if (!l.every((n) => wort(n).some((w) => da.has(w) && !l.some((m) => m !== n && wort(m).includes(w))))) return null;
  const alle = l.map((n) => frageAntworten({ ...f, offen: null, person: n, allein: true }, kontext, welt, jetzt)), erst = alle[0]; if (alle.some((r) => !r || r.refus || !r.antwort)) return alle.find((r) => r && r.refus) || null; const laedt = alle.flatMap((r) => r.laedt || []);
  if (laedt.length) return { ...alle.find((r) => (r.laedt || []).length), laedt: laedt.filter((x, i) => laedt.findIndex((y) => y.schluessel === x.schluessel) === i) }; if (alle.some((r) => r.antwort.rueckfrage || r.antwort.gemessen === false)) return null;
  const zeilen = alle.flatMap((r, i) => [...(i ? [{ text: r.antwort.kopf, ...(r.antwort.ziel ? { ziel: r.antwort.ziel } : {}) }] : []), ...(r.antwort.zeilen || []).slice(0, 4)]), gleich = alle.every((r) => r.antwort.kopf === erst.antwort.kopf); if (gleich) return null;
  const koepfe = alle.map((r) => String(r.antwort.kopf || "")), { jetzt: _j, nachfrage: _n, ...rest } = erst.antwort;
  if (koepfe.every((k) => k && k.length <= 120)) return { ...erst, antwort: { ...rest, kopf: koepfe.join(" "), zeilen: alle.flatMap((r, i) => (r.antwort.zeilen || []).slice(0, 4).map((e) => ({ ...e, text: `${l[i].split(" ")[0]}: ${e.text}` }))) } };   // S1 25.12 : beide Antworten im ersten Satz, sonst sah man nur die erste Person
  return { ...erst, antwort: { ...rest, zeilen } };
}
/** La réponse d'une question déjà comprise (le catalogue et le jumeau l'appellent aussi avec leurs propres cases). */
const EIGENE_LISTE = new Set(["fuel-f1", "pro-f5"]);
/** Darf dieses Profil die Frage stellen, und sonst : wer (gebiet1225.js). */
export const werDarf = (id, kontext) => { const plan = id === "plan", kann = (p) => (plan ? schreibRollen("plan", null).includes(p) : darfFrage(id, { drole: p })), nur = BUERO_PROFILE.filter(kann); return { darf: plan ? kann(kontext && kontext.drole) : darfFrage(id, kontext), nur, text: sehenKann(nur, kontext && kontext.drole, id) }; };
/** Der Schirm warnt « Mietmaterial nicht gemessen » : Wily sagt es auch, sobald ein Betrag dabei ist, in dem die Miete stecken müsste (nicht bei Sprit, Betten, Löhnen oder Umsatz allein). */
const OHNE_MIETE = "Gemietetes Material fehlt hier: Die Mietpreise siehst du mit deinem Profil nicht. Die Rechnung ist deshalb nicht vollständig.";
const ohneMiete = (a) => { const t = [a.kopf, ...liste(a.zeilen).map((z) => z.text)].join(" "); return /€|Prozent|%/u.test(t) && /Kosten|gekostet|kostet|Gewinn|Minus|Marge|Material/u.test(t) && !/Kosten für (?:Kraftstoff|Unterkunft|Kfz)(?! und)|€ Arbeitskosten\.|sind Arbeitskosten/u.test(txt(a.kopf)); };
export function frageAntworten(f00, kontext, welt, jetzt = new Date()) {
  const f0 = kontext && kontext.ausgenommen && !f00.ausgenommen ? { ...f00, ausgenommen: kontext.ausgenommen } : f00;
  const f = f0.id === "dok-f3" && kontext && (kontext.drole === "verwaltung" || /^verlauf\b/.test(f0.text || "") || auftragNr(f0.roh || f0.text)) && f0.zeit && !f0.zeit.genannt && f0.zeit.heute ? { ...f0, verlaufSeit: plusTage(f0.zeit.heute, -30) } : f0;   // Recht 6 : ohne genannte Zeit die letzten 30 Tage, nicht nur gestern (A6)
  const k = KATALOG.get(f.id), L0 = LESER[f.id], eigen = L0 && L0.brauchtFuer && L0.brauchtFuer[kontext && kontext.drole], L = eigen ? { ...L0, braucht: eigen, quelle: (L0.quelleFuer || {})[kontext.drole] || "Baustellen-Postfach" } : L0;   // brauchtFuer (K7 26.12) : was dieses Profil an seinem Schirm liest, statt der Quelle der anderen
  const kopf = { erkannt: true, spracheDerFrage: "de", frage: `wissen:frage_${f.id}`, parameter: { katalog: f.id }, fehlend: [], praezisierung: null, refus: null, antwort: null,
    verstanden: f.person ? f.verstanden.map((v) => (v.feld === "person" && txt(v.text).toLowerCase() === txt(f.person).toLowerCase() ? { ...v, anzeige: f.person } : v)) : f.verstanden, frageStand: standVon(f) };   // Z0 24.12 : der Name, wie er in der App steht
  if (!darfFrage(f.id, kontext)) return { ...kopf, refus: { code: "kein_recht", ...(L.darf || L.ansichtFrei || L.auchFrei ? { nur: BUERO_PROFILE.filter((p) => darfFrage(f.id, { drole: p })) } : {}), text: `„${L.titel}“ gehört nicht zu deinem Bereich. ${sehenKann(BUERO_PROFILE.filter((p) => darfFrage(f.id, { drole: p })), kontext && kontext.drole, f.id)}` } };
  const huelle = (a, stand) => ({ ...kopf, antwort: { art: "wissen", domain: zielFuerId(f.id) || `frage_${f.id}`, katalog: f.id, titel: L.titel, quelle: `${L.quelle}${stand ? `, gelesen ${zeitpunkt(stand)}` : ""}`, ...a } });
  if ((f.offen || (f.person && f.personen && !f.allein)) && !(L.zuZweit && L.zuZweit.test(f.text))) { const v = fuerJeden(f, kontext, welt, jetzt); if (v) return v; }   // A5 25.12 : « elif und enno, wo sind die heut »
  if (f.offen && !(L.zuZweit && L.zuZweit.test(f.text))) return huelle({ gemessen: true, rueckfrage: true, kopf: f.offen.feld === "person" ? "Das passt auf mehrere Personen. Wen meinst du?" : "Das passt auf mehrere Baustellen. Welche meinst du?", zeilen: f.offen.namen.slice(0, 8).map((n) => ({ text: n, ...(f.roh && f.offen.worte ? { ersetzen: mitName(f.roh, f.offen.worte, n) } : {}) })) });
  if (nurOffene(f, kontext && kontext.drole)) f.zahlOffen = true;
  const ms = jetzt.getTime(), q = {}, fehlt = [], tot = [], U = welt.ungelesen || null; let stand = null;   // U (S1 24.12) : ce que l'app tient sans l'avoir lu ; absent : comme avant
  const zwDazu = kontext && kontext.drole && !f.id.startsWith("zw-") && EIGENE_LISTE.has(f.id) ? zwillingDazu(f.roh || f.text) : null;   // die eigene Liste zuerst, dann eine Zeile vom Zwilling
  for (const [namen, muss] of [[liste(L.braucht), true], [[...liste(L.gern), ...(zwDazu ? [ZWILLING_QUELLE[zwDazu]] : [])], false]]) for (const n of namen) {
    if (!muss && L.gernNicht && L.gernNicht(n, f)) { q[n] = null; continue; }   // COORD 25.12 : was diese Fassung der Frage nicht braucht, hält die Antwort nicht auf
    if (L.gernWenn && L.gernWenn[n] && !darfFrage(L.gernWenn[n], kontext)) { q[n] = null; continue; }   // eine Quelle nur für den, der ihren eigenen Leser fragen darf
    if (L.gernNur && L.gernNur[n] && !L.gernNur[n].includes(kontext && kontext.drole)) { q[n] = null; continue; }   // eine Quelle nur für die genannten Profile : die anderen warten nicht auf sie
    const w = U && !(welt.fragen && welt.fragen[n]) && U.fehlt(n, f.zeit ? zeitraum(f) : null) ? null : quelleLesen(n, f, welt, ms);
    if (w === undefined) fehlt.push(n); else if (w === null && muss) tot.push(n);
    q[n] = w == null ? null : w;
    const e = welt.fragen && welt.fragen[quellenSchluessel(n, f)]; if (e && e.stand && (!stand || e.stand < stand)) stand = e.stand;
  }
  if (fehlt.length) return { ...huelle({ gemessen: false, kopf: `${L.titel}: wird gelesen …`, zeilen: [] }), laedt: fehlt.map((name) => ({ name, schluessel: quellenSchluessel(name, f) })), frageGelesen: f };
  // N1 (24.12) : fehlt etwas, holt Josan es selbst (welt.nachgelesen : was in dieser Minute schon ein zweites Mal gelesen wurde ; ohne sie, wie gestern)
  const NG = welt.nachgelesen || null, nochEinmal = (namen, marke) => ({ ...huelle({ gemessen: false, kopf: `${L.titel}: wird gelesen …`, zeilen: [] }), laedt: namen.map((name) => ({ name, schluessel: quellenSchluessel(name, f), erneut: true, marke })), frageGelesen: f });
  const offen1 = NG ? tot.filter((n) => !NG.has(quellenSchluessel(n, f))) : []; if (offen1.length) return nochEinmal(offen1, "");
  if (tot.length && NG) return huelle(panne({ kopf: `${L.titel}: nicht gelesen.`, zeilen: [], ...(k && k.ansicht ? { ziel: { view: k.ansicht } } : {}) }, f.roh || f.text));
  if (tot.length) return huelle({ gemessen: false, kopf: `${L.titel}: nicht gelesen.`, zeilen: [], grenze: "Die Daten dazu konnten gerade nicht gelesen werden. Das heißt nicht, dass es nichts gibt.", ...(k && k.ansicht ? { ziel: { view: k.ansicht } } : {}) });
  if (f.unbekannt && !L.nenntSelbst && HAUSWORT.test(f.unbekannt)) return huelle({ gemessen: true, rueckfrage: true, ...hausAntwort(f.unbekannt, liste(woerterVon(welt).haeuser).filter(Boolean), f.roh || f.text) });
  if (f.unbekannt && !L.nenntSelbst) return huelle({ gemessen: true, rueckfrage: true, kopf: MIT_PERSON.has(f.id) && namensForm(f.unbekannt) ? ((f.personen || []).length ? nichtGefunden(f.unbekannt) : LISTE_FEHLT(f.unbekannt)) : `„${f.unbekannt}“ finde ich nicht. Schreib den Namen bitte so, wie er in der App steht.`, zeilen: MIT_PERSON.has(f.id) ? vorschlagNamen(f.unbekannt, f.personen, f.roh || f.text) : [] });   // jamais la réponse de tout le monde à la place d'une personne
  const sd = (welt.data && welt.data.stammdaten) || {};
  const x0 = { f, welt, kontext, drole: kontext && kontext.drole, person: (kontext && kontext.person) || null, q, weeks: weeksVon(welt) || [], sd, leute: liste(sd.mitarbeiter), jetzt, heute: berlinTag(jetzt), menu: menuVon(kontext && kontext.drole) };
  const ohne = f.ausgenommen ? ohneSie(x0, f.ausgenommen) : null, x = ohne || x0;
  let a, nachPerson = false; const wer = x.drole && f.person;
  if (wer) x.f = new Proxy(f, { get: (o, k) => { if (k === "person") nachPerson = true; return o[k]; } });
  try { a = L.leser(x); if (wer && !(f.id === "mat-f9" && /#ersatz/.test(f.text)) && f.id !== "koo-f7" && f.id !== "sm-f9" && a && a.gemessen !== false && !a.rueckfrage) a = zurPerson(a, wer, nachPerson || MIT_PERSON.has(f.id));
    if (f.wenig && !L.mehrere && !/^(frei|sm|nb)-|^ma-f9[1-3]$/.test(f.id) && !KANN_WENIG.has(f.id) && a && a.gemessen !== false && !a.rueckfrage && !/am wenigsten/iu.test(a.kopf || "")) a = { ...a, kopf: `Nach „am wenigsten“ kann ich hier nicht ordnen. ${a.kopf}` };
    for (const w of ["zuletzt", "zuerst"]) if (f[w] && !/\bvorsorge\b|^satz erhoehung\b/.test(f.text || "") && !L.mehrere && !/^(frei|sm|nb)-|^ma-f9[1-3]$/.test(f.id) && !KANN_ZEIT[w].has(f.id) && f.id !== "ma-f45" && !(w === "zuerst" && a && /^Als Nächstes /u.test(a.kopf || "")) && a && a.gemessen !== false && !a.rueckfrage) a = { ...a, kopf: `Nach „${w}“ kann ich hier nicht ordnen. ${a.kopf}` }; } catch (e) { if (typeof console !== "undefined") console.warn("[josan] Frage", f.id, e); a = { gemessen: false, kopf: `${L.titel}: nicht gelesen.`, zeilen: [], grenze: "Diese Antwort ist gerade nicht verfügbar. Das Modul selbst zeigt den Stand." }; }
  if (ohne) { let alle = null; try { alle = L.leser(x0); } catch { /* dann gilt die Antwort als geändert */ } a = mitAusnahme(a, f.ausgenommen, alle, /^plan-f50$/u.test(f.id)); }
  if (a && a.recht && Array.isArray(a.nur) && a.nur.length) return { ...kopf, refus: { code: "kein_recht", nur: a.nur, text: `${txt(a.kopf)} ${sehenKann(a.nur, x.drole, f.id)}` } };   // Z0 24.12 (Prüfung) : der Leser weiß erst hier, dass Beträge verborgen sind ; auch dann sagt Wily, wer es weiß, und bietet das Weitergeben an
  if (NG && a && a.gemessen === false && !a.recht && !a.rueckfrage) { const marke = `leser:${f.id}`; if (!NG.has(marke)) return nochEinmal([...new Set([...liste(L.braucht), ...liste(L.gern), ...(ABW_LESER.test(f.id) ? ["abweichungen"] : [])])], marke); a = panne(a, f.roh || f.text); }
  const teile = U && a ? [...new Set([...liste(L.braucht), ...liste(L.gern)].map((n) => U.teil(n)).filter(Boolean))] : [];
  if (teile.length && NG && !NG.has(`teil:${f.id}`)) return nochEinmal([...liste(L.braucht), ...liste(L.gern)].filter((n) => U.teil(n)), `teil:${f.id}`);   // ein Teil fehlt : Josan holt ihn, bevor er eine Zahl nennt, die falsch sein kann
  if (teile.length) a = { ...a, ...(NG ? { nochmal: f.roh || f.text } : {}), grenze: [`Gerade nicht gelesen: ${teile.join(", ")}. Die Zahl kann deshalb falsch sein.`, a.grenze].filter(Boolean).join(" ") };
  if (a && a.gemessen !== false && !a.rueckfrage && Object.values(q).some((w) => w && w.mieteFehlt) && ohneMiete(a)) a = { ...a, grenze: [OHNE_MIETE, a.grenze].filter(Boolean).join(" ") };
  if (zwDazu && a && !a.rueckfrage) a = { ...a, grenze: [a.grenze, zwillingZeile(zwDazu, q)].filter(Boolean).join(" ") };
  const jetztKarten = wasJetzt(f.id, a, x.drole);
  const loesung = jetztKarten.length && !a.nachfrage && !a.nochmal ? loesungFuer(f.id, a, { kontext, titel: L.titel, morgen: datum(plusTage(x.heute, 1)), tag: datum((f.zeit && f.zeit.genannt === "tag" && f.zeit.tag) || x.heute) }) : null;   // ZWILLING-SMART-1 24.12 (josan:loesung_knopf_1224) : der Knopf, der es löst
  return huelle({ ...zieleFein(f.id, deutsch(a), f, x.menu), ...(jetztKarten.length ? { jetzt: jetztKarten } : {}), ...(loesung ? { nachfrage: loesung } : {}) }, stand || jetzt.toISOString());
}

/** Keine Frage des Katalogs, keine von gestern : der Satz selbst wird gelesen (leser/frei.js). null : ein Wort bleibt unbekannt, dann rät hier niemand. */
export function freiStellen(text, kontext = null, welt = null, { roh = text } = {}) {
  const ma = !(kontext && kontext.drole), loser = () => { const w = woerterVon(welt || {}), t = istAuftrag(roh) ? null : themaWaehlen(roh, { woerter: w, ma, drole: ma ? null : kontext.drole }); return lose(t) ? fragenStellen(`⇢${t.id} ${t.text ? `${t.text} ` : ""}${roh}`, kontext, welt, { roh }) : null; };   // S1 24.12 : une idée claire, un mot de trop
  if (ma) return loser();
  const satzText = txt(text).replace(/^⇢\S+\s*/, ""), f = erkennen(`⇢frei-f1 ${satzText}`, { woerter: woerterVon(welt || {}), jetzt: welt && welt.jetzt ? new Date(welt.jetzt) : new Date(), saetze: SAETZE });
  const id = f && freiFinden(satzText, f.verstanden.filter((v) => v.feld !== "zeit").flatMap((v) => teile(v.text)));
  return id ? fragenStellen(`⇢${id} ${satzText}`, kontext, welt, { roh }) : loser();
}

/** MA-1 25.12 : keine Regel kennt die Wendung ; der Satz wird mit dem Satzbuch verglichen (aehnlich1225.js). Nur im Büro, nie für einen Auftrag. */
const naheFragen = (text, kontext, welt, darf = (id) => darfFrage(id, kontext)) => { const q = txt(text).replace(/^⇢\S+\s*/, ""), drole = kontext && kontext.drole; return !drole || q.length < 5 || q.length > 260 || istAuftrag(q) || auftragAmEnde(q) || waereWenn(q) ? [] : aehnlich(q, woerterVon(welt || {}), drole, darf); };
/** Sagt der Satz, was zu tun ist, bekommt er nie eine Auskunft als Antwort (« Kontrolle morgen streichen »). */
const TU_ETWAS = /(?:^|[\s,])(?:mach\S*|streich\S*|stell|stelle|trag|trage|bestell|bestelle|nimm|nimmt|pack|schick|schicke|setz|setze|lösch\S*|gib|buch|buche|exportier\S*|abschließen|rückgängig|stopp?|vermerk\S*|erinner\S*|bitte\s+(?:in|auf|an)|ändern|eintragen|austragen|freigeben|raus\s+aus)(?=$|[\s,.!])/iu;
export function naheStellen(text, kontext = null, welt = null, { roh = text } = {}) { const id = TU_ETWAS.test(roh) && !/\?\s*$/u.test(roh) ? null : aehnlichSicher(naheFragen(roh, kontext, welt)), vorn = id ? naheFragen(roh, kontext, welt, () => true)[0] : null; /* S1 25.12 : liegt eine Frage vorn, die dieses Profil nicht stellen darf, antwortet nicht die zweitbeste (« Wurde die Rechnung verschickt? » bekam die Liste der Projekte) */ return id && (!vorn || vorn.id === id || darfFrage(vorn.id, kontext)) ? fragenStellen(`⇢${id} ${roh}`, kontext, welt, { roh }) : null; }

/** Rien n'est sûr : les questions les plus proches, à toucher, seulement celles que ce profil peut poser ; aucune : null (le refus d'hier). */
export function fragenVorschlaege(text, kontext, welt = null) {
  const drole = (kontext && kontext.drole) || null, w = welt ? woerterVon(welt) : null, nah = istAuftrag(text) || auftragAmEnde(text) ? [] : themenNah(text, { woerter: w, ma: !drole, drole }), ganz = (d, l) => { const k = teile(d); return liste(l).find((n) => k.every((x) => teile(n).some((y) => y === x || y === x.replace(/s$/, "")))) || null; };
  const vor = [...new Set(nah.map((n) => { const N = { ...n.namen }; if (w) for (const [k, l] of [["P", w.personen], ["B", w.baustellen], ["K", w.kunden], ["H", w.haeuser]]) if (N[k]) N[k] = ganz(N[k], l) || N[k]; if (N.F) N.F = N.F.replace(/^./, (c) => c.toUpperCase()); if (N.J) N.J = N.J.replace(/(^|\s)(\p{L})/gu, (a, b, c) => b + c.toUpperCase()); return themaSatz(n.schluessel, N) || (KATALOG.get(n.id) || {}).satz || null; }).filter(Boolean))].slice(0, 2);
  const N = {}; if (w) { const W = teile(text); for (const [k, l] of [["P", w.personen], ["B", w.baustellen], ["K", w.kunden], ["H", w.haeuser], ["F", w.fahrzeuge], ["J", w.projekte], ["M", w.artikel]]) { const x = liste(l).length ? nameFinden(W, l) : null; if (x && x.wert) N[k] = x.wert; } }   // COORD, Punkt 3 : der Tag, die Person und der Ort, die schon gesagt sind, stehen im Vorschlag
  const mach = (l) => [...new Set(l.map((t) => chipFuellen(t, text, N)))].map((t) => ({ art: "frage", text: t, ersetzen: t }));
  const nahe = zweiNahe(naheFragen(text, kontext, welt)).map((id) => (KATALOG.get(id) || {}).satz).filter(Boolean); if (nahe.length === 2) return mach([...new Set([...nahe, ...vor])].slice(0, 3));   // MA-1 25.12 : zuerst, was dem Satz am nächsten ist
  if (vor.length === 2) return mach(vor);
  const ids = naechste(text, { ma: !(kontext && kontext.drole), max: 6 }).filter((id) => darfFrage(id, kontext)).slice(0, 3);
  const alle = [...new Set([...vor, ...ids.map((id) => KATALOG.get(id).satz)])].slice(0, 3); return alle.length ? mach(alle) : null;
}
