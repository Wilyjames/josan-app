// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LA PREMIÈRE OUVERTURE SANS ATTENDRE. Rien de gardé : le calcul complet lit douze maisons avant le premier cas.
//  Ici, sans aucune lecture de plus : d'abord avec le Wochenplan que l'app a déjà en main, puis avec l'état frais du même passage (Teil « appstand ») :
//   ① les Schichten où il manque quelqu'un, avec les règles, les numéros et les mots du Planspiel (faelle_a.js, tel quel) ;
//   ② leurs Wege (avec l'état frais seulement : il porte aussi les véhicules et les lits), un cas après l'autre, le plus proche d'abord, dans un Worker (wegeWorker.js) ; sans Worker, rien : le calcul complet les apporte.
//  Le calcul complet remplace tout ensuite, sous les mêmes numéros. Ce qui n'est pas encore lu (maisons, historique) n'est pas inventé : les heures du Fall
//  restent vides, `vorlaeufig` dit que d'autres cas suivent, et `sucht` qu'un cas attend ses Wege.
// ============================================================
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { wocheAlsDaten, wocheRechnen } from "./woche.js";
import { montagVon, berlin } from "../../planspielFassung/direkt/kontext.js";

/** Les étapes de faelle_a.js qui ne demandent que la semaine : personne inscrit, place vide. Les autres lisent une maison. */
const SORTEN = new Set(["niemand", "abwesend", "posten"]);
const schluessel = (ids) => [...ids].sort().join(",");
export { wocheAlsDaten };
const LEER = Object.freeze({ optionen: [], offen: [] });

const PORTEN = {
  async laden() {
    const [EI, OZ, KO, ER, ZT, LAGE, W, A, K] = await Promise.all([import("../../planspiel1215/host/plan1222/simkern/eingang.js"), import("../../planspiel1215/host/plan1222/optimum/zwillingModell.js"), import("../../planspiel1215/host/plan1222/optimum/kombination.js"),
      import("../../planspiel1215/host/plan1222/simkern/ereignisse.js"), import("../../v2/kern/zeit.js"), import("../../planspiel1215/host/plan1222/simkern/lage.js"), import("../../planspielFassung/direkt/teile/faelle_werkzeug.js"), import("../../planspielFassung/direkt/teile/faelle_a.js"), import("../../planspielFassung/direkt/teile/ablaufKatalog.js")]);
    return { EI, OZ, KO, ER, ZT, LAGE, W, A, KAT: await K.teil.rechne() };
  },
  karte: async () => (await import("../../../lib/schalterKarte.js")).readFromKarte(),
  appStand: async () => (await import("../../v2/anschluss/appStand.js")).appStand(), uhr: () => Date.now(),
  worker: () => new Worker(new URL("./wegeWorker.js", import.meta.url), { type: "module" }),
  atmen: () => new Promise((ok) => setTimeout(ok, 0)),
};

/** Les cas de la semaine lue. `antworten` : ce que le moteur a répondu, par groupe de Schichten ; un groupe sans réponse vaut « sucht ». PUR. → { faelle, gruppen: Fall-Id → Schichten } */
export function faelleAusWoche({ M, WO, stand, jetzt, antworten = new Map() }) {
  const heute = berlin(jetzt).tag, montag = montagVon(heute), gruppen = new Map(), V = { ereignisse: [] };
  const KO = { besteKombination: (_w, _s, o) => antworten.get(schluessel(o.umfang)) || LEER };
  const FW = M.W.werkzeugBauen({ BAU: {}, ST: { mitarbeiter: (stand.sd && stand.sd.mitarbeiter) || [] }, K1216: M.KAT.K1216, ABL: { modelle: [], punkte: [] }, VERLAUF: V, KO, WO, FUNKNAME: M.ER.funktionName, FAKT: [], MELDTYP: {}, SK: null, EIN: null, ZT: M.ZT, montag });
  const s = M.A.faelleSchritte({ FW, WO, SP: M.KAT.SP, FUNKNAME: M.ER.funktionName, BAU: {}, VORSCHLAG: null, HEUTEROT: null, LAGE: M.LAGE, ZT: M.ZT, VERLAUF: V, heute, jetzt });
  for (const f of s.schritte) { const g = f(); while (!g.next().done); }   // une étape qui demande une maison se note elle-même « nicht gelesen » : c'est le calcul complet qui la dira
  const wagen = new Map((stand.fuhrpark && stand.fuhrpark.fahrzeuge ? stand.fuhrpark.fahrzeuge : stand.fahrzeuge || []).map((f) => [String(f.id), [f.kennzeichen, f.name].filter(Boolean).join(" · ")]));
  const faelle = s.ergebnis.faelle.filter((f) => SORTEN.has(f.sorteId)).map((f) => {
    const ids = f.rechnung.ids, da = antworten.has(schluessel(ids)); gruppen.set(f.id, ids);
    // sans les maisons, la durée d'UNE Schicht passerait pour celle de l'équipe ; l'historique et l'état des moyens manquent aussi
    return { ...f, stunden: null, stundenText: null, bedingungen: [], ersatz: null, sucht: !da, folgen: f.folgen.map((x) => ({ ...x, stunden: null })),
      optionen: f.optionen.map((o) => ({ ...o, schritte: o.schritte.map((x) => (x.fahrzeug && !x.fahrzeug.name && wagen.get(String(x.fahrzeug.id)) ? { ...x, fahrzeug: { ...x.fahrzeug, name: wagen.get(String(x.fahrzeug.id)) } } : x)) })) };
  });
  return { faelle, gruppen };
}

/**
 * @param o.zeige  ({ faelle, nichtGelesen: [], vorlaeufig: true }, l'heure de la lecture) => void
 * @returns { frisch({ AS, jetzt, woche }), stop() } ; `frisch` : l'état que « appstand » vient de livrer ; `stop` dès que le calcul complet est là.
 */
export function schnellNeu({ zeige, porten = {} }) {
  const p = { ...PORTEN, ...porten }; let lebt = true, w = null, lauf = 0, M = null;
  const zu = () => { if (w) { w.terminate(); w = null; } }, stop = () => { lebt = false; zu(); };
  /** Une lecture : la liste, puis (`mitWegen`) les Wege. Une lecture plus fraîche prend la place de celle d'avant. */
  const eine = async (stand, jetzt, mitWegen, woche = null) => {
    const nr = ++lauf, gilt = () => lebt && nr === lauf; if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return;
    M ||= p.laden(); const m = await M; await p.atmen(); if (!gilt()) return;
    const WO = woche || await wocheRechnen(m, stand, jetzt); await p.atmen();   // du Worker de la liste si elle est venue avec : la relire ici bloquait l'écran
    if (!gilt() || !WO.gelesen) return;
    const antworten = new Map(), bild = () => { const r = faelleAusWoche({ M: m, WO, stand, jetzt, antworten }); if (gilt()) zeige({ faelle: r.faelle, nichtGelesen: [], vorlaeufig: true }, jetzt); return r; };
    const { faelle, gruppen } = bild(); if (!mitWegen || !faelle.length || !gilt()) return;
    try { w = p.worker(); } catch { return; }   // sans Worker : le calcul complet apporte les Wege
    const frag = (x) => new Promise((ja, nein) => { w.onmessage = (e) => (e.data.fehler ? nein(new Error(e.data.fehler)) : ja(e.data.r)); w.onerror = () => nein(new Error("Worker")); w.postMessage(x); });
    const reihe = [...faelle].sort((a, b) => String(a.fristIso).localeCompare(String(b.fristIso)));
    let erst = { ...wocheAlsDaten(WO), namen: Object.fromEntries(FUNKTIONS_KATALOG.map((k) => [k.code, m.ER.funktionName(k.code)])), karte: { ...(await p.karte()) } };
    for (const f of reihe) { if (!gilt()) return; const ids = gruppen.get(f.id), r = await frag({ ...erst, ids }); erst = {}; if (!gilt()) return; antworten.set(schluessel(ids), r); bild(); await p.atmen(); }
  };
  const still = (q) => q.catch((e) => { console.warn("[entscheidungen] schnell:", String((e && e.message) || e).slice(0, 200)); });
  M = Promise.resolve().then(p.laden); M.catch(() => { M = null; });   // les modules partent avec la lecture de la semaine, pas après elle ; tombés : redemandés
  const fertig = still(Promise.resolve().then(p.appStand).then((s) => (lauf ? null : eine(s, p.uhr(), false))));
  return { stop, fertig, frisch: ({ AS, jetzt, woche = null }) => still(Promise.resolve().then(() => eine(AS.appStand(), jetzt, true, woche))).finally(zu) };
}
