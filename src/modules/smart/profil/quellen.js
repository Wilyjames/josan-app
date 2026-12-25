// S3-PROFILE (23.12.2026) — CE QUE LE JOUR D'UN PROFIL LIT. Le cache que la coque remplit déjà, sans une lecture de plus ;
// trois métiers seulement demandent en plus LEUR registre (mêmes clés de cache que leurs écrans, une lecture partagée).
// Rien n'est demandé quand la clé est éteinte. Pas lu : la donnée reste absente, la ligne dit « nicht gelesen ».
import { useSyncExternalStore, useMemo, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { lvCockpitStand } from "../../projekte/lvCockpit.js";
import { leseFehlerFuer, leseFehlerListe, aufLeseFehler } from "../../../lib/leseFehler.js";
import { ladeDiagnose, getFehler } from "../../diagnose/errorLog.js";
import { useLv } from "./lesen/lv.js";
import { useStatistik } from "./lesen/statistik.js";
import { useDurch } from "./lesen/durch.js";
import { useTodos } from "./lesen/todos.js";
import { useBefunde } from "./lesen/befunde.js";
import { useVerlauf } from "./lesen/verlauf.js";
import { useUkRoh } from "./lesen/ukRoh.js";
import { useHandfahrten } from "./lesen/handfahrten.js";

/** Les caches lus au passage : nom → clé. */
export const CACHES = Object.freeze({
  fuhrpark: ["fuhrpark", "uebersicht"], material: ["material", "inventar"], unterkuenfte: UNTERKUNFT_QK,
  fahrgemeinschaften: ["fahrgemeinschaft", "bestaetigt"], kraftstoff: ["kraftstoff", "leitstand"], ukLauf: ["unterkunft", "pruefung-lauf"],   // le dernier tour du veilleur (UNTERKUNFT_LAUF_QK), qui vit dans le cache seul
});
/** D'où vient chaque donnée : `sGet` rend un repli vide quand la lecture tombe. Clé tombée = « nicht gelesen », jamais 0. */
export const MAGAZIN = Object.freeze({
  fuhrpark: ["state:fuhrpark"], material: ["state:material"], unterkuenfte: ["state:unterkunft"], fahrgemeinschaften: ["state:fahrgemeinschaften"], handfahrten: ["state:fahrgemeinschaft"],
  kraftstoff: ["state:fuelreq"], projekte: ["state:projekte", "state:nachtraege"], durchfuehrung: ["state:durchfuehrung"], todos: ["state:koordination"],
  befunde: ["state:statistik_befunde"], ukRoh: ["state:unterkunft_entscheidungen"],
  statistik: ["state:fuhrpark", "state:material", "state:fuelreq", "state:unterkunft", "state:verwaltung", "state:statistik"],
});
/** Retire ce dont le magasin n'a pas répondu. PUR. */
export function ohneTote(roh, tot = leseFehlerFuer) {
  const aus = { ...roh };
  for (const [n, keys] of Object.entries(MAGAZIN)) if (aus[n] !== undefined && tot(keys)) aus[n] = undefined;
  if (aus.projekte === undefined) aus.lvStand = undefined;
  return aus;
}
/** Les registres demandés par métier, en plus : aucun profil n'en lit plus de deux. */
export const EIGENE = Object.freeze({
  lv: ["projektmanager", "chefin"], statistik: ["statistiker"], durch: ["teamleiter", "lohn"], todos: ["teamleiter"],
  befunde: ["statistiker"], ukRoh: ["unterkunft"], verlauf: ["master"], handfahrten: ["fahrgemeinschaft"],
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
  const lv = daten(useLv(an && liest("lv", profil)));
  const st = daten(useStatistik(an && liest("statistik", profil)));
  const durch = daten(useDurch(an && liest("durch", profil)));
  useTodos(an && liest("todos", profil));
  const befunde = daten(useBefunde(an && liest("befunde", profil)));
  const verlauf = daten(useVerlauf(an && liest("verlauf", profil)));
  const ukRoh = daten(useUkRoh(an && liest("ukRoh", profil)));
  const handfahrten = daten(useHandfahrten(an && liest("handfahrten", profil)));
  return useMemo(() => {
    const t = cache.todos;
    let fehler = null;
    if (an && profil === "master") { try { ladeDiagnose(); fehler = getFehler(); } catch { fehler = null; } }
    return ohneTote({ fuhrpark: cache.fuhrpark, material: cache.material, unterkuenfte: cache.unterkuenfte, fahrgemeinschaften: cache.fahrgemeinschaften,
      kraftstoff: cache.kraftstoff, todos: t && !t.leseFehler && Array.isArray(t.todos) ? t.todos : null,
      projekte: lv, lvStand: lv === undefined ? undefined : lvCockpitStand(lv), statistik: st, durchfuehrung: durch, fehler, befunde, ukRoh, handfahrten, verlauf, ukLauf: cache.ukLauf });
  }, [cache, lv, st, durch, befunde, ukRoh, handfahrten, verlauf, profil, an, tot]);   // eslint-disable-line react-hooks/exhaustive-deps
}
