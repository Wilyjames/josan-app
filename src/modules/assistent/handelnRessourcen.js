// ============================================================
//  JOSAN · FUHRPARK, KRAFTSTOFF UND MATERIAL, WIE MAN SPRICHT (A4, 24.12.2026) — clé `josan:zwilling_eins_1223` (appelés par handelnBuero.js seulement).
//
//  Essayé dans la vraie app : « Gib Max den Kleinwagen 8 » préparait une NOUVELLE « Den Kleinwagen 8 », « Lehn die Anfrage ab » citait le
//  Regelkreis, « Der Bus 5 ist wieder ganz » n'était pas compris. Ici ces phrases trouvent leur geste.
//
//  N3 (24.12.2026, ordre du Chef : chaque ordre se fait après le « Ja ») : les gestes écrivent maintenant, par les portes des écrans, et se
//  reprennent (voll1224/rsFuhrpark.js, rsKraft.js, rsMaterial.js). Aucun droit ne change. Josan n'envoie rien à Lexoffice, jamais.
// ============================================================
import { STUFE } from "../../lib/assistent/auftraege.js"; import { wegnehmenLesen, kaputtLesen, ganzLesen, sperrenLesen, fzTueren } from "./voll1224/rsFuhrpark.js"; import { tankLesen, lohnLesen, kfTueren } from "./voll1224/rsKraft.js";
import { zurueckLesen, defektLesen, bestellenLesen, nichtErhaltenLesen, mtTueren } from "./voll1224/rsMaterial.js"; import { RS_LESEN } from "./voll1224/rsLesen.js";
import { preisLesen, kostenLesen, policeLesen, koTueren, KOSTEN_WORT, POLICE_WORT } from "./voll1224/rsKosten.js"; import { ansichtenVon } from "../../lib/roles.js";
import { KORB_GESTEN, korbOrdre, korbTueren } from "./voll1224/korb1224.js"; import { fahrzeugeImSatz } from "../../lib/assistent/fahrzeugImSatz.js";
import { kraftExtraGesten, kraftExtraTueren } from "./voll1224/rsKraftExtra.js"; import { materialMehrGesten, materialMehrTueren } from "./voll1224/rsMaterialMehr.js"; import { fuhrparkMehrGesten, fuhrparkMehrTueren } from "./voll1224/rsFuhrparkMehr.js"; import { fehltGesten, fehltTueren, abEinemTag } from "./voll1224/fehlt1225.js"; import { fuhrpark1225Gesten, fuhrpark1225Tueren } from "./voll1224/fuhrpark1225.js";   // A4 24.12
import { BELEG_GESTEN, belegTueren } from "./voll1224/rsKraftBelege.js"; import { BELEG_SETZEN } from "./voll1224/geldKraft.js"; import { KRAFTGELD_GESTEN, kraftgeldTueren } from "./voll1224/rsKraftGeld.js";   // A4 24.12
import { restGesten, restTueren } from "./voll1224/rsRest1225.js"; import { zwillingGesten, zwillingTueren, zwillingWagen } from "./voll1224/rsFuhrparkZwilling.js";   // A4 25.12
import { personenImSatz } from "./handelnEmpfaenger.js";
import { txt, klein, homonym, maVon } from "./handelnBueroHilfe.js";

const WAGEN = "(?:\\p{L}*(?:fahrzeug|auto|wagen|transporter|bus|kombi|sprinter|bulli|vito|caddy|crafter)|lkw|pkw)";
const DING = /(?:funk|gsm|weste|helm|leucht|lampe|laterne|kabel|horn|hörner|flagge|kegel|bake|gitter|schild|megafon|akku|warnger|atws|koffer|werkzeug|erdung|absperr)\p{L}*/iu;
const B = "^(?:bitte\\s+)?", ab = (s) => new RegExp(B + s, "iu"), EINFACH = (s) => !/\?\s*$/u.test(s) && !/:\s/u.test(s);
/** « Gib Max Bescheid, dass der Bus später kommt » reste une nouvelle. */
const KEINE_GABE = /\b(?:bescheid|nachricht|aufgabe|info\p{L}*|dass|frei|weiter|durch)\b/iu;
const rolle = (k, r) => !!k && k.drole === r;
const sieht = (k, v) => { try { return (ansichtenVon(k && k.drole) || []).includes(v); } catch { return false; } };
const quelle = (welt, q) => (welt && welt.wissen ? welt.wissen[q] : null) || null;
const autosVon = (welt) => { const q = quelle(welt, "r_fuhrpark"); return q && Array.isArray(q.fahrzeuge) ? q.fahrzeuge : null; };
const hatWagen = (s, welt) => new RegExp(`(?:^|[^\\p{L}])${WAGEN}(?![\\p{L}])`, "iu").test(s) || fahrzeugeImSatz(s, autosVon(welt)).length > 0;
const oeffnen = (view, text) => ({ porte: "gehZu", args: { ziel: view, view }, text });
const NEUER = /\b(?:dem|den|der)\s+(?:neuen|neue)\b/iu;

/** « dem Neuen » : personne ne s'appelle ainsi, et Josan ne devine pas qui c'est. */
export const werIstNeu = (satz) => (NEUER.test(satz) ? "Wily weiß nicht, wen du mit „dem Neuen“ meinst. Sag bitte den Namen." : null);
/** « Gib Max den Kleinwagen 8 », « Gib ihm den Schlüssel » : une remise de véhicule, jamais une nouvelle. */
export const FAHRZEUG_GEBEN = ab(`(?:weise|gib|teile)\\b.*(?:(?:^|[^\\p{L}])${WAGEN}(?![\\p{L}])|schlüssel)`);
export const fahrzeugGeben = (s, welt, kontext) => EINFACH(s) && !zwillingWagen(s) && !abEinemTag(s, welt, hatWagen) && !KEINE_GABE.test(s) && (!/schlüssel/iu.test(s) || (sieht(kontext, "fzzuord") && !/wohnung|zimmer|unterkunft|haus|lager/iu.test(s)));

// ---- lire ce qui est dit -----------------------------------------------------------
function werIm(o) { const neu = werIstNeu(o.satz); const { personen, mehrdeutig } = personenImSatz(o.satz.replace(/:\s/u, " "), maVon(o.welt)); return mehrdeutig.length ? { halt: homonym(mehrdeutig) } : personen.length > 1 ? { halt: "Bitte nur eine Person nennen." } : { person: personen[0] || null, neu: personen[0] ? null : neu }; }

// ---- Kraftstoff --------------------------------------------------------------------------
const lexLesen = async () => ({ zeilen: [["An Lexoffice", "Wily schickt nichts dorthin"]], schritt: oeffnen("fuel", "Kraftstoff öffnen; freigeben tust du dort, Beleg für Beleg") });

// ---- Material --------------------------------------------------------------------------------
const artName = (a) => txt(txt(a && a.name).replace(/\s*\([^)]*\)\s*$/u, "")) || txt(a && a.name);
const inventar = (welt) => { const q = quelle(welt, "r_material"); return q && Array.isArray(q.inventar) ? q.inventar.filter((a) => a && !a.deletedAt && !a.archiviert && txt(a.name)) : null; };
/** « Warnleuchten » dit « Warnleuchte » ; le nom le plus long gagne. */
function artikelIm(satz, welt) { const s = ` ${klein(satz).replace(/[^\p{L}\d]+/gu, " ")} `, inv = inventar(welt) || []; const l = inv.filter((a) => new RegExp(` ${klein(artName(a)).replace(/[^\p{L}\d]+/gu, " ").trim()}\\p{L}{0,2} `, "u").test(s)); const max = Math.max(0, ...l.map((a) => artName(a).length)); return l.length ? l.filter((a) => artName(a).length === max) : kurzname(s, inv); }
/** « 20 Gitter » meint « Absperrgitter », « Baken » die « Absperrbake » : das Wort ist das Ende von genau EINEM Artikel (A5 25.12). */
const kurzname = (s, inv) => { const w = s.trim().split(" ").filter((x) => x.length >= 4 && !/^(?:geräte?n?|material|teile?|stück|sachen)$/u.test(x)), l = inv.filter((a) => { const n = klein(artName(a)).replace(/[^\p{L}\d]+/gu, " ").trim(); return !n.includes(" ") && w.some((x) => [x, x.replace(/(?:en|n|s)$/u, ""), x.replace(/n$/u, "")].some((y) => y.length >= 4 && n.length > y.length + 2 && n.endsWith(y))); }); return new Set(l.map(artName)).size === 1 ? l : []; };
const hatDing = (s, welt) => (DING.test(s) || artikelIm(s, welt).length > 0) && !hatWagen(s, welt);
const dingWort = (s) => (DING.exec(s) ? txt((new RegExp(`\\p{L}*${DING.source}`, "iu").exec(s) || [])[0]) : "");
export const MATERIAL_GEBEN = ab("(?:gib|händige?)\\b");
export const materialGeben = (s, welt) => EINFACH(s) && !KEINE_GABE.test(s) && hatDing(s, welt);
/** « eine Warnweste », « zehn Helme » : la quantité dite en mots. */
const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwölf: 12, zwanzig: 20 };
export const mitZiffern = (satz) => txt(satz).replace(/(^|\s)(eine[n]?|ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf|zwanzig)(?=\s+\p{L})/giu, (_, v, w) => `${v}${ZAHL[klein(w)]}`);
/** L'article dit n'est pas dans l'inventaire : la phrase le dit, avec son nom. */
export function artikelFehlt(satz, welt) { const inv = inventar(welt); if (!inv || artikelIm(satz, welt).length) return null; const w = dingWort(satz); return w ? `„${w}“ steht nicht im Material.${/^(?:bitte\s+)?(?:gib|händig|bestell|kauf|order|bereite)/iu.test(satz) ? " Leg den Artikel dort zuerst an." : ""}` : null; }
const HILFE = Object.freeze({ person: werIm, artikel: artikelIm, fehlt: artikelFehlt, wort: dingWort, ziffern: (s) => mitZiffern(s), hatWagen: (s, w) => hatWagen(s, w) });
export { KORB_GESTEN };
/** Les gestes de handelnBueroMehr.js qui appartiennent à ces trois domaines. */
export const tankEntscheidenLesen = (o) => tankLesen(o, HILFE), nichtErhalten = (o) => nichtErhaltenLesen(o);
export const RESSOURCEN_LESEN = RS_LESEN;
export const ressourcenTueren = () => ({ ...fzTueren(), ...kfTueren(), ...mtTueren(), ...koTueren(), ...korbTueren(), ...belegTueren(), ...kraftgeldTueren(), ...kraftExtraTueren(), ...materialMehrTueren(), ...fuhrparkMehrTueren(), ...fuhrpark1225Tueren(), ...restTueren(), ...zwillingTueren(), ...fehltTueren() });

const ZEIGEN = { stufe: STUFE.ZEIGEN, auftrag: "oeffnen" }, FZ = { auftrag: "fahrzeug-zuweisen", recht: ["fuhrpark"] }, KF = { ansichten: ["fuel"], recht: ["kraftstoff"] }, MT = { auftrag: "aufgabe-zuweisen", recht: ["material"] };
const KEIN_BEFEHL = /^(?:bitte\s+)?(?:wer|wie|was|wann|wo|welche\p{L}*|ist|hat|haben|warum|zeig\p{L}*|schreib\p{L}*|schick\p{L}*|sag|frag|informier\p{L}*|weise)(?!\p{L})/iu, EINTRAGEN = /^(?:bitte\s+)?(?:trag\p{L}*|setz\p{L}*|buch\p{L}*|erfass\p{L}*|notier\p{L}*|gib)(?!\p{L})/iu;
export const GESTEN_RESSOURCEN = Object.freeze([
  ...fehltGesten(HILFE, FZ, KF, MT),   // ZWILLING-SMART-4 25.12 : verstanden, aber ohne Funktion (fehlt1225.js)
  ...zwillingGesten(HILFE, FZ), ...restGesten(HILFE, KF, MT), ...kraftExtraGesten(KF), BELEG_SETZEN, ...BELEG_GESTEN, ...KRAFTGELD_GESTEN,   // A4 24.12 : les décisions du Kraftstoff, comme on les dit (rsKraftBelege.js, rsKraftGeld.js)
  ...materialMehrGesten(HILFE, MT, hatDing), ...fuhrpark1225Gesten(HILFE, FZ), ...fuhrparkMehrGesten(HILFE, FZ),   // A4 24.12 : le reste des boutons du Material et du Fuhrpark (rsMaterialMehr.js, rsFuhrparkMehr.js)
  { id: "mt_preis", titel: "Preis eintragen", ...MT, ansichten: ["material"], re: /\bpreise?\b|\bkostet\b/iu, passt: (s, w) => EINFACH(s) && !KEIN_BEFEHL.test(s) && (artikelIm(s, w).length > 0 || (/\bpreis\s+(?:von|vom|für|bei|der|des)\b/iu.test(s) && DING.test(s))) && !hatWagen(s, w), lesen: (o) => preisLesen(o, HILFE) },
  { id: "fz_versicherung", titel: "Versicherung eintragen", ...FZ, ansichten: ["fzversicherung"], re: POLICE_WORT, passt: (s, w) => EINFACH(s) && !KEIN_BEFEHL.test(s) && (/^(?:bitte\s+)?versicherung/iu.test(s) || EINTRAGEN.test(s)) && hatWagen(s, w), lesen: policeLesen },
  { id: "fz_kosten", titel: "Fahrzeugkosten eintragen", ...FZ, ansichten: ["fzkosten"], re: EINTRAGEN, passt: (s, w) => EINFACH(s) && !/tank|sprit|diesel|benzin|panne|termin/iu.test(s) && KOSTEN_WORT.test(s) && hatWagen(s, w), lesen: kostenLesen },
  { id: "fz_weg", titel: "Fahrzeug wegnehmen", ...FZ, ansichten: ["fzzuord"], re: ab("(?:nimm|entzieh\\S*|hol\\S*)\\s.*\\b(?:weg|ab|zurück)[.!]*$"), passt: (s, w) => EINFACH(s) && hatWagen(s, w) && !/\b(?:datei|dokument|papierkorb|\p{L}*schein|protokoll|foto|gelöschte?n?)\b/iu.test(s), lesen: (o) => wegnehmenLesen(o, HILFE) },
  { id: "fz_kaputt", titel: "Panne eintragen", ...FZ, ansichten: ["fzereignis"], re: /^(?!(?:bitte\s+)?sperr\p{L}*\s).*\b(?:springt\s+nicht\s+an|kaputt|defekt|panne|liegen\s*geblieben|platten|streikt|qualmt)\b/iu, passt: (s, w, k) => rolle(k, "fuhrpark") && EINFACH(s) && !/^(?:wer|wie|was|wann|wo|welche[rsnm]?|ist|is\b|hat|war|warum)/iu.test(s) && !/^(?:bitte\s+)?(?:schreib|schick|sag|informier)/iu.test(s) && hatWagen(s, w), lesen: kaputtLesen },
  { id: "fz_sperren", titel: "Fahrzeug sperren", ...FZ, ansichten: ["fzliste"], re: ab("(?:(?:sperr|blockier)\\S*\\s|(?:setz|stell|mach|nimm|leg)\\S*\\s.*\\b(?:gesperrt|außer\\s+betrieb|still|auf\\s+werkstatt|in\\s+die\\s+werkstatt)\\b)"), passt: (s, w) => !/\?\s*$/u.test(s) && !/tankkarte|\bkonto|zugang/iu.test(s) && hatWagen(s.split(/:\s/u)[0], w), lesen: sperrenLesen },
  { id: "fz_ganz", titel: "Fahrzeug wieder verfügbar", ...FZ, ansichten: ["fzliste"], re: /\b(?:wieder\s+(?:frei|verfügbar|ganz|heil|fertig|da|in\s+ordnung|fahrbereit|ok|einsatzbereit)|repariert|aus\s+der\s+werkstatt\s+zurück)\b/iu, passt: (s, w) => EINFACH(s) && !/^(?:wer|wie|was|wann|wo|welche[rsnm]?|ist|hat|war|warum|frag|schreib|schick|sag)/iu.test(s) && hatWagen(s, w), lesen: ganzLesen },
  { id: "kf_lex", titel: "Belege an Lexoffice", ...KF, ...ZEIGEN, re: ab("(?:schick|send|lad|übertrag|buch|gib)\\S*\\s.*\\blex(?:office|ware)?\\b"), passt: EINFACH, lesen: lexLesen },
  { id: "kf_lohn", titel: "Abzug vom Lohn", ...KF, auftrag: "aufgabe-zuweisen", re: ab("(?:zieh|behalt)\\S*\\s.*\\b(?:lohn|gehalt)\\b.*\\b(?:ab|ein)[.!]*$"), passt: (s, w, k) => EINFACH(s) && (rolle(k, "kraftstoff") || /tank|sprit|kraftstoff/iu.test(s)), lesen: lohnLesen },
  { id: "mt_zurueck", titel: "Rückgabe buchen", ...MT, ansichten: ["matverfolgung"], re: ab("(?:(?:hol|nimm)\\S*\\s.*\\b(?:zurück|rückgaben?\\b.*\\ban)|(?:buch|prüf)\\S*\\s.*\\brückgaben?)[.!]*$"), passt: (s, w) => EINFACH(s) && (/rückgabe/iu.test(s) || hatDing(s, w) || /\bmaterial\b/iu.test(s)) && !hatWagen(s, w), lesen: (o) => zurueckLesen(o, HILFE) },
  { id: "mt_defekt", titel: "Schaden oder Verlust", ...MT, ansichten: ["material"], re: /\b(?:ist|sind)\s+(?:\S+\s+)?(?:weg|verschwunden|verloren(?:\s+gegangen)?|geklaut|gestohlen|kaputt|defekt)[.!]*$/iu, passt: (s, w) => EINFACH(s) && !/^(?:bitte\s+)?(?:wer|wie|was|wann|wo|welche[rsnm]?|ist|is\b|hat|warum|schreib|schick|sag|frag|informier|gib)/iu.test(s) && hatDing(s, w), lesen: (o) => defektLesen(o, HILFE) },
  { id: "mt_bestellen", titel: "Material nachbestellen", ...MT, ansichten: ["material"], re: ab("(?:bestell|kauf|order)\\S*\\s"), passt: (s, w) => EINFACH(s) && hatDing(s, w), lesen: (o) => bestellenLesen(o, HILFE) },
]);
/** Une décision sur une Tankanfrage, dite avec ou sans le mot « Tank ». */
export const TANK_ENTSCHEIDEN = ab("(?:(?:lehn|bewillig|genehmig|prüf|entscheid)\\S*\\s.*anfragen?\\b|gib\\s.*anfragen?\\b.*\\bfrei\\b|(?:zahl|überweis)\\S*\\s.*(?:tankgeld|spritgeld)\\b)");
export const tankEntscheiden = (s, welt, k) => !/\?\s*$/u.test(s) && !/fahrzeug|auto|material|urlaub|stunden/iu.test(s) && (/tank|sprit|kraftstoff/iu.test(s) || rolle(k, "kraftstoff"));

const ohnePunkt = (s) => txt(s).replace(/[.!]+$/u, "");
/** La phrase est un ordre d'ici : ni une nouvelle à écrire, ni une question. `unterwegs.js` la laisse passer. */
export function ressourcenOrdre(roh, welt = null, kontext = null) {
  const s = ohnePunkt(roh); if (!s || s.length > 300) return false;
  return (!!(kontext && kontext.drole) && korbOrdre(s)) || (FAHRZEUG_GEBEN.test(s) && fahrzeugGeben(s, welt, kontext)) || (MATERIAL_GEBEN.test(s) && materialGeben(s, welt)) || (TANK_ENTSCHEIDEN.test(s) && tankEntscheiden(s, welt, kontext)) || GESTEN_RESSOURCEN.some((g) => g.re.test(s) && g.passt(s, welt, kontext));
}
