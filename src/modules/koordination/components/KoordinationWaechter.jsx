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
import { useEffect, useMemo, useRef, useState } from "react"; import { nachAnzeige } from "../../../lib/motorReihe1223.js";
import { useKoordination } from "../hooks.js";
import { eskalationsFaelligeAufgaben, aufgabePoseur, AUFGABE_ESKALATION_STUNDEN,
  naechsteEskalationsZeit } from "../logic.js";
import { aufgabeEskalationNotifikationen, AUFGABE_ESKALATION_PRAEFIX,
  AUFGABE_ESKALATION_TYP } from "../../notifications/ereignisse.js";
import { notificationsRepository } from "../../notifications/repository.js"; import { istVerweigerung, waechterTor } from "../../notifications/waechterTor.js"; import { fristErinnerungTour, msBisMorgen, aufErsteGeste } from "../../todo/erinnerungsWaechter.js"; import LvWaechter from "../../projekte/components/LvWaechter.jsx";   // lv-lose L4
import { eskalationStunden } from "../../../lib/warnFristen1225.js"; import { eskalationServerFuehrt, eskalationServerFuehrtEcht } from "../eskalationServer.js";   // L7 (C43) : sous koordination:eskalation_server_1130, le serveur mène l'escalade

function KoordinationWaechter({ stunden = eskalationStunden(AUFGABE_ESKALATION_STUNDEN) }) {   // eslint-disable-line react-refresh/only-export-components -- exporté en bas, par nachAnzeige
  const ko = useKoordination();
  // `null` et non `""` : une signature VIDE est un état légitime (« plus
  // aucune escalade en cours ») — c'est même celui qu'on veut balayer.
  // Partir de `""` ferait taire le tout premier tour dans ce cas précis.
  const zuletzt = useRef(null);

  // R3.3 · 27.10.2026 — LE GARDE SE RÉVEILLE AVEC L'HEURE, PAS SEULEMENT
  // AVEC LES DONNÉES. `jetzt` avance quand la prochaine Aufgabe franchit son
  // délai (`naechsteEskalationsZeit`) : un minuteur unique, refait à chaque
  // changement et défait au démontage. Il ne fait que recalculer — l'écriture
  // reste gardée par la signature ci-dessous, donc une fois par fait.
  const [jetzt, setJetzt] = useState(() => Date.now());
  useEffect(() => {
    if (!ko.gelesen) return undefined;
    // Mesuré depuis `jetzt` (l'heure du dernier calcul) : une Aufgabe déjà
    // due en temps réel mais pas encore à `jetzt` réveille le garde dans la
    // seconde — le calcul n'est jamais en retard sur l'horloge.
    const ziel = naechsteEskalationsZeit(ko.todos, new Date(jetzt), stunden);
    if (ziel == null) return undefined;
    // +1 s : on se réveille APRÈS la limite ; plafonné à la borne d'un
    // setTimeout (≈ 24,8 jours), au-delà on se réarme simplement.
    const warte = Math.min(Math.max(ziel - Date.now() + 1000, 1000), 2147483000);
    const h = setTimeout(() => setJetzt(Date.now()), warte);
    return () => clearTimeout(h);
  }, [ko.todos, ko.gelesen, stunden, jetzt]);

  const notifs = useMemo(() => aufgabeEskalationNotifikationen(
    eskalationsFaelligeAufgaben(ko.todos, new Date(jetzt), stunden),
    { poseurVon: aufgabePoseur, stunden }),
  [ko.todos, stunden, jetzt]);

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
    const serverSchalter = eskalationServerFuehrt();   // L7 (C43) : la clé ; le serveur ne mène que si son horloge tourne aussi (JUMEAU-2, 24.12.)
    const signatur = notifs.map((n) => n.id + "|" + n.text).join(";");
    if (signatur === zuletzt.current) return;
    zuletzt.current = signatur;
    (async () => {
      if (serverSchalter && await eskalationServerFuehrtEcht()) return; if (notifs.length) await notificationsRepository.sendeAlle(notifs);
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
      if (!istVerweigerung(e)) zuletzt.current = null;   // R3.4 : un refus de droit ne se rejoue pas sans geste
      console.warn("[koordination] waechter", e);
    });
  }, [notifs, ko.gelesen]);

  // L4 · K4 G27 (30.10.2026, Audit 26 F1 ; repris le 14.11 par le couloir
  // RAPPELS) — LE RAPPEL D'ÉCHÉANCE PART TOUT SEUL, UNE FOIS PAR JOUR.
  // « Heute fällig » et « überfällig » vont au porteur de la tâche : la porte
  // (`todoRepository.aufgabeErinnerungenSenden`) existait depuis le 29.09,
  // personne ne l'appelait. Un tour par jour et par état des tâches dues, par
  // une porte de sentinelle à lui ; le registre de la porte rend muet un
  // second montage le même jour (todo/erinnerungsWaechter.js).
  // DERRIÈRE L'INTERRUPTEUR `read_from["todo:frist_erinnerung"]`, AUS : éteint,
  // le tour sort avant de lire quoi que ce soit (le minuteur de minuit, lui,
  // ne fait que recalculer une date — il n'écrit rien).
  const [erinnerungTor] = useState(() => waechterTor());
  const [erinnerungTag, setErinnerungTag] = useState(() => Date.now());
  const [geste, setGeste] = useState(false);   // FEHLER 14 : seulement après la première vraie geste dans le contenu
  useEffect(() => aufErsteGeste(() => setGeste(true)), []);
  useEffect(() => {
    const h = setTimeout(() => setErinnerungTag(Date.now()), msBisMorgen(new Date()));
    return () => clearTimeout(h);
  }, [erinnerungTag]);
  useEffect(() => {
    fristErinnerungTour({ tor: erinnerungTor, todos: ko.todos, gelesen: ko.gelesen, geste, now: new Date() })
      .catch((e) => console.warn("[koordination] fristerinnerung", e));
  }, [ko.todos, ko.gelesen, erinnerungTag, erinnerungTor, geste]);

  return <LvWaechter />;   // lv-lose L4 : la cloche LV (25 % du total) vit dans la coque, avec ce Wächter
} export default nachAnzeige(KoordinationWaechter, "KoordinationWaechter");   // Z5 23.12 · perf:start_motoren_1223 (AUS : comme hier)
