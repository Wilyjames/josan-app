// S3-PROFILE (23.12.2026) — CE QUE LE JOUR D'UN PROFIL LIT. Le cache que la coque remplit déjà, sans une lecture de plus ;
// trois métiers seulement demandent en plus LEUR registre (mêmes clés de cache que leurs écrans, une lecture partagée).
// Rien n'est demandé quand la clé est éteinte. Pas lu : la donnée reste absente, la ligne dit « nicht gelesen ».
import { useSyncExternalStore, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DURCH_QK } from "../../durchfuehrung/logic.js";
import { UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { UK_ENTSCHEIDUNG_ROH_QK } from "../../unterkunft/entscheidungRoh.js";
import { LEHREN_QK } from "../../../lib/erfahrung/lehren.js";
import { LV_COCKPIT_QK, lvCockpitLesen, lvCockpitStand } from "../../projekte/lvCockpit.js";
import { leseFehlerFuer, leseFehlerListe, aufLeseFehler } from "../../../lib/leseFehler.js";
import { ladeDiagnose, getFehler } from "../../diagnose/errorLog.js";

/** Les caches lus au passage : nom → clé. */
export const CACHES = Object.freeze({
  fuhrpark: ["fuhrpark", "uebersicht"], material: ["material", "inventar"], unterkuenfte: UNTERKUNFT_QK,
  fahrgemeinschaften: ["fahrgemeinschaft", "bestaetigt"], kraftstoff: ["kraftstoff", "leitstand"],
});
/** D'où vient chaque donnée : `sGet` rend un repli vide quand la lecture tombe. Clé tombée = « nicht gelesen », jamais 0. */
export const MAGAZIN = Object.freeze({
  fuhrpark: ["state:fuhrpark"], material: ["state:material"], unterkuenfte: ["state:unterkunft"], fahrgemeinschaften: ["state:fahrgemeinschaften"],
  kraftstoff: ["state:fuelreq"], projekte: ["state:projekte", "state:nachtraege"], durchfuehrung: ["state:durchfuehrung"], todos: ["state:koordination"],
  lehren: ["state:lehren"], befunde: ["state:statistik_befunde"], ukRoh: ["state:unterkunft_entscheidungen"],
  statistik: ["state:fuhrpark", "state:material", "state:fuelreq", "state:unterkunft", "state:verwaltung", "state:statistik"],
});
/** Retire ce dont le magasin n'a pas répondu. PUR. */
export function ohneTote(roh, tot = leseFehlerFuer) {
  const aus = { ...roh };
  for (const [n, keys] of Object.entries(MAGAZIN)) if (aus[n] !== undefined && tot(keys)) aus[n] = undefined;
  if (aus.projekte === undefined) aus.lvStand = undefined;
  return aus;
}
/** Les registres demandés par métier, en plus : aucun profil n'en lit plus de trois. */
export const EIGENE = Object.freeze({
  lv: ["projektmanager", "chefin"], statistik: ["statistiker"], durch: ["teamleiter", "lohn"], todos: ["teamleiter"],
  lehren: ["einsatzleiter", "teamleiter", "lnb"], befunde: ["statistiker"], ukRoh: ["unterkunft"],
});
const liest = (was, profil) => EIGENE[was].includes(profil);
const daten = (q) => (q && q.isSuccess ? q.data : undefined);

export function useProfilQuellen({ profil, an }) {
  const qc = useQueryClient();
  const bild = useRef({});
  // Une seule écoute du cache : le tableau ne change d'identité que si une de ces cinq données a changé.
  const lesen = () => {
    const neu = {};
    if (an) for (const [n, key] of Object.entries(CACHES)) neu[n] = qc.getQueryData(key);
    neu.todos = an ? qc.getQueryData(["koordination", "uebersicht"]) : undefined;
    if (Object.keys(neu).some((n) => neu[n] !== bild.current[n])) bild.current = neu;
    return bild.current;
  };
  const tot = useSyncExternalStore(aufLeseFehler, () => leseFehlerListe().map((x) => x.key).join("|"), () => "");
  const cache = useSyncExternalStore((cb) => qc.getQueryCache().subscribe(cb), lesen, lesen);
  const lv = daten(useQuery({ queryKey: LV_COCKPIT_QK, queryFn: lvCockpitLesen, enabled: an && liest("lv", profil) }));
  const st = daten(useQuery({ queryKey: ["statistik", "uebersicht"], queryFn: async () => (await import("../../statistik/hooks.js")).statistikDatenLaden(), enabled: an && liest("statistik", profil) }));
  const durch = daten(useQuery({ queryKey: DURCH_QK, queryFn: async () => (await import("../../durchfuehrung/repository.js")).durchfuehrungRepository.list(), enabled: an && liest("durch", profil) }));
  useQuery({ queryKey: ["koordination", "uebersicht"], queryFn: async () => (await import("../../todo/repository.js")).todoRepository.uebersicht(), enabled: an && liest("todos", profil) });
  const lehren = daten(useQuery({ queryKey: [...LEHREN_QK, "lage"], queryFn: async () => (await import("../../../lib/erfahrung/repository.js")).lehrenRepository.liste(), staleTime: 30000, enabled: an && liest("lehren", profil) }));
  const befunde = daten(useQuery({ queryKey: ["statistik", "befunde"], queryFn: async () => (await import("../../statistik/befunde.js")).befundRepository.liste(), enabled: an && liest("befunde", profil) }));
  const ukRoh = daten(useQuery({ queryKey: UK_ENTSCHEIDUNG_ROH_QK, queryFn: async () => (await import("../../unterkunft/repository.js")).unterkunftEntscheidungRepository.beides(), enabled: an && liest("ukRoh", profil) }));
  return useMemo(() => {
    const t = cache.todos;
    let fehler = null;
    if (an && profil === "master") { try { ladeDiagnose(); fehler = getFehler(); } catch { fehler = null; } }
    return ohneTote({ fuhrpark: cache.fuhrpark, material: cache.material, unterkuenfte: cache.unterkuenfte, fahrgemeinschaften: cache.fahrgemeinschaften,
      kraftstoff: cache.kraftstoff, todos: t && !t.leseFehler && Array.isArray(t.todos) ? t.todos : null,
      projekte: lv, lvStand: lv === undefined ? undefined : lvCockpitStand(lv), statistik: st, durchfuehrung: durch, fehler, lehren, befunde, ukRoh });
  }, [cache, lv, st, durch, lehren, befunde, ukRoh, profil, an, tot]);   // eslint-disable-line react-hooks/exhaustive-deps
}
