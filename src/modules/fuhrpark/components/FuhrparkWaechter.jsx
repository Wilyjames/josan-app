// ============================================================
//  FuhrparkWaechter — sentinelle invisible (modèle MaterialWaechter).
//  Wortlaut 23.07 : « les voitures dont la TÜV finit : 1er Meldung
//  2 mois avant, 2e 1 mois avant, 3e 1 semaine avant ».
//  Ids DÉTERMINISTES fz-tuev:<fzId>:<stufe> → sende() remplace au lieu
//  d'empiler (jamais de spam) ; cache de session pour ne pas réécrire.
//  Destinataires : Fuhrpark-Manager + Leitung (« on doit recevoir »).
// ============================================================
//  n°266 — et elle sait SORTIR : une TÜV renouvelée (ou un véhicule mis hors
//  service) retire ses propres relances. Voir `hinfaelligeMeldungIds`.
import { useEffect, useRef } from "react";
import { useFuhrpark } from "../hooks.js";
import { tuevMeldungStufen } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";

const STUFE_TEXT = { 60: "in weniger als 2 Monaten", 30: "in weniger als 1 Monat", 7: "in weniger als 1 Woche" };

export default function FuhrparkWaechter() {
  const fp = useFuhrpark();
  const gesendet = useRef(new Set());

  useEffect(() => {
    if (!fp.fahrzeuge || !fp.fahrzeuge.length) return;
    // On rassemble d'abord, on envoie ensuite EN UN LOT : avec vingt véhicules
    // à deux destinataires, la boucle relisait quarante fois la même liste.
    const lot = [];
    const soll = []; // ce que la règle émettrait MAINTENANT — cache ignoré
    for (const f of fp.fahrzeuge) {
      if (f.status === "stillgelegt") continue;
      for (const { stufe, tage } of tuevMeldungStufen(f)) {
        const key = `fz-tuev:${f.id}:${stufe}`;
        const empfaenger = ["dispo:fuhrpark", "dispo:chefin"];
        for (const an of empfaenger) soll.push(`${key}:${an}`);
        if (gesendet.current.has(key)) continue;
        gesendet.current.add(key);
        const text = tage < 0
          ? `${f.kennzeichen}${f.name ? " · " + f.name : ""} — TÜV ist ABGELAUFEN (${f.tuevBis}).`
          : `${f.kennzeichen}${f.name ? " · " + f.name : ""} — TÜV läuft ${STUFE_TEXT[stufe]} ab (${f.tuevBis}).`;
        for (const an of empfaenger) {
          lot.push({
            id: `${key}:${an}`, an, typ: "fz_tuev",
            prioritaet: stufe <= 7 ? "kritisch" : stufe <= 30 ? "hoch" : "normal",
            titel: stufe <= 7 ? "TÜV läuft JETZT ab" : "TÜV-Termin planen",
            text, ziel: { view: "fzwartung" },
          });
        }
      }
    }
    // n°266 — SORTIE (§11.1) : une TÜV repoussée, un véhicule `stillgelegt`,
    // et l'étage franchi ne concerne plus personne. La source est chargée (le
    // garde ci-dessus), donc une famille absente du soll est vraiment réglée.
    (async () => {
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      await notificationsRepository.raeumeAuf({ praefix: "fz-tuev:", typen: ["fz_tuev"], sollIds: soll });
    })().catch((e) => console.warn("[fuhrpark] tuev notification", e));
  }, [fp.fahrzeuge]);

  return null;
}
