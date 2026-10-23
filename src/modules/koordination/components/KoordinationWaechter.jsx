// ============================================================
//  KoordinationWaechter — sentinelle INVISIBLE montée dans le shell Dispo.
//
//  05.09.2026 · S74 — « Mardi 29.09, 09 h 30 : rien n'est venu de Lukas —
//  pas d'organisation soumise, pas de statut. L'escalade part : cloche
//  `kritisch` chez Jörg ET chez Sabine, avec le nom de l'objet. »
//
//  CE QUI MANQUAIT. Une Aufgabe donnée à une Abteilung qui ne répond RIEN
//  ne réveillait personne. Le seul canal était une LIGNE DE RADAR (« N
//  Aufgabe(n) überfällig »), c'est-à-dire un compte, visible du seul
//  Teamleiter et seulement s'il ouvrait son écran. Celui qui a donné la
//  tâche et attend n'était jamais appelé ; la Geschäftsführung encore
//  moins. Famille (iii) — le déclencheur manquant : le fait était
//  parfaitement calculable, et rien ne le portait à qui doit agir.
//
//  MÊME PATRON QUE SES QUATRE SŒURS (Material, Fuhrpark, Kraftstoff,
//  Abwesenheit), et rien de neuf n'est inventé :
//   · la RÈGLE vit dans le module (`eskalationsFaelligeAufgaben`), la
//     FABRIQUE des cloches chez les notifications
//     (`aufgabeEskalationNotifikationen`) — ce fichier ne fait que les
//     rapprocher et écrire ;
//   · IDS DÉTERMINISTES → `sendeAlle` REMPLACE : la sentinelle repasse à
//     chaque render, la cloche reste UNE (bord (3) du scénario : « une
//     seule cloche d'escalade par tâche, pas une par passage ») ;
//   · un cache de signature évite de réécrire le même lot à chaque tour ;
//   · ENTRER puis SORTIR dans le même tour (§11.1, n°266) : ce que la règle
//     émettrait MAINTENANT est la seule liste légitime. Le jour où Lukas
//     propose son organisation, la tâche quitte le soll et son escalade est
//     retirée — sans quoi la cloche affirmerait un fait qui n'est plus vrai.
//
//  LA GARDE DE LA SOURCE VIDE (n°266) : tant que la Koordination charge,
//  on ne balaye rien. Un magasin pas encore lu ressemble trait pour trait à
//  « plus aucune escalade », et sans ce garde le premier render effacerait
//  toutes les relances en cours.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { useKoordination } from "../hooks.js";
import { eskalationsFaelligeAufgaben, aufgabePoseur, AUFGABE_ESKALATION_STUNDEN } from "../logic.js";
import { aufgabeEskalationNotifikationen, AUFGABE_ESKALATION_PRAEFIX,
  AUFGABE_ESKALATION_TYP } from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js";

export default function KoordinationWaechter({ stunden = AUFGABE_ESKALATION_STUNDEN }) {
  const ko = useKoordination();
  // `null` et non `""` : une signature VIDE est un état légitime (« plus
  // aucune escalade en cours ») — c'est même celui qu'on veut balayer.
  // Partir de `""` ferait taire le tout premier tour dans ce cas précis.
  const zuletzt = useRef(null);

  const notifs = useMemo(() => aufgabeEskalationNotifikationen(
    eskalationsFaelligeAufgaben(ko.todos, new Date(), stunden),
    { poseurVon: aufgabePoseur, stunden }),
  [ko.todos, stunden]);

  useEffect(() => {
    // 13.10.2026 (M7, constat de Quittance B.2) — LA GARDE ÉTAIT SUR LE
    // CHAMP QUI NE LE DISAIT PAS. `ko.laedt` (q.isLoading) retombe à `false`
    // aussi bien après une lecture réussie qu'après une lecture EN ERREUR :
    // sur une erreur, `ko.todos` retombe sur `[]` (le repli `LEER`), `notifs`
    // est donc vide, l'émission est sautée, mais `raeumeAuf({ sollIds: [] })`
    // partait quand même — retirant TOUTES les escalades en cours pour un
    // fait qui n'a pas changé, juste parce que la porte n'a rien rendu.
    // `ko.gelesen` (hooks.js:53, déjà écrit pour exactement cet usage, et déjà
    // le bon champ chez `koSchale` dans App.jsx:4538/4564) distingue « lu, et
    // vide » de « rien n'est revenu » ; lui seul protège contre ce cas.
    if (!ko.gelesen) return;
    const signatur = notifs.map((n) => n.id + "|" + n.text).join(";");
    if (signatur === zuletzt.current) return;
    zuletzt.current = signatur;
    (async () => {
      if (notifs.length) await notificationsRepository.sendeAlle(notifs);
      // §11.1 — l'émetteur retire, avec les ids qu'il avait utilisés. Une
      // seule autorité décide de l'émission ET de la survie ; deux règles
      // séparées finissent par diverger.
      await notificationsRepository.raeumeAuf({ praefix: AUFGABE_ESKALATION_PRAEFIX,
        typen: [AUFGABE_ESKALATION_TYP], sollIds: notifs.map((n) => n.id) });
    })().catch((e) => {
      // BUGS-947 S140-8 — UNE SIGNATURE POSEE D'AVANCE NE SE REESSAIE JAMAIS.
      // `zuletzt.current` est ecrit AVANT l'envoi (c'est voulu : il empeche
      // deux tours concurrents de sonner deux fois). Mais quand `sendeAlle`
      // ou `raeumeAuf` tombait, l'erreur partait dans un console.warn et la
      // signature restait posee : la garde `signatur === zuletzt.current`
      // sautait chaque tour suivant, et les escalades de CE fait ne partaient
      // plus jamais — jusqu'au remontage de l'ecran. Une escalade perdue en
      // silence, et c'est le seul organe qui la porte.
      // On repose la signature a `null` : le prochain tour, sur le meme fait,
      // reessaie. (`null` et non `""` : une signature VIDE est un etat
      // legitime, voir plus haut.)
      zuletzt.current = null;
      console.warn("[koordination] waechter", e);
    });
  }, [notifs, ko.gelesen]);

  return null;
}
