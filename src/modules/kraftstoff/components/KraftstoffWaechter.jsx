// ============================================================
//  KraftstoffWaechter — sentinelle du Tankbeleg manquant.
//
//  LE DÉFAUT (constat du 25.07) : la relance du justificatif manquant existait
//  — `erinnern({belegId})` — mais elle exigeait QU'UN HUMAIN Y PENSE. Le
//  gestionnaire devait ouvrir son écran, repérer la ligne en retard et
//  cliquer. Quand il est occupé — c'est-à-dire toujours — personne n'était
//  relancé, et l'argent avancé restait sans justificatif pendant des semaines.
//
//  Une relance qui dépend d'un clic n'arrive jamais quand tout le monde est
//  occupé. Celle-ci part toute seule, à trois étages : au bout de 3, de 7 et
//  de 14 jours. Le dernier étage prévient AUSSI le gestionnaire — passé deux
//  semaines, ce n'est plus un oubli du Mitarbeiter, c'est un dossier à traiter.
//
//  Ids DÉTERMINISTES `ks-beleg-mahnung:<belegId>:<stufe>` : sende() remplace au
//  lieu d'empiler. Personne ne reçoit dix fois la même chose — et un cache de
//  session évite même de réécrire.
//
//  Ce composant ne rend RIEN : il vit à côté de la cloche, comme ses frères
//  MaterialWaechter et FuhrparkWaechter.
// ============================================================
//  n°266 — et elle sait SORTIR : le Beleg arrivé (ou l'étage supérieur
//  atteint) retire ses propres relances. Voir `hinfaelligeMeldungIds`.
import { useEffect, useRef } from "react";
import { useLeitstand } from "../hooks.js";
import { belegFehltSeitTagen, MAHN_STUFEN } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";


export default function KraftstoffWaechter({ aktiv = true }) {
  const lt = useLeitstand({ enabled: !!aktiv, bearbeiter: "Kraftstoff" });
  const gesendet = useRef(new Set());

  useEffect(() => {
    if (!aktiv || !lt.anfragen || !lt.anfragen.length) return;
    const jetzt = new Date();
    // Rassembler puis envoyer EN UN LOT — une lecture pour tout le paquet.
    const lot = [];
    const soll = []; // ce que la règle émettrait MAINTENANT — cache ignoré
    for (const a of lt.anfragen) {
      const tage = belegFehltSeitTagen(a, jetzt);
      if (tage == null) continue;
      // L'étage le plus haut atteint — pas tous les étages franchis, sinon le
      // Mitarbeiter recevrait trois messages le quatorzième jour.
      const stufe = [...MAHN_STUFEN].reverse().find((s) => tage >= s.tage);
      if (!stufe) continue;
      const beleg = a.beleg;
      const belegId = (beleg && beleg.id) || a.id;
      const key = `ks-beleg-mahnung:${belegId}:${stufe.tage}`;
      if (a.maId) soll.push(key);
      if (stufe.tage >= 14) soll.push(key + ":kf");
      if (gesendet.current.has(key)) continue;
      gesendet.current.add(key);

      if (a.maId) {
        lot.push({
          id: key, an: "ma:" + a.maId, typ: "tankbeleg_mahnung",
          prioritaet: stufe.prioritaet,
          titel: stufe.titel,
          text: `${stufe.text} (${tage} ${tage === 1 ? "Tag" : "Tage"} offen)`,
          ziel: { tab: "antr", bereich: "kraftstoff" },
        });
      }
      // Passé deux semaines, ce n'est plus au Mitarbeiter seul de s'en occuper.
      if (stufe.tage >= 14) {
        lot.push({
          id: key + ":kf", an: "dispo:kraftstoff", typ: "tankbeleg_mahnung",
          prioritaet: "wichtig",
          titel: "Tankbeleg seit zwei Wochen offen",
          text: `${a.name || a.maId}: ${tage} Tage ohne Beleg — bitte klären.`,
          ziel: { view: "fuel" },
        });
      }
    }
    // n°266 — SORTIE (§11.1) : le Beleg arrivé fait taire sa relance, et
    // l'étage franchi remplace le précédent au lieu de s'y ajouter (Wortlaut
    // §39 : pas de doublons). Le garde plus haut assure que la source existe.
    (async () => {
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      await notificationsRepository.raeumeAuf({ praefix: "ks-beleg-mahnung:",
        typen: ["tankbeleg_mahnung"], sollIds: soll });
    })().catch((e) => console.warn("[kraftstoff] Mahnungen", e));
  }, [aktiv, lt.anfragen]);

  return null;
}
