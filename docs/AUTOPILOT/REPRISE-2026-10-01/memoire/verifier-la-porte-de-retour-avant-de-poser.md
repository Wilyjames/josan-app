---
name: verifier-la-porte-de-retour-avant-de-poser
description: "17.09 : deux recettes ont pose un fait qu elles n ont pas su defaire et ont laisse le monde casse (le mois de paie 2026-10 CLOS, un Storno sur du materiel de la campagne). Avant tout geste a defaire, verifier que la porte de retour existe ET est active pour ce profil ; sinon ne rien poser et rendre BLOCKED. Un mois clos empoisonne les autres lots."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-17T19:13:14.564Z
---

Le second tour du bloc BE a rendu deux FAIL d une forme nouvelle, pire qu un faux rouge : la recette a REUSSI son aller, ECHOUE son retour, et laisse le monde dans l etat qu elle a fabrique.

1. `chefin-monat-schliessen` a ferme le mois de paie **2026-10** et n a pas su le rouvrir. Consequence en chaine : `verwaltung-dokument-endgueltig` et `verwaltung-psa-bestellung-loeschen-retour` sont sortis BLOCKED sur « Monat 2026-10 ist abgeschlossen — erst den Monat wieder öffnen ». Un mois clos verrouille TOUTES les ecritures datees de ce mois, pour tous les profils du balayage.
2. `chefin-material-admin` a pose un Storno sur l Ausgabe « VT2609 ATWS-Set · 1 · VT2609-B01 Frankfurt · M01 Jonas Weber » du 07.10 10:08 et ne l a pas leve : le materiel est compte au Lager alors qu il est sur la Baustelle.

Dans les deux cas le motif accusait un droit manquant, a tort. La porte de retour du mois existe et la chefin l a (`roles.js:745` : `abschluss` = master, chefin, lohn) : elle est seulement **en deux temps**, et la recette cherchait un bouton deja actif. `MonatsAbschluss.jsx:419-421` le `linkbtn` « Monat wieder öffnen » ne fait que `setOeffnenOffen(true)` ; `:427-433` un `textarea` de motif OBLIGATOIRE apparait alors, et le `button.btn-ghost.sm` « Öffnen » reste `disabled` tant que le motif est vide.

**Why:** la regle « on ne se paie pas d un on remettra en place apres » ne suffit pas : une recette peut croire de bonne foi qu elle sait defaire. Ce qu il faut, c est mesurer la porte de retour AVANT de poser, pas esperer la trouver apres. Et un geste a deux temps se lit comme un droit manquant quand on ne cherche que le second.

**How to apply:** avant tout geste destructif, irreversible ou a defaire, la recette CONSTATE d abord que la porte de retour est rendue ET active pour ce profil ; si elle manque, elle ne pose rien et rend BLOCKED en nommant la porte. Quand un rouge dit « ce profil n a pas le droit », verifier le domaine dans `src/lib/roles.js` AVANT de le croire : c est souvent une porte en deux temps. Et quand un geste laisse malgre tout le monde change, le motif doit nommer l objet exact, l ecran et le clic qui le remettent en etat, parce que le pupitre devra le faire a la main. Voir [[un-bouton-qui-ouvre-une-question]], [[rejeu-ecrase-et-duplique]], [[donnees-de-test-ne-pas-effacer]], [[bloc-be-point-de-reprise]].
