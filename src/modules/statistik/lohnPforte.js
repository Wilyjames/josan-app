// ============================================================
//  LAUF 4 · R2 (audit remontée) — LA PORTE DE LA PAIE, POUR LA STATISTIK.
//  La paie (`berechneLohnMonat`) ne paie une Schicht que si `zaehltMit` la
//  laisse passer (« nur bestätigt », bisTag) ; la Statistik la comptait
//  toujours. `lohnPforte` rend la MÊME porte pour `buildGeld({ lohnZaehlt })`.
//  Tant que la Konfig ou la carte des confirmations n'est pas lue : `null`
//  (l'ancien calcul) — jamais une porte fermée par défaut de lecture, qui
//  mettrait le Lohn à 0 € et pourrait être déposée (`state:lohnkosten`).
// ============================================================
import { useMemo } from "react"; import { useQuery } from "@tanstack/react-query"; import { sGet } from "../../lib/storage.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { verwaltungRepository } from "../verwaltung/repository.js"; import { abwesendBezahltVon, ohneAbwesendBezahlte } from "./abwesendBezahlt1224.js";
import { zaehltMit } from "../lohn/logic.js";
import { useLohnKonfig } from "../lohn/hooks.js"; import { merkPlaetze } from "../../lib/merkPlaetze1223.js"; const pforteGeteilt = merkPlaetze(2);   // 23.12 : la même porte (même objet) pour chaque écran → buildGeld se partage
import { lohnMonatKonfig, useLohnStatusMap } from "../lohn/lohnMonatQuelle.js"; import { statusMapMitIst, statusMapMitAbrechnung } from "../lohn/istGilt.js";

/** Pur : la porte de la paie pour une Konfig et une carte de statuts. */
export function lohnPforte(konfig, statusMap, abwesende = null) {
  // Le coût d'un chantier PLANIFIÉ reste visible : seule la Bestätigung juge, pas « après aujourd'hui »
  // (bisTag effacé — même règle que useLohnZaehlt de L-M7, coord/paie-reelle).
  const ohneBis = { ...(konfig || {}), bisTag: null };
  const pforte = (e) => zaehltMit(e, ohneBis, statusMap), weg = abwesende && abwesendBezahltVon(abwesende);
  // Z2 24.12 : wer abwesend ist und als abwesend bezahlt wird, zählt nicht als Einsatz ; pas lu (null) : le calcul d'avant
  if (weg) pforte.ohneAbwesende = (G) => ohneAbwesendBezahlte({ ...G, weg: weg({ einsaetze: G.all, sd: G.sd, ist: G.ist, befund: G.befund, lohnZaehlt: pforte }) });
  return pforte;
}
const jeAntrag = (liste) => (Array.isArray(liste) ? Object.fromEntries(liste.filter((f) => f && f.antragId).map((f) => [f.antragId, f])) : null);

export function useLohnPforte(data) {
  const kf = useLohnKonfig();
  const konfig = useMemo(() => lohnMonatKonfig(kf.konfig), [kf.konfig]);
  const { statusMap, confQ } = useLohnStatusMap(data, konfig);
  const anQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) }), frQ = useQuery({ queryKey: ["verwaltung", "einsatzfreigaben"], queryFn: () => verwaltungRepository.einsatzFreigaben(), retry: false });   // dieselben Schlüssel wie Lohn-Monat und AbwesenheitenView
  const antraege = Array.isArray(anQ.data) && !leseFehlerFuer("state:antraege") ? anQ.data : null, frei = frQ.data;
  const bereit = !kf.laedt && !anQ.isLoading && !frQ.isLoading && (!konfig.nurBestaetigt || !!confQ.isSuccess);
  return useMemo(() => (bereit ? pforteGeteilt([JSON.stringify({ ...konfig, bisTag: null, bisJetzt: null }), statusMap, antraege, frei], () => lohnPforte(konfig, statusMap, antraege && { antraege, freigaben: jeAntrag(frei) })) : null), [bereit, konfig, statusMap, antraege, frei]);
}

/** Hors React (lecteurs asynchrones, p. ex. dokumentation/repository.js LESER.statistik) :
 *  lit les magasins que l'App compose (App.jsx `befundKarte`) et la Konfig de la paie, rend
 *  `{ befund, lohnZaehlt }` pour `buildGeld`. Une lecture qui échoue → `null` pour cette pièce
 *  (l'ancien calcul), jamais une porte fermée. `lesen(key, def)` = sGet. */
export async function lohnQuellenLesen(lesen, data, { heute = undefined } = {}) {
  const [{ befundKarte }, { ZEITBEFUND_KEY }, { lohnRepository }, { statusMapAlle }, { schluesselKarteNormalisieren }] = await Promise.all([
    import("../zeitbefund/leser.js"), import("../zeitbefund/logic.js"), import("../lohn/repository.js"), import("../lohn/logic.js"), import("../../lib/format.js")]);
  const sicher = async (k, d) => { try { const v = await lesen(k, d); return v == null ? d : v; } catch { return undefined; } };
  const [ist, anwesen, durchfuehrung, antraege, conf, conf2, zeitbefunde, verwaltung] = await Promise.all([
    sicher("state:ist", {}), sicher("state:anwesen", {}), sicher("state:durchfuehrung", {}), sicher("state:antraege", []),
    sicher("state:conf", {}), sicher("state:conf2", {}), sicher(ZEITBEFUND_KEY, {}), sicher("state:verwaltung", {})]);
  let befund = null;
  if (ist !== undefined && anwesen !== undefined && durchfuehrung !== undefined && antraege !== undefined && conf2 !== undefined && zeitbefunde !== undefined) {
    befund = befundKarte({ anwesen, ist, durchfuehrung: schluesselKarteNormalisieren(durchfuehrung), antraege, conf: conf2, zusatz: zeitbefunde });
  }
  let lohnZaehlt = null;
  try {
    const konfig = lohnMonatKonfig(await lohnRepository.konfig(), heute);
    const abwesende = Array.isArray(antraege) ? { antraege, freigaben: jeAntrag(Object.values((verwaltung && verwaltung.urlaubFreigaben) || {})), heute } : null;
    if (!konfig.nurBestaetigt) lohnZaehlt = lohnPforte(konfig, null, abwesende);
    else if (conf !== undefined && conf2 !== undefined) lohnZaehlt = lohnPforte(konfig, statusMapMitAbrechnung(statusMapMitIst(statusMapAlle(data, conf || {}, conf2 || {}), ist), zeitbefunde, data), abwesende);   // 17.11 : unter lohn:ist_gilt_bestaetigt_1117
  } catch { lohnZaehlt = null; }
  return { befund, lohnZaehlt };
}
