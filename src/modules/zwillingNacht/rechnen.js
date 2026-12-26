// ============================================================
//  24.12.2026 · T3 — DER ZWILLING PROBT MORGEN : LE CALCUL, À CÔTÉ ET APRÈS L'AFFICHAGE.
//  L'entrée est celle de la page du Zwilling et de la carte « Plan senden » (einsatzsteuerung/besterPlan/rechnen.js) : l'état que l'app
//  a déjà lu, complété par sa porte « Zusatz » (véhicules, lits, trajets). Puis probe.js, dans un Worker ; sans Worker, dans la page,
//  une panne après l'autre, en rendant la main entre deux. Rien n'est écrit sur le serveur, rien n'y est lu de plus.
// ============================================================
import { andereAn, WEGE_ZAHL } from "./schalter.js";

export const WORKER_MAX_MS = 90000;
const mehrWege = () => (andereAn() ? { anzahl: WEGE_ZAHL } : {});
let fabrik = () => new Worker(new URL("./probe.worker.js", import.meta.url), { type: "module" });
/** Pour les essais : la fabrique du Worker ; null = pas de Worker. */
export function _workerFabrik(f) { const alt = fabrik; fabrik = f; return () => { fabrik = alt; }; }

/** Un message au Worker → { wert, ms } | null (pas de Worker, entrée qui ne se copie pas, panne, délai). */
async function imHintergrund(auftrag, { maxMs = WORKER_MAX_MS } = {}) {
  let w = null, uhr = null;
  try {
    if (!fabrik || typeof Worker === "undefined") return null;
    const [SK, WT, WD] = await Promise.all([import("../../lib/schalterKarte.js"), import("../v2/anschluss/werkzeugTor.js"), import("../../lib/verfuegbarkeit/wirksam1226.js")]);
    return await new Promise((ja) => {
      try {
        w = fabrik(); w.onmessage = (e) => { const d = e.data || {}; if (d.nr === 1) ja(d.fehler || !d.wert ? null : { wert: d.wert, ms: d.ms }); }; w.onerror = () => ja(null); w.onmessageerror = () => ja(null);
        uhr = setTimeout(() => ja(null), maxMs);
        w.postMessage({ nr: 1, ...auftrag, karte: { ...SK.readFromKarte() }, ...(WD.werDaPaket() ? { werDa: WD.werDaPaket() } : {}), werkzeuge: Object.keys(WT.v2Werkzeuge()) });
      } catch { ja(null); }
    });
  } catch { return null; } finally { clearTimeout(uhr); if (w) try { w.terminate(); } catch { /* déjà parti */ } }
}

/** L'entrée de cette minute, comme la ville : → { EIN, stand } | null (l'état de l'app n'est pas là). */
export async function eingangHolen({ jetzt = Date.now(), ohne = null, weeks = null } = {}) {
  const [AS, WS, EI, TL, KG, ZF, SO] = await Promise.all([import("../v2/anschluss/appStand.js"), import("../v2/anschluss/wocheSelbst1221.js"), import("../planspiel1215/host/plan1222/simkern/eingang.js"),
    import("../planspielFassung/direkt/faelle/tuevLuecke.js"), import("../planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), import("../../lib/v2Zufuhr.js"), import("./sofort.js")]);
  if (!AS.appStand() && !Array.isArray(weeks)) { try { await (await import("../v2/anschluss/wocheSelbst1221.js")).wocheSelbstAnstossen({ sofort: true }); } catch (e) { console.warn("[nacht-probe] Wochenplan nicht gelesen", e); } }   // 25.12 : « Start » s'ouvre avant le Wochenplan
  try { await ZF.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { console.warn("[nacht-probe] Zusatz nicht gelesen", e); }
  const da = (await WS.standMitWoche()) || AS.appStand(), gelesen = da && Array.isArray(weeks) ? { ...da, weeks } : da;   // `weeks` : le plan de la coque, plus frais que l'état commun juste après un geste (lot 6f)
  if (!gelesen || !Array.isArray(gelesen.weeks)) return null;
  const roh = await (await import("../einsatzsteuerung/besterPlan/nachweise1226.js")).nachweiseFuerPlan(gelesen, { jetzt });   // dieselben Nachweise wie « Bester Plan » (planung:plan_ungeprueft_1226)
  const preise = await (await import("../planspielFassung/direkt/kosten/preiseLesen.js")).preiseLesen(roh.weeks);
  // `ohne` : une panne de personne dont l'absence est déjà dans l'état → l'entrée d'avant cette absence (sofort.js, standOhne) ; sans relire le serveur
  const aus = (panne) => { const stand = panne ? SO.standOhne(roh, panne) : roh; return { EIN: EI.eingangAusApp({ stand: TL.mitTuevLuecke(stand, jetzt), katalog: KG.default || KG, jetzt, preise }), stand }; };
  return { ...aus(ohne), ohne: (panne) => aus(panne) };
}

/** Lot 2c · ce qui est DÉJÀ tombé (une absence dans l'état, la personne encore inscrite) → { gelesen, plaene, stand } | null.
 *  La liste vient de la ville (optimum/zwillingModell.js, schonAusgefallen) ; chaque plan est joué sur l'état d'avant l'absence. */
export async function schonHolen({ jetzt = Date.now(), weeks = null } = {}) {
  const e = await eingangHolen({ jetzt, weeks });
  if (!e) return null;
  const [ZM, SC] = await Promise.all([import("../planspiel1215/host/plan1222/optimum/zwillingModell.js"), import("./schon.js")]);
  const w = ZM.wocheHolen(e.EIN);
  if (!w.gelesen) return { gelesen: false, grund: w.grund, plaene: [], stand: e.stand };
  const plaene = [];
  const SO = await import("./sofort.js"), wagen = SC.wagenAus(e.stand, e.EIN.heute, SO.AUSSER_BETRIEB);   // véhicules déjà à l'atelier ou stillgelegt
  for (const panne of [...SC.pannenAus(ZM.schonAusgefallen(w.welt, w.jetzt, w.bis)), ...wagen]) {
    const pr = await planPruefenIn(e.ohne(panne), panne);
    if (pr && pr.gelesen && pr.plan && pr.plan.zustand !== "ruhig") plaene.push(pr.plan);
  }
  return { gelesen: true, grund: null, plaene: SC.geordnet(plaene), stand: e.stand };
}

/** Les pannes de `tag` (défaut : demain) → { probe, stand, ms, wo: "worker" | "seite" } | null. */
export async function probeHolen({ jetzt = Date.now(), tag = null, weeks = null } = {}) {
  const e = await eingangHolen({ jetzt, weeks });
  if (!e) return null;
  const h = await imHintergrund({ EIN: e.EIN, tag });
  if (h) return { probe: h.wert, stand: e.stand, ms: h.ms, wo: "worker" };
  const P = await import("./probe.js"), t0 = Date.now(), lauf = P.probeLauf(e.EIN, { tag });
  for (;;) { const s = lauf.next(); if (s.done) return { probe: s.value, stand: e.stand, ms: Date.now() - t0, wo: "seite" }; await new Promise((ok) => setTimeout(ok, 0)); }
}

/** Le plan pour `plan` (une panne), joué sur une entrée DÉJÀ lue (`e` de eingangHolen) : pour ce qui doit être calculé sur l'état d'avant une écriture. */
export async function planPruefenIn(e, plan) {
  if (!e || !plan) return null;
  const h = await imHintergrund({ EIN: e.EIN, plan, ...mehrWege() });
  if (h) return { ...h.wert, stand: e.stand };
  await new Promise((ok) => setTimeout(ok, 0));
  return { ...(await import("./probe.js")).planPruefenMitErgebnis(e.EIN, plan, mehrWege()), stand: e.stand };
}

/** Lot 3 · les six jours après demain, en UN passage → { woche, stand, ms, wo } | null. */
export async function wocheHolen({ jetzt = Date.now() } = {}) {
  const e = await eingangHolen({ jetzt });
  if (!e) return null;
  const h = await imHintergrund({ EIN: e.EIN, woche: true });
  if (h) return { woche: h.wert, stand: e.stand, ms: h.ms, wo: "worker" };
  const W = await import("./woche.js"), t0 = Date.now(), lauf = W.wocheLauf(e.EIN);
  for (;;) { const s = lauf.next(); if (s.done) return { woche: s.value, stand: e.stand, ms: Date.now() - t0, wo: "seite" }; await new Promise((ok) => setTimeout(ok, 0)); }
}

/** AU MOMENT de la panne : le plan gardé, rejoué avec l'état de cette minute → { gelesen, plan, gleich, satz, ergebnis, stand } | null. */
export async function planNeuPruefen(plan, { jetzt = Date.now() } = {}) {
  const e = await eingangHolen({ jetzt });
  if (!e) return null;
  const h = await imHintergrund({ EIN: e.EIN, plan, ...mehrWege() });
  if (h) return { ...h.wert, stand: e.stand };
  await new Promise((ok) => setTimeout(ok, 0));
  return { ...(await import("./probe.js")).planPruefenMitErgebnis(e.EIN, plan, mehrWege()), stand: e.stand };
}
