// JOSAN HANDELN 12 (24.12.2026) — « Bereite die Nachricht mit dem Plan vor. » : après le « Ja », le plan part par l'envoi de la maison (planAnAlleSenden :
// ses contrôles, sa Mitteilung, sa cloche), à ceux qui ne l'ont pas encore. Jamais par WhatsApp. Un envoi ne se reprend pas : la carte le dit avant.
import { ohneKontoSatz } from "./kontoDa1225.js"; import { txt, kwIm, kwVon, nein, orteImSatz, stand } from "../handelnBueroHilfe.js"; import { weekEinsaetze } from "../../../lib/woche.js";
import { wocheFinden } from "../handelnEmpfaenger.js";
import { eine, kurz } from "./geldHilfe.js";
import { berlinTag, dayDate } from "../../../lib/dates.js";

export const PLAN_TUER = Object.freeze({ SENDEN: "planSenden" });
const RE = /^(?:bitte\s+)?(?:bereite\b.*\bnachricht\b.*\b(?:einsatz|wochen|dienst)?plan\b|(?:schick|schicke|send|sende|verschick|verschicke|versende)\b.*\b(?:einsatz|wochen|dienst)?plan\b)/iu;
const NICHT = "Der Plan ist nicht ganz gelesen. Es wird nichts gesendet.";
const abdruck = (eins, namen) => JSON.stringify(eins.filter((e) => namen.includes(txt(e.name))).map((e) => JSON.stringify(e)).sort());   // toute la Schicht, comme lue au serveur : le moindre changement se voit

/** La semaine et qui attend son plan, lus au serveur maintenant ; la même Lage que le bouton « Plan senden ». `null` : pas tout lu. */
export async function planLage(tag, nur = null) {
  const [{ planungRepository }, S, { normSd }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../einsatzsteuerung/planSenden.js"), import("../../../lib/lohn.js")]);
  const [week, wa, sdRoh, hinweise, conf, conf2, antraege, akten] = await Promise.all([planungRepository.readWeek(tag, { basis: false }).catch(() => null), stand("state:wa", {}), stand("app:stammdaten"), stand("state:hinweise", {}), stand("state:conf", {}), stand("state:conf2", {}), stand("state:antraege", []), stand("state:verwaltung", {})]);
  if (!week || !Array.isArray(week.blocks) || !wa || !sdRoh || !hinweise || !conf || !conf2 || !antraege || !akten) return null;
  const stammdaten = normSd(sdRoh); const [weg, nein2] = await Promise.all([S.abwesenheitsLeser({ monday: week.monday }), S.abgelehntLeser({ week })]);
  const ist = (p, e) => (e.maId ? txt(e.maId) === p.maId : txt(e.name).toLowerCase() === p.name.toLowerCase());
  const alle = S.planSendenEinsaetze(week).filter((e) => !nur || (nur.viele || [nur]).some((p) => ist(p, e)));   // `viele` : genau diese Personen (Knopf im Zwilling)
  const eins = alle.filter((e) => !weg(e) && !nein2(e)); const lage = S.planSendenLage({ week, waState: wa, stammdaten, eins });
  return { week, wa, stammdaten, hinweise, eins, lage, abwesend: [...new Set(alle.filter((e) => !eins.includes(e)).map((e) => txt(e.name)))].filter((n) => !lage.alle.includes(n)), stempel: abdruck(eins, lage.zuSenden) };
}
const spanne = (w) => { const f = (d) => berlinTag(d).split("-").reverse().join("."); return `KW ${kwVon(w)}, ${f(dayDate(w.monday, 0))} bis ${f(dayDate(w.monday, 6))}`; };

/** « nur für Musterstadt » (S1 26.12) : wer in dieser Woche dort eingeplant ist. */
const leuteDort = (w, orte) => { const l = new Map(); for (const e of weekEinsaetze(w)) { const b = ((w.blocks || [])[e.block] || {}).titles || []; if (txt(e.name) && orte.includes(txt(b[e.tag]))) l.set(txt(e.maId) || txt(e.name).toLowerCase(), { name: txt(e.name), maId: txt(e.maId) || null }); } return [...l.values()]; };
const ohneOrt = (satz, orte) => { const w = new Set(orte.flatMap((x) => x.toLowerCase().split(/[\s/-]+/u))); return satz.split(/\s+/u).filter((x) => !w.has(x.toLowerCase().replace(/[.,!?]+$/u, ""))).join(" "); };
async function planLesen(o) {
  const orte = orteImSatz(o.satz, o.welt), p = eine(orte.length ? ohneOrt(o.satz, orte) : o.satz, o); if (p.halt) return p; const nurDort = (x) => (p.person || !orte.length ? p.person : { viele: leuteDort(x, orte) }); const lesen = o.lesen.planLage || planLage; const weeks = ((o.welt && o.welt.data) || {}).weeks; if (!Array.isArray(weeks)) return { halt: NICHT };
  const kw = kwIm(o.satz); const naechste = /\b(?:nächste[rn]?|kommende[rn]?)\s+woche\b/iu.test(o.satz); const fest = kw != null || naechste || /\bdiese[rn]?\s+woche\b/iu.test(o.satz);
  const kand = (fest ? [wocheFinden(o.welt, kw != null ? { kw } : { naechsteWoche: naechste }, o.jetzt)] : [wocheFinden(o.welt, {}, o.jetzt), wocheFinden(o.welt, { naechsteWoche: true }, o.jetzt)]).filter(Boolean);
  if (!kand.length) return { halt: "Diese Woche ist nicht im Plan. Zum Beispiel: Schick den Plan für nächste Woche" };
  let w = null; let l = null; for (const x of kand) { const y = await lesen(x.tag, nurDort(x)); if (!y) return { halt: NICHT }; if (!l || (!l.lage.zuSenden.length && y.lage.zuSenden.length)) { w = x; l = y; } if (l.lage.zuSenden.length) break; }
  if (berlinTag(dayDate(w.monday, 6)) < berlinTag(o.jetzt)) return { halt: "Diese Woche ist schon vorbei. Es wird nichts gesendet." };
  const namen = l.lage.zuSenden; const ohne = l.lage.alle.filter((n) => !l.lage.mitFiche.includes(n)); const neu = namen.filter((n) => l.lage.veraltet.includes(n));
  const zeilen = [["Woche", spanne(w)], ...(orte.length && !p.person ? [["Nur für", orte.join(", ")]] : []), [namen.length === 1 ? "An" : `An (${namen.length})`, namen.length ? kurz(namen, 15) : "niemand"], ...(neu.length ? [["Davon geändert seit dem letzten Senden", kurz(neu, 15)]] : [])];
  const offen = [...(ohne.length ? [`Bekommt nichts, weil keine Person in der App dazu gehört: ${ohne.join(", ")}`] : []), ...(l.abwesend.length ? [`Bekommt nichts, weil abwesend oder abgelehnt: ${l.abwesend.join(", ")}`] : [])];
  if (!namen.length) return { halt: p.person && !l.lage.alle.length && !l.abwesend.length ? `${p.person.name} ist in dieser Woche nicht eingeplant.` : l.lage.mitFiche.length ? "Alle haben ihren Plan schon. Es wird nichts gesendet." : orte.length && !p.person ? `In dieser Woche ist auf ${orte.join(", ")} niemand eingeplant.` : "In dieser Woche bekommt niemand einen Plan.", zeilen, offen };
  return { zeilen, offen: [...offen, ...[await ohneKontoSatz(namen, o.welt, o.lesen && o.lesen.konto)].filter(Boolean), "Der Plan geht als Mitteilung in die App, nicht über WhatsApp. Eine gesendete Nachricht lässt sich nicht zurücknehmen."],
    schritt: { porte: PLAN_TUER.SENDEN, args: { weekTag: w.tag, wi: weeks.indexOf(w), nur: nurDort(w), namen, stempel: l.stempel }, text: `Den Plan an ${namen.length === 1 ? namen[0] : `${namen.length} Personen`} senden` } };
}
export const PLAN_GESTEN = Object.freeze([{ id: "plan-senden", titel: "Plan senden", auftrag: "nachricht-senden", ansichten: ["plan", "wa"], recht: ["plan"], re: RE, passt: (s) => !/\b(?:frage?|urlaubsplan|pdf|excel)\b/iu.test(s), lesen: planLesen }]);

const gleich = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
/** Une mise à jour comme celle de l'écran : relue, dans la file de la clé ; illisible, elle n'écrit rien. */
const setzer = (key, leer) => async (fn) => { const { sSeriell, sSet } = await import("../../../lib/storage.js"); return sSeriell(key, async () => { const da = await stand(key, leer); if (!da) return false; return (await sSet(key, fn(da))) !== false; }); };
export const planTueren = () => ({
  [PLAN_TUER.SENDEN]: async ({ weekTag, wi, nur, namen = [], stempel } = {}) => {
    const l = await planLage(weekTag, nur); if (!l) return nein("nicht_gelesen", NICHT);
    if (!l.lage.zuSenden.length) return { ok: true, hinweis: "Alle haben ihren Plan schon. Es wurde nichts noch einmal gesendet." };
    if (l.stempel !== stempel || !gleich(l.lage.zuSenden, namen)) return nein("geaendert", "Der Plan hat sich seit der Karte geändert. Es wurde nichts gesendet. Bitte noch einmal fragen.");
    const { planAnAlleSenden } = await import("../../einsatzsteuerung/planSenden.js"); const worte = []; let anders = false;
    // Le « Ja » vaut pour les noms de la carte. Une question avec un motif à écrire (Nachweis abgelaufen) reste à l'écran : ces personnes sont retenues.
    const bestaetigen = async (q = {}) => { if (q.eingabe) return null; const an = txt(String(q.details || "").split("\n")[0]).split(", ").filter(Boolean); if (an.length && an.every((n) => namen.includes(n))) return true; anders = true; return false; };
    const ok = await planAnAlleSenden({ week: l.week, wi, hinweise: l.hinweise, stammdaten: l.stammdaten, wochen: [l.week], eins: l.eins, waState: l.wa, nurNeue: true, zusagenMit: false, bestaetigen, toast: (t) => { if (txt(t)) worte.push(txt(t)); }, setMsgs: setzer("state:msgs", []), setWaState: setzer("state:wa", {}) });
    if (ok !== true) return nein("nicht_gesendet", anders ? "Der Plan hat sich seit der Karte geändert. Es wurde nichts gesendet." : worte.join(" · ") || "Der Plan wurde nicht gesendet.");
    try { const [{ sendungMelden }, { planGesendetMelden }] = await Promise.all([import("../../zwillingRegler/q3/mitgezogenStand.js"), import("../../zwillingZustand/planAenderung.js")]); sendungMelden(l.week, l.lage.einsaetze || l.eins); await planGesendetMelden(l.week, l.lage.zuSenden); } catch { /* le plan est parti ; ces avis suivent au mieux, comme à l'écran */ }
    return { ok: true, hinweis: worte.join(" · ") || null };
  },
});
