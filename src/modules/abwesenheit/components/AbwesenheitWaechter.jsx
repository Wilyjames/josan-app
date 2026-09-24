// ============================================================
//  AbwesenheitWaechter — sentinelle de l'AU manquante (n°112).
//
//  LE DÉFAUT (S-018, 12.08) : au moment de déclarer sa maladie, le
//  Mitarbeiter lit « Die AU kannst du auch später nachreichen. » La phrase
//  est juste — on ne bloque pas un malade pour un papier. Mais rien, ensuite,
//  ne réclamait ce papier : Krank genehmigt le 03.08 sans AU, mesuré sept
//  jours plus tard → 223 notifications avant, 223 après. Et l'écran
//  Abwesenheiten, filtré sur « nur aktuelle & kommende », ne l'affichait même
//  plus — le dossier sortait de la vue avec son justificatif jamais fourni.
//
//  Pendant ce temps l'argent part : en Vollzeit le Krank est payé dès
//  l'approbation (n°64), AU ou pas.
//
//  Trois étages — 3, 7, 14 jours — et au dernier la Verwaltung et le Lohn
//  sont prévenus : passé deux semaines ce n'est plus un oubli, c'est un
//  dossier. Ids DÉTERMINISTES `au-fehlt:<antragId>:<stufe>` ET portant le
//  destinataire : le n°60 l'avait écrit, le n°111 me l'a rappelé à mes
//  dépens le même jour — sans le rôle dans l'id, le second avis écrase le
//  premier et un seul profil reçoit quoi que ce soit.
//
//  Ce composant ne rend RIEN : il vit à côté de la cloche, comme ses frères
//  KraftstoffWaechter, MaterialWaechter et FuhrparkWaechter.
// ============================================================
//  n°266 — et elle sait SORTIR : l'AU enfin fournie retire ses propres
//  relances, à tous ses destinataires. Voir `hinfaelligeMeldungIds`.
import { useEffect, useRef } from "react";
//  24.09.2026 · n°453 — LA FABRIQUE DES RELANCES A QUITTÉ CE FICHIER.
//  Même patron que le KoordinationWaechter (l.18-21) : « la RÈGLE vit dans le
//  module, la FABRIQUE des cloches […] ; ce fichier ne fait que les rapprocher
//  et écrire ». Elle vit désormais dans `logic.js#auMahnungen`, avec son
//  horloge en paramètre, pour que le banc joue l'AUTORITÉ de cet écran et non
//  une copie de son gabarit — le dépôt n'a ni jsdom ni testing-library, aucun
//  banc ne peut monter ce composant.
import { auMahnungen } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";

export default function AbwesenheitWaechter({ antraege = [], mitarbeiter = [], aktiv = true }) {
  const gesendet = useRef(new Set());

  useEffect(() => {
    // n°266 — le balayage de sortie a besoin de TOUTES ses sources : sans le
    // personnel, `maId` reste vide et le soll perdrait les avis adressés aux
    // Mitarbeiter, qu'on retirerait alors comme s'ils étaient réglés.
    if (!aktiv || !antraege.length || !(mitarbeiter || []).length) return;
    const { meldungen, soll } = auMahnungen(antraege, mitarbeiter);
    // Le cache de SESSION ne juge plus que l'IDENTIFIANT — c'est lui qui porte
    // l'étage, donc le seul fait dont le changement doit réveiller la cloche
    // (24.09.2026 · n°453).
    const lot = meldungen.filter((m) => {
      if (gesendet.current.has(m.id)) return false;
      gesendet.current.add(m.id);
      return true;
    });
    // n°266 — SORTIE (§11.1) : l'AU fournie, l'Antrag retiré, l'étage franchi
    // qui remplace le précédent. Le garde plus haut assure que la source
    // existe : sur une liste vide on ne balaie pas, on ne sait rien.
    (async () => {
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      await notificationsRepository.raeumeAuf({ praefix: "au-fehlt:", typen: ["au_fehlt"], sollIds: soll });
    })().catch((e) => console.warn("[abwesenheit] AU-Mahnungen", e));
  }, [aktiv, antraege, mitarbeiter]);

  return null;
}
