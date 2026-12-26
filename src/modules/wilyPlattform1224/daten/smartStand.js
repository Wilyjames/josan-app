// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — CE QUE SMART A CALCULÉ, gardé le temps de la session, pour CE compte et CE profil.
//  Aucun moteur à nous : chaque pièce est lue par SA porte, avec SA clé et SES droits. Clé éteinte ou pas le droit : elle n'existe pas.
//   · bericht        : zwillingBericht/lesen.js (clé zwilling:autopilot_bericht_1224 ; ses portes refusent elles-mêmes) ;
//   · plan           : einsatzsteuerung/besterPlan/rechnen.js (clé planung:bester_plan_vor_senden_1224, qui voit le Wochenplan) ;
//   · nacht          : zwillingNacht/rechnen.js (clé zwilling:nacht_probe_1224, qui voit le Wochenplan) ;
//   · entscheidungen : vivantes, le calcul commun de la liste (daten/smartEntscheid.js), jamais un second.
//  RIEN NE PART AVANT QUE L'ONGLET « SMART » S'OUVRE : « Start » est la première page de l'app, elle ne fait que montrer ce qui est déjà là.
//  UNE exception (MAQUETTE, 24.12.2026) : la fenêtre « Wily » ouverte sur le Wochenplan demande LE PLAN seul, une fois par ouverture (`usePlanHier`, `nur`) ; les autres
//  pièces restent « laedt » : tant qu'elles manquent, « Start » n'en montre aucun nombre.
//  L'une après l'autre, la plus légère d'abord : deux calculs lourds ne courent jamais ensemble. Refait quand le plan a changé, ou quand la
//  valeur est trop vieille ; pendant ce temps l'ancienne reste, avec SON heure. En mémoire seulement, jamais sur l'appareil.
//  Une valeur qui ne vaut que jusqu'à une heure donnée (`bis` : la fin d'une Einspruchsfrist, smartFrist.js) est relue dès que cette heure passe.
// ============================================================
import { useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore } from "react";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { hatRecht } from "../../../lib/rechte.js";
import { besterPlanVorSendenAn, merkWer } from "../../einsatzsteuerung/besterPlan/schalter.js";
import { aktuellerLeser } from "../../v2/anschluss/sicht.js";
import { autopilotBerichtAn } from "../../zwillingBericht/schalter.js";
import { merkAus, merkSchreiben } from "../../zwillingNacht/merken.js";
import { nachtProbeAn } from "../../zwillingNacht/schalter.js";
import { zwillingNeuAn } from "../../zwillingNeu/kern/schalter.js";
import { planVon, profilVon, zeitVon } from "./quellen.js";
import { einstellungAbonnieren } from "../../zwillingRegler/leitstand/einstellungSofort1225.js";
import { useRechtStand } from "./rechtStand.js";
import { useWerDaZeichen, werDaZeichen } from "../../../lib/verfuegbarkeit/zeichen1226.js"; import { werDaLaden } from "../../../lib/verfuegbarkeit/laden1226.js";   // plan:verfuegbarkeit_woche_1226

/** L'onglet « Smart » ouvert : plus vieux que cela, on refait (comme la liste, kern/faelle.js) ; ailleurs, passé une heure, ce n'est plus montré. */
export const FRISCH_MS = 5 * 60000, STILL_MS = 60 * 60000;
/** Un plan qui change sans arrêt (plusieurs personnes y travaillent) ne relance pas le calcul à chaque Kasten. */
export const RUHE_MS = 20000;

export const siehtPlan = () => { try { return !!aktuellerLeser().darf.plan; } catch { return false; } };
/** Compte et profil : la case de la nuit sur l'appareil porte le même nom (ErsatzplaeneZeile.jsx). */
export const werVonAkteur = () => { const a = verlaufAkteur() || {}; return `${a.drole || ""}|${a.email || a.id || a.name || ""}`; };

export const TEILE = Object.freeze([
  { id: "bericht", an: () => autopilotBerichtAn(), async holen({ profil, jetzt }) {
    const [lesen, sicht, frist] = await Promise.all([import("../../zwillingBericht/lesen.js"), import("../../zwillingBericht/bericht.js"), import("./smartFrist.js")]);
    const L = frist.leserMitFristen(), gelesen = await lesen.berichtLesen({ profil, jetzt, leser: L.leser }), fristen = L.fristen(jetzt), roh = frist.mitTag(gelesen, fristen, jetzt);
    return { roh, sicht: sicht.berichtSicht(roh), fristen, bis: frist.ersteFrist(fristen) };   // `sicht` null : rien de lisible pour ce profil, la carte n'existe pas (comme BerichtZeile.jsx)
  } },
  { id: "plan", vomPlan: true, an: () => besterPlanVorSendenAn() && siehtPlan(), async holen({ jetzt, weeks = null }) {
    const [rechnen, sicht] = await Promise.all([import("../../einsatzsteuerung/besterPlan/rechnen.js"), import("./smartPlan.js")]), roh = await rechnen.besterPlanRechnen({ weeks });
    return roh ? { roh, karte: sicht.planKarte(roh, { jetzt, mangel: await (await import("./mangel1226.js")).mangelFuerSmart(roh.stand, { jetzt }) }) } : null;
  } },
  { id: "nacht", vomPlan: true, an: () => nachtProbeAn() && siehtPlan(), async holen({ wer, uhr, weeks = null }) {
    const roh = await (await import("../../zwillingNacht/rechnen.js")).probeHolen({ weeks });
    if (roh && roh.probe && roh.probe.gelesen) roh.mangel = await (await import("./mangel1226.js")).mangelFuerSmart(roh.stand, { jetzt: uhr(), tage: 1 });
    if (roh && roh.probe && roh.probe.gelesen) merkSchreiben(merkWer(wer), merkAus(roh.probe, uhr()));   // la même case que la ligne de la Lage : jour, comptes, phrase, aucun nom
    return roh;
  } },
]);
export const LEBENDE = Object.freeze([
  { id: "entscheidungen", an: ({ profil }) => zwillingNeuAn() && hatRecht("ansicht.entscheidungen", profil) === true, folgen: async (o) => (await import("./smartEntscheid.js")).entscheidungenFolgen(o) },
]);

const LEER = Object.freeze({ wer: null, teile: Object.freeze({}) });
/** L'instant où ce qu'une pièce montre cesse d'être vrai ; sans fin connue : null. */
const bisVon = (x) => (x && x.wert && Number.isFinite(x.wert.bis) ? x.wert.bis : null);
const vorbei = (x, jetzt) => { const bis = bisVon(x); return bis !== null && jetzt >= bis; };
/** Le calcul lit le dépôt commun du plan : on le met d'abord au plan de maintenant, une fois par passage. → le plan à donner à la main s'il n'a pas pu être relu, sinon null. */
const planNachziehen = async (plan) => (!Array.isArray(plan) || (await (await import("../../v2/anschluss/wocheSelbst1221.js")).wocheNachziehen(plan)) ? null : plan);
/** `teile[id]` = { stand: "laedt" | "da" | "nicht", wert, um, plan } ; pas de clé ou pas le droit : absent. */
export function smartStandNeu({ teile = TEILE, lebende = LEBENDE, uhr = Date.now, nachziehen = planNachziehen, zeichen = werDaZeichen, werDaLesen = werDaLaden } = {}) {
  let S = LEER, laeuft = false, wunsch = null, letzter = null; const hoerer = new Set(), folge = new Map();
  const setz = (neu) => { S = neu; for (const f of [...hoerer]) f(); };
  const setzTeil = (wer, id, x) => { if (S.wer === wer) setz({ ...S, teile: { ...S.teile, [id]: { ...S.teile[id], ...x } } }); };
  const an = (t, o) => { try { return t.an(o) === true; } catch { return false; } };
  const faellig = (t, o) => { const x = S.teile[t.id]; if (!x || x.um == null || vorbei(x, uhr()) || (t.vomPlan && (x.wd || 0) !== zeichen())) return true; const alter = uhr() - x.um; return alter >= o.frisch || (!!t.vomPlan && x.plan !== o.plan && alter >= RUHE_MS); };
  const los = (id) => { const h = folge.get(id); folge.delete(id); if (h) Promise.resolve(h).then((f) => { if (typeof f === "function") f(); }, () => {}); };
  async function lauf() {
    laeuft = true;
    try {
      while (wunsch) {
        const o = wunsch, dran = teile.filter((t) => an(t, o) && (!o.nur || o.nur.includes(t.id)) && faellig(t, o)); wunsch = null;
        if (o.nur) for (const t of dran) setzTeil(o.wer, t.id, { stand: "laedt", wert: null, um: null, plan: o.plan });   // dehors, une valeur périmée ne se montre pas : la ligne calme à sa place
        for (const t of dran) if (!S.teile[t.id]) setzTeil(o.wer, t.id, { stand: "laedt", wert: null, um: null, plan: o.plan });   // tout de suite : tant qu'une pièce manque, aucun nombre d'ensemble
        let weeks; for (const t of dran) {
          if (S.wer !== o.wer) break;
          if (t.vomPlan && weeks === undefined) { try { weeks = await nachziehen(o.plan); } catch { weeks = Array.isArray(o.plan) ? o.plan : null; } }
          if (t.vomPlan && Array.isArray(o.plan)) { try { await werDaLesen(o.plan.map((w) => w && w.monday)); } catch { /* der letzte Stand gilt */ } }   // zuerst wer da ist : sonst rechnete Smart beim ersten Mal ohne und dann noch einmal
          const wd = zeichen(); let wert = null; try { wert = await t.holen({ ...o, weeks: weeks || null, uhr, jetzt: uhr() }); } catch (e) { console.warn(`[smart] ${t.id} nicht gelesen`, e); }
          if (t.vomPlan && wd !== zeichen()) { setzTeil(o.wer, t.id, { stand: "laedt", wert: null, um: null }); wunsch = wunsch || o; continue; }   // während der Rechnung hat jemand geantwortet : dieses Ergebnis nennt vielleicht jemanden, der nicht da ist
          setzTeil(o.wer, t.id, { stand: wert ? "da" : "nicht", wert, um: uhr(), plan: o.plan, wd });
        }
      }
    } finally { laeuft = false; }
  }
  return {
    stand: () => S,
    abonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); if (!hoerer.size) for (const id of [...folge.keys()]) los(id); }; },
    /** Faire ce qui manque, ce qui est vieux, ce que le plan a changé. Un autre compte ou profil : tout est oublié d'abord. */
    holen({ wer, profil, plan = null, frisch = FRISCH_MS, nur = null }) {
      if (!wer || !profil) return null;
      if (S.wer !== wer) { for (const id of [...folge.keys()]) los(id); setz({ wer, teile: {} }); }
      const o = { wer, profil, plan, frisch, nur }, aus = [...teile, ...lebende].filter((t) => S.teile[t.id] && !an(t, o));
      if (aus.length) { const da = { ...S.teile }; for (const t of aus) { delete da[t.id]; los(t.id); } setz({ ...S, teile: da }); }   // clé éteinte ou droit retiré entre-temps
      if (nur) for (const t of [...teile, ...lebende]) if (!S.teile[t.id] && an(t, o)) setzTeil(wer, t.id, { stand: "laedt", wert: null, um: null, plan });   // dites manquantes, pas demandées
      if (hoerer.size && !nur) for (const t of lebende) if (!folge.has(t.id) && an(t, o)) { if (!S.teile[t.id]) setzTeil(wer, t.id, { stand: "laedt", wert: undefined, um: null }); folge.set(t.id, Promise.resolve().then(() => t.folgen({ ...o, melde: (x) => setzTeil(wer, t.id, { ...x, um: uhr() }) })).catch((e) => { console.warn(`[smart] ${t.id} nicht gelesen`, e); setzTeil(wer, t.id, { stand: "nicht", wert: null, um: uhr() }); })); }
      for (const t of teile) { const x = S.teile[t.id]; if (t.vomPlan && x && x.stand !== "laedt" && (x.wd || 0) !== zeichen()) setzTeil(wer, t.id, { stand: "laedt", wert: null, um: null }); }   // « Nicht verfügbar » : der alte Vorschlag bleibt keine Sekunde stehen
      wunsch = o; if (!nur) letzter = o; return laeuft ? null : lauf();
    },
    /** L'onglet est quitté : plus rien ne suit ; ce qui est lu reste, avec son heure. */
    still() { for (const id of [...folge.keys()]) los(id); },
    /** « Noch einmal lesen » : ces pièces repartent de zéro, tout de suite. */
    nochmal(ids) { this.vergessen(ids); return letzter ? this.holen(letzter) : null; },
    /** Une proposition vient d'être prise : ce qui dépend du plan n'est plus à montrer. « laedt », pas absent : tant que ce n'est pas refait, aucun nombre d'ensemble ailleurs (`nochGueltig`). */
    vergessen(ids = teile.filter((t) => t.vomPlan).map((t) => t.id)) { const da = { ...S.teile }; for (const id of ids) if (da[id]) da[id] = { stand: "laedt", wert: null, um: null, plan: null }; setz({ ...S, teile: da }); },
  };
}

export const SMART = smartStandNeu();
const VOM_PLAN = new Set(TEILE.filter((t) => t.vomPlan).map((t) => t.id));
/** Hors de l'onglet « Smart », ce qui a été calculé ne vaut que s'il vaut encore EN ENTIER : tout est lu, depuis moins d'une heure, sur le plan de maintenant, et aucune Frist n'est passée. Sinon rien : ni ligne ni nombre. PUR. */
export function nochGueltig(teile, { plan = null, jetzt, wd = werDaZeichen() }) {
  const l = Object.entries(teile || {});
  return l.length && l.every(([id, x]) => x.stand !== "laedt" && jetzt - x.um < STILL_MS && !vorbei(x, jetzt) && (!VOM_PLAN.has(id) || (x.plan === plan && (x.wd || 0) === wd))) ? teile : LEER.teile;
}

/** La prochaine heure où une pièce cesse d'être vraie ; aucune : null. */
export const naechsteFrist = (teile) => { const l = Object.values(teile || {}).map(bisVon).filter((t) => t !== null); return l.length ? Math.min(...l) : null; };

/** Les pièces de Smart de ce compte : { teile, jetzt }. `offen` : l'onglet « Smart » est à l'écran — lui seul fait partir les lectures ; ailleurs, on montre ce qui est déjà là.
 *  `halt` : la personne coche et décoche les pas du plan : rien n'est refait sous ses doigts (la feuille « Übernehmen » relit tout de toute façon).
 *  `jetzt` : la minute de la plateforme, ou l'instant où une Frist vient de passer — à cette seconde l'écran se redessine, et l'onglet ouvert relit. */
export function useSmartTeile(ctx, { offen = false, halt = false } = {}) {
  useRechtStand(); const wd = useWerDaZeichen();
  const profil = profilVon(ctx), wer = profil ? werVonAkteur() : "", plan = planVon(ctx)().weeks || null, minute = Math.floor(zeitVon(ctx).getTime() / 6e4);
  const S = useSyncExternalStore(SMART.abonnieren, SMART.stand, SMART.stand), [nun, setNun] = useState(0), jetzt = Math.max(minute * 6e4, nun), frist = S.wer === wer ? naechsteFrist(S.teile) : null;
  useEffect(() => {
    if (frist === null) return undefined;
    const t = setTimeout(() => setNun(Date.now()), Math.min(Math.max(0, frist - Date.now()) + 50, 2 ** 31 - 1)); return () => clearTimeout(t);   // un rien après : jamais une minuterie en avance
  }, [frist]);
  useEffect(() => {
    if (!offen || halt || !profil || (typeof document !== "undefined" && document.hidden)) return undefined;
    return imLeerlauf(() => { SMART.holen({ wer, profil, plan }); }, 800);
  }, [offen, halt, profil, wer, plan, jetzt, wd]);
  useEffect(() => (offen ? () => SMART.still() : undefined), [offen]);
  useEffect(() => (offen ? einstellungAbonnieren(() => { SMART.nochmal(TEILE.map((t) => t.id)); }) : undefined), [offen]);   // REGLER-100 (25.12.) : un délai, un seuil réglé ici ou ailleurs : Smart recalcule
  const teile = useMemo(() => (S.wer !== wer ? LEER.teile : offen ? S.teile : nochGueltig(S.teile, { plan, jetzt, wd })), [S, wer, offen, plan, jetzt, wd]);
  return { teile, jetzt };
}

/** Le plan seul, pour la fenêtre « Wily » du Wochenplan : { wert, laedt }. `an` : la fenêtre est ouverte sur SA semaine, avec le droit. Demandé une fois par ouverture, au repos, par la même porte
 *  que l'onglet « Smart » (rechnen.js, dans son Worker) ; déjà calculé et encore valable : rien ne part. Le plan change pendant qu'elle est ouverte : la proposition s'efface, sans second calcul. */
export function usePlanHier(ctx, an) {
  useRechtStand(); const wd = useWerDaZeichen();
  const profil = profilVon(ctx), wer = profil ? werVonAkteur() : "", plan = planVon(ctx)().weeks || null, jetzt = zeitVon(ctx).getTime(), darf = !!an && !!wer && besterPlanVorSendenAn() && siehtPlan();
  const S = useSyncExternalStore(SMART.abonnieren, SMART.stand, SMART.stand), [gefragt, setGefragt] = useState(false), x = S.wer === wer ? S.teile.plan : null;
  const fragen = useEffectEvent(() => { SMART.holen({ wer, profil, plan, frisch: STILL_MS, nur: ["plan"] }); setGefragt(true); });
  useEffect(() => { if (!darf) return undefined; const ab = imLeerlauf(() => fragen(), 800); return () => { if (typeof ab === "function") ab(); setGefragt(false); }; }, [darf, wer]);
  const wert = darf && x && x.stand === "da" && Object.keys(nochGueltig({ plan: x }, { plan, jetzt, wd })).length ? x.wert : null;
  return { wert, laedt: darf && !wert && (!gefragt || !x || x.stand === "laedt") };
}
