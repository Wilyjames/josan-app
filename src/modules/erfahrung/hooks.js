// ============================================================
//  S6 · 01.10.2026 — LE CROCHET DE L'ERFAHRUNGSGEDÄCHTNIS.
//
//  UNE LECTURE PAR ÉCRAN, PAS PAR LIGNE. L'Unterkunft-Entscheidung montre un
//  dossier par personne, les propositions du matériel une ligne par article :
//  chaque carte appelle ce crochet, et react-query ne fait qu'UNE lecture par
//  clé. Le calcul par situation (`erfahrungFuer`) est pur, et se fait ensuite.
//
//  `null` TANT QUE RIEN N'EST LU. La carte dit alors « nicht gelesen » — elle
//  ne montre ni « aucune leçon » ni une statistique à zéro.
// ============================================================
import { useMemo } from "react"; import { useQuery } from "@tanstack/react-query";
import { erfahrungsQuellenLesen } from "../../lib/erfahrung/lesen.js";
import { lehrenRepository } from "../../lib/erfahrung/repository.js";
import { LEHREN_QK } from "../../lib/erfahrung/lehren.js"; import { berlinTag } from "../../lib/dates.js"; import { ansichtenVon, istProfil } from "../../lib/roles.js"; import { verlaufAkteur } from "../../lib/verlauf.js";
import { archivLadeStand } from "./archivStand.js"; import { lektionenFuerLage } from "./lageQuellen.js"; export { baustellenDerWoche } from "./lageQuellen.js";   // rev-erfahrung F17 : l'hôte de la Lage lit les chantiers ET leur client au même endroit que le crochet

export const ERFAHRUNG_QK = ["erfahrung", "quellen"];

export function useErfahrungsQuellen({ mitLn = false } = {}) {
  const q = useQuery({
    queryKey: [...ERFAHRUNG_QK, mitLn ? "ln" : "basis"],
    queryFn: () => erfahrungsQuellenLesen({ mitLn }),
    staleTime: 30000,
  });
  return q.data == null ? null : q.data;
}

// r363.8 · TEMPO-ARCH (Deploy-Messung r363.7.1) — DAS ARCHIV AUF KLICK.
//  `archivAn` falsch : nur die Fenster-Hälfte (`mitArchiv: false`, eigener
//  Schlüssel), KEINE Archiv-Lesung. `archivAn` wahr : genau die Lesung von
//  `useErfahrungsQuellen` (derselbe Schlüssel, dieselbe Funktion) ; die
//  schmale Lesung ist dann aus. Liegt die volle Lesung schon im Cache (ein
//  anderes Erfahrung-Fenster hat sie geholt), wird sie genommen, ohne Netz.
export function useErfahrungsQuellenAufKlick({ mitLn = false, archivAn = false } = {}) {
  // rev-erfahrung D2 : la lecture et son état vivent dans le crochet du dessous ;
  // une lecture complète échouée ne remplace plus l'étroite réussie.
  return useErfahrungsQuellenAufKlickStand({ mitLn, archivAn }).daten;
}

/** rev-erfahrung D2 — la même lecture, avec son état : `laedt`, `fehlgeschlagen`
 *  et `nochmal` (relance la lecture complète). Pour la carte « Archiv laden ». */
export function useErfahrungsQuellenAufKlickStand({ mitLn = false, archivAn = false, mitPlan = false } = {}) {
  const schluessel = [...ERFAHRUNG_QK, mitPlan ? "plan" : mitLn ? "ln" : "basis"], plan = mitPlan ? { mitPlan } : {};
  const voll = useQuery({ queryKey: schluessel, queryFn: () => erfahrungsQuellenLesen({ mitLn, ...plan }), staleTime: 30000, enabled: !!archivAn });
  const schmal = useQuery({
    queryKey: [...schluessel, "ohne-archiv"], queryFn: () => erfahrungsQuellenLesen({ mitLn, mitArchiv: false, ...plan }),
    staleTime: mitPlan ? 0 : 30000,   // au plan : le geste qu'on vient de faire est la source de la leçon
    enabled: !archivAn && voll.data == null,
  });
  return { ...archivLadeStand({ archivAn, voll, schmalDaten: schmal.data }), nochmal: () => voll.refetch() };
}

// ============================================================
//  SMART · LOT J — LES LEÇONS DE LA SEMAINE, POUR LA LAGE ET LA BANDE.
//  (Concept version 2, §3 ligne Erfahrung, §5 et §9.1.)
//
//  La Lage compte la dimension « Erfahrung » et la bande porte au plus deux
//  rappels : les DEUX lisent cette même liste. Deux lectures séparées
//  donneraient deux comptes pour la même question.
//
//  TROIS ÉTATS, ET ILS COMPTENT ICI PLUS QU'AILLEURS.
//   · `undefined` — la requête n'a pas encore rendu. La Lage dit alors
//     « keine Quelle ».
//   · `null`      — le magasin n'a PAS répondu (`frischGelesen` faux). La Lage
//     dit « Speicher stumm ». Ce n'est pas « aucune leçon ».
//   · `[]`        — lu, et aucune leçon ne vaut ici : un zéro HONNÊTE.
//  `zahlAusQuelle` (lib/smart/lage.js) distingue déjà ces trois cas et prend la
//  longueur d'un tableau : il suffit de lui passer la LISTE, et rien ne change
//  là-bas.
//
//  LE CALCUL EST PUR ET VIT AILLEURS (`lageQuellen.js`) : un banc doit pouvoir
//  le jouer sans monter react-query ni un DOM — c'est la règle que la maison
//  s'est donnée après qu'un banc est mort sur « window is not defined ».
// ============================================================
export function useErfahrungLageQuellen({ baustellen = null } = {}) {
  const q = useQuery({
    queryKey: [...LEHREN_QK, "lage"],
    queryFn: () => lehrenRepository.liste(),
    staleTime: 30000,
  });
  // `q.data` vaut `undefined` tant que la requête n'a pas rendu, et `null`
  // quand le magasin s'est tu : les deux voyagent TELS QUELS jusqu'à la Lage.
  //
  // S131-2 (BUGS-947) : une requête EN ERREUR n'était ni l'un ni l'autre. Elle
  //  laissait `q.data` à `undefined` (ou à la dernière bonne valeur, que
  //  react-query conserve), et la Lage lisait « pas encore lu » — un état
  //  d'attente qui se dissipe tout seul — là où le magasin s'était tu. Les deux
  //  mots existent et ne disent pas la même chose : « j'attends » et « je n'ai
  //  pas pu lire ». Une erreur rend donc `null`, « Speicher stumm ».
  const daten = q.isError ? null : q.data;
  // 26.12 : jugé quand la liste, la semaine ou le jour change, plus à chaque dessin ; et le bouton mène à un écran que ce profil ouvre
  // (hier l'Einsatzleitung touchait « Öffnen » d'une leçon LN et rien n'arrivait).
  const heute = berlinTag(new Date()), drole = String((verlaufAkteur() || {}).drole || "").trim(), erlaubt = istProfil(drole) ? ansichtenVon(drole).join("|") : "", sig = JSON.stringify(baustellen || []);
  return useMemo(() => ({ lektionen: lektionenFuerLage(daten, { baustellen: JSON.parse(sig), heute, ...(erlaubt ? { erlaubt: erlaubt.split("|") } : {}) }) }), [daten, sig, heute, erlaubt]);
}
