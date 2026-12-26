// ============================================================
//  JOSAN · DIE UNTERHALTUNG (MA-2, 24.12.2026). PUR, clé josan:zwilling_eins_1223 (chargé avec index.js, à la première question).
//  « Wer arbeitet am Montag bei …? », puis « und am Dienstag? », « und wer fehlt? », « und bei der anderen Baustelle? », « schick ihm das »,
//  « warum? », « zeig mir das », « nein, ich meinte Freitag ». La suite reprend personne, jour, Baustelle et sujet ; une question entière repart de zéro.
//
//  folgeLesen(phrase, G, …) → null : ce n'est pas une suite, la phrase va son chemin d'hier.
//     { satz }  la phrase à poser à la place (l'écran garde les mots de la personne) · { f } une réponse · { geste } à ouvrir.
//  RIEN N'EST ÉCRIT NI ENVOYÉ ICI : « schick ihm das » devient l'ordre que Josan prépare déjà, avec sa carte, son droit et son « Ja ».
//  Deux personnes, deux Baustellen possibles : demandé, jamais deviné.
// ============================================================
import { erkennen, flach, teile, zeitLesen, VORBEI } from "./erkennen.js";
import { mitName } from "./personFrage.js"; import { schriftlich } from "../../gesprochen.js";
import { datum, tagWort, monatWort, zeitraum } from "./werkzeug.js";
import { berlinTag, berlinTagPlus } from "../../../dates.js"; import { nachfrageLesen } from "./relance1224.js";
import { woherFrage } from "./leser/lnWoher1226.js"; import { ganz } from "../../wortgrenze.js";   // ohne Rückblick-Schreibweise: ältere iPhones

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const L = (l) => (Array.isArray(l) ? l : []);
const VORN = /^(?:(?:und|aber|ok|okay|ja|gut|also|dann|danke|josan|w[iy]l+(?:[iy]e?|ey)|ach|ach so|bitte)(?=[\s,.!:–-])[\s,.!:–-]*)+/iu;
const TAGE = "montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonnabends?|sonntags?";
const MONATE = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
const EIN = `(?:(?:am|an|im|in|für|ab|vom|zum|seit|bis|zu|auf|der|den|dem|das|die|diese[nrsm]?|nächste[nrsm]?|kommende[nrsm]?|letzte[nrsm]?|vorige[nrsm]?|ganze[nr]?)\\s+)*(?:übermorgen|vorgestern|gestern|heute|morgen|${TAGE}|wochenende|woche|monat|quartal|jahr|kw\\s*\\d{1,2}|\\d{1,2}\\.\\s?\\d{1,2}\\.?(?:\\s?\\d{4}|\\s?\\d{2})?|(?:\\d{1,2}\\.\\s)?(?:${MONATE})(?:\\s\\d{4})?)(?:\\s+(?:früh|vormittag|mittag|nachmittag|abend|nacht))?`;
const ZEIT = ganz(`${EIN}(?:\\s+(?:und|bis)\\s+${EIN})*`, "iu", "\\p{L}\\p{N}");
const TAG_ALLEIN = new RegExp(`^(?:${TAGE}|wochenende|\\d{1,2}\\..*)$`, "iu"), IM = new RegExp(`^(?:monat|jahr|quartal|${MONATE})`, "iu");
/** « Freitag » → « am Freitag » : le morceau se pose dans une phrase. */
const mitVor = (z) => (TAG_ALLEIN.test(z) ? `am ${z}` : IM.test(z) ? `im ${z}` : /^kw/iu.test(z) ? `in ${z}` : z);

const FUELL = new Set("und aber dann auch noch mal bitte so denn wie was ist mit sieht es s aus schaut am an im in der die das den dem bei beim auf fur von vom ab zum zur doch nur jetzt baustelle strecke person kollege kollegin kollegen herr herrn frau nochmal genau dort da bei".split(" "));
const NEIN = /^(?:(?:nein|nee|nö|ne|halt|stopp|quatsch|falsch|sorry|entschuldigung|moment|ach)(?=[\s,.!–-])[\s,.!–-]*)+/iu;
const MEINTE = /^(?:ich\s+)?(?:meinte?|meine|wollte|(?:hab|habe)(?=\s.*gemeint))(?:\s+(?:doch|eigentlich|natürlich|aber|den|die))*\s+(.+?)(?:\s+gemeint)?$|^gemeint\s+(?:ist|war|waren|sind)\s+(.+)$|^(?:sondern|lieber|stattdessen|doch)\s+(.+)$/iu;
const SONDERN = /^nicht\s+.+?[, ]+sondern\s+(.+)$/iu;
const WARUM = /^(?:warum|wieso|weshalb)(?:\s+(?:das|denn|denn das|nicht|ist das so|ist das denn so|(?:steht|seh\S*|kommt) (?:ich )?(?:das|dies\S*|es)(?: (?:da|hier|dort|so))?|so(?:\s+(?:viele?|wenige?|hoch|niedrig|teuer|spät|früh|lange))?))?$|^(?:woher|wie) (?:weißt du das|kommt das|hast du das|kommst du darauf|kommst du drauf|kommt das zustande)(?: denn)?$/iu;
const WOHER = /^(?:(?:woher|wie)\s+(?:weißt|weisst)\s+du\s+das|wie\s+(?:hast\s+du\s+das\s+geprüft|kommst\s+du\s+dr?auf)|(?:was|welche\s+\p{L}+)\s+hast\s+du\s+(?:dafür\s+|dazu\s+)?(?:geprüft|gelesen|angeschaut)|bist\s+du\s+(?:dir\s+)?(?:da\s+)?sicher|stimmt\s+das)(?:\s+(?:denn|eigentlich|so\s+genau|wirklich))?$/iu;
// « Mach das » seul est un OUI (unterwegs.js#JA : la proposition que Wily vient de faire), pas « ouvre-le » ; « Mach das auf » ouvre toujours (T1, 24.12.2026)
const ZEIG = /^(?:bitte\s+)?(?:zeig|zeige|öffne)\s+(?:mir\s+|uns\s+)?(?:das|es|den|die|ihn|sie|dies)(?:\s+(?:mal|bitte|auf|an|doch|genauer))*$|^(?:bitte\s+)?mach\s+(?:mir\s+|uns\s+)?(?:das|es|den|die|ihn|sie|dies)(?:\s+(?:mal|bitte|doch))*\s+auf$|^(?:zeig|zeigs|zeig's)(?:\s+(?:mir|uns))?(?:\s+(?:mal|bitte))*$|^(?:das|es)\s+(?:zeigen|öffnen)$/iu;
const SCHICK = /^(?:kannst du\s+)?(?:schick|schicke|schreib|schreibe|sende|send|sag|sage|leite|teil|teile)\s+(.+)$/iu, SCHICKEN = /^(?:kannst du|bitte)\s+(.+?)\s+(?:schicken|schreiben|senden|sagen|mitteilen|weiterleiten)$/iu;
const GEGENSTAND = ganz(String.raw`(?:das|es|dies|bescheid|die antwort|diese antwort|diese info|die info|die liste)`, "iu");
const ALLE = /^(?:ihnen|denen|den beiden|beiden|allen|den leuten|den dreien|allen dreien)$/iu, EINER = /^(?:ihm|ihr|dem|der|dem kollegen|der kollegin|dem mitarbeiter|der mitarbeiterin)$/iu;
const ANDERER_ORT = /^(?:(?:wie sieht es|was ist|wie ist es)\s+)?(?:mit\s+|bei\s+|auf\s+|in\s+|an\s+)*(?:der|die|den)\s+(?:andere[nr]?|zweite[nr]?|übrigen)(?:\s+(?:baustellen?|strecken?|orte?n?))?(?:\s+aus)?$/iu;
const ANDERER_MENSCH = /^(?:(?:wie sieht es|was ist)\s+)?(?:mit\s+|bei\s+)?(?:der|dem|den)\s+andere[nr]?(?:\s+(?:person|kollegen?|mitarbeiter|mann))(?:\s+aus)?$/iu;
const DANKE = /^(?:(?:ok|okay|super|gut|prima|alles klar|sehr gut)[\s,!.]+)?(?:danke|dankeschön|danke schön|danke dir|vielen dank|besten dank)(?:[\s,]+(?:dir|josan|w[iy]l+(?:[iy]e?|ey)|schön|sehr|und|tschüss|tschüß|ciao|bis\s+(?:morgen|dann|bald|später)))*$/iu;
const AUFTRAG_VERB = /^(?:bitte\s+)?(?:schick|schreib|send|sag|gib|verl[aä]nger|trag|leg|setz|zieh|stornier|buch|nimm|mach|ruf|frag|erinner|informier|genehmig|lehn|beend|zahl|überweis|kündig)\p{L}*(?=\s)/iu;
const BIS_WANN = /^(?:bis wann|wie lange(?: noch)?|wann zieht (?:er|sie) aus|bis wann (?:wohnt|bleibt) (?:er|sie)(?: dort| noch)*)$/iu;
/** Ein Auftrag mit « ihm », « ihn », « seine Unterkunft » : der Name der Person, von der gerade die Rede war. `null` : kein Auftrag, kein Fürwort, oder « das/es » (das schickt schicken()). */
function fuerwortImAuftrag(k, name, vorschuss = false) {
  if (!AUFTRAG_VERB.test(k) || /:/.test(k) || GEGENSTAND.test(k)) return null;
  // « Schreib ihr, dass ihre Stunden fehlen » : zuerst die Person, der man schreibt ; « Verlängere seine Unterkunft » : sonst das, was ihr gehört
  let s = k.replace(/(^|\s)(?:ihm|ihn|ihr)(?=,|\s+(?!\p{Lu})|$)/u, `$1${name}`); if (s === k) s = k.replace(/(^|\s)(?:sein|ihr)(?:e[nmrs]?)?\s+(\p{Lu}[\p{L}-]+)/u, `$1$2 von ${name}`); if (s === k) return null;
  const g = /^((?:bitte\s+)?(?:genehmig|lehn)\p{L}*)\s+/iu.exec(s); if (g && s.slice(g[0].length).startsWith(name) && vorschuss) s = `${g[1]} den Vorschuss von ${s.slice(g[0].length)}`;   // « Genehmige ihn » nach der Liste der Vorschüsse
  const v = /^((?:bitte\s+)?verl[aä]nger\p{L}*)\s+/iu.exec(s); if (v && s.slice(v[0].length).startsWith(name)) s = `${v[1]} die Unterkunft von ${s.slice(v[0].length)}`;   // « Verlängere ihn bis zum 15.01. » : seinen Aufenthalt
  s = s.replace(/(^|\s)(\d{1,2}\.\d{1,2})$/u, "$1$2.");   // « bis zum 15.01. » : der Punkt gehört zum Datum
  return /\b(?:adresse|anschrift)\s*$/iu.test(s) ? `${s} seiner Unterkunft` : s;
}
/** Nach einer Antwort über die Fahrt einer Person : « Verschieb ihn auf 6:30 Uhr », « Nimm Cleo Musterfeld da raus », « Ändere den Treffpunkt auf … » : das Auto und der Tag von eben (A5, 24.12.). */
function fahrtImAuftrag(k, name, wann, personen) {
  if (/:\s/.test(k)) return null; const tag = ZEIT.test(k) || !wann ? "" : ` ${wann}`, fremd = L(personen).some((p) => p !== name && k.includes(p)), selbst = k.includes(name);
  let m = /^(?:bitte\s+)?(?:verschieb|verleg)\p{L}*\s+(?:ihn|sie|es|das auto|den wagen|die abfahrt|die fahrt)\s+((?:auf|um)\s+\d.*)$/iu.exec(k); if (m && !fremd) return `Verschieb die Abfahrt von ${name}${tag} ${m[1]}`;
  m = /^(?:[Bb]itte\s+)?(?:[Nn]imm|[Hh]ol|[Ss]treich)\p{L}*\s+(\p{Lu}.+?)\s+(?:da|dort)(?:\s+wieder)?\s+(?:raus|heraus)$/u.exec(k); if (m && !selbst) return `Nimm ${m[1]}${tag} aus dem Auto von ${name}`;
  m = /^((?:bitte\s+)?(?:änder|verschieb|verleg|setz|leg)\p{L}*\s+(?:den\s+|die\s+)?(?:treffpunkt|abfahrt|abfahrtszeit))(\s+(?:auf|nach|zum|zur|zu|um)\s+.+)$/iu.exec(k); if (m && !fremd && !selbst) return `${m[1]} von ${name}${tag}${m[2]}`;
  return null;
}
const WARUM_ANDERS = /^(?:warum|wieso|weshalb|woher kommt)(?:\s+(?:ist|sind|war|waren|wurde|wird|hat|bekommt|kommt))?(?:\s+(?:das|es|er|sie|der lohn|die auszahlung|der betrag|der unterschied|denn|jetzt|so|viel|plötzlich|auf einmal))*\s+(?:mehr|weniger|höher|niedriger|gestiegen|gesunken|anders|geändert)(?:\s+(?:geworden|als (?:vorher|davor|im vormonat|letzten monat)))?$/iu;
const WER_NICHT = /^(?:wer|welche|bei wem)(?:\s+(?:ist|sind|denn|noch))*\s+(?:nicht|schon|bereits)(?:\s+(?:freigegeben|frei))?$/iu;
const GRUSS = /^(?:(?:hallo|hi|hey|moin(?: moin)?|servus|tach|grüß (?:dich|gott)|guten (?:morgen|tag|abend)|n'?abend)(?:[\s,]+(?:josan|w[iy]l+(?:[iy]e?|ey)|zusammen))?|(?:hallo |hi |hey |na[,]? )?(?:(?:josan|w[iy]l+(?:[iy]e?|ey))[,]? )?(?:wie geht'?s(?: dir)?|wie geht es dir)(?:[\s,]+(?:josan|w[iy]l+(?:[iy]e?|ey)))?)$/iu;
const ADE = /^(?:tschüss|tschau|ciao|bis (?:später|morgen|dann|bald)|auf wiedersehen|schönen (?:feierabend|abend|tag)|gute nacht|mach'?s gut|frohe weihnachten|schöne (?:feiertage|weihnachten)|guten rutsch|frohes neues(?: jahr)?)(?:[\s,]+(?:dir|josan|w[iy]l+(?:[iy]e?|ey)|noch))*$/iu;
/** Ein Gruß bekommt einen Gruß, mit der Tageszeit von Berlin, und einen Satz, wie es weitergeht. Kein Lesen, kein Recht. */
function grussAntwort(q, jetzt) {
  const k = txt(q).replace(/[?.!\s]+$/u, "");
  if (ADE.test(k)) return F(/weihnacht|feiertag/iu.test(k) ? "Frohe Weihnachten." : /rutsch|neues/iu.test(k) ? "Guten Rutsch." : /nacht/iu.test(k) ? "Gute Nacht." : /feierabend/iu.test(k) ? "Schönen Feierabend." : "Bis später.");
  if (!GRUSS.test(k)) return null;
  const h = Number(new Intl.DateTimeFormat("de-DE", { hour: "2-digit", hour12: false, timeZone: "Europe/Berlin" }).format(jetzt || new Date()).slice(0, 2)), tag = h < 11 ? "Guten Morgen." : h < 18 ? "Guten Tag." : "Guten Abend.";
  return F(/wie geht/iu.test(k) ? "Mir geht es gut, danke." : tag, { mehr: ["Frag mich etwas, oder gib mir einen Auftrag. Zum Beispiel: „Was muss ich heute tun?“"] });
}
const FRAGT = /^(?:wer|wen|wem|was|wie|wo|wohin|woher|wann|welche[rsnm]?|gibt|hat|haben|ist|sind|kann|können|fehlt|fehlen|arbeitet|arbeiten|braucht|brauchen|kommt|kommen|fährt|schläft|warum|wieso)(?![\p{L}])/iu;
const DORT = ganz(String.raw`(?:dort|an (?:dem|diesem) tag|am (?:selben|gleichen) tag|auf (?:der|dieser) baustelle|bei (?:der|dieser) baustelle)`, "iu");
const FUERWORT = ganz(String.raw`(?:er|ihn|ihm|sie)`, "u"), SIE_KEINE = ganz(String.raw`sie`, "u");
const VIELE = ganz(String.raw`(?:sind|haben|arbeiten|kommen|fahren|schlafen|brauchen|verdienen)\s+sie`, "iu");

const F = (kopf, { mehr = [], frage = "", chips = [], grenze = "", gesten = [] } = {}) => ({ sprache: "de", art: frage ? "praezisierung" : "antwort", folge: true,
  saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).map((t) => ({ text: t })), ...(grenze ? [{ text: grenze, grenze: true }] : []), ...(frage ? [{ text: frage }] : [])], gesten, ...(chips.length ? { vorschlaege: chips } : {}) });

/** Les cases dites, et les mots qui restent : aucun mot de trop, la phrase n'est QUE des cases (« am Dienstag », « Max Muster », « bei Gleis Beispiel »). */
export function cases(t, { woerter, jetzt }) {
  const z = ZEIT.exec(t), ohne = z ? `${t.slice(0, z.index)} ${t.slice(z.index + z[0].length)}` : t;
  const namen = teile(ohne).filter((w) => L(woerter.personen).some((p) => teile(p).includes(w)));   // « Ben » : un nom d'ici, même si le mot existe dans une autre langue
  const f = erkennen(`⇢x-f1 ${ohne}`, { woerter, jetzt, namen }) || {}, da = new Set(L(f.verstanden).filter((v) => v.feld !== "zeit").flatMap((v) => teile(v.text)));
  if (f.offen) L(f.offen.worte).forEach((w) => da.add(w));
  const alle = teile(ohne), rest = alle.filter((w) => !da.has(w) && !FUELL.has(w));
  const wort = (feld) => { const v = L(f.verstanden).find((x) => x.feld === feld); return v ? teile(v.text) : null; };
  return { zeit: z ? txt(z[0]) : null, person: f.person || null, ort: f.baustelle || null, offen: f.offen || null, etwas: !!(z || da.size), rest, wort, f };
}

/** Le temps d'une question déjà comprise, en mots que la prochaine phrase peut porter. */
export function zeitText(z, heute = "", roh = "") {
  if (!z || !z.genannt) return "";
  if (z.tag) return z.tag === heute ? "heute" : `am ${datum(z.tag)}`;
  if (z.genannt === "spanne") return roh;   // « am Wochenende », « an Weihnachten » : les mots d'avant
  if (z.genannt === "woche" && z.woche) return `in KW ${z.woche.kw}`;
  return z.genannt === "monat" && z.monat ? `im ${monatWort(z.monat)}` : "";
}
const anhaengen = (satz, stueck) => (stueck ? `${txt(satz).replace(/[?.!\s]+$/u, "")} ${stueck}?` : txt(satz));

const WOCHENTAG = [["montag"], ["dienstag"], ["mittwoch"], ["donnerstag"], ["freitag"], ["samstag", "sonnabend"], ["sonntag"]], TAG_NACKT = new RegExp(`^(?:am\\s+)?(${TAGE})$`, "iu");
/** « Wer arbeitet am 04.01. …? », « und am Dienstag? » : le mardi de CETTE semaine-là, pas celui qui vient. Un jour passé ne répond pas à une question sur l'avenir, ni l'inverse. */
export function tagDerWoche(zeit, alt, satz, heute, jetzt) {
  const m = TAG_NACKT.exec(txt(zeit)), i = m ? WOCHENTAG.findIndex((l) => l.includes(m[1].toLowerCase().replace(/s$/, ""))) : -1;
  if (i < 0 || !alt || !["tag", "woche", "spanne"].includes(alt.genannt) || !alt.woche) return null;
  let iso = berlinTagPlus(alt.woche.montag, i); const vorbei = VORBEI.test(flach(satz)), bezug = alt.tag || alt.woche.sonntag;
  if (vorbei ? iso > heute : iso < heute && bezug >= heute) iso = berlinTagPlus(iso, vorbei ? -7 : 7);
  return zeitLesen(zeit, jetzt).tag === iso ? null : `am ${datum(iso)}`;   // le mot dit déjà ce jour-là : il reste
}

/** La question d'avant, ses cases remplacées : pour les réponses qui ne viennent pas du catalogue (le jumeau, la route, le Faktenraum). */
export function eingesetzt(satz, c, o) {
  const alt = cases(satz, o); let s = txt(satz);
  if (c.zeit) { const z = ZEIT.exec(s); s = z ? s.slice(0, z.index) + mitVor(c.zeit) + s.slice(z.index + z[0].length) : anhaengen(s, mitVor(c.zeit)); }
  if (c.ort) { const w = alt.wort("ort"); s = w ? mitName(s, w, c.ort) : anhaengen(s, `bei ${c.ort}`); }
  if (c.person) { const w = alt.wort("person"); s = w ? mitName(s, w, c.person) : anhaengen(s, `für ${c.person}`); }
  return s;
}

/**
 *  @param G  ce que Josan garde de la dernière question répondue : { satz, stand, kopf, zeilen, grenze, quelle, verstanden, personen, orte, geste }
 *  @param o.woerter · o.jetzt · o.drole (null : un Mitarbeiter) · o.wahl : les choix que Josan vient de proposer · o.orteAm(iso) les Baustellen de ce jour (null : le plan n'est pas lu) · o.auftragOffen : un ordre attend son « Ja »
 */
export function folgeLesen(roh, G, o = {}) {
  const q = txt(roh).replace(/[?.!\s]+$/u, ""); if (!q || q.length > 200) return null;
  const mitUnd = /^(?:und|aber)(?=[\s,])/iu.test(q), k = q.replace(VORN, "").trim() || q, z = { woerter: o.woerter || {}, jetzt: o.jetzt || new Date(), drole: o.drole || null }, heute = berlinTag(z.jetzt);

  if (DANKE.test(q)) return { f: F("Gern.") };
  if (o.auftragOffen && /\s(?:auch|ebenfalls|genauso)$/iu.test(q)) return null;   // « Und Gesa Platzhalter auch » : das gehört zum Auftrag, der auf sein « Ja » wartet (korrektur1224.js)
  const gruss = grussAntwort(q, z.jetzt); if (gruss) return { f: gruss };   // « Guten Morgen », « Hallo Josan », « Wie geht's? », « Tschüss » (A5, 24.12.)
  const w = flach(q), wahl = L(o.wahl).filter((v) => flach(v.text) === w), teil = wahl.length ? wahl : L(o.wahl).filter((v) => teile(q).length <= 3 && teile(q).every((x) => teile(v.text).includes(x))); if (teil.length === 1) return { satz: teil[0].frage };   // Josan a demandé « Wen meinst du? » : le nom suffit
  const nochNicht = () => ({ f: F("Die Antwort davor lese ich gerade noch. Frag bitte gleich noch einmal.") }), nichts = { f: F("Davor hast du mich noch nichts gefragt.", { mehr: ["Stell mir zuerst eine Frage, zum Beispiel: Wer arbeitet morgen?"] }) }, leer = G && G.wartet, fehlt = G && G.rueck ? { f: F("Dafür fehlt mir noch deine Antwort.", { mehr: [G.kopf] }) } : null;
  // « Warum ist das mehr? » nach dem Lohn einer Person, « Und wer nicht? » nach den Freigaben : die Frage, die das beantwortet (A5, 24.12.)
  if (G && !leer && G.stand && WARUM_ANDERS.test(k) && ["lohn-f14", "lohn-f13"].includes(G.stand.id) && G.stand.person) return { satz: `Warum hat sich der Lohn von ${G.stand.person} geändert?` };
  if (G && !leer && G.stand && G.stand.id === "lohn-f16" && !G.stand.person && WER_NICHT.test(k)) { const wann = zeitText(G.stand.zeit, heute, G.zeitWort); return { satz: /nicht/iu.test(k) ? `Wessen Lohn ist${wann ? ` ${wann}` : ""} noch nicht freigegeben?` : `Wer ist${wann ? ` ${wann}` : ""} freigegeben?` }; }
  if (G && !leer && !o.auftragOffen && G.stand && G.stand.id === "lohn-f16" && !G.stand.person && /^(?:dann\s+)?gib\s+(?:sie|die|alle|diese)(?:\s+(?:alle|bitte|jetzt|löhne))*\s+frei$/iu.test(k)) { const wann = zeitText(G.stand.zeit, heute, G.zeitWort); return { satz: `Gib alle Löhne${wann ? ` ${wann}` : ""} frei` }; }   // « Gib sie alle frei » nach der Liste der Freigaben
  if (G && !leer && G.stand && G.stand.id === "ln-f1" && G.stand.baustelle && WOHER.test(k)) return { satz: woherFrage(G.stand) };   // MA-3 26.12 : die Belege, nicht nur der Name der Quelle
  if (WARUM.test(k)) return !G || (z && z.drole === null && /^Gut, ich (?:mache|frage) n/u.test(G.kopf || "")) ? (z && z.drole === null ? null : nichts) : leer ? nochNicht() : fehlt || { f: warumAntwort(G, heute) };
  if (ZEIG.test(k)) return !G ? nichts : leer ? nochNicht() : G.geste ? { geste: G.geste } : { f: F("Dazu gibt es keine eigene Seite zum Öffnen.", { mehr: ["Alles, was ich dazu gelesen habe, steht in der Antwort."] }) };
  if (G && !leer && !G.rueck && !o.auftragOffen) { const nf = nachfrageLesen(k, G); if (nf) return nf; }   // « Von wem? », « Seit wann? », « Und welche noch? » (relance1224.js)
  // « Schick ihm die Adresse », « Verlängere seine Unterkunft bis Ende Januar », « Bis wann? » : die Person der letzten Antwort (A5, 24.12.) ; steht ein anderer Name im Satz, ist « sein » der seine (25.12. : « Schick Enno, dass sein Ausweis fehlt » nannte Sverre)
  if (G && !leer && !o.auftragOffen) { const eine = (G.stand && G.stand.person) || (L(G.personen).length === 1 ? G.personen[0] : null), andere = eine && L(z.woerter.personen).some((p) => p !== eine && teile(p).some((x) => x.length > 2 && !teile(eine).includes(x) && teile(k).includes(x))), s = eine && !andere ? fuerwortImAuftrag(k, eine, /vorschuss|vorschüsse/iu.test(txt(G.satz))) : null; if (s) return { satz: s };
    if (eine && G.stand && /^fg-/.test(G.stand.id || "")) { const tagDa = /(\d{2}\.\d{2}\.\d{4})/.exec(txt(G.kopf)), fs = fahrtImAuftrag(k, eine, zeitText(G.stand.zeit, heute, G.zeitWort) || (tagDa ? `am ${tagDa[1]}` : ""), z.woerter.personen); if (fs) return { satz: fs }; }
    if (G.stand && G.stand.haus && AUFTRAG_VERB.test(k) && !/:/.test(k) && /(^|\s)dort(?=\s|$)/iu.test(k)) return { satz: k.replace(/(^|\s)dort(?=\s|$)/iu, (_, v) => `${v}in ${G.stand.haus}`) };   // « Buche Enno Sandmark dort ein Bett »
    if (eine && G.stand && G.stand.id === "unt-f3" && BIS_WANN.test(k)) return { satz: `Wann zieht ${eine} aus?` }; }
  if (G && !leer) { const sd = schreibDenen(k, G, z); if (sd) return sd; }
  const an = /\bdass\s|:\s\S/iu.test(k) ? null : SCHICK.exec(k) || SCHICKEN.exec(k); /* S2 25.12 : « Sag der Einsatzleitung Bescheid, dass Enno krank ist » trägt seinen Text selbst */ if (an) return schicken(an[1], G || {}, z, !G ? nichts : leer ? nochNicht() : fehlt);
  if (!G) return null;

  // « nein, ich meinte Freitag » : la même question, la case corrigée. Un ordre qui attend son « Ja » se corrige chez lui.
  let n = k.replace(NEIN, "").trim(), korrektur = n !== k; const m = SONDERN.exec(n) || MEINTE.exec(n); if (m) { n = txt(m.slice(1).find(Boolean)); korrektur = true; }
  if (korrektur && (o.auftragOffen || !n)) return null;

  const orte = L(G.orte), ort = (G.stand && G.stand.baustelle) || (orte.length === 1 ? orte[0] : null), wer = (G.stand && G.stand.person) || null;
  if (ANDERER_ORT.test(n)) return andererOrt(ort, G, o, heute);
  if (ANDERER_MENSCH.test(n)) { const l = L(G.personen).filter((p) => p !== wer); return !l.length ? null : l.length === 1 ? weiter({ person: l[0] }, `und ${l[0]}?`, G, z) : { f: F("Da sind mehrere.", { frage: "Wen meinst du?", chips: l.slice(0, 8).map((p) => ({ text: p, frage: `und ${p}?` })) }) }; }

  const c = cases(n, z);
  // « Und in Haus Übungsblick? » nach « Wer wohnt in Pension Probe? » : dieselbe Frage, das andere Haus (A5, 24.12.)
  if (c.f && c.f.haus && !c.rest.length && !c.person && !c.ort && G.stand && G.stand.haus && c.f.haus !== G.stand.haus && (mitUnd || korrektur)) { const re = new RegExp(String(G.stand.haus).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), "iu"); if (re.test(txt(G.satz))) return { satz: txt(G.satz).replace(re, () => c.f.haus) }; }
  if (c.etwas && !c.rest.length && (mitUnd || korrektur || k !== q || teile(n).length <= 4)) return weiter(c, `und ${n}?`, G, z, q);

  // « und wer fehlt? » : un nouveau sujet au même endroit, le même jour. « Wer fehlt morgen bei Nord? » : une question entière, rien n'est repris.
  const da = DORT.exec(n), dort = da && !ort && /baustelle/iu.test(da[0]) ? null : da; if (!FRAGT.test(n) || !(mitUnd || korrektur || dort || FUERWORT.test(n))) return null;
  if (!dort && !mitUnd && !korrektur && /^(?:wer|welche\p{L}*)\s.*\s(?:obwohl|weil|wenn|dass|ob|bevor|nachdem)\s+(?:er|sie)(?!\p{L})/iu.test(n)) return null;   // A1 26.12 : « wer ist nicht gekommen, obwohl er im Plan stand » : « er » ist der Gefragte, nicht die Person von eben
  let s = n, neu = false; const eine = wer || (L(G.personen).length === 1 ? G.personen[0] : null);
  if (dort) { s = txt(s.replace(DORT, " ")); neu = true; }
  if (!c.person && !c.offen && FUERWORT.test(s) && !VIELE.test(s)) {
    if (eine) { s = s.replace(FUERWORT, eine); neu = true; if (G.stand && /^lohn-/.test(G.stand.id || "") && /stunden/iu.test(s) && !c.zeit) { const wann = zeitText(G.stand.zeit, heute, G.zeitWort); if (wann) s = anhaengen(s, wann); } }   // « Wie viele Stunden hat er gearbeitet? » nach dem Lohn im November : derselbe Monat
    else if (L(G.personen).length > 1 && !SIE_KEINE.test(s) && !/(?:^|\s)(?:einer|jemand|irgendwer|niemand|keiner|wer)\s.*\s(?:er|sie|ihm|ihn)(?!\p{L})/iu.test(s)) return { f: F("Da sind mehrere Personen.", { frage: "Wen meinst du?", chips: G.personen.slice(0, 8).map((p) => ({ text: p, frage: `${s.replace(FUERWORT, p)}?` })) }) };
  }
  if (mitUnd || korrektur || dort) {
    const zeit = c.zeit || /^wann(?![\p{L}])/iu.test(s) ? "" : G.stand ? zeitText(G.stand.zeit, heute, G.zeitWort) : txt((ZEIT.exec(txt(G.satz)) || [])[0]);
    const platz = c.ort || c.person || (eine && s.includes(eine)) || /^(?:wo|wohin|welche baustelle)/iu.test(s) || ganz(String.raw`(?:insgesamt|überall|gesamt|alle[nr]? baustellen)`, "iu").test(s) ? "" : dort && G.stand && G.stand.haus && !c.f.haus ? `in ${G.stand.haus}` : ort ? `bei ${ort}` : "";
    if (zeit || platz) { s = anhaengen(s, [zeit, platz].filter(Boolean).join(" ")); neu = true; }
  }
  return neu ? { satz: /\?$/.test(s) ? s : `${s}?` } : null;
}

const FELDER = ["person", "baustelle", "kunde", "fahrzeug", "artikel", "haus", "auftrag"];
const zeitGleich = (a, b) => (a && a.genannt ? `${a.genannt}|${a.tag || (a.spanne && a.spanne.von) || (a.genannt === "woche" ? a.woche.montag : a.monat)}` : "") === (b && b.genannt ? `${b.genannt}|${b.tag || (b.spanne && b.spanne.von) || (b.genannt === "woche" ? b.woche.montag : b.monat)}` : "");
/** La phrase entière d'avant avec la nouvelle case, si le catalogue y lit bien la même question et les mêmes autres cases ; sinon null. Elle garde aussi ce qui n'est pas une case (« als Sakra »). */
function ganzerSatz(alt, c, G, z) {
  if (!alt || /^(?:und|aber)\b/iu.test(alt)) return null;
  const satz = eingesetzt(alt, c, z), r = erkennen(schriftlich(satz, z.woerter, z.drole || null), { ...z, ma: !z.drole }), neu = { person: c.person, baustelle: c.ort };
  const vorher = (erkennen(schriftlich(alt, z.woerter, z.drole || null), { ...z, ma: !z.drole }) || {}).id;   // dieselbe Frage wie davor, so wie sie heute gelesen wird
  if (!r || (r.id !== G.stand.id && r.id !== vorher) || r.offen || !FELDER.every((k) => (r[k] || null) === (neu[k] || G.stand[k] || null))) return null;
  const kern = (t) => [...new Set(cases(txt(t), z).rest)].sort().join(" "); if (kern(r.text) !== kern(G.stand.text)) return null;   // « steht leer », « als Sakra » : dit avant, dit encore
  return (c.zeit ? r.zeit.genannt : zeitGleich(r.zeit, G.stand.zeit)) ? satz : null;
}
/** La même question avec d'autres cases : la phrase entière, sinon « und … ? » (le catalogue tient les cases de la question d'avant), sinon la phrase d'avant remplie (jumeau, route, Faktenraum). */
function weiter(c, kurz, G, z, gesagt = "") {
  const heute = berlinTag(z.jetzt), tag = c.zeit ? tagDerWoche(c.zeit, G.stand ? G.stand.zeit : zeitLesen(txt(G.satz), z.jetzt), G.satz, heute, z.jetzt) : null;
  if (tag) { kurz = kurz.replace(c.zeit, tag); c = { ...c, zeit: tag }; }
  if (c.person && !c.ort && !c.zeit) kurz = `und ${c.person}?`;   // le nom entier
  const glatt = (t) => flach(t).replace(/[^a-z0-9]+/g, " ").trim(), voll = G.stand && G.stand.id && !c.offen && !Object.keys(c.f || {}).some((k) => FELDER.slice(2).includes(k) && c.f[k]) ? ganzerSatz(G.satz, c, G, z) || ganzerSatz(G.stand.text && `⇢${G.stand.id} ${G.stand.text}`, c, G, z) : null;
  if (voll) { const nackt = voll.replace(/^⇢\S+\s+/, ""); const neu = nackt !== voll ? (erkennen(schriftlich(nackt, z.woerter, z.drole || null), { ...z, ma: !z.drole }) || {}).id : "", wer = (i) => (i === "plan-f1" ? "frei-f1" : i); return { satz: neu && wer(neu) === wer(G.stand.id) ? nackt : voll }; }   // « Wer arbeitet » : zwei Leser, eine Antwort
  if (G.stand && G.stand.id) return !tag && glatt(gesagt) === glatt(kurz) ? null : { satz: kurz };
  return G.satz ? { satz: eingesetzt(G.satz, c, z) } : null;
}

function andererOrt(ort, G, o, heute) {
  const jetzt = o.jetzt || new Date(), alt = G.stand ? G.stand.zeit : zeitLesen(txt(G.satz), jetzt), r = alt && alt.genannt ? zeitraum({ zeit: alt }) : { art: "tag", von: heute, bis: heute }, tage = [];
  for (let t = r.von; t <= r.bis && tage.length < 31; t = berlinTagPlus(t, 1)) tage.push(t);
  const alle = o.orteAm ? o.orteAm(tage) : null, wann = r.von === heute && r.bis === heute ? "heute" : r.von === r.bis ? `am ${tagWort(r.von)}` : `vom ${datum(r.von)} bis ${datum(r.bis)}`;
  if (!alle) return { f: F("Der Wochenplan ist dafür gerade nicht gelesen.", { frage: "Welche Baustelle meinst du? Schreib bitte ihren Namen." }) };
  const l = alle.filter((x) => flach(x) !== flach(ort || ""));
  if (!l.length) return { f: F(ort ? `Eine andere Baustelle steht ${wann} nicht im Wochenplan, nur ${ort}.` : `Im Wochenplan steht ${wann} keine Baustelle.`) };
  if (l.length === 1) return weiter({ ort: l[0] }, `und bei ${l[0]}?`, G, { woerter: o.woerter || {}, jetzt, drole: o.drole || null });
  return { f: F(`${wann[0].toUpperCase()}${wann.slice(1)} stehen noch ${l.length} ${ort ? "andere " : ""}Baustellen im Wochenplan.`, { frage: "Welche meinst du?", chips: l.slice(0, 8).map((x) => ({ text: x, frage: `und bei ${x}?` })) }) };
}

/** « schick ihm das » : à la personne dont on parle, la réponse de Josan. null : la phrase porte son propre texte, elle va son chemin d'hier. */
function schicken(rest, G, z, nichtJetzt = null) {
  if (!GEGENSTAND.test(rest) || /:/.test(rest)) return null;
  const an = txt(rest.replace(GEGENSTAND, " ").replace(ganz(String.raw`(?:bitte|mal|weiter|mit|als nachricht|per nachricht|eine|an|doch|auch|gleich|jetzt)`, "giu"), " "));
  const p = L(G.personen), text = [G.kopf, ...L(G.zeilen).slice(0, 4)].map((t) => txt(t).replace(/[.;,\s]+$/u, "")).filter(Boolean).join("; ").slice(0, 300);
  const satz = (wen) => `Schick ${wen} eine Nachricht: ${text}.`, wahl = (kopf) => ({ f: F(kopf, { frage: "An wen soll ich es schicken?", ...(p.length ? { chips: p.slice(0, 8).map((x) => ({ text: x, frage: satz(x) })) } : {}) }) });
  if (G.refus || /nicht gelesen/u.test(G.kopf || "")) nichtJetzt = { f: F("Da gibt es noch nichts zu schicken.", { mehr: [G.refus ? "Die letzte Antwort durfte ich dir nicht geben." : "Die letzte Antwort konnte ich nicht lesen."] }) };
  if (nichtJetzt) return !an || ALLE.test(an) || EINER.test(an) || cases(an, z).person ? nichtJetzt : null;
  if (ALLE.test(an)) return p.length ? { satz: satz(p.length === 1 ? p[0] : `${p.slice(0, -1).join(", ")} und ${p.at(-1)}`) } : wahl("In der letzten Antwort steht keine Person.");
  if (!an || EINER.test(an)) { const eine = an ? (G.stand && G.stand.person) || (p.length === 1 ? p[0] : null) : null; return eine ? { satz: satz(eine) } : wahl(p.length ? "In der letzten Antwort stehen mehrere Personen." : "In der letzten Antwort steht keine Person."); }
  const c = cases(an, z); return c.person && !c.rest.length && !c.zeit && !c.ort ? { satz: satz(c.person) } : null;
}

/** S1 26.12 : « Schreib denen, dass sie Handschuhe mitbringen sollen » nach einer Antwort mit drei Personen ging nur an die erste. Es sind alle aus dieser Antwort ; nennt sie keine, oder passt « die beiden » nicht, fragt Wily. */
const DENEN = /^(?:bitte\s+|dann\s+)*(?:schreib|sag|schick|send|gib)\p{L}*\s+(?:bitte\s+|mal\s+)*(ihnen|denen|den\s+beiden|beiden|den\s+dreien)(?=[\s,:]|$)(?!\s*,?\s*(?:im|in|vom|von|bei|auf|aus|die|wo|wer)\s)[\s,:]*(?:(?:bitte|mal|auch|noch)\s+(?=dass\s|eine\s))*(.*)$/iu;
const IHR = { sollen: "sollt", müssen: "müsst", können: "könnt", dürfen: "dürft" }, gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function schreibDenen(k, G, z) {
  const m = z.drole ? DENEN.exec(k) : null; if (!m) return null; let t = txt(m[2]).replace(/^(?:kurz\s+)?(?:eine?\s+)?(?:nachricht|mitteilung)(?:\s*[,:]\s*|\s+(?=dass\s)|$)/iu, "");
  if (GEGENSTAND.test(t) || cases(t.split(/\s/u)[0], z).person || (/^(?:bitte\s+)?(?:schick|send|gib)/iu.test(k) && t && !/^dass\s/iu.test(t) && !/:/u.test(k))) return null;   // « Schick denen das » : schicken() ; « Gib ihnen den Bus 6 » ist kein Brief
  const p = G.refus || G.rueck ? [] : L(G.personen), zwei = /beiden/iu.test(m[1]) ? 2 : /dreien/iu.test(m[1]) ? 3 : 0;
  if (!p.length || (zwei && p.length !== zwei)) return { f: F(p.length ? `In der letzten Antwort stehen ${p.length === 1 ? "eine Person" : `${p.length} Personen`}: ${p.slice(0, 8).join(", ")}${p.length > 8 ? " und weitere" : ""}.` : "In der letzten Antwort steht keine Person.", { frage: "An wen soll ich schreiben? Nenn mir bitte die Namen." }) };
  const d = /^dass\s+(.+)$/iu.exec(t); if (d) { const so = /^(?:sie|die)\s+(.+)\s(sollen|müssen|können|dürfen)$/iu.exec(d[1]), sie = so ? null : /^(?:sie|die)\s+(.+)\s(\p{Ll}+)n$/u.exec(d[1]); t = so ? `Ihr ${IHR[so[2].toLowerCase()]} ${so[1]}` : sie ? `Bitte denkt daran, dass ihr ${sie[1]} ${{ sind: "seid", haben: "habt" }[`${sie[2]}n`] || `${sie[2].replace(/([dt])e$/u, "$1e-").replace(/e$/u, "").replace(/-$/u, "")}t`}` : `Bitte denkt daran, dass ${d[1]}`; }
  return { satz: `Schick ${p.length === 1 ? p[0] : `${p.slice(0, -1).join(", ")} und ${p.at(-1)}`} eine Nachricht${t ? `: ${gross(t)}.` : ""}` };
}

/** « warum? » : d'où vient la dernière réponse, pour quoi elle compte, et ce qui lui manque. Aucune raison inventée. */
function warumAntwort(G, heute) {
  if (G.refus) return F(G.kopf, { mehr: ["Das hängt an deinem Profil in der App."] });
  if (/nicht gelesen/u.test(G.kopf)) return F("Ich konnte die Daten dafür gerade nicht lesen, deshalb sage ich dazu nichts.", { grenze: G.grenze || "", gesten: G.geste ? [G.geste] : [] });
  const s = G.stand || {}, fuer = [s.person, s.baustelle, s.kunde, s.fahrzeug, s.artikel, s.haus, s.auftrag, s.zeit && s.zeit.genannt ? (s.zeit.tag ? (s.zeit.tag === heute ? `heute, ${datum(heute)}` : tagWort(s.zeit.tag)) : zeitText(s.zeit, heute, G.zeitWort)) : ""].filter(Boolean);
  const z = L(G.zeilen).filter((t) => !/\?\s*$/u.test(txt(t))).slice(0, 4);
  return F(G.quelle ? `Das steht so hier: ${G.quelle}.` : "Das steht so in den Daten der App.", {
    mehr: [fuer.length ? `Geschaut habe ich nach: ${fuer.join("; ")}.` : "", G.kopf ? `Daraus folgt: ${G.kopf}` : "", z.length ? `Dazu gehört: ${z.map((t) => t.replace(/[.\s]+$/u, "")).join("; ")}.` : ""], grenze: G.grenze || "", gesten: G.geste ? [G.geste] : [] });
}

/** Ce que Josan garde d'une réponse : la phrase posée, ses cases (`stand`, null hors du catalogue), ce qui a été dit, et qui y est nommé. `f` null : la réponse arrive encore. */
export function gemerkt(satz, stand, f, woerter = {}) {
  const S = L(f && f.saetze), fertig = !!f && f.art !== "refus", rueck = !!f && f.art === "praezisierung" && !f.kurz, glatt = (l) => ` ${l.filter((s) => !s.grenze).map((s) => flach(`${s.text || ""} ${s.karte ? `${s.karte.name || ""} ${s.karte.zeile || ""}` : ""}`).replace(/[^a-z0-9]+/g, " ")).join(" ")} `;
  const drin = (l, aus = S) => { const alles = glatt(aus), da = [...new Set(L(l).map(txt).filter(Boolean))].map((n) => [n, teile(n).join(" ")]).filter(([, w]) => w && alles.includes(` ${w} `)); return da.filter(([, w]) => !da.some(([, v]) => v !== w && v.includes(w))).map(([n]) => n); };
  const kopf = S.find((s) => s.kopf) || S[0] || null, g = L(f && f.gesten).find((x) => x && (x.art === "navigation" || x.art === "zwilling") && x.ziel);
  return { satz: txt(satz), stand: stand || null, zeitWort: txt((ZEIT.exec(txt(satz)) || [])[0]), wartet: !f, rueck, kopf: kopf ? txt(kopf.text) : "", zeilen: fertig && !rueck ? S.filter((s) => s !== kopf && !s.grenze && !(f.kurz && /\?$/u.test(txt(s.text)))).map((s) => txt(s.text)) : [],
    grenze: txt((S.find((s) => s.grenze) || {}).text), quelle: txt((kopf && kopf.quelleText) || ""), personen: (() => { const da = drin(woerter.personen, S.filter((s) => !/^(?:nicht eingeplant|frei)\b/iu.test(txt(s.text)))); return da.length ? da : drin(woerter.personen); })(), orte: drin(woerter.baustellen), geste: g || null, refus: !!f && f.art === "refus" };
}
