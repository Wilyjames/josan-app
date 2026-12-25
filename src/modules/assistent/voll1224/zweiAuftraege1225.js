// S5, 25.12.2026 (Auftrag von COORD : zwei Bitten in einem Satz, 3 von 33 richtig) — EIN SATZ MIT ZWEI BITTEN WIRD ZU ZWEI KARTEN, EINE NACH DER ANDEREN.
// « trag die alba krank ein heute und morgen und nimm sie aus dem plan » : zuerst die Krankmeldung, dann der Plan. Was die zweite Bitte nicht noch einmal sagt (die Person, den Tag, den Betrag), steht in der ersten.
// Geschnitten wird nur, wo nach dem « und » oder dem Komma wirklich eine neue Bitte oder Frage beginnt. Der Text einer Nachricht (« sag ihm, er soll … und … ») bleibt ganz. PUR.
import { mundart } from "./maMundart1225.js"; import { ausNebensatz } from "../ausNebensatz1225.js"; import { notfallStufe } from "../notfall1225.js"; import { txt, maVon } from "../handelnBueroHilfe.js"; import { istAenderungsauftrag } from "../../../lib/assistent/auftragOffen1224.js"; import { werteImSatz, gross } from "./werteImSatz1225.js"; import { tafelSatz } from "./auftragTafel1225.js"; import { genannte } from "./kartenWache.js";

const UND = "(?:und|ond|un|unn|dann|danach|außerdem|anschließend)", SCHNITT = new RegExp(`\\s*[,.;!?]\\s+(?:${UND}\\s+)*|\\s+(?:${UND}\\s+)+`, "giu");
const TUN = "fang|schick|send|schreib|sag|gib|jib|teil|informier|meld|trag|erinner|weis|erstell|mach|leg|plan|verschieb|tausch|such|find|druck|exportier|lad|genehmig|lehn|ordne|setz|nimm|nemm|nehm|stell|stornier|buch|bestell|frag|forder|schließ|sperr|streich|lösch|verlänger|ersetz|korrigier|änder|zieh|hol|bring|zahl|öffne|bereite|rechne|zeig|lass|kündig|vergib|verteil|notier";
const FRAGEWORT = "wer|wen|wem|was|wat|wo|wie|wieviel|wann|warum|welche[rsnm]?|ob|ist|is|isch|sind|hat|hot|hab(?:en|t)?|gibt|kann|war";
const KOPF_TUN = new RegExp(`^(?:bitte\\s+|gleich\\s+|auch\\s+|mir\\s+|mal\\s+|noch\\s+)*(?:${TUN})(?:e|s|en|st|et|t)?(?!\\p{L})`, "iu"), KOPF_FRAGE = new RegExp(`^(?:${FRAGEWORT})(?!\\p{L})`, "iu");
/** « … und das Zimmer auf frei machen », « … ond em januar wieder abzieha » : die Grundform am Ende. */
const ENDE_TUN = /(?:^|\s)(?:\p{L}{2,}(?:ziehen|zieha|tragen|traga|nehmen|legen|schicken|geben|buchen|ändern|sagen|stellen|setzen|löschen|schreiben)|machen|informieren|stornieren|streichen|ändern|bestellen|schicken|buchen|abziehen|abzieha|vergleichen|freigeben|abschließen)(?:\s+(?:bitte|danach|dann|gleich|noch|lassen))*$/iu;
const BRIEF = /^(?:bitte\s+)?(?:sag|schreib|schick|teil|informier|frag|richte)\p{L}*(?!\p{L})/iu, GRUND = /^(?:nemme|nimmer|nimme|nicht\s+mehr|weil|denn|da|damit|dass|wenn|falls|obwohl|sonst|sondern|aber|oder|nicht|nur|statt|auch|bis|ab|am|um|für|mit|ohne|außer)(?!\p{L})/iu;
/** Wem etwas gesagt werden soll, wenn der Text fehlt : « sag dene Leit Bescheid », « sag dit dem fahrer ooch », « sag auch meine Leute ». */
const NUR_WEM = /^(?:bitte\s+)?(?:sag|gib|schreib|informier|teil)\p{L}*\s+(?:(?:das|dit|det|es|des|auch|ooch|bitte|mal)\s+)*(.+?)(?:\s+(?:auch|ooch|bescheid|mit|das|dit|bitte))*$/iu;
/** « …, trag das ein », « korrigier bitte », « druck se aus », « zeig ma schnell » : gehört zum Satz davor, keine zweite Bitte. */
const RUECK = /^(?:bitte\s+)?(?:\p{L}+)(?:\s+(?:sie|mir|mal|ma|mer|uns|doch|das|dit|dat|des|dis|es|se|die|ihn|den|schnell|bitte|auf|ein|ei|so|an|vor|aus|fertig|richtig|gleich|rein|nein|nei|nai|eini|nauf|naus|raus|ab|zu|sofort|jetzt|danke|nach|um|entsprechend|noch|dann|eben|fix|nu|hin|weiter|anfang|daran))*$/iu, HAENGT = /^(?:bitte\s+)?(?:\p{L}+)\s+(?:ihn|sie|es|den|die|das)\s+(?:an\s+)?(?:de[mnr]\s+)?\p{L}+[^,]*$/iu;
const DING_LINKS = /\b(?:mangel|vertrag|beleg|aufgabe|liste|rechnung|bericht|fotos?|dokument|nachweis|maßnahme|plan|datei|angebot|schein|ln)\b/iu, NIE = /(?:^|\s)(?:nicht|nich|ned|net|nie|kein\p{L}*)(?!\p{L})/iu;
const NUR_FRAG = /^(?:bitte\s+)?frag/iu;
const LEUTE = /\b(?:denen|dene|anderen|andern|leuten?|leit|team|kolonne|mannschaft|allen|ihnen|jungs|kollegen)\b/iu;

/** Wo diese Person an dem Tag steht, nach dem Plan. */
function ortVon(welt, name, iso) { for (const w of (welt && welt.data && welt.data.weeks) || []) for (let d = 0; d < 7; d += 1) { const t = w && w.monday && new Date(Date.parse(`${String(w.monday).slice(0, 10)}T12:00:00Z`) + d * 864e5).toISOString().slice(0, 10); if (t !== iso) continue; for (const b of w.blocks || []) if (((b && b.pers) || []).some((p) => { const z = p && p.perDay && p.perDay[d]; return z && (txt(z.gemeldet) === name || txt(z.abgerechnet) === name); })) return txt((b.titles || [])[d]); } return ""; }
const kurz = (w, id, links) => {   // der Text für die anderen : was die erste Bitte ändert
  if (id === "verspaetet") return `${w.wer} kommt ${w.heuteOder} ${w.min} Minuten später`; if (id === "urlaub_entscheiden") return /\b(?:lehn|geht\s+nicht|ablehn|kriegt)/iu.test(w.k) ? `Dein Urlaub geht leider nicht${w.grund ? `, ${w.grund}` : ""}` : "Dein Urlaub ist genehmigt";
  if (w.ort && /\b(?:absag|sag\S*\s.*\bab\b|streich|stornier|fällt\s+aus)/iu.test(w.k) && !w.wer) return `Die Schicht in ${w.ort} ${w.am} fällt aus`;
  if (/^po_/u.test(id) && w.ort) return w.min ? `Die Schicht in ${w.ort} ${w.am} beginnt ${w.min} Minuten ${w.spaeter}` : w.uhr ? `Die Schicht in ${w.ort} ${w.am} beginnt um ${w.uhr} Uhr` : gross(links);
  if (id === "plan-ein") return `${w.leute} arbeitet ${w.am} in ${w.ort}`; if (id === "plan-raus") return `${w.leute} arbeitet ${w.am} nicht`; if (/^krank/u.test(id)) return `${w.leute} ist krank`;
  if (/^(?:ich\s+)?bin\s+krank|^ich\s+.*krank/iu.test(links)) return `Ich bin krank${w.am ? ` und komme ${w.am} nicht` : ""}`; return gross(links);
};
const FAHRT_LINKS = /(?:^|\s)(?:fährt|fahrer|fahren|mitfahr\p{L}*|besatzung|abfahrt|fahrgemeinschaft)(?!\p{L})/iu, NACHFRAGEN = /^erinner\p{L}*\s+mich\b.*(?:^|\s)(?:nachfrag|nachhak|nachschau|nachseh|dran\s+bleib|dranbleib)\p{L}*$/iu;
const FUER = /(^|\s)(?:ihn|ihm|ihr|ihnen|sie|se|(?:den|dem)(?=\s*$|\s+(?:als|raus|weg|aus|ein|gleich|auch|wieder|mit|nach|bei|dann|bitte)(?!\p{L})))(?=\s|$)/iu;
/** Die zweite Bitte, für sich allein gesagt. */
function ganz(rechts, links, { welt, jetzt, kontext, vorher }) {
  let r = txt(rechts).replace(/[\s.!]+$/u, ""); const w = vorher.w, name = w.personen.length === 1 ? w.personen[0] : "", da = genannte(r, maVon(welt)).length;
  const nurWem = BRIEF.test(r) && NUR_WEM.exec(r), wem = nurWem && txt(nurWem[1]);
  if (wem && !/:\s/u.test(r) && wem.split(" ").length <= 4 && !/\bsoll|\bdass\b/iu.test(wem) && !/\b(?:ihm|ihr)\s+\p{L}{2,}\s/iu.test(`${wem} `) && (LEUTE.test(wem) || /\bfahrer/iu.test(wem) || (/^(?:ihm|ihr|em|eam|dem\s+\p{L}+|\p{L}+)$/iu.test(wem) && /\bbescheid|\bauch|\booch|\bdas\b|\bdit\b|\bdes\b/iu.test(r)))) {
    const text = kurz(w, vorher.id, links), dort = w.ort || (name && w.tag ? ortVon(welt, name, w.tag.split(".").reverse().join("-")) : "") || (name && !w.tag ? ortVon(welt, name, w.heute.split(".").reverse().join("-")) : ""), nurSie = /\b(?:ihnen|denen|dene)\b/iu.test(wem); if (/\bfahrer/iu.test(wem) && name) return `Informiere die Besatzung von ${name}${w.am ? ` ${w.am}` : ""}: ${text}`;
    if (LEUTE.test(wem)) return nurSie && w.leute && !w.ort ? `Schick ${w.leute} eine Nachricht: ${text}` : dort && !/\ballen\b/iu.test(wem) ? `Sag allen in ${dort} ${w.am || "heute"} Bescheid: ${text}` : /\bmein|\bteam/iu.test(wem) ? `Schick meinem Team eine Nachricht: ${text}` : /\ballen\b/iu.test(wem) ? `Schick allen eine Nachricht: ${text}` : `Schick eine Nachricht: ${text}`;
    if (/^(?:ihm|ihr|em|eam)$/iu.test(wem) && name) return `Schick ${name} eine Nachricht: ${text}`; if (da) return `Schick ${genannte(r, maVon(welt))[0][0]} eine Nachricht: ${text}`;
  }
  if (NACHFRAGEN.test(r)) { const d = werteImSatz(r, { welt, jetzt }); if (d.am) return `Erinnere mich ${d.am} an: Nachfragen, ${gross(links)}`; }
  const losMit = /^(?:bitte\s+)?(?:sag|schreib|gib)\p{L}*\s+(?:allen|denen|ihnen|den\s+(?:mitfahrern|leuten|anderen))\s+(?:bescheid\s*,?\s+)?(?:dass?\s+)?(.{4,})$/iu.exec(r), fahrer = losMit && FAHRT_LINKS.test(links) && genannte(links, maVon(welt)).filter((l) => l.length === 1).map((l) => l[0])[0];
  if (fahrer) return `Informiere die Besatzung von ${fahrer} ${w.am || "heute"}: ${gross(ausNebensatz(`dass ${losMit[1]}`))}`;   // S5 25.12 : « allen » heißt hier : wer mit in dem Auto sitzt
  const t = kontext && (kontext.drole || (welt && welt.ma)) ? tafelSatz(r, { welt, jetzt, kontext, vorher: { ...w, satz: links } }) : null; if (t && !BRIEF.test(r)) return t.satz;
  if (name && !da && !/^(?:sie|er)\s/iu.test(r) && !KOPF_FRAGE.test(r)) r = r.replace(DING_LINKS.test(links) ? /(^|\s)(?:ihm|ihr)(?=\s|$)/iu : FUER, (_, v) => `${v}${name}`);
  if (KOPF_FRAGE.test(r) || /\?$/u.test(r)) { if (/\bfür\s+(?:sie|ihn|ihr)\b/iu.test(r) && name) return `Wer kann ${w.am || ""} für ${name} einspringen?`.replace(/\s+/gu, " "); const v = werteImSatz(r, { welt, jetzt }); if (!v.wer && !v.ort && !v.wagen && !v.auftrag && !v.projekt && !v.haus) r = `${r.replace(/\?$/u, "")}${w.auftrag ? ` für ${w.auftrag}` : w.wagen ? ` für ${w.wagen}` : w.projekt ? ` für ${w.projekt}` : w.ort ? ` in ${w.ort}` : name ? ` von ${name}` : ""}?`; }
  return gross(r);
}
/** S1 25.12 : « … gibts da Reklamationen und wie viele », « wann war die letzte Kontrolle und wie ist sie ausgegangen » : eine Frage mit ihrem Nachsatz. Allein versteht den niemand ; der Leser beantwortet beides zusammen. */
const NACHSATZ = /(?:^|\s)(?:sie|er|es|ihn|ihm|ihr|davon|dafür|dazu|darin|dabei|daran)(?!\p{L})|(?:^|\s)(?:der|die|das)\s+(?:am|im|je|pro|noch|schon|denn|da)(?!\p{L})|^(?:is|ist|sind|war|waren|hat|haben|passt|stimmt)\s+(?:der|die|das|dat|des|se)(?!\p{L})(?!\s+(?!all|im|am|schon)\p{L}{4,})/iu, FRAGT_LINKS = /(?:^|[\s,])(?:gibts|gabs|gibt|hat|wurden?|wat|was|wer|wo|wann|wie|warum|welche[rsnm]?)(?!\p{L})/iu;
const REST_SATZ = /^was\s+(?:\p{L}+\s+){0,2}(?:übrig\s*bleibt|rauskommt|herauskommt|hängen\s*bleibt|kostet)[.!]*$/iu;
const nachsatz = (links, rechts) => REST_SATZ.test(rechts) || FRAGT_LINKS.test(links) && !KOPF_TUN.test(links) && (rechts.split(" ").length < 4 || NACHSATZ.test(rechts));
/** « sollstunden … auf 1200 und schreib dazu … » : die Bemerkung gehört zum Auftrag davor. « pack Enno und Cleo … » : zwei Namen, ein Auftrag. */
const NOTIZ = /^(?:bitte\s+)?(?:schreib|notier|vermerk)\p{L}*\s+(?:es\s+|das\s+)?(?:dazu|dabei|drunter|daneben)(?!\p{L})/iu;
const zweiNamen = (links, rechts, leute) => { const kennt = (x) => !!x && genannte(x, leute).length === 1; const l = links.split(" "), r = rechts.split(" "); return (kennt(l.at(-1)) || kennt(l.slice(-2).join(" "))) && (kennt(r[0]) || kennt(r.slice(0, 2).join(" ").replace(/[,.;]$/u, ""))); };
/** Eine Bitte, für sich : ein Auftrag, den jemand liest, oder eine Frage. */
const bitte = (s, z) => KOPF_TUN.test(s) || KOPF_FRAGE.test(s) || !!tafelSatz(s, z) || istAenderungsauftrag(s, true) || !!(z.ordre && z.ordre(s)) || !!(z.kennt && z.kennt(s));
/** Die Bitten eines Satzes : [{ satz, zeigt }, …] ; `null` : es ist eine einzige. */
export function zweiBitten(roh, o = {}) {
  const drole = o.kontext && o.kontext.drole, q = !drole && o.welt && o.welt.ma ? mundart(txt(roh), { namen: (o.welt.ma.stamm || []).map((m) => txt(m && m.name)) }) : txt(roh).replace(/^(.*(?:^|\s)(?:kaputt|defekt|tropft|verstopft|fehlt|ausgefallen)(?!\p{L})[^,.;:]*?)\s+(?=erinner\p{L}*\s+mich\s)/iu, "$1, "); if (!q || notfallStufe(q) || q.length > 400 || q.startsWith("⇢") || /["„“]/u.test(q)) return null; const punkt = q.search(/:\s/u);
  for (const m of q.matchAll(SCHNITT)) {
    if (punkt >= 0 && m.index > punkt) return null; const links = txt(q.slice(0, m.index)), rechts = txt(q.slice(m.index + m[0].length)); if (links.split(" ").length < 2 || rechts.split(" ").length < 2) continue;
    if (!drole && /\bnur\s+(?:einen\s+|zum\s+)?teil\b/iu.test(links) && /\bfehl(?:t|en)\b/iu.test(rechts)) return null; if (!drole && /\btausch/iu.test(rechts) && !/\btausch/iu.test(links)) return null; if (!drole && /\bantrag\b/iu.test(rechts) && /vorschuss|urlaub/iu.test(links)) continue; const mitUnd = new RegExp(UND, "iu").test(m[0]), frage = KOPF_FRAGE.test(rechts), tun = KOPF_TUN.test(rechts); if (GRUND.test(rechts) || (!mitUnd && frage) || (frage && nachsatz(links, rechts)) || NOTIZ.test(rechts) || zweiNamen(links, rechts, maVon(o.welt))) continue; const linksFrage = KOPF_FRAGE.test(links) || /\?$/u.test(links);
    if (RUECK.test(rechts) || (/^alle\s+soll/iu.test(rechts) && !(o.ordre && o.ordre(rechts))) || (DING_LINKS.test(links) && HAENGT.test(rechts) && !BRIEF.test(rechts)) || /[,\s](?:nein|noi|nee|ne|nö|na)$/iu.test(links) || /^sagen\s+wir\b|^\p{L}+\s+ich\b|\bdafür\b/iu.test(rechts) || (NIE.test(rechts) && !BRIEF.test(rechts) && !frage)) continue;
    if (linksFrage && (/^(?:bitte\s+)?(?:gib|jib|zeig|sag)\p{L}*\s/iu.test(rechts) || /^\p{L}+t\s/iu.test(rechts) && !frage || (frage && (rechts.split(" ").length < (/\b(?:dort|da)\b/iu.test(rechts) ? 3 : 4) || /^(?:hat|haben|kann|können|ist|sind)\s+(?:noch|kein\p{L}*|schon|der|nicht|samstag|\p{L}+tag)(?!\p{L})/iu.test(rechts) || rechts.split(" ")[0].toLowerCase() === links.split(" ")[0].toLowerCase() || /^welche\s+\p{L}+\s+steht/iu.test(rechts))))) continue;
    if (frage && !linksFrage && /\bdass?\b|\bersatz\b/iu.test(links)) continue; if (/\bersatz\b/iu.test(links) && /^frag/iu.test(rechts)) return null;
    if (/\bsoll\b/iu.test(links) && /^erinner\p{L}*\s+(?:sie|ihn|ihr|ihm|ihnen)\s/iu.test(rechts)) return null;   // eine Aufgabe mit ihrem Tag
    const kann = drole || (o.welt && o.welt.ma), karte = kann ? tafelSatz(rechts, o) : null, buero = !drole && /^(?:das\s+)?büro\s+soll\s+(?:wissen\s*,?\s*)?(.+)$/iu.exec(rechts);
    if (!(tun || (mitUnd && (frage || ENDE_TUN.test(rechts))) || karte || buero || (!drole && mitUnd && /[,.;]/u.test(m[0]) && rechts.split(" ").length > 2 && o.ordre && o.ordre(links)))) continue;
    if (BRIEF.test(links) && !/^(?:bitte\s+)?schreib\p{L}*\s+(?:den\s+|einen?\s+|ne?n?\s+)?(?:unfall|notiz)/iu.test(links) && /\bsoll|\bdass\b|,|\bsie\s+müssen/iu.test(links) && !(ENDE_TUN.test(rechts) && /[,.;]/u.test(m[0]))) continue;
    if (BRIEF.test(links) && !/\b(?:bescheid|nachricht|unfall|notiz|brief|liste|plan|nachweis\p{L}*|rechnung|mahnung|aufgabe|soll\p{L}*|müssen|kommt|ist)\b|[,:]/iu.test(links) && links.split(" ").length < 6 && !NUR_FRAG.test(links)) continue;
    if (!bitte(links, o)) continue; if (!mitUnd && !/[.;!]/u.test(m[0]) && !(NACHFRAGEN.test(rechts) && o.ordre && o.ordre(links)) && !(drole ? (karte ? tafelSatz(links, o) : tafelSatz(links, o) || KOPF_TUN.test(links)) && !/^plan\s/iu.test(links) : true)) continue; if (/\bersatz\b|\bwen\b/iu.test(links) && /^(?:plan|setz|trag|teil)\p{L}*\s+(?:ihn|ihm|sie|den|die)\b/iu.test(rechts)) return null;
    if (!drole && !buero && !mitUnd && (linksFrage || (!karte && !frage && !(o.ordre && o.ordre(rechts))))) continue; const t = kann ? tafelSatz(links, o) : null; if (t && t.id === "aufgabe" && !mitUnd) return null; if (t && karte && karte.id === t.id && (!karte.w.wer || karte.w.wer === t.w.wer)) return null; { const n = t && tafelSatz(rechts, { ...o, vorher: { ...t.w, satz: links } }); if (t && /^krank/u.test(t.id) && /\bkrank/iu.test(rechts)) return null; if (n && n.id === t.id && n.w.wer === t.w.wer) return null; } const w = t ? t.w : werteImSatz(links, o), rest = zweiBitten(rechts, o);
    const zweite = buero ? `Schreib dem Büro: ${gross(buero[1])}` : !drole && !tun && !frage && !ENDE_TUN.test(rechts) ? `Schreib dem Büro: ${gross(rechts)}` : ganz(rest ? rest[0].zeigt : rechts, links, { ...o, vorher: { w, id: t ? t.id : "" } });
    return [{ satz: links, zeigt: links }, { satz: zweite, zeigt: rest ? rest[0].zeigt : rechts }, ...(rest ? rest.slice(1) : [])].slice(0, 3);
  }
  return null;
}
