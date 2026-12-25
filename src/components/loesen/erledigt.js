// 25.12.2026 · Was heute schon gedrückt wurde, bleibt an seiner Stelle stehen, auch wenn die Zeile neu gezeichnet wird : Ursache + genau diese Dinge + diese Person + dieser Tag. Nur im Speicher dieser Sitzung.
import { anzeigeTag, berlinTag } from "../../lib/dates.js";
import { merkId } from "../../lib/zwilling/loesen/geprueft.js"; import { wiederAbonnieren, wiederGestern } from "../../lib/zwilling/loesen/geprueft-speicher.js"; import { uhr } from "../../lib/zwilling/loesen/vertrag.js";

const DA = new Map(), GEDRUECKT = new Set(), LAEUFT = new Set(), HOERER = new Set();
export const schluessel = (ursache, dinge, wer) => [berlinTag(wer.jetzt || new Date()), wer.id || wer.name || "", wer.drole || "", ursache, dinge.map((d) => d.id).sort().join("|")].join("¦");
export const erledigtLesen = (k) => DA.get(k) || null;
export function erledigtLegen(k, x) { if (x) DA.set(k, x); else DA.delete(k); for (const f of [...HOERER]) f(); }
let hoert = false;   // « Wieder offen » hört erst mit, wenn hier jemand hört : beim Laden tut diese Datei nichts
export const erledigtAbonnieren = (f) => { if (!hoert) { hoert = true; wiederAbonnieren(() => { for (const g of [...HOERER]) g(); }); } HOERER.add(f); return () => HOERER.delete(f); };
/** An dieser Stelle läuft gerade ein Druck, auch wenn sie inzwischen neu eingehängt ist. */
export const laeuftSetzen = (k, an) => { if (an) LAEUFT.add(k); else LAEUFT.delete(k); };
export const laeuftHier = (k) => LAEUFT.has(k);
/** « Ja » zu Wily drückt einen Knopf ohne Klick, ein einziges Mal je Stelle, Lösung und `nr` (jedes neue « Ja » hat seine) : true nur beim ersten Fragen. */
export function einmalDruecken(k, id, nr = "") { const x = `${k}¦${id}¦${nr}`; if (GEDRUECKT.has(x)) return false; GEDRUECKT.add(x); return true; }
/** Was hier noch ein Mensch entscheidet (WoWeiter.jsx) : nach dem ersten Stundensatz liest sich der Monat neu und die Stelle wird neu eingehängt ; die Liste mit « Rückgängig » bleibt stehen, höchstens eine Viertelstunde und bis zum nächsten Druck. */
const WEITER = new Map(), FRISCH = 9e5;
export const weiterLegen = (k, x) => { if (x) WEITER.set(k, { x, am: Date.now() }); else WEITER.delete(k); };
export const weiterLesen = (k) => { const w = WEITER.get(k); return w && Date.now() - w.am < FRISCH ? w.x : null; };
export const erledigtLeer = () => { WEITER.clear(); DA.clear(); GEDRUECKT.clear(); LAEUFT.clear(); };

// ---------- der Beweis (ZWILLING-SMART-3, 25.12. ; lib/zwilling/loesen/beweis.js) : er gehört zum Druck, nicht zur Zeichnung, und läuft weiter, wenn die Zeile verschwindet ----------
const LAUF = new Map();
/** Nach einem Druck mit `nachlesen` (Schlüssel an) : die Quelle nachlesen und den Stand an die Stelle legen. Ohne `nachlesen` oder ohne Leser : nichts, die Stelle bleibt wie gestern. */
export async function beweisLegen(k, r, melden = () => {}) {
  beweisWeg(k); if (!r || !r.nachlesen) return; const zeichen = {}; LAUF.set(k, zeichen);
  try { const B = await import("../../lib/zwilling/loesen/beweis-lauf.js"), l = await B.beweisStarten(r.nachlesen, (b) => { const da = DA.get(k); if (!da || LAUF.get(k) !== zeichen) return; erledigtLegen(k, { ...da, beweis: b }); if (b.stand !== "liest") melden(b); }); if (LAUF.get(k) !== zeichen) { if (l) l.aus(); return; } if (l) zeichen.l = l; else LAUF.delete(k); } catch (e) { LAUF.delete(k); console.warn("[beweis]", e && e.message); }
}
/** Derselbe Druck kam aus der Stadt (planspielFassung/loesen/empfang.js) : ihr Blick liest schon nach, hier hängt nur sein Stand an derselben Stelle. Es wird nicht zweimal gelesen. */
export function beweisVon(k, l) { beweisWeg(k); if (l) LAUF.set(k, { l }); }
/** Was in der Stadt für dieses Dossier gedrückt wurde, ein Eintrag je Druck : [{ ursache, dinge, stand }]. */
export const ausDerStadt = (dossierId) => [...DA.values()].filter((x) => x && x.stadt && x.stadt.dossier === dossierId).map((x) => ({ ursache: x.stadt.ursache, dinge: x.stadt.dinge, stand: x }));
/** Was diese Person heute irgendwo gedrückt hat (Lage, Wily, Smart, Stadt), auch nur ein Teil einer Stelle : [{ ursache, ids, stand }]. */
export const gedrucktVon = (wer) => { const vorn = schluessel("", [], wer).split("¦").slice(0, 3).join("¦"); return [...DA].filter(([k, x]) => x && k.startsWith(`${vorn}¦`)).map(([k, stand]) => { const [ursache, ...rest] = k.slice(vorn.length + 1).split("¦"); return { ursache, ids: rest.join("¦").split("|"), stand }; }); };
export const beweisStand = (k, b) => { const da = DA.get(k); if (da) erledigtLegen(k, { ...da, beweis: b }); };
/** `zurueck` : die Person hat den Druck zurückgenommen. */
export function beweisWeg(k, zurueck = false) { const x = LAUF.get(k); LAUF.delete(k); if (x && x.l) { (zurueck && x.l.zurueck ? x.l.zurueck : x.l.aus)(); } }
export const beweisNeu = (k) => { const x = LAUF.get(k); return x && x.l ? x.l.neu() : undefined; };
/** « person », « absage » und « niemand » sind dasselbe Problem (geprueft.js) ; sonst gilt eine Rückkehr nur für ihre eigene Ursache : dieselbe Schicht ohne Zusage ist eine andere Sache. */
export const wiederId = (ursache, id) => merkId(ursache, id);
/** « Wieder offen: war am 25.12.2026 um 14:05 gelöst. Hier fehlt noch jemand. » : geprüft in einer früheren Sitzung, jetzt nachgelesen. */
const gestern = ({ am, grund }) => { const d = new Date(am), tag = berlinTag(d); return `Wieder offen: war ${tag === berlinTag(new Date()) ? "heute" : `am ${anzeigeTag(tag)}`} um ${uhr(d)} gelöst. ${grund}`.trim(); };
/** Was gerade wieder offen ist : { [wiederId]: Satz } — die Liste stellt es nach oben. */
export function wiederOffen() { const aus = Object.fromEntries(Object.entries(wiederGestern()).map(([k, x]) => [k, gestern(x)])); for (const [k, x] of DA) if (x && x.beweis && x.beweis.stand === "offen") for (const [id] of x.beweis.offen) aus[wiederId(k.split("¦")[3], id)] = x.beweis.satz; return aus; }
/** Derselbe Satz für eine Zeile, die diese Sachen zusammen mit anderen trägt (« Zwei Stellen fallen heute aus ») ; "" : nichts davon ist wieder offen. */
export function wiederSatz(ursache, dinge) { const w = wiederOffen(), d = dinge.find((x) => w[wiederId(ursache, x.id)]); return d ? w[wiederId(ursache, d.id)] : ""; }
