// ============================================================
//  A5 · 26.12.2026 (« l'app n'est pas utilisable », Chef ; COORD : « Wily répond aux questions simples avant que tout soit chargé »)
//  WILY ANTWORTET SOFORT. Gemessen bei 400 kbit/s : das Feld ist nach 63 s da, Wilys ganzer Code (2,4 MB) erst nach 168 s. Der Plan, die Abwesenheiten und die
//  Stammdaten liegen dann längst in der App. Dieses kleine Stück (≈ 70 KB) beantwortet daraus nur das Einfache : wer arbeitet, wo, wann ; wer fehlt ; die Adresse einer Baustelle.
//  · Dieselben Leser wie der ganze Wily (planFrage1225, abwesend1226, adresse1226), dieselben Worte. Nichts wird hier ein zweites Mal gerechnet.
//  · Lieber still als falsch : JEDES Wort muss bekannt sein, EIN Tag, eine gelesene Woche, ein eindeutiger Name, das Recht des Profils. Sonst null, und die Frage wartet wie bisher auf Wily.
//  · Nur lesen. Kein Auftrag, kein Betrag, nichts über eine Person außer Schicht und Abwesenheit, wie Wily sie diesem Profil auch sagt.
//  Schlüssel josan:sofort_1226 (sofortSchalter1226.js). PUR.
// ============================================================
import { berlinTag } from "../dates.js"; import { ansichtenVon } from "../roles.js";
import { zeitenIm, kwVon } from "./planFrage1225.js";
import { planFrageAus, planFrageAntwort } from "./wissen/fragen/leser/planFrage1225.js"; import { ABWESEND } from "./wissen/fragen/leser/abwesend1226.js"; import { adresseVon } from "./wissen/fragen/leser/adresse1226.js";
import { txt, liste, einmal, plusTage, wochenIn } from "./wissen/fragen/werkzeug.js";

const worte = (s) => txt(s).toLowerCase().replace(/[?!.,;:„“"]+/gu, " ").split(/\s+/u).filter(Boolean), teile = (n) => txt(n).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const TAG = "heute morgen übermorgen gestern am den montag dienstag mittwoch donnerstag freitag samstag sonntag nacht nachts früh";
const PLAN_WORTE = new Set(`${TAG} wer wo was wann wie viele viel welche schicht nachtschicht dienst hat haben ist sind macht arbeitet arbeiten eingeteilt eingeplant im einsatz frei fängt beginnt an in auf bei die der leute personen mitarbeiter baustelle plan`.split(" "));
const WAS = new Set(["auskunft", "uhr", "anzahl", "obPerson", "wer", "freiWer", "inhalt"]);
const WER_FEHLT = /^wer (?:fehlt|ist|hat)(?: (?:denn|alles))? (.+?)(?: (krank|abwesend|weg|im urlaub|urlaub|nicht da))?$|^wer (?:fehlt|ist (?:heute )?(?:krank|abwesend|im urlaub)|hat (?:heute )?urlaub)$/u;
const ADRESSE = /^(?:(?:was|wie|wo) ist |wie lautet |zeig mir |sag mir )?(?:die |bitte die )?(?:adresse|anschrift) (?:von |für |der |zur )?(?:der )?(?:baustelle )?(.+)$|^wo ist die baustelle (.+)$/u;

/** Der eine Name, den die Worte meinen ; null, wenn keiner oder mehrere passen. */
function derEine(namen, w) { const l = namen.filter((n) => { const t = teile(n); return w.length > 0 && w.every((x) => t.includes(x)); }), genau = l.filter((n) => teile(n).length === w.length); return genau.length === 1 ? genau[0] : l.length === 1 ? l[0] : null; }
const tagZeit = (heute, tag) => { const montag = plusTage(tag, -((new Date(`${tag}T12:00:00Z`).getUTCDay() + 6) % 7)); return { heute, tag, genannt: "tag", monat: tag.slice(0, 7), monate: [], woche: { montag, sonntag: plusTage(montag, 6), kw: kwVon(tag) } }; };

/** Die Antwort auf einen einfachen Satz, oder null. `welt` : was der Schirm Wily gibt ; `ungelesen(welt)` : was davon nicht gelesen ist (ungelesen1224.js). → { kopf, zeilen: [Text], grenze } */
export function sofortAntwort(roh, { welt = null, kontext = null, jetzt = new Date(), ungelesen = null } = {}) {
  const drole = kontext && kontext.drole, data = welt && welt.data, weeks = data && data.weeks, sd = data && data.stammdaten; if (!drole || !Array.isArray(weeks) || !weeks.length || !sd) return null;
  const menu = ansichtenVon(drole) || [], W = worte(roh); if (!menu.includes("plan") || !W.length || W.length > 12) return null;
  const heute = berlinTag(jetzt), leute = liste(sd.mitarbeiter), personen = einmal(leute.map((m) => txt(m && m.name))), orte = einmal(weeks.flatMap((w) => liste(w && w.blocks).flatMap((b) => liste(b.titles)))), U = ungelesen ? ungelesen(welt) : null;
  const antraege = Array.isArray(welt.antraege) ? welt.antraege : null, verf = welt.verfuegbarkeit && typeof welt.verfuegbarkeit === "object" ? welt.verfuegbarkeit : null;
  if (!personen.length || !antraege || !verf) return null;
  const fehlt = (z, namen) => !!U && namen.some((n) => U.fehlt(n, z) || U.teil(n)), x = (f) => ({ f, welt, kontext, drole, person: kontext.person || null, q: { plan: weeks, antraege, maVerfuegbar: verf }, weeks, sd, leute, jetzt, heute, menu });
  const fertig = (a) => (a && a.kopf && a.gemessen !== false && !a.rueckfrage && !a.recht ? { kopf: a.kopf, zeilen: liste(a.zeilen).map((z) => txt(z && z.text)).filter(Boolean), grenze: txt(a.grenze) } : null), satz = W.join(" ");

  const adr = ADRESSE.exec(satz); if (adr) {
    const ort = derEine(einmal([...orte, ...Object.keys(sd.baustellenAdr || {})]), teile(adr[1] || adr[2])); return ort && !fehlt(null, ["plan", "stammdaten"]) ? fertig(adresseVon(x({}), ort)) : null; }

  const weg = WER_FEHLT.exec(satz); if (weg && (/^wer fehlt/u.test(satz) || weg[2] || !weg[1])) {
    const zeiten = weg[1] ? zeitenIm(satz, heute) : null, z = !weg[1] ? { von: heute, bis: heute } : zeiten && liste(zeiten.zeiten || zeiten).length === 1 ? liste(zeiten.zeiten || zeiten)[0] : null;
    if (!z || (z.art && z.art !== "tag") || z.rand || (weg[1] && !weg[1].split(" ").every((w) => TAG.split(" ").includes(w) && !/^nacht/u.test(w))) || !wochenIn({ weeks }, z).length || fehlt(z, ["plan", "antraege", "stammdaten"])) return null;
    return fertig(ABWESEND.leser(x({ id: "plan-f8", text: satz, roh: txt(roh), zeit: tagZeit(heute, z.von), person: null, baustelle: null }))); }

  const X = x({ id: "plan-f50", text: `⇢plan-f50 ${txt(roh)}`, roh: txt(roh), zeit: tagZeit(heute, heute), person: null, baustelle: null }), q = planFrageAus(X), z = q && liste(q.zeiten).length === 1 ? q.zeiten[0] : null;
  if (!q || !WAS.has(q.was) || q.zwei || q.funktion || q.quote || !z || z.art !== "tag" || z.rand) return null;
  const n = [...(q.person ? teile(q.person) : []), ...(q.ort ? teile(q.ort) : [])], fremd = W.flatMap((w) => (PLAN_WORTE.has(w) ? [] : teile(w)));
  if (!fremd.every((w) => n.includes(w)) || (q.person && derEine(personen, fremd.filter((w) => teile(q.person).includes(w))) !== q.person) || (q.ort && derEine(orte, fremd.filter((w) => teile(q.ort).includes(w))) !== q.ort)) return null;
  if (!wochenIn({ weeks }, z).length || fehlt(z, ["plan", "antraege", "stammdaten"])) return null;
  return fertig(planFrageAntwort(X, q));
}
