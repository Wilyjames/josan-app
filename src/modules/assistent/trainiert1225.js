// ============================================================
//  DER PLATZ DES TRAINIERTEN LESERS (S1, 25.12.2026 ; Schlüssel `josan:wily_trainiert_1225`, aus = kein Laden, kein Aufruf, der Schirm wie heute).
//
//  Er kommt nach allen genauen Regeln und vor « Das habe ich nicht verstanden ». Er antwortet nie selbst : er sagt nur, wie der Satz in Schriftdeutsch
//  heißen könnte. Jede Lesart geht danach durch dieselben Türen wie ein getippter Satz : Rechte des Profils, Wache der Karten, « Ja » vor dem Schreiben.
//   ① Eine Zahl, ein Name, ein Ort, die nicht im Satz stehen : die Lesart fällt.
//   ② Eine Lesart, die Wily selbst nicht liest, fällt.
//   ③ Die sichere Lesart ist für das Profil verboten : Wily sagt das, keine zweite antwortet an ihrer Stelle.
//   ④ Sicher : sie gilt, und « Verstanden als » steht darüber. Weniger sicher : « Meinst du … oder … ? » mit Knöpfen.
// ============================================================
import { amtZu, kenntAmt, weltAus } from "./voll1224/amtZu1225.js"; import { maSinn } from "./voll1224/sinnTreu1225.js";
import { verfehlt, taglos, vorrang, vorrangAn, VORRANG } from "./vorrang1226.js"; import { schalterAn, readFromKarte } from "../../data/backendFlag.js";
import { schriftdeutsch } from "./voll1224/klartextWorte.js"; import { passt, istFrage, sichererAuftrag, verliertFilter, zweiFragen, verlangt } from "./trainiertWache1225.js";

export const TRAINIERT_SCHALTER = "josan:wily_trainiert_1225";
/** « an » : Büro und App der Mitarbeiter ; « buero » : nur das Büro (COORD, 25.12). `ma` : true die App der Mitarbeiter. */
export const trainiertAn = (ma = false) => { try { return schalterAn(TRAINIERT_SCHALTER) === true || (!ma && (readFromKarte() || {})[TRAINIERT_SCHALTER] === "buero"); } catch { return false; } };
/** Ab hier gilt die beste allein ; ab hier wird sie angeboten. Der Leser darf eigene Werte mitbringen (`SCHWELLEN`). */
const SCHWELLEN = Object.freeze({ gilt: 0.8, abstand: 0.15, knopf: 0.3 });
let leser = null, laedt = null;
/** FONCTIONS-1 26.12 (josan:wily_satzleser_1226) : der Satzleser kommt später, leise, und bleibt auf dem Gerät ; bis dahin, und wo er nicht geht, liest der Leser von heute. */
export const SATZLESER_SCHALTER = "josan:wily_satzleser_1226"; let satz = null;
export function satzleserHolen(m, { w = globalThis, nach = 8000 } = {}) {
  if (satz || schalterAn(SATZLESER_SCHALTER) !== true || typeof m.satzleserSetzen !== "function") return satz; const schlaf = (t) => new Promise((ok) => w.setTimeout(ok, t));
  satz = (async () => { await schlaf(nach); const { satzlager } = await import("../../lib/assistent/trainiert/satzleser1226.js"), L = satzlager(w), s = await L.stand(); if (!s.kann) return false; if (!s.da && w.navigator?.connection?.saveData) return false;
    const S = await L.holen({ sanft: { warten: () => schlaf(150), gelesen() {} } }); if (schalterAn(SATZLESER_SCHALTER) !== true) return false; m.satzleserSetzen(S); return true; })().catch(() => { satz = null; return false; });
  return satz;
}
/** Lädt den Leser samt Gewichten einmal, nur wenn der Schlüssel an ist. Eine Panne schweigt : Wily antwortet wie ohne ihn. */
export function trainiertLaden() {
  if (!trainiertAn()) return Promise.resolve(null);
  laedt = laedt || import("../../lib/assistent/trainiert/leser1225.js").then(async (m) => { if (typeof m.laden === "function") await m.laden(); leser = m; satzleserHolen(m); return m; }).catch(() => { laedt = null; return null; });
  return laedt;
}
/** MA-1 25.12 : eine Frage liest Wily als « ⇢Nummer gesagter Satz » (nichts geht verloren) ; der Mensch sieht den sauberen Satz. */
const SAGBAR = new Map(); const merke = (x) => { if (x && x.ruf && x.ruf !== x.satz) { if (SAGBAR.size > 300) SAGBAR.clear(); SAGBAR.set(x.ruf, x.satz); } return x; };
/** Was der Mensch sieht : nie die Nummer « ⇢g:… », auch wenn der saubere Satz nicht mehr bekannt ist. */
export const sagbar = (satz) => SAGBAR.get(satz) || String(satz == null ? "" : satz).replace(/^⇢\S+\s+/u, "");
/** K7 25.12 : für die Aufträge aus Personal, Verwaltung, Dokumenten, Schulung, QM und Audit schreibt amtZu1225.js den ganzen Satz (Person, Ort, Tag, Ding, Grund) ; sonst gilt der kurze Satz des Lesers. */
const ganzerSatz = (roh, { drole, jetzt, woerter }) => (drole ? (id) => (kenntAmt(id) ? amtZu(id, roh, { welt: weltAus(woerter), jetzt, drole }) : null) : null);
/** Nur für Prüfungen. */
/** Durch welche Tür : zuerst Nummer und gesagter Satz ; findet Wily darin einen falschen Namen, der saubere Satz. */
const durch = (x, lies) => { const t = lies(x.ruf || x.satz); if (t || !x.ruf) return { ...x, tuer: t }; const u = lies(x.satz); return u ? { ...x, ruf: undefined, tuer: u } : { ...x, tuer: null }; };
export const trainiertDa = () => !!leser;
export const leserSetzen = (m) => { leser = m; laedt = null; };

const klein = (x) => String(x || "").toLowerCase(), zahlenIn = (x) => String(x).match(/\d+/gu) || [];
const teile = (n) => klein(n).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
/** ① Nichts erfunden : jede Zahl steht im Satz (auch als Wort : « fünfe », « übermorgen »), von jedem Namen steht ein Teil darin. */
export function nichtsErfunden(lesart, roh, { woerter = null, jetzt = new Date() } = {}) {
  const quelle = `${klein(roh)} ${klein(schriftdeutsch(roh, jetzt))}`, da = new Set(zahlenIn(quelle).map(Number)), l = klein(lesart);
  if (zahlenIn(lesart).some((z) => !da.has(Number(z)))) return false;
  const W = woerter || {}, namen = [...(W.personen || []), ...(W.baustellen || []), ...(W.kunden || [])].filter(Boolean);
  return !namen.some((n) => l.includes(klein(n)) && !teile(n).some((t) => quelle.includes(t)));
}

/** « mach nei », « ja das da » : kein Wort, das eine Sache nennt ; daraus liest niemand etwas. */
const LEER = new Set("mach mache machen macht nein nicht bitte doch jetzt dann aber noch auch schon wieder einfach okay genau also halt eben gleich mal dass diese dieser dieses alles alle nichts etwas kann kannst soll will muss haben hast sein sind wird warum wieso weiter fertig hallo danke wily".split(" "));
const inhalt = (x) => klein(x).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3 && !LEER.has(w)), hatInhalt = (x) => inhalt(x).length > 0;
const gleicheWorte = (a, b) => { const x = inhalt(a).sort().join(" "); return !!x && x === inhalt(b).sort().join(" "); };
/** In der App des Mitarbeiters öffnet der Leser Krank, Unfall und Kündigung nie selbst : er fragt (COORD, 25.12). */
const HEIKEL = /^ma_(?:krank|unfall|beinahe|kuend|kündig)/u, fragtErst = (x, drole) => !drole && HEIKEL.test(x.id);
/** Die Lesarten für einen Satz, den niemand las : `{ satz }`, `{ auswahl: [ … ] }` oder `null`. `lies(satz)` → "ja" | "recht" | null (die Türen des Schirms). */
export function trainiertLesen(roh, { drole = null, jetzt = new Date(), woerter = null, lies }) {
  if (!trainiertAn(!drole) || typeof lies !== "function") return null; if (!leser) { trainiertLaden(); return null; }   // noch nicht da : beim nächsten Satz
  let l; try { l = leser.trainiert(String(roh), { drole, jetzt, woerter, klar: schriftdeutsch(roh, jetzt), zu: ganzerSatz(roh, { drole, jetzt, woerter }) }); } catch { return null; }
  const S = { ...SCHWELLEN, ...(leser.SCHWELLEN || {}) }, gesehen = new Set([klein(roh)]);
  const gut = (Array.isArray(l) ? l : []).slice(0, 3).filter((x) => x && x.satz && x.sicher >= S.knopf && (x.ruf || nichtsErfunden(x.satz, roh, { woerter, jetzt }))).filter((x) => !gesehen.has(klein(x.satz)) && gesehen.add(klein(x.satz))).map((x) => ({ ...x, passt: passt(x, roh) })).filter((x) => x.passt !== "nein" && !(x.id === "ma_urlaub" && !FREI.test(roh)) && verlangt(x, roh)).map((x) => durch(x, lies)).filter((x) => x.tuer);
  if (!gut.length || !hatInhalt(roh)) return null; const [a, b] = gut, R = (x) => x.ruf || x.satz; if (a.sicher < (a.ruf && a.art === "auftrag" ? LATTE.knopf : a.ruf ? FRAGEN.frag : S.frag)) return null; gut.forEach(merke);
  if (!fragtErst(a, drole) && !a.verliert && a.passt === "ja" && (a.sicher >= (a.art === "frage" ? Math.min(0.6, S.gilt) : S.gilt) && (!b || a.sicher - b.sicher >= S.abstand) || (a.art === "auftrag" && a.ruf && !istFrage(roh) && a.sicher >= LATTE.stattAntwort[0] && (!b || a.sicher - b.sicher >= LATTE.stattAntwort[1])) || (a.art === "frage" && a.ruf && a.sicher >= FRAGEN.stattNichts[0] && (!b || a.sicher - b.sicher >= FRAGEN.stattNichts[1])) || (!b && a.sicher >= 0.6) || gleicheWorte(a.satz, roh))) return { satz: R(a) };
  if (a.tuer === "recht" && gut.every((x) => x.tuer === "recht")) return { satz: R(a) };
  return { auswahl: gut.filter((x) => x.tuer === "ja").map(R) };
}

// ============================================================
//  DIE GEGENPROBE (MA-1, 25.12.2026). Gemessen an 1109 Bürosätzen fremder Hand, die das Modell nicht kannte : die Regeln lasen 36 % richtig und antworteten bei 39 % auf etwas
//  anderes, ohne es zu merken. War das Modell sehr sicher und anderer Meinung, hatte es 104-mal recht, die Regel 3-mal. Darum :
//   ① beide lesen dasselbe : alles bleibt, wie es ist ; ② das Modell ist sehr sicher (eine Frage ab 0,7, eine Karte ab 0,8) und liest etwas anderes : seine Lesart gilt, die der Regeln bleibt als Knopf darunter ;
//   ③ es ist sich halb sicher : die Antwort der Regeln bleibt stehen, seine Lesart ist der Knopf darunter (`oder`). Bis 1907b355c79 fragte er hier « Meinst du … ? » : das nahm 27 richtige Antworten weg (Z0) ; ④ sonst : wie heute.
//  In der App des Mitarbeiters gilt nur ①, ② und ④ ; `zeichen(satz)` sagt dort, was ein Satz auslöst (welche Karte, welche Frage).
//  Ein Notfall (Unfall, verletzt, 112) kommt nie hierher.
// ============================================================
/** Ohne ein Wort für frei ist es kein Urlaub : « ich ziehe zum 1. Februar um » (S5). */
const FREI = /urlaub|(?:^|\s)(?:frei\p{L}*|weg|verreis\p{L}*|ferien|heim\p{L}*|heirat\p{L}*|nicht\s+da|off|holiday|vacation|cong\p{L}*|vacances|izin|concediu|urlop\p{L}*|wolne|liber\p{L}*)(?!\p{L})/iu;
const SICHER = (x) => (x.art === "auftrag" ? 0.8 : 0.7);
/** COORD 25.12, gemessen an 2030 freien Sätzen, die das Modell nicht kannte : ab 0,6 las es 93 von 100 richtig, die Regeln 20 von 100. Wer etwas zu tun gibt und eine Antwort bekäme (oder nichts), bekommt darum früher die Karte ;
 *  gegen eine andere Karte der Regeln muss das Modell sicherer sein. Geschrieben wird erst nach « Ja ». */
/** Z0 und COORD 25.12, 18:25, an Sätzen, die niemand kannte : der Leser spricht nur, wenn Wily nichts fand. Eine Karte, « als Auftrag verstanden » und eine Antwort bleiben stehen ; seine Lesart ist dann höchstens ein Knopf darunter. */
export const NUR_LEER = { an: true };
export const LATTE = { stattAntwort: [0.5, 0.3], stattKarte: [0.62, 0.3], knopf: 0.15 };
/** S5 25.12, gemessen an 3880 freien Fragen mit Lösung, die das Modell nicht kannte. Versteht Wily nichts oder fragt er zurück : ab 0,42 liest das Modell 7 von 10 richtig ; öffnet er auf eine Frage eine Karte oder gibt er
 *  nur eine allgemeine Auskunft, hatte das Modell fast immer recht. Gegen eine andere echte Antwort bleibt es bei 0,7 ; als Knopf unter einer Antwort steht sie ab 0,6 (Z0 25.12 : von 193 Knöpfen waren 42 gut, tiefer kämen nur mehr falsche). */
export const FRAGEN = { stattNichts: [0.42, 0.12], stattKarte: [0.45, 0.15], stattWissen: [0.55, 0.2], knopf: 0.6, frag: 0.14 };
const NOTFALL = /unfall|verletz|blut|112|notarzt|krankenwagen|rettung|bewusstlos|gestürzt|gestuerzt|umgekippt|feuer|brennt|strom(?:schlag|unfall)|überfahren|eingeklemmt|hilfe!/iu;
/** Was die App nicht führt oder nicht tut, sagen die Regeln schon selbst (koo-f7, « unterwegs ») ; die Werkzeuge der Stadt öffnet « oeffnen ». */
const EHRLICH = /^(?:(?:ma_)?[wx]|st):/u, EHRLICH_HEUTE = /^(?:koo-f7|unterwegs|oeffnen|g:oeffnen)$/u;
/** Die Regeln suchten einen Namen, der keiner ist (« „Doktor“ finde ich nicht »), oder sagen selbst, dass sie nichts taten : das ist keine Lesart. */
const KEIN_NAME = /^„(?:[^“]*[^\p{L}“])?(?:doktor|arzt|ärztin|zettel|papier|plan|woche?|schicht|chef|büro|wetter|kunde|auto|\p{L}*(?:leuchten?|lampen?|gitter|baken?|helme?|westen?|nummer|beleg|schein|weg|straße))(?![\p{L}])[^“]*“[^“]*finde\s+ich\s+nicht/iu;
export const namenlos = (y) => { const k = String((y && y.antwort && y.antwort.kopf) || ""); return /^(?:Das habe ich nicht gemacht|Diese Angabe kenne ich nicht)/u.test(k) || KEIN_NAME.test(k); };
/** « Wer nimmt den Dario mit, und wann holt der ihn ab » : als Ganzes sicher eine Frage, die Hälften nicht : der Satz bleibt ganz. */
export function bleibtGanz(q, teile, { drole = null, woerter = null } = {}) {
  if (!drole || !trainiertAn() || !leser || typeof leser.klassen !== "function") return false; const k = (s) => leser.klassen(s, { drole, woerter })[0] || { id: "nix", sicher: 0 };
  try { const g = k(q); return g.sicher >= 0.75 && /-f\d+$/u.test(g.id) && !teile.every((s, i) => { const t = k(s); if (i && t.id === g.id && /(?:^|\s)(?:ihn|ihm|en|em)(?!\p{L})/iu.test(s)) return false; /* « … und wann holt der ihn ab » : dieselbe Sache, der Name steht nur vorn */ return t.sicher >= Math.min(0.8, g.sicher) && t.id !== "nix"; }); } catch { return false; }
}
/** Eine neue Bitte, während eine Karte offen ist (« bin fertig für heute » unter der Karte Vorschuss) ? Nur sicher gelesen, mindestens drei Wörter, und nicht dieselbe Karte. */
export function liestNeu(q, { drole = null, woerter = null, offen = null } = {}) {
  const t = String(q || "").trim(); if (!trainiertAn(!drole) || !leser || typeof leser.klassen !== "function" || t.startsWith("⇢") || t.split(/\s+/u).length < 3 || /^(?:ja|nein|nee|nö|doch|sondern|und|oder|auch|lieber|besser|statt|weil|am|um|ab|bis|für|vom|von)(?![\p{L}])/iu.test(t)) return false;
  try { const [a, b] = leser.klassen(t, { drole, woerter }); return !!a && a.id !== "nix" && a.sicher >= 0.7 && a.sicher - (b ? b.sicher : 0) >= 0.4 && !(offen && (leser.gleich(a.id, `g:${offen}`) || leser.gleich(a.id, offen))); } catch { return false; }
}
/** Wily hat den Satz schon geputzt (Mundart, « nein, Mittwoch ») : gelesen wird der geputzte, solange es derselbe Satz ist ; hat eine Regel ihn umgeschrieben, der gesagte. */
export function geputztLesen(neu, roh) { const a = inhalt(schriftdeutsch(roh, new Date())), b = new Set(inhalt(neu)); return !roh || (a.length && a.filter((w) => b.has(w)).length / a.length >= 0.6) ? neu : roh; }
/** Z0 26.12, an 48 neuen Fragen zum Plan, die niemand kannte : von den Rechnungen plan-f51 bis f72 las der Leser ab 0,8 alle 19 richtig, die Regel gab bei 7 davon etwas anderes. Hier gilt er darum auch gegen eine Antwort der Regeln, nie gegen eine Karte (nur gegen « den Schirm öffnen » und die Lage des Tages). */
export const RECHNUNG = { ab: 0.8, vor: 0.5 }; const RECHNET = /^plan-f(?:5[1-9]|6\d|7[0-2])$/u; const WEGSEIN = /urlaub|krank|abwesen|unterkunft|zimmer|fahrzeug|lohn/iu, ZEIGT = /^(?:zeig|sag|nenn|schau|guck)/iu;
/** S5 25.12 : sagt eine Regel « das ist klar » (unterwegs1224.js), galt bisher nur sie. An 489 solchen Sätzen, die das Modell nicht kannte : ab 0,85 las es 253 von 262 richtig, die Regel 195 ; von 0,7 bis 0,85 55 zu 40 ; darunter war die Regel so gut wie das Modell. */
export const REGEL_SICHER = [0.7, 0.35], regelKlar = (uw) => !!(uw && uw.klar && !(uw.f && uw.f.art === "praezisierung"));
/** Klar, und ohne Satz : Wily sagt etwas selbst (« Gut, das mache ich nicht », Gefahr am Gleis). Da redet das Modell nicht hinein. */
export const regelSpricht = (uw) => regelKlar(uw) && !uw.satz;
/** COORD 26.12 : lesen die Regel und der Leser zwei verschiedene Karten, und eine davon löscht, sperrt, gibt frei, schließt ab oder zahlt, dann fragt Wily « Meinst du … oder … ? », statt zu wählen
 *  (« Kleinwagen 7 darf keiner mehr fahren, bis die Bremsen gemacht sind » meldete den Schaden als behoben). Beide Knöpfe öffnen ihre Karte ; geschrieben wird wie immer erst nach « Ja ». */
export const GEFAEHRLICH = /lösch|storn|absag|auflös|wegnehm|herausnehm|aus\s+dem\s+plan|entfern|zurück(?:nehm|zieh|geb)|beend|abschließ|schließen|sperr|öffnen|ablehn|freigeb|auszahl|einbehalt|abzug|behoben|gesund|bestand\s+ändern|kündig|entscheid/iu;
/** Die Karte, die die Regeln für diesen Satz öffnen : { id, titel, satz } oder null (eine Frage, eine Antwort). `laeuft` liest den Satz wie der Schirm unterwegs, `oeffnet` die Karte. */
export function regelKarteVon(satz, { laeuft, oeffnet }) { let s = satz; if (!s) return null; for (let i = 0; i < 3; i += 1) { const u = laeuft(s, i > 0); if (u && !u.satz && u.f) return null; if (!u || !u.satz || u.satz === s) break; s = u.satz; } const b = /^⇢(?!g:)/u.test(s) ? null : oeffnet(s); return b && b.buero && b.buero.id && !b.buero.fremd ? { id: `g:${b.buero.id}`, titel: String(b.titel || ""), satz: s.replace(/^⇢\S+\s+/u, "") } : null; }
/** Eine Regel fragt nach einer Angabe für ihre Karte (`weiter` : « Erfasse einen Vorfall in … »), der Leser liest sehr sicher eine andere (« vorfall enno losche » : Vorfall löschen) : seine Karte steht als Knopf darunter. */
export function andereKarte(roh, { drole = null, jetzt = new Date(), woerter = null, weiter = "", oeffnet, lies }) {
  const t = String(roh || "").trim(); if (!drole || !trainiertAn() || !leser || typeof leser.klassen !== "function" || !weiter || istFrage(t) || NOTFALL.test(t)) return null;
  try { const k = leser.klassen(t, { drole, woerter }); if (!k.length || k[0].sicher < 0.85 || !/^g:/u.test(k[0].id)) return null; const b = ["", "Beispiel", "01.01.2030"].map((x) => oeffnet(`${weiter}${x}`)).find((y) => y && y.buero && y.buero.id); if (!b || leser.gleich(`g:${b.buero.id}`, k[0].id)) return null;
    const x = (leser.trainiert(t, { drole, jetzt, woerter, klar: schriftdeutsch(t, jetzt), zu: ganzerSatz(t, { drole, jetzt, woerter }) }) || [])[0]; if (!x || x.id !== k[0].id || !x.ruf || !verlangt(x, t) || lies(x.ruf) !== "ja") return null; merke({ ruf: x.ruf, satz: x.titel || x.satz }); return { oder: [x.ruf] }; } catch { return null; }
}
const FRAGT_AB = [0.4, 0.15], titelVon = (id) => String((((leser && leser.tafel) || (() => new Map()))().get(id) || ((leser && leser.tafel) || (() => new Map()))().get(String(id).replace(/^g:/u, "")) || {}).titel || ""), heikel = (id, titel) => GEFAEHRLICH.test(`${titel || ""} ${titelVon(id)}`);
/** `heute()` → die Klasse, die Wily ohne das Modell läse (« g:po_ein », « plan-f1 », …), oder null, wenn er nichts versteht. */
export function gegenprobe(roh, { drole = null, jetzt = new Date(), woerter = null, heute, lies, zeichen = null, umgeschrieben = false, regelSicher = false, regelKarte = null }) {
  const t = String(roh || "").trim(); if (!(drole || zeichen) || !trainiertAn(!drole) || t.startsWith("⇢") || t.split(/\s+/u).length < 2 || NOTFALL.test(t)) return null; if (!leser || typeof leser.klassen !== "function") { trainiertLaden(); return null; }
  let bittet = !istFrage(t); const kurz = !!drole && t.split(/\s+/u).length < 3; const vorrangs = vorrangAn(); if (!drole && maSinn(t, { namen: (woerter && woerter.personen) || [], nurRegel: true })) return null;   // eine Wendung, die ihre Karte schon hat (sinnTreu1225.js)
  let l, k; try { k = leser.klassen(t, { drole, woerter }); if (!k.length || k[0].id === "nix" || k[0].sicher < LATTE.knopf) return null; const erste = k[0].sicher, vorn = erste - (k[1] ? k[1].sicher : 0); if (drole && regelKarte && bittet && !kurz && erste >= FRAGT_AB[0] && vorn >= FRAGT_AB[1] && !/-f\d+$|^(?:(?:ma_)?[wx]|st):/u.test(k[0].id)) { const r = regelKarte(); if (r && r.id && !leser.gleich(r.id, k[0].id) && (heikel(r.id, r.titel) || heikel(k[0].id))) {
      const L = (leser.trainiert(t, { drole, jetzt, woerter, klar: schriftdeutsch(t, jetzt), zu: ganzerSatz(t, { drole, jetzt, woerter }) }) || []), x2 = L[1] && L[1].sicher >= 0.2 && L[1].art === "auftrag" && L[1].ruf && !leser.gleich(L[1].id, r.id) && lies(L[1].ruf) === "ja" ? L[1] : null, x = L[0], m = x && x.id === k[0].id && x.ruf && lies(x.ruf) === "ja" ? x : null; if (m) { const regel = `⇢${r.id} ${r.satz || t}`; merke({ ruf: regel, satz: r.titel || titelVon(r.id) || r.satz }); merke({ ruf: m.ruf, satz: m.titel || m.satz }); if (x2) merke({ ruf: x2.ruf, satz: x2.titel || x2.satz }); if (!heikel(r.id, r.titel)) return { oder: [m.ruf, ...(x2 ? [x2.ruf] : [])] };   // COORD 26.12 : ist die Karte der Regel harmlos, geht sie auf ; die heikle des Lesers steht als Knopf darunter
        return { auswahl: [m.ruf, regel, ...(x2 ? [x2.ruf] : [])] }; } } }
    if ((kurz && erste < 0.8) || (regelSicher && !(erste >= REGEL_SICHER[0] && vorn >= REGEL_SICHER[1]))) return null;
    if (!bittet && !/-f\d+$|^(?:(?:ma_)?[wx]|st):/u.test(k[0].id) && sichererAuftrag(erste, t)) bittet = true; const h0 = zeichen ? zeichen(t) : heute(), ohneRecht = /^recht:/u.test(h0 || ""), h = ohneRecht ? h0.slice(6) : h0; const sehr = vorrangs && erste >= VORRANG.ab; if (!sehr && ((umgeschrieben && /^(?:g:|auftrag$)/u.test(h || "")))) return null;   // eine Regel hat den Satz schon in einen Auftrag geschrieben
    if ((h0 && leser.gleich(h, k[0].id)) || (EHRLICH.test(k[0].id) && EHRLICH_HEUTE.test(h))) return null; l = leser.trainiert(t, { drole, jetzt, woerter, klar: schriftdeutsch(t, jetzt), dazu: zeichen ? null : h || null, zu: ganzerSatz(t, { drole, jetzt, woerter }) });
    if (!hatInhalt(t) && !(!drole && k[0].sicher >= 0.9)) return null; const gut = l.filter((x) => x.ruf || nichtsErfunden(x.satz, t, { woerter, jetzt })).map((x) => ({ ...x, passt: passt(x, t) })).filter((x) => x.passt !== "nein" && !(x.id === "ma_urlaub" && !FREI.test(t)) && !verfehlt(x.id, t, !!h && h !== "offen") && verlangt(x, t)).map((x) => durch(x, lies)).filter((x) => x.tuer), a = gut[0]; if (sehr && !zeichen && a && a.tuer === "recht" && a.id === k[0].id && a.passt === "ja" && !zweiFragen(t)) return { satz: merke(a).ruf || a.satz };   /* sicher gelesen, für das Profil gesperrt : Wily sagt das, statt etwas anderes zu antworten */ if (!a || a.tuer !== "ja" || a.id !== k[0].id || (zeichen && zeichen(a.ruf || a.satz) === h)) return null;
    const R = (x) => x.ruf || x.satz, regel = h ? gut.find((x) => x !== a && leser.gleich(x.id, h)) : null; merke(a); merke(regel);
    if (sehr && !(a.art === "frage" && bittet && (zeichen || /^(?:g:|ohne:)/u.test(h || ""))) && (!zweiFragen(t) || a.id === "ma-f20") && (a.ruf || taglos(a.id) || !verliertFilter(a.satz, t)) && !(EHRLICH.test(a.id) && a.sicher < VORRANG.ehrlich)) { const brief = !!zeichen && /^g:Nachricht an (?:das Büro|die Disposition)$/u.test(h || ""), v = vorrang(a, h, { karteDa: !brief && /^(?:g:|ohne:)/u.test(h || ""), fragt: istFrage(t), brief: zeichen ? brief : null, regel: regel && regel.tuer === "ja" && R(regel) !== R(a) ? regel : null }); if (v) return zeichen ? { ...v, oder: undefined } : v; }
    const nurBrief = !!zeichen && /^g:Nachricht an (?:das Büro|die Disposition)$/u.test(h) && !/schreib|sag|nachricht|büro|dispo|bescheid|richt|leitung/iu.test(t);   // App des Mitarbeiters : aus einem Satz, den keine Regel kannte, wurde nur ein Brief ans Büro
    const karteDa = /^(?:g:|auftrag$|ohne:)/u.test(h || "") || (h && !/^(?:offen$|unterwegs$|wissen:|\p{L}+-f\d+$|recht:)/u.test(h));
    const nurAuskunft = a.art === "frage" && karteDa && h !== "auftrag" && !nurBrief && bittet;   // Z0 25.12 : eine Auskunft nimmt der Karte einer Regel nie den Platz ; wer etwas zu tun gibt, behält sie
    //  Was Wily fand, bleibt stehen. In der App des Mitarbeiters gilt das für jede Karte, auch den Brief ans Büro ; nur eine Antwort weicht einer Karte, die der Leser sicher liest (COORD, 25.12, 19:15 und 19:47).
    const sicherMa = !!zeichen && !/^g:/u.test(h || "") && a.art === "auftrag" && a.sicher >= 0.8, erst = fragtErst(a, drole), steht = regelSicher || erst || (NUR_LEER.an && !!h && h !== "offen" && !sicherMa);
    const vor = a.sicher - (k[1] ? k[1].sicher : 0); if (!zeichen && RECHNET.test(a.id) && a.ruf && a.sicher >= RECHNUNG.ab && vor >= RECHNUNG.vor && a.passt === "ja" && !zweiFragen(t) && !WEGSEIN.test(t) && (!karteDa || /^(?:(?:g:)?oeffnen|tageslage)$/u.test(h) || (h === "auftrag" && ZEIGT.test(t)))) return { satz: R(a), ...(regel ? { oder: R(regel) } : {}) }; if (!steht && (ohneRecht && a.art === "frage" ? a.sicher >= 0.6 && vor >= 0.4 : a.sicher >= (nurBrief ? 0.55 : SICHER(a)) && vor >= 0.2) && !nurAuskunft && !a.verliert && a.passt === "ja" && a.id !== "ma-f10" && !verliertFilter(a.satz, t) && !(a.art === "frage" && zweiFragen(t)) && !(EHRLICH.test(a.id) && a.sicher < 0.95)) return { satz: R(a), ...(regel && !zeichen ? { oder: R(regel) } : {}) };
    const [ab, abst] = karteDa ? LATTE.stattKarte : LATTE.stattAntwort;
    if (!steht && a.art === "auftrag" && a.ruf && bittet && a.passt === "ja" && a.sicher >= ab && vor >= abst) return { satz: R(a), ...(regel && !zeichen ? { oder: R(regel) } : {}) };
    if (!steht && a.art === "frage" && a.ruf && !bittet && a.passt === "ja" && !a.verliert && !zweiFragen(t)) { const [f, fa] = karteDa ? FRAGEN.stattKarte : /^wissen:/u.test(h || "") && h !== "wissen:frage_nah" ? FRAGEN.stattWissen : !h || /^(?:offen|unterwegs|wissen:frage_nah)$/u.test(h) ? FRAGEN.stattNichts : [2, 0]; if (a.sicher >= f && vor >= fa) return { satz: R(a), ...(regel && !zeichen ? { oder: R(regel) } : {}) }; }
    if (a.art === "auftrag" && a.ruf && bittet) { const mehr = gut.filter((x) => x !== a && x !== regel && x.tuer === "ja" && x.sicher >= 0.08); mehr.forEach(merke); return { oder: [a, ...mehr].slice(0, 3).map(R), ...(a.sicher < 0.5 ? { schwach: true } : {}) }; }
    //  Die Regel antwortet wirklich : Knöpfe erst ab 0,6 ; gibt sie den Satz nur weiter oder sagt sie nichts, schon ab 0,35. Ein Knopf ; ein zweiter nur, wenn er fast so sicher ist (Z0 : 12 von 35 Knöpfen lagen daneben).
    if (zeichen || a.sicher < (ohneRecht || h === "auftrag" ? 0.35 : a.ruf && a.art === "frage" ? FRAGEN.knopf : 0.6)) return null; const mehr = gut.filter((x) => x !== a && x !== regel && x.tuer === "ja" && x.sicher >= Math.max(0.2, a.sicher * 0.6) && R(x) !== R(a)); mehr.forEach(merke); return { oder: [a, ...mehr].slice(0, 2).map(R), ...(a.sicher < 0.5 ? { schwach: true } : {}) };
  } catch { return null; }
}
/** « Melde Cleo krank » stand zweimal da : in der Rückfrage und unter « Oder meinst du ». Gezeigt wird darunter nur, was die Antwort nicht schon anbietet. */
export function oderNeu(liste, f) {
  const da = new Set((((f || {}).vorschlaege) || []).flatMap((v) => [v && v.ersetzen, v && v.frage, v && v.text]).concat((((f || {}).chips) || []).flatMap((v) => [v && v.frage, v && v.text])).filter(Boolean).map((s) => klein(String(s)).replace(/[\s.?!]+$/u, "")));
  return (liste || []).filter((s) => !da.has(klein(String(s)).replace(/[\s.?!]+$/u, "")) && !da.has(klein(sagbar(s)).replace(/[\s.?!]+$/u, "")));
}
/** MA-1 26.12 (voll1224/maLeser1226.js) : die besten Lesarten eines Satzes, jede schon durch die Türen geschickt ; leer, solange der Leser lädt. */
export function lesarten(roh, { drole = null, jetzt = new Date(), woerter = null, lies }) {
  const t = String(roh || "").trim(); if (!trainiertAn(!drole) || !t || t.startsWith("⇢") || NOTFALL.test(t)) return []; if (!leser || typeof leser.klassen !== "function") { trainiertLaden(); return []; }
  try { const k = leser.klassen(t, { drole, woerter }); if (!k.length || k[0].id === "nix") return []; return leser.trainiert(t, { drole, jetzt, woerter, klar: schriftdeutsch(t, jetzt), zu: ganzerSatz(t, { drole, jetzt, woerter }) }).filter((x) => x.ruf || nichtsErfunden(x.satz, t, { woerter, jetzt })).map((x) => ({ ...x, ...(!x.ruf && x.verliert && /^ma-f\d+$/u.test(x.id) ? { ruf: `⇢${x.id} ${t}` } : {}) /* « Welcher Sakra ist morgen bei uns? » : das « morgen » geht mit */, erste: x.id === k[0].id, wort: k[0].sicher, vor: k[0].sicher - (k[1] ? k[1].sicher : 0), passt: passt(x, t) })).filter((x) => x.passt !== "nein").map((x) => durch(x, lies)).filter((x) => x.tuer === "ja").map(merke); } catch { return []; }
}
export const gleichLesen = (a, b) => (leser && leser.gleich ? leser.gleich(a, b) : a === b);
