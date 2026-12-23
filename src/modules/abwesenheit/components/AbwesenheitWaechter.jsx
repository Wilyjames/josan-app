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
import { useEffect, useRef, useState } from "react"; import { nachAnzeige } from "../../../lib/motorReihe1223.js";
//  24.09.2026 · n°453 — LA FABRIQUE DES RELANCES A QUITTÉ CE FICHIER.
//  Même patron que le KoordinationWaechter (l.18-21) : « la RÈGLE vit dans le
//  module, la FABRIQUE des cloches […] ; ce fichier ne fait que les rapprocher
//  et écrire ». Elle vit désormais dans `logic.js#auMahnungen`, avec son
//  horloge en paramètre, pour que le banc joue l'AUTORITÉ de cet écran et non
//  une copie de son gabarit — le dépôt n'a ni jsdom ni testing-library, aucun
//  banc ne peut monter ce composant.
import { auMahnungen } from "../logic.js";
import MaAntragZurueckziehen from "./MaAntragZurueckziehen.jsx";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";
import FolgeWaechter from "../../zeitMeldung/components/FolgeWaechter.jsx";   // M3 L2 vague 2 (C09) : la suite d'une Nachmeldung/Reklamation accordée, sous zeit:meldung_folge_1130 (AUS : rien)

function AbwesenheitWaechter({ antraege = [], mitarbeiter = [], aktiv = true }) {   // eslint-disable-line react-refresh/only-export-components -- exporté en bas, par nachAnzeige
  const gesendet = useRef(new Set());
  // 26.10.2026 · PERF WP3 : un tour par soll NEUF, jamais deux en parallèle
  // (mesuré au repos : `raeumeAuf` relisait `state:notifv2` à chaque relecture).
  // Le soll se juge comme le cache : par identifiant (n°453).
  const [tor] = useState(() => waechterTor());

  useEffect(() => {
    // n°266 — le balayage de sortie a besoin de TOUTES ses sources : sans le
    // personnel, `maId` reste vide et le soll perdrait les avis adressés aux
    // Mitarbeiter, qu'on retirerait alors comme s'ils étaient réglés.
    if (!aktiv || !antraege.length || !(mitarbeiter || []).length) return;
    const { meldungen, soll } = auMahnungen(antraege, mitarbeiter);
    // Le cache de SESSION ne juge plus que l'IDENTIFIANT — c'est lui qui porte
    // l'étage, donc le seul fait dont le changement doit réveiller la cloche
    // (24.09.2026 · n°453).
    // 16.10.2026 · BUGS-947 S089-5 — LE CACHE SE REMPLIT APRES L'ENVOI, PAS
    // AVANT. Les identifiants entraient dans `gesendet` AU MOMENT DU TRI,
    // donc avant que `sendeAlle` ait tenu. Un envoi qui rate — réseau,
    // collision, refus — laissait la relance marquée « déjà envoyée » pour
    // toute la session : la réclamation de l'AU disparaissait jusqu'au
    // rechargement de la page, et c'est le défaut n°112 qui revient par la
    // fenêtre (l'argent part, le papier n'arrive pas, et plus personne ne le
    // demande). On n'inscrit que ce qui est parti.
    const lot = meldungen.filter((m) => !gesendet.current.has(m.id));
    // n°266 — SORTIE (§11.1) : l'AU fournie, l'Antrag retiré, l'étage franchi
    // qui remplace le précédent. Le garde plus haut assure que la source
    // existe : sur une liste vide on ne balaie pas, on ne sait rien.
    tor.lauf(sollSignatur(meldungen.map((m) => m.id), soll), async () => {
      if (lot.length) {
        await notificationsRepository.sendeAlle(lot);
        // S089-5 : parti, donc retenu. Avant cette ligne, rien n'est retenu.
        for (const m of lot) gesendet.current.add(m.id);
      }
      await notificationsRepository.raeumeAuf({ praefix: "au-fehlt:", typen: ["au_fehlt"], sollIds: soll });
    }).catch((e) => console.warn("[abwesenheit] AU-Mahnungen", e));
  }, [aktiv, antraege, mitarbeiter, tor]);   // rev 1111 : `tor` vient d'un useState sans setter — stable, la dépendance ne relance rien

  return <FolgeWaechter antraege={antraege} aktiv={aktiv} />;   // rend null, comme ce composant ; C09 : `aktiv` faux, la suite ne lit rien non plus
}

// 06.11.2026 · K3/fn-retours — le bouton « Antrag zurückziehen » du Mitarbeiter
// voyage avec ce composant, que App.jsx importe déjà (l. 404) : MaAntraege le
// monte par UNE ligne, sans ajouter d'import à App.jsx (22520 lignes constantes).
AbwesenheitWaechter.Zurueckziehen = MaAntragZurueckziehen; export default nachAnzeige(AbwesenheitWaechter, "AbwesenheitWaechter");   // Z5 23.12 · perf:start_motoren_1223 (AUS : comme hier)
