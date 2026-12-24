// ============================================================
//  S4-VERBUNDEN · 23.12.2026 — CE QUE L'ÉCRAN HÔTE N'A PAS LU, LE VOLET VA LE CHERCHER, À L'OUVERTURE SEULEMENT.
//
//  « Diese Quelle wurde dem Schirm nicht mitgegeben » : c'était la réponse de 5 à 9 groupes sur 13. Chaque source porte
//  ici la MÊME clé d'antémémoire que son écran : si l'app l'a déjà lue, rien ne repart, et une écriture la rafraîchit
//  comme partout. Les lectures parties ensemble se groupent (data/kvTabellenLesen.js).
//  DROIT : une source ne se lit que si ce profil a un écran qui la montre déjà (`views`). Lecture tombée = « nicht gelesen ».
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { radarRecht, radarAn, radarLageLesen, RADAR_LAGE_QK } from "./radarRepository.js";
import { materialVerlauf } from "../material/logic.js";

const arr = (x) => (Array.isArray(x) ? x : []);
/** @type {{ key, views, lies, kv, gibt: (d) => object }[]} `gibt` : les clés du monde que cette lecture remplit. */
export const QUELLEN = Object.freeze([
  { id: "verwaltung", key: ["verwaltung", "uebersicht"], kv: "state:verwaltung", views: ["dokumente", "schulungen", "plan"],
    fuer: ["maDokumente", "dokumentTypen", "maFunktionen"],
    lies: () => import("../verwaltung/repository.js").then((m) => m.verwaltungRepository.uebersicht()),
    gibt: (d) => ({ maDokumente: arr(d.maDokumente), dokumentTypen: arr(d.dokumentTypen), maFunktionen: d.maFunktionen || {} }) },
  { id: "ln", key: ["ln", "state"], kv: "state:ln", views: ["ln", "plan"], fuer: ["lnState"],
    lies: () => import("../ln/repository.js").then((m) => m.lnRepository.list()), gibt: (d) => ({ lnState: d }) },
  { id: "zeitbefund", key: ["zeitbefund"], kv: "state:zeitbefunde", views: ["durchfuehrung", "lohnauto"], fuer: ["zeitbefunde"],
    lies: () => import("../zeitbefund/repository.js").then((m) => m.zeitbefundRepository.list()), gibt: (d) => ({ zeitbefunde: d }) },
  { id: "unterkunft", key: ["unterkunft"], kv: "state:unterkunft", views: ["unterkunft", "plan"], fuer: ["unterkuenfte"],
    lies: () => import("../unterkunft/repository.js").then((m) => m.unterkunftRepository.liste()), gibt: (d) => ({ unterkuenfte: arr(d) }) },
  { id: "fahrgemeinschaft", key: ["fahrgemeinschaft", "bestaetigt"], kv: "state:fahrgemeinschaften", views: ["fahrgemeinschaft", "plan"], fuer: ["fahrgemeinschaften"],
    lies: () => import("../fahrgemeinschaft/repository.js").then((m) => m.fahrgemeinschaftenRepository.liste()), gibt: (d) => ({ fahrgemeinschaften: arr(d) }) },
  { id: "fuhrpark", key: ["fuhrpark", "uebersicht"], kv: "state:fuhrpark", views: ["fzliste", "fzzuord"], fuer: ["fahrzeuge", "fzZuordnungen", "fzProtokolle", "fzEreignisse", "fzKosten"],
    lies: () => import("../fuhrpark/repository.js").then((m) => m.fuhrparkRepository.uebersicht()),
    gibt: (d) => ({ fahrzeuge: arr(d.fahrzeuge), fzZuordnungen: arr(d.zuordnungen), fzProtokolle: arr(d.protokolle), fzEreignisse: arr(d.ereignisse), fzKosten: arr(d.kfzKosten) }) },
  { id: "ketten", key: ["ketten"], kv: "state:ketten", views: ["plan", "entscheidungen"], fuer: ["ketten"],
    lies: () => import("../../lib/ketten/repository.js").then((m) => m.kettenRepository.liste()), gibt: (d) => ({ ketten: arr(d) }) },
  { id: "nk", key: ["nichtkonformitaeten"], kv: "state:nichtkonformitaeten", views: ["abweichungen", "qmcockpit"], fuer: ["nichtkonformitaeten"],
    lies: () => import("../../lib/audit/nichtkonformitaeten.js").then((m) => m.nichtkonformitaetenRepository.liste()), gibt: (d) => ({ nichtkonformitaeten: arr(d) }) },
  { id: "lehren", key: ["lehren"], kv: "state:lehren", views: ["assistent", "lage", "projekte"], fuer: ["lehren"],
    lies: () => import("../../lib/erfahrung/repository.js").then((m) => m.lehrenRepository.liste()), gibt: (d) => ({ lehren: d }) },
  { id: "projekte", key: ["projekte"], kv: "state:projekte", views: ["projekte"], fuer: ["varianten", "projekte"],
    lies: () => import("../projekte/repository.js").then((m) => m.projekteRepository.liste()), gibt: (d) => ({ projekte: arr(d), varianten: arr(d).flatMap((p) => arr(p && p.varianten)) }) },
  { id: "kraftstoff", key: ["kraftstoff", "leitstand"], kv: "state:fuelreq", views: ["fuel"], fuer: ["kraftstoff"],
    lies: () => import("../kraftstoff/repository.js").then((m) => m.kraftstoffRepository.leitstand()), gibt: (d) => ({ kraftstoff: arr(d.anfragen) }) },
  { id: "abschluss", key: ["abschluss"], kv: "state:monatsabschluss", views: ["lohnauto"], fuer: ["abschluss"],
    lies: () => import("../abschluss/repository.js").then((m) => m.abschlussRepository.list()),
    gibt: (d, o) => ({ abschluss: (o && o.monat && d[o.monat]) || { status: "offen" } }) },
  { id: "radar", key: RADAR_LAGE_QK, kv: null, recht: (drole) => radarRecht(drole) && radarAn(), fuer: ["auditProben"],
    lies: async () => { const r = await radarLageLesen(); if (!r) throw new Error("Audit-Probe nicht gelesen"); return r; }, gibt: (d) => ({ auditProben: arr(d) }) },
]);

/** Une lecture qui DIT quand elle est tombée : `sGet` ne jette pas, il rend son vide. */
async function lesen(q) {
  const d = await q.lies();
  if (q.kv && leseFehlerFuer([q.kv])) throw new Error(`nicht gelesen: ${q.id}`);
  if (d === undefined || d === null) throw new Error(`nicht gelesen: ${q.id}`);
  return d;
}

/** Quelles lectures pour ces sources : `{ laden, gesperrt }`. PUR. */
export function quellenPlan(noetig, welt, { darf, drole }) {
  const laden = [], gesperrt = [];
  for (const q of QUELLEN) {
    const fehlen = q.fuer.filter((k) => noetig.includes(k) && (welt[k] === undefined || welt[k] === null));
    if (!fehlen.length) continue;
    if (q.recht ? q.recht(drole) : q.views.some(darf)) laden.push(q); else gesperrt.push(...fehlen);
  }
  return { laden, gesperrt };
}

// Chaque clé est celle d'un écran qui lit déjà la même chose : scripts/echtzeit-karte.mjs la connaît par LUI. Écrite en raccourci
// (`{ queryKey }`), elle ne lui prête pas de lecteur inventé (il lisait « q.key » comme toutes les constantes nommées `q`).
const abfrage = (q) => { const queryKey = q.key; return { queryKey, queryFn: () => lesen(q), retry: 1, staleTime: 30000 }; };
const NICHTS = Object.freeze([]);
const sammeln = (A) => ({ daten: A.map((a) => (a.isError ? null : a.data ?? null)), offen: A.map((a) => a.isPending) });

/** @returns `{ welt, laedt, gesperrt, erneut }` — `welt` complété ; une source tombée y reste absente. */
export function useVerbundenQuellen(noetig, basis, { darf, drole, objekt }) {
  const plan = useMemo(() => quellenPlan(noetig, basis, { darf, drole }), [noetig, basis, darf, drole]);
  // `combine` garde le même objet tant que rien n'a bougé : le volet ne se recalcule pas à chaque rendu.
  const antwort = useQueries({ queries: plan.laden.map(abfrage), combine: sammeln }, queryClient);
  // DEUX AFFICHAGES, PAS HUIT : ce que l'écran a déjà se montre tout de suite ; les réponses, qui arrivent groupées, d'un seul
  // coup (ou après 2,5 s si l'une traîne). Chaque affichage remet en page l'écran entier sur un petit téléphone.
  const [genug, setGenug] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGenug(true), 2500); return () => clearTimeout(t); }, []);
  const zeigen = genug || !antwort.offen.includes(true);
  const daten = zeigen ? antwort.daten : NICHTS, offen = zeigen ? antwort.offen : null;
  const welt = useMemo(() => {
    const w = { ...basis };
    plan.laden.forEach((q, i) => {
      if (daten[i] === undefined || daten[i] === null) return;
      for (const [k, v] of Object.entries(q.gibt(daten[i], objekt))) if (w[k] === undefined || w[k] === null) w[k] = v;
    });
    if (w.materialVerlauf == null && noetig.includes("materialVerlauf") && Array.isArray(w.weeks)) { try { w.materialVerlauf = materialVerlauf(w.weeks); } catch { /* plan illisible : « nicht gelesen » */ } }
    return w;
  }, [basis, plan, daten, noetig, objekt]);
  return { welt, gesperrt: plan.gesperrt, laedt: plan.laden.flatMap((q, i) => (!offen || offen[i] ? q.fuer : [])),
    erneut: () => plan.laden.forEach((q) => { if (queryClient.getQueryState(q.key)?.status === "error") { const { queryKey } = abfrage(q); queryClient.refetchQueries({ queryKey, exact: true }); }; }) };
}
