// ============================================================
//  Z1 · LOT N3 · reste Q2 (13.12.2026), 6.P1 — LE LECTEUR DES CONSÉQUENCES (lit, Einweisung, matériel) de l'aperçu
//  d'impact. Clé `n3:q2_reste_1213` ; AUS (ou geste sans changement de personne) : rien n'est lu, rend null.
//  Lit les semaines touchées (planungRepository.readWeek, une lecture par semaine) et la liste des Unterkünfte
//  (unterkunftRepository.liste, la même que le module). Les dépôts sont chargés à la demande (import dynamique) :
//  sous AUS, rien de neuf n'est même importé. Une lecture qui échoue rend null — la règle dit alors « nicht geprüft ».
// ============================================================
import { useEffect, useState } from "react";
import { einsatzOrt, tauschWechsel, einsaetzeWechsel, wechselFolgen } from "./impaktFolgen.js";

const sicher = async (fn) => { try { return await fn(); } catch { return null; } };

/** Les lectures par défaut — injectables (bancs, scènes). */
export const FOLGEN_LESER = Object.freeze({
  woche: async (weekTag) => (await import("../../../data/repositories/planung.js")).planungRepository.readWeek(weekTag, { basis: false }),
  unterkuenfte: async () => (await import("../../unterkunft/repository.js")).unterkunftRepository.liste(),
});

/** Les semaines (Map weekTag → semaine lue) et les Unterkünfte (liste ou null). */
export async function folgenDatenLesen(weekTags, { leser = FOLGEN_LESER } = {}) {
  const L = { ...FOLGEN_LESER, ...(leser || {}) };
  const tags = [...new Set((weekTags || []).map((t) => String(t || "")).filter(Boolean))];
  const [wochenListe, uk] = await Promise.all([
    Promise.all(tags.map((t) => sicher(() => L.woche(t)).then((w) => [t, w]))),
    sicher(() => L.unterkuenfte()),
  ]);
  const wochen = new Map(wochenListe.filter(([, w]) => w && Array.isArray(w.blocks)).map(([t, w]) => [t, w.tag ? w : { ...w, tag: t }]));
  return { wochen, unterkuenfte: Array.isArray(uk) ? uk : null };
}

/** Les semaines qu'un geste touche, et comment bâtir ses changements une fois lues. null : le geste n'en a pas. */
export function gesteQuelle({ geste, antrag = null, lage = null, einsaetze = null } = {}) {
  if (geste === "tausch" && antrag && antrag.typ === "tausch" && antrag.schichtRef) {
    return { tags: [antrag.schichtRef.weekTag], modus: "tausch", bauen: (w) => tauschWechsel(antrag, w) };
  }
  if (geste === "plan_senden" && lage && Array.isArray(lage.einsaetze)) {
    const namen = new Set((lage.zuSenden || []).map((n) => String(n || "").trim().toLowerCase()));
    const eins = lage.einsaetze.filter((e) => e && namen.has(String(e.name || "").trim().toLowerCase()) && String(e.status || "") !== "Storniert");
    if (!eins.length) return null;
    return { tags: eins.map((e) => (einsatzOrt(e) || {}).weekTag), modus: "senden", bauen: (w) => einsaetzeWechsel(eins, w, { rolle: "rein" }) };
  }
  if (geste === "bestaetigung" && Array.isArray(einsaetze) && einsaetze.length) {
    const eins = einsaetze.filter((e) => e && String(e.status || "") !== "Storniert");
    return { tags: eins.map((e) => (einsatzOrt(e) || {}).weekTag), modus: "ablehnen", bauen: (w) => einsaetzeWechsel(eins, w, { rolle: "raus" }) };
  }
  return null;
}

/** Les conséquences, une fois les données lues : { modus, folgen, weitere, gelesen } ou null. */
export function folgenAus(quelle, daten) {
  if (!quelle || !daten) return null;
  const wechsel = quelle.bauen(daten.wochen || new Map());
  if (!wechsel.length) return { modus: quelle.modus, folgen: [], weitere: 0, gelesen: { plan: false, unterkunft: Array.isArray(daten.unterkuenfte) } };
  return { modus: quelle.modus, ...wechselFolgen({ wechsel, unterkuenfte: daten.unterkuenfte, modus: quelle.modus }) };
}

/** Le crochet de l'aperçu : `aktiv` faux → rien lu, null. `daten` (bancs, scènes) remplace la lecture. */
export function useImpaktFolgen(args, aktiv, daten = undefined) {
  const quelle = aktiv ? gesteQuelle(args) : null;
  const schluessel = quelle ? JSON.stringify([args.geste, quelle.tags, args.antrag && [args.antrag.id, args.antrag.zielMitarbeiterId, args.antrag.einweisungBestaetigt ? 1 : 0],
    Array.isArray(args.einsaetze) ? args.einsaetze.map((e) => e && e.id) : null, args.lage && args.lage.zuSenden]) : "";
  const [stand, setStand] = useState({ k: "", d: null });
  useEffect(() => {
    if (!schluessel || daten !== undefined) return undefined;
    let tot = false;
    folgenDatenLesen(quelle.tags).then((d) => { if (!tot) setStand({ k: schluessel, d }); }, () => { if (!tot) setStand({ k: schluessel, d: { wochen: new Map(), unterkuenfte: null } }); });
    return () => { tot = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schluessel]);
  if (!quelle) return null;
  if (daten !== undefined) return folgenAus(quelle, daten);
  return stand.k === schluessel && stand.d ? folgenAus(quelle, stand.d) : { modus: quelle.modus, laedt: true, folgen: [], weitere: 0, gelesen: { plan: false, unterkunft: false } };
}
