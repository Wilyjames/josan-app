// ============================================================
//  WILY SPRICHT ÜBER DAS OFFENE DOSSIER, UND ER FÄNGT AN (S5, 25.12.2026 ; docs/plan-1217/compte4/reprise-1224/DOSSIER-SMART-1225.md, V8). Schlüssel `zwilling:dossier_1225`. Ohne KI.
//  1. `wilyBeginnt` : « Zwei Sachen sind fertig vorbereitet. » Fertig heißt : der erste Knopf des Registers (lib/zwilling/loesen) braucht keine Angabe und keine Bestätigung mehr. Es sind die Zeilen der Lage, in ihrer Reihenfolge.
//  2. `dossierWort` : « die zweite », « später », « weiter ». Das « ja » liest unterwegs.js schon (f.loesen) und drückt genau den gezeigten Knopf.
//  3. `dossierFrage` : « was fehlt für Samstag? », « warum gesperrt? », « wer kann das? », « bis wann? », « bei wem liegt das? » gelten dem Dossier in der Hand. Die Aufträge dazu (« nur Samstag », « nimm B ») liest S2.
//  Steht etwas nicht im Dossier, sagt Wily das ; ein Satz mit eigener Sache (Name, Ort, Bus) bleibt bei den anderen Lesern (null).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { anzeigeTag, berlinTag } from "../../lib/dates.js";
import { knopfVon, loesungenFuer } from "../../lib/zwilling/loesen/register.js"; import { dingeRein } from "../../lib/zwilling/loesen/vertrag.js";
import { dossierGewaehlt, dossierOeffnen, dossierRein, dossierStand } from "../../lib/zwilling/dossier1225.js";
import { dossierLesen } from "../../lib/zwilling/dossierSpeicher1225.js"; import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { FRAGE_URSACHE } from "../../lib/assistent/wissen/fragen/loesen1224.js"; import { FOLGEN } from "../../lib/assistent/wissen/fragen/folgen.js";
import { txt, tagLesen } from "./handelnBueroHilfe.js"; import { gedrucktVon, wiederId } from "../../components/loesen/erledigt.js";

export const DOSSIER_SCHALTER = "zwilling:dossier_1225";
export const dossierAn = () => { try { return schalterAn(DOSSIER_SCHALTER) === true; } catch { return false; } };
const L = (x) => (Array.isArray(x) ? x : []), ZAHL = ["", "Eine Sache ist", "Zwei Sachen sind", "Drei Sachen sind"], ORDNUNG = ["ersten", "zweiten", "dritten"];
const F = (kopf, { mehr = [], frage = "", chips = [], ...rest } = {}) => ({ sprache: "de", art: "antwort", kurz: true, saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).map((text) => ({ text })), ...(frage ? [{ text: frage }] : [])], gesten: [], ...(chips.length ? { vorschlaege: chips } : {}), ...rest });
const chip = (text, frage = text) => ({ text, frage });
/** Geld nach draußen und Post an Kunden beginnt nie Wily : das öffnet die Person selbst. Auch kein Satz über die Wirklichkeit (« Schritt erledigt », « repariert ») und keine Entscheidung über einen Antrag : das ist nicht vorbereitet, das weiß oder entscheidet nur sie. */
const NIE_VON_SELBST = new Set(["rechnung", "zahlung"]), NUR_TIPPEN = new Set(["fahrzeug-bereit"]), NUR_SIE = /erledigt|geklärt|repariert|genehmig|ablehn|freigeb|bestätigen|bezahlt|storn|lösch|gesperrt/iu, ENDGUELTIG = /nicht zurücknehmen/iu;

// ---- 1. was fertig vorbereitet ist ---------------------------------------------------------------------------------
/** Die Zeilen (mit ihrer Ursache und ihren Dingen) → die fertigen Dossiers. zeilen : [{ titel, ursache, dinge }] */
export function fertige(zeilen, wer, max = 3) {
  const da = [], schon = new Set();
  for (const z of L(zeilen)) {
    if (da.length >= max) break; const dinge = dingeRein(z && z.dinge); if (!dinge.length || NIE_VON_SELBST.has(z.ursache)) continue;
    let l; try { l = loesungenFuer(z.ursache, dinge, wer, { geht: z.geht || null }); } catch { continue; } if (!l.length || l[0].loesung.aufgabe) continue;
    const k = knopfVon(l[0]), d = dossierOeffnen({ art: z.ursache, titel: z.titel, ort: z.ort, dinge, loesungen: l.slice(0, 3).map(knopfVon).map((x, i) => ({ id: x.id, knopf: x.knopf, wirkung: x.wirkung, beste: i === 0 })), gelesenAm: z.gelesenAm || "" });
    if (k.eingabe || k.bestaetigen || NUR_TIPPEN.has(k.id) || NUR_SIE.test(k.knopf) || ENDGUELTIG.test(k.wirkung) || !d || schon.has(k.id) || schon.has(sauber(z.titel))) continue; schon.add(k.id).add(sauber(z.titel));   // derselbe Knopf zweimal : eine Sache
    da.push({ dossier: d, loesen: { ursache: z.ursache, dinge, haupt: { id: k.id, knopf: k.knopf, wirkung: k.wirkung }, geht: z.geht || null } });
  }
  return da;
}
/** S1 25.12, ordre du Chef (ULTRA-PREMIUM-1225.md, ②) : jede Sache steht einmal da, kurz. Was zu tun ist, sagt der Knopf darunter ; Kürzel aus den Daten (« TEST », « BS … », « Funktion … ») sind keine Worte für Menschen. */
const KUERZEL = /^(?:(?:TEST|Test|test)\d*|(?:BS|bs)(?:[\s:_-].*|\d.*)?|(?:Funktion|funktion)[\s:_-]+(?:\d|\p{Lu}{2}).*)$/u;
export const sauber = (titel) => { const l = [...new Set(txt(titel).split(/\s+·\s+/u).filter(Boolean))], gut = l.filter((x) => !KUERZEL.test(x)); return (gut.length ? gut : l).slice(0, 2).join(" · "); };
const zeile = (x) => sauber(x.dossier.titel);
const andere = (n, nr) => [...Array(n).keys()].filter((i) => i !== nr).map((i) => chip(`Die ${ORDNUNG[i].slice(0, -1)}`));
/** Eine der fertigen Sachen steht vorn, mit ihren Knöpfen ; die anderen bleiben antippbar. */
function zeigen(liste, nr, kopf) {
  const x = liste[nr]; return F(kopf || zeile(x), { mehr: !kopf ? [] : liste.length > 1 ? liste.map((y, i) => `${i + 1}. ${zeile(y)}`) : [zeile(x)], frage: kopf && liste.length > 1 ? "Soll ich mit der ersten anfangen?" : "Soll ich?", chips: [...andere(liste.length, nr), chip("Später")], loesen: x.loesen, dossier: x.dossier, fertig: { liste, nr }, ...(kopf ? { uebersicht: true } : {}) });
}
/** → f | null : nichts fertig, dann sagt Wily nichts. */
export const wilyBeginnt = (liste) => (L(liste).length ? zeigen(liste, 0, `${ZAHL[liste.length]} fertig vorbereitet.`) : null);

// ---- 2. die Antwort darauf ------------------------------------------------------------------------------------------
const NR = [[/^(?:ja[\s,]+)?(?:(?:nimm|mach|zeig|erst|zuerst|dann|und|lieber|mit)\s+)*(?:(?:die|das|den|der)\s+)?(?:erste[nsr]?|nummer\s+(?:1|eins)|nr\.?\s*1|1\.?|eins)(?:\s+(?:sache|bitte|zuerst))*$/iu, 0], [/^(?:ja[\s,]+)?(?:(?:nimm|mach|zeig|erst|zuerst|dann|und|lieber|mit)\s+)*(?:(?:die|das|den|der)\s+)?(?:zweite[nsr]?|andere[nsr]?|nummer\s+(?:2|zwei)|nr\.?\s*2|2\.?|zwei)(?:\s+(?:sache|bitte|zuerst))*$/iu, 1], [/^(?:ja[\s,]+)?(?:(?:nimm|mach|zeig|erst|zuerst|dann|und|lieber|mit)\s+)*(?:(?:die|das|den|der)\s+)?(?:dritte[nsr]?|letzte[nsr]?|nummer\s+(?:3|drei)|nr\.?\s*3|3\.?|drei)(?:\s+(?:sache|bitte|zuerst))*$/iu, 2]];
const SPAETER = /^(?:nein[\s,]+)?(?:(?:jetzt\s+)?(?:nicht\s+jetzt|jetzt\s+nicht)|(?:mach\s+(?:ich|das|wir\s+das)\s+)?(?:erst\s+)?später|nachher|keine\s+zeit)(?:\s+bitte)?$/iu;
const WEITER = /^(?:(?:und\s+)?(?:weiter|(?:die\s+|das\s+)?nächste[nsr]?(?:\s+(?:sache|bitte))?|was\s+(?:noch|kommt\s+(?:jetzt|dann|noch)))|noch\s+(?:was|etwas))$/iu;
const nackt = (q) => txt(q).replace(/[\s.!?]+$/u, "").replace(/\s+/gu, " ");
/** `null` : ein anderer Satz. { f } : die Antwort ; { spaeter: true } : heute fängt Wily nicht noch einmal damit an. */
export function dossierWort(q, faden) {
  let i = L(faden).length - 1; while (i >= 0 && !(faden[i] && faden[i].f && faden[i].f.fertig)) i -= 1; if (i < 0 || faden.length - i > 4 || (faden.at(-1).befehl && faden.at(-1).stand === "offen")) return null;
  const { liste, nr } = faden[i].f.fertig, k = nackt(q); if (SPAETER.test(k)) return i === faden.length - 1 ? { f: F("Gut. Es steht weiter in deiner Lage."), spaeter: true } : null;
  if (WEITER.test(k)) { const erledigt = new Set(faden.filter((y) => y && y.f && y.f.fertig && y.loesenJa).map((y) => y.f.dossier.id)), n = liste.findIndex((x, j) => j !== nr && !erledigt.has(x.dossier.id)); return n >= 0 ? { f: zeigen(liste, n) } : { f: F("Mehr ist gerade nicht vorbereitet.") }; }
  const m = NR.find(([re]) => re.test(k)); if (!m) return null; const n = /letzte/iu.test(k) ? liste.length - 1 : /andere/iu.test(k) ? (nr === 0 ? 1 : 0) : m[1];
  return liste[n] ? { f: zeigen(liste, n) } : { f: F(liste.length === 1 ? "Es ist nur eine Sache vorbereitet." : `Es sind nur ${liste.length} Sachen vorbereitet.`, { chips: andere(liste.length, nr) }) };
}

// ---- 3. die Fragen zum Dossier in der Hand ---------------------------------------------------------------------------
const TAGE = "(?:heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{2,4})?)", AM = `(?:\\s+(?:(?:für|am|an)\\s+)?(?:den\\s+)?(?<t>${TAGE}))?`, W = "(?:denn\\s+|da\\s+|hier\\s+|jetzt\\s+|noch\\s+|eigentlich\\s+|gerade\\s+)*", r = (s) => new RegExp(`^(?:und\\s+|wily[\\s,]+)?${s}$`, "iu");
const FRAGEN = [
  ["fehlt", r(`was\\s+${W}fehlt(?:\\s+(?:denn|da|hier|dort|noch|mir|uns))*${AM}(?:\\s+noch)?`)], ["fehlt", r(`was\\s+ist\\s+${W}offen${AM}`)], ["fehlt", r(`(?:was|wie\\s*viele?)\\s+(?:posten\\s+)?(?:sind|ist)\\s+${W}offen${AM}`)],
  ["warum", r(`(?:warum|wieso|weshalb)(?:\\s+(?:ist|geht|steht|sind))?(?:\\s+(?:das|es|der|die|dies|hier|denn|so|noch|auf))*\\s+(?:gesperrt|rot|blockiert|zu|offen|nicht(?:\\s+(?:möglich|frei|bereit))?)`)],
  ["wer", r(`wer\\s+(?:kann|könnte|macht|darf)\\s+(?:(?:das|da|hier|dort|denn)\\s*)*(?:einspringen|übernehmen|machen|hin|arbeiten)?${AM}`)], ["wer", r(`wer\\s+(?:springt|geht)\\s+(?:da\\s+)?(?:ein|hin)${AM}`)], ["wer", r(`wen\\s+(?:kann|soll)\\s+ich\\s+(?:da\\s+)?(?:nehmen|einsetzen|schicken)${AM}`)],
  ["bis", r("(?:bis\\s+wann(?:\\s+(?:geht|muss|habe?|hab|kann)(?:\\s+(?:das|ich|es|noch|zeit|warten))*)?|wie\\s+lange\\s+(?:habe?|hab|kann)\\s+ich\\s+(?:noch\\s+)?(?:zeit|warten))")],
  ["bei", r("(?:bei\\s+wem\\s+(?:liegt|ist)|wer\\s+hat|wo\\s+(?:liegt|ist|hängt))\\s+(?:das|es)(?:\\s+(?:gerade|jetzt|denn|dossier))*")],
  ["stand", r("(?:ist\\s+(?:das|es)\\s+(?:jetzt\\s+|schon\\s+|wirklich\\s+)*(?:erledigt|gelöst|fertig|geprüft|durch|geregelt|eingetragen)|hat\\s+(?:das|es)\\s+geklappt|wie\\s+(?:ist\\s+der\\s+stand|steht\\s+es)(?:\\s+(?:da|damit|hier))?)")],
  ["wege", r("(?:was\\s+(?:schlägst\\s+du\\s+vor|kann\\s+ich\\s+(?:da\\s+|hier\\s+)?(?:tun|machen)|geht\\s+(?:da|hier))|(?:welche|was\\s+für)\\s+(?:lösung(?:en)?|möglichkeit(?:en)?|weg(?:e)?)(?:\\s+(?:gibt\\s+es|habe?\\s+ich|hast\\s+du))?(?:\\s+(?:da|hier|noch))?|was\\s+sind\\s+(?:a|b)(?:\\s+und\\s+(?:b|c))?)")],
  ["dann", r("was\\s+(?:passiert|machst\\s+du|geschieht)\\s+(?:nach\\s+dem\\s+ja|dann|danach|wenn\\s+ich\\s+ja\\s+sage)")],
  ["beste", r("(?:warum|wieso)\\s+(?:(?:ist|das|die|der|gerade|denn)\\s+)*(?:beste|erste|diese(?:r)?)(?:\\s+(?:lösung|weg|person|vorschlag))?|(?:warum|wieso)\\s+(?:schlägst\\s+du\\s+)?(?:das|den|die|ihn|sie)(?:\\s+vor)?")],
  ["nichts", r("(?:was\\s+(?:passiert|ist|geschieht)[,\\s]+)?(?:und\\s+)?wenn\\s+(?:ich|wir|niemand|keiner)\\s+(?:da\\s+|jetzt\\s+|gar\\s+)*(?:nichts|nix)\\s+(?:mach|tu)\\p{L}*|was\\s+(?:passiert|ist)\\s*,?\\s+wenn\\s+(?:ich|wir)\\s+(?:warte|warten|das\\s+lasse|es\\s+lasse)")],
  ["werOffen", r(`wer\\s+(?:ist|sind)\\s+${W}offen${AM}`)], ["werOffen", r("(?:wer|welche)\\s+(?:hat|haben)\\s+(?:noch\\s+)?(?:nicht|nichts)(?:\\s+(?:geantwortet|gemacht|geschickt|bestätigt))?")],
  ["was", r("(?:worum\\s+geht\\s+(?:es|s)(?:\\s+(?:da|hier))?|(?:was|welches)\\s+(?:ist\\s+das\\s+(?:für\\s+ein\\s+)?|für\\s+ein\\s+)?dossier(?:\\s+(?:ist\\s+)?(?:gerade\\s+)?offen)?)")],
];
export const fragtDossier = (q) => { const k = nackt(q); for (const [art, re] of FRAGEN) { const m = re.exec(k); if (m) return { art, tag: (m.groups && m.groups.t) || "" }; } return null; };

const PLAN = new Set(["person", "niemand", "absage", "abwesend", "sakra"]), STAND = { geprueft: "Ja. Ich habe nachgelesen: Es ist geregelt.", unterwegs: "Noch nicht ganz. Es ist angestoßen, die Kontrolle in der Quelle fehlt noch.", unbekannt: "Das weiß ich nicht. Die Kontrolle konnte ich nicht lesen.", offen: "Nein, das ist noch offen." };
const wort = (d) => [d.name, d.tag ? anzeigeTag(d.tag) : "", d.von && d.bis ? `${d.von}–${d.bis}` : "", d.funktion, L(d.namen).slice(0, 3).join(", ")].filter((x, i, l) => x && l.indexOf(x) === i).join(" · ");
const uhrzeit = (iso, jetzt) => { const d = new Date(iso), h = d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }); return berlinTag(d) === berlinTag(jetzt) ? `heute ${h} Uhr` : `${anzeigeTag(berlinTag(d))}, ${h} Uhr`; };
/** Das Dossier in der Hand : zuerst, was Wily gerade zeigt ; sonst das, was in Smart oder in der Stadt offen ist (`gemerkt`) ; sonst das letzte aus dem Gespräch. */
export function dossierInHand(faden, gemerkt = null) {
  const aus = (x) => (x && x.f && x.f.dossier ? dossierRein(x.f.dossier) : x && x.f && x.f.loesen ? dossierOeffnen({ art: x.f.loesen.ursache, titel: txt(((x.f.saetze || [])[0] || {}).text), dinge: x.f.loesen.dinge, loesungen: x.f.loesen.haupt ? [{ ...x.f.loesen.haupt, beste: true }] : [] }) : null);
  return aus(L(faden).at(-1)) || (gemerkt && dossierRein(gemerkt)) || [...L(faden).slice(-4)].reverse().map(aus).find(Boolean) || null;
}
const druckSatz = (r) => (r.beweis && r.beweis.stand !== "liest" ? r.beweis.satz : r.beweis ? "Ich lese gerade nach." : `${txt(r.text).replace(/[.\s]+$/u, "")}. Nachgelesen habe ich das nicht.`);
const punkt = (t) => (/[.!?…]$/u.test(t) ? t : `${t}.`);
/** SMART-1 26.12 (Concept 2, n° 10) : was nach dem Druck in der Quelle nachgelesen wurde, hier, in Smart oder in der Stadt. Vorher sagte Wily nach einem Druck « Nein, das ist noch offen » : das Dossier in der Hand kennt den Druck nicht.
 *  → null (nichts gedrückt : das Dossier selbst antwortet) | { kopf, mehr }. Der Satz ist der des Beweises (« Person eingeteilt · geprüft. Fahrt fehlt noch. »), kein zweites Urteil. */
export function druckStand(d, alle, gedrueckt) {
  const id = (u, x) => wiederId(u, x), mein = new Set(alle.map((x) => id(d.art, x.id))), je = new Map();
  for (const g of L(gedrueckt)) { if (!g || !g.stand || g.stand.zurueckgenommen) continue; const ok = new Set(L(g.stand.getan).map(String)); for (const x of L(g.ids)) if (ok.has(String(x)) && mein.has(id(g.ursache, x))) je.set(id(g.ursache, x), g.stand); }
  if (!je.size) return null; const rest = alle.filter((x) => !je.has(id(d.art, x.id))), b = [...new Set(je.values())];
  const saetze = [...new Set(b.map(druckSatz))], ganz = !rest.length && b.every((r) => r.beweis && r.beweis.stand === "geprueft" && !r.beweis.rest);
  return { kopf: ganz ? STAND.geprueft : rest.length ? `${je.size} von ${alle.length} Sachen sind angestoßen.` : b.some((r) => r.beweis && r.beweis.stand === "offen") ? STAND.offen : "Noch nicht ganz.", mehr: [...saetze.slice(0, 4).map((s) => (/[.!?…]$/u.test(s) ? s : `${s}.`)), ...rest.slice(0, 4).map((x) => `Noch offen: ${wort(x) || d.titel}.`), rest.length > 4 ? `Und ${rest.length - 4} weitere.` : ""] };
}
/** `null` : keine Frage zum Dossier, oder dazu weiß ein anderer Leser mehr. { f } · { satz } : die Frage, die der Plan schon beantwortet. dienst(d) : wer es in der Hand hat, in Worten. */
export function dossierFrage(q, d, { jetzt = new Date(), dienst = null, gedrueckt = [] } = {}) {
  const m = d && fragtDossier(q); if (!m) return null; const alle = dossierGewaehlt(d).length ? dossierGewaehlt(d) : d.dinge, iso = m.tag ? tagLesen(m.tag, jetzt) : null, l = iso ? alle.filter((x) => x.tag === iso) : alle, beste = d.loesungen.find((x) => x.beste) || d.loesungen[0] || null, dazu = { dossier: d };
  if (m.tag && !l.length) return null;   // an diesem Tag ist hier nichts : der Wochenplan antwortet
  if (m.art === "fehlt") return { f: F(l.length === 1 ? `Es fehlt noch: ${wort(l[0]) || d.titel}.` : `${l.length} Sachen sind offen: ${d.titel}.`, { mehr: [...(l.length > 1 ? l.slice(0, 6).map((x) => `${wort(x)}.`) : [l[0].grund]), l.length > 6 ? `Und ${l.length - 6} weitere.` : "", beste && d.modus !== "jetzt" ? `Der Vorschlag ist: ${beste.knopf}.` : ""], ...loesenDazu(d, l), ...dazu }) };
  if (m.art === "warum") { const g = [...new Set(l.map((x) => x.grund).filter(Boolean))]; if (g.length) return { f: F(g[0], { mehr: g.slice(1, 4), ...loesenDazu(d, l), ...dazu }) }; if (PLAN.has(d.art) && l.length === 1 && l[0].tag) return { satz: werSatz(l[0], d) }; return { f: F("Der Grund steht nicht in diesem Dossier.", { mehr: [beste ? "Mit dem ersten Knopf ist es gelöst." : ""], ...loesenDazu(d, l), ...dazu }) }; }
  if (m.art === "wer") { if (!PLAN.has(d.art)) return null; const t = l.filter((x) => x.tag); if (!t.length) return null; return t.length === 1 ? { satz: werSatz(t[0], d) } : { f: F("Für welche Schicht?", { chips: t.slice(0, 6).map((x) => chip(wort(x), werSatz(x, d))), ...dazu }) }; }
  if (m.art === "bis") return { f: d.frist ? F(`Bis ${uhrzeit(d.frist.am, jetzt)}.`, { mehr: [d.frist.warum], ...dazu }) : F("Eine Frist steht in diesem Dossier nicht.", { mehr: l.some((x) => x.tag) ? [`Der früheste Tag ist ${anzeigeTag(l.map((x) => x.tag).filter(Boolean).sort()[0])}.`] : [], ...dazu }) };
  if (m.art === "bei") { const wer = d.liegtBei && dienst ? dienst(d.liegtBei.dienst) : ""; return { f: d.liegtBei ? F(`Es liegt bei: ${wer || d.liegtBei.dienst}, seit ${uhrzeit(d.liegtBei.seit, jetzt)}.`, dazu) : F("Es liegt bei dir. Es ist an niemanden weitergegeben.", dazu) }; }
  if (m.art === "stand") { const g = druckStand(d, l, gedrueckt); return { f: g ? F(g.kopf, { mehr: g.mehr, ...dazu }) : F(STAND[dossierStand(d)], dazu) }; }
  if (m.art === "wege") return d.loesungen.length ? { f: F(d.loesungen.length === 1 ? "Es gibt einen Weg." : `Es gibt ${d.loesungen.length} Wege.`, { mehr: d.loesungen.map((x, i) => `${"ABCDEF"[i]}: ${x.knopf}. ${x.wirkung}`.trim()), ...loesenDazu(d, l), ...dazu }) } : null;
  if (m.art === "beste") { if (!beste) return null; const rest = d.loesungen.filter((x) => x !== beste); return { f: F(`${beste.knopf} steht vorn.`, { mehr: [beste.wirkung, ...(rest.length ? [`Die anderen Wege: ${rest.map((x) => x.knopf).join(" · ")}.`] : ["Einen anderen Weg gibt es hier nicht."]), d.frist ? d.frist.warum : ""], ...loesenDazu(d, l), ...dazu }) }; }
  if (m.art === "nichts") { const folge = folgeVon(d.art); return folge || d.frist ? { f: F(folge || d.frist.warum, { mehr: [d.frist ? `Zeit hast du bis ${uhrzeit(d.frist.am, jetzt)}.` : "", folge && d.frist ? d.frist.warum : ""], ...loesenDazu(d, l), ...dazu }) } : { f: F("Was dann passiert, steht nicht in diesem Dossier.", { mehr: ["Es bleibt offen, bis jemand es löst."], ...loesenDazu(d, l), ...dazu }) }; }
  if (m.art === "werOffen") { const fertig = new Set(L(d.beweis).filter((b) => b.stand === "geprueft").map((b) => b.ding)), wer = [...new Set(l.filter((x) => !fertig.has(x.id)).flatMap((x) => L(x.namen)))]; return wer.length ? { f: F(wer.length === 1 ? `${wer[0]} ist noch offen.` : `${wer.length} Personen sind noch offen.`, { mehr: wer.length > 1 ? wer.slice(0, 12).map((n) => `${n}.`) : [], ...loesenDazu(d, l), ...dazu }) } : null; }
  if (m.art === "dann") return beste && beste.wirkung ? { f: F(beste.wirkung, { ...loesenDazu(d, l), ...dazu }) } : null;
  return { f: F(d.titel || "Dieses Dossier", { mehr: l.slice(0, 4).map((x) => `${wort(x)}.`), ...loesenDazu(d, l), ...dazu }) };
}
/** « Wenn niemand etwas tut » : derselbe Satz wie unter einer Antwort (folgen.js), gefunden über die Ursache des Registers. */
const folgeVon = (ursache) => { const id = Object.keys(FRAGE_URSACHE).find((k) => FRAGE_URSACHE[k] === ursache && FOLGEN[k]); return id ? FOLGEN[id].folge : ""; };
const werSatz = (x, d) => `Wer kann am ${anzeigeTag(x.tag)}${x.name || d.ort ? ` in ${x.name || d.ort}` : ""}${x.funktion ? ` als ${x.funktion}` : ""} einspringen?`;
/** Die Knöpfe zu genau diesen Sachen ; in Probe und Vorschau keine. */
const loesenDazu = (d, l) => { if (d.modus !== "jetzt") return {}; const dinge = dingeRein(l), b = d.loesungen.find((x) => x.beste); return dinge.length ? { loesen: { ursache: d.art, dinge, haupt: b && dinge.length === d.dinge.length ? { id: b.id, knopf: b.knopf, wirkung: b.wirkung } : null } } : {}; };
/** Das Dossier, das in Smart oder in der Stadt offen ist ; nach einer halben Stunde ohne neue Lesung gilt ein kurzer Satz (« was fehlt? ») ihm nicht mehr. */
export function gemerkt(jetzt = new Date(), wer = werJetzt()) { try { const d = dossierLesen(wer), t = d && d.gelesenAm ? Date.parse(d.gelesenAm) : NaN; return d && (Number.isNaN(t) || jetzt.getTime() - t < 18e5) ? d : null; } catch { return null; } }
/** « weiter », « später », « was fehlt? » ohne etwas davor : nicht das Handbuch und keine Verspätung, sondern was heute bei der Person liegt. */
function ohneDossier(q, faden) {
  const x = L(faden).at(-1), k = nackt(q); if (x && ((x.befehl && x.stand === "offen") || (x.f && x.f.weiter))) return null;
  if (/^was\s+fehlt(?:\s+(?:noch|denn|heute))*$/iu.test(k)) return { satz: "Was ist heute wichtig?" };
  return SPAETER.test(k) || /^(?:und\s+)?weiter$/iu.test(k) ? { f: F(SPAETER.test(k) ? "Gut. Es wartet gerade nichts auf dein Ja." : "Es wartet gerade nichts. Frag mich, was heute bei dir liegt.", { chips: [chip("Was ist heute wichtig?")] }) } : null;
}
/** SMART-1 26.12 : « Ist das erledigt? » gleich nach einem Druck, ohne Dossier (ein Fenster der Stadt) : gemeint ist der letzte Druck. Vorher bot Wily drei fremde Fragen an.
 *  Nur, wenn seitdem nichts anderes gesagt oder geöffnet wurde, höchstens eine halbe Stunde. */
export function letzterDruck(q, { faden = [], jetzt = new Date(), dossier = null, gedrueckt = [] } = {}) {
  const m = fragtDossier(q); if (!m || m.art !== "stand" || m.tag) return null; const p = L(gedrueckt).filter((x) => x && x.am && x.stand && !x.stand.zurueckgenommen).sort((a, b) => b.am - a.am)[0]; if (!p || jetzt.getTime() - p.am > 18e5) return null;
  const x = L(faden).filter((y) => y && !y.briefing).at(-1), ms = (t) => { const n = Date.parse(t || ""); return Number.isNaN(n) ? 0 : n; }; if ((x && ms(x.zeit) > p.am && !(x.f && x.f.druck === p.am)) || (dossier && (ms(dossier.gelesenAm) > p.am || L(dossier.dinge).some((d) => L(p.ids).includes(String(d.id)))))) return null;
  const r = p.stand, offen = L(r.nicht), b = r.beweis, ganz = !offen.length && b && b.stand === "geprueft" && !b.rest, was = txt(r.text);
  return { f: F(ganz ? STAND.geprueft : b && b.stand === "offen" ? STAND.offen : "Noch nicht ganz.", { mehr: [...new Set([was && punkt(was), b ? punkt(druckSatz(r)) : "Nachgelesen habe ich das nicht.", offen.length ? `${offen.length === 1 ? "Eine Sache ist" : `${offen.length} Sachen sind`} noch offen.` : ""])], druck: p.am }) };
}
const meineDrucke = () => { try { return gedrucktVon(werJetzt()); } catch { return []; } };
/** Alles zusammen, für unterwegs.js : null | { f, spaeter? } | { satz }. */
export function dossierSagt(q, { faden = [], jetzt = new Date(), dossier = undefined, dienst = null, gedrueckt = undefined } = {}) {
  const w = dossierWort(q, faden); if (w) return w; const d = fragtDossier(q) ? dossierInHand(faden, dossier === undefined ? gemerkt(jetzt) : dossier) : null, g = gedrueckt === undefined ? meineDrucke() : gedrueckt;
  return letzterDruck(q, { faden, jetzt, dossier: d, gedrueckt: g }) || dossierFrage(q, d, { jetzt, dienst, gedrueckt: g }) || ohneDossier(q, faden);
}
