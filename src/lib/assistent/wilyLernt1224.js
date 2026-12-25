// ============================================================
//  WILY LERNT (A5, 24.12.2026, ordre du Chef par COORD ; clé `josan:wily_lernt_1224`) — ce qui n'a pas été compris, sans noms ni santé.
//  « Wat is mit Max morgen? » → « wat is mit ⟦P1⟧ ⟦Z1⟧ ». Une fois dit « das heißt: Wo arbeitet ⟦P1⟧ ⟦Z1⟧? », la phrase vaut pour chaque personne et chaque jour.
//  PUR : aucune lecture, aucun envoi. Les noms sont remplacés comme pour l'IA (lib/ki/pseudonym.js) ; le serveur vérifie encore une fois (20261224013300).
// ============================================================
import { pseudonymisieren, zuruecksetzen, jetonsVon } from "../ki/pseudonym.js";

export const LERNT_SCHALTER = "josan:wily_lernt_1224", LERNT_MAX = 160;
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
/** Rien de la santé ne se garde, même sans nom. */
const GESUND = /krank|\bau\b|arzt|ärzt|aerzt|attest|diagnos|schwanger|mutterschutz|therap|operation|operiert|medikament|\breha\b|unfall|verletz|fieber|corona|covid|grippe|erkält|psych|depress|allerg|behinder|alkohol|droge|\bblut|impf|schmerz|burn-?out|\bg ?(?:20|25|26|37)\b|tauglich|klinik|spital|gesundheit|\bhernie|zucker(?:krank|test)/iu;
export const istGesundheit = (s) => GESUND.test(txt(s));

const WT = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)", MO = "(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)";
const ZEIT = new RegExp(`(^|\\s)((?:am |nächsten? |kommenden? |diesen? |letzten? )*${WT}(?:früh|abend|nacht)?|heute|morgen|übermorgen|gestern|vorgestern|(?:diese|nächste|letzte|übernächste|kommende) woche|(?:diesen|nächsten|letzten) monat|(?:im |in )?${MO}(?: 20\\d\\d)?|(?:in )?kw ?\\d{1,2}|(?:am |vom |bis )?\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?)(?=[\\s,.!?]|$)`, "giu");
const ANREDE = /(^|\s)((?:herrn?|frau|hr\.|fr\.)\s+[\p{L}-]{2,})(?=[\s,.!?]|$)/giu;
const klammer = (s) => `⟦${s}⟧`;

/** La phrase et ce qu'elle cachait : { muster, karte }. Les jetons sont comptés dans l'ordre de la phrase : « Tausch ⟦P1⟧ mit ⟦P2⟧ ». */
export function musterVon(satz, woerter = null) {
  const p = pseudonymisieren(txt(satz), woerter), karte = { ...p.karte }; let t = p.text, n = 0; const roh = {};
  const neu = (art, wort) => { const k = klammer(`${art}${900 + n}`); n += 1; karte[k] = wort; return k; };
  t = t.replace(ANREDE, (_, v, w) => v + neu("P", w)).replace(ZEIT, (_, v, w) => v + neu("Z", w)).replace(/(^|[\s(])(\d+(?:[.,:]\d+)*)(?=[\s,.!?)]|$)/gu, (_, v, w) => v + neu("N", w))
    .replace(/(^|[\s("„])([^\s⟦⟧"„“]*[\d€][^\s⟦⟧"„“]*?)(?=[,.!?):;“"]*(?:\s|$))/gu, (_, v, w) => v + neu("N", w));   // 25.12. : « A-9001 », « 6h », « 50€ » : die Zahl klebt am Wort, der Server lehnte den Satz still ab
  const zahl = {}, name = {}; t = t.replace(/⟦([A-Z])(\d{1,3})⟧/gu, (j, art) => { if (!name[j]) { zahl[art] = (zahl[art] || 0) + 1; name[j] = klammer(`${art}${zahl[art]}`); roh[name[j]] = karte[j]; } return name[j]; });
  return { muster: t.replace(/[?!.\s]+$/u, ""), karte: roh };
}
/** La clé d'une phrase : minuscules, sans signes. Le serveur calcule la même (wily_lernt_kern). */
export const lernKern = (muster) => txt(txt(muster).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9⟦⟧]+/gu, " "));
/** Une phrase à garder ? Deux mots au moins, pas trop longue, rien de la santé, et encore un mot à elle. */
export function merkbar(satz, muster) {
  const k = lernKern(muster), frei = k.replace(/⟦[a-z]\d+⟧/gu, " ").split(" ").filter((w) => w.length > 1);
  return !!k && txt(satz).length <= LERNT_MAX && muster.length <= LERNT_MAX && k.split(" ").length >= 2 && frei.length >= 1 && !istGesundheit(satz) && !istGesundheit(muster) && !/@|https?:|⟦[eit]\d+⟧/iu.test(muster);
}
/** « Das heißt … » ne peut nommer que ce que la phrase portait. */
export const zielPasst = (muster, ziel) => { const da = new Set(jetonsVon(muster)); return !!txt(ziel) && txt(ziel).length <= LERNT_MAX && jetonsVon(ziel).every((j) => da.has(j)); };

/** La phrase apprise, avec les noms et le jour d'aujourd'hui. `gelernt` : Map(clé → phrase du catalogue). null : rien d'appris pour elle. */
export function gelerntSatz(satz, gelernt, woerter = null) {
  if (!gelernt || !gelernt.size) return null; const { muster, karte } = musterVon(satz, woerter), ziel = gelernt.get(lernKern(muster)); if (!ziel || !zielPasst(muster, ziel)) return null;
  const s = txt(zuruecksetzen(ziel, karte)); return s && lernKern(s) !== lernKern(satz) ? s : null;
}

const STUMM = new Set("aber alle auch beim bitte dann dass dein denn dich diese dieser doch eine einen einer eines etwas geht gibt haben hast kann kannst mein mich noch nicht oder schon sein sind sind soll über unser unter viel welche welcher welches wenn werden wie wieder wird wurde jetzt heute morgen".split(" "));
const inhalt = (s) => new Set(lernKern(s).split(" ").filter((w) => w.length >= 4 && !STUMM.has(w) && !w.startsWith("⟦")).map((w) => w.slice(0, 4)));
/** Deux essais pour la même chose ? Le même nom, ou un mot commun. → { muster, ziel } avec les jetons de la première phrase, ou null. */
export function paarVon(erst, dann, woerter = null) {
  const a = musterVon(erst, woerter); if (!merkbar(erst, a.muster) || istGesundheit(dann) || lernKern(erst) === lernKern(dann)) return null;
  let ziel = txt(dann); for (const [j, wort] of Object.entries(a.karte).sort((x, y) => y[1].length - x[1].length)) { const re = new RegExp(`(^|[^\\p{L}\\d⟦])${wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}\\d])`, "giu"); ziel = ziel.replace(re, (_, v) => v + j); }
  const rest = musterVon(ziel.replace(/⟦[A-Z]\d+⟧/gu, " "), woerter); if (jetonsVon(rest.muster).some((j) => !/^⟦[ZN]/u.test(j))) return null;   // ein Name, der im ersten Satz nicht stand
  const wa = inhalt(a.muster), gleich = [...inhalt(ziel)].some((w) => wa.has(w)), name = jetonsVon(ziel).some((j) => /^⟦[PBK]/u.test(j)); return (gleich || name) && zielPasst(a.muster, ziel) ? { muster: a.muster, ziel } : null;
}
const WORT = { P: "Person", B: "Baustelle", K: "Kunde", Z: "Zeit", N: "Zahl", G: "Betrag" };
/** Pour l'écran : « wat is mit [Person] [Zeit] » ; et le retour. */
export const lesbar = (muster) => { const l = jetonsVon(muster), viele = (a) => new Set(l.filter((j) => j[1] === a)).size > 1; return txt(muster).replace(/⟦([A-Z])(\d{1,3})⟧/gu, (j, a, n) => (WORT[a] ? `[${WORT[a]}${viele(a) ? ` ${n}` : ""}]` : j)); };
export const ausLesbar = (s) => txt(s).replace(/\[(Person|Baustelle|Kunde|Zeit|Zahl|Betrag)(?: (\d{1,2}))?\]/giu, (_, w, n) => klammer(`${Object.keys(WORT).find((k) => WORT[k].toLowerCase() === w.toLowerCase())}${n || 1}`));
/** Une phrase d'essai pour vérifier que Wily comprend la cible. */
export const beispielSatz = (ziel, { person = "Max Muster", baustelle = "Musterstadt Gbf", kunde = "Musterkunde" } = {}) => txt(ziel).replace(/⟦([A-Z])\d{1,3}⟧/gu, (j, a) => ({ P: person, B: baustelle, K: kunde, Z: "morgen", N: "6", G: "100 €" }[a] || j));
