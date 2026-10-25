---
name: ein-unbekanntes-als-tatsache-zeigen
description: "24.09.2026, 16e faux vert et sa jumelle : l'écran montre un INCONNU comme un FAIT. Écriture optimiste dont la collision est silencieuse (n°449, présence du Sakra) ; lecture REFUSÉE par le serveur rendue comme « il n'y en a aucun » (n°450, fiche de paie). Les deux se voient seulement au rechargement."
metadata:
  node_type: memory
  type: feedback
  originSessionId: d1678267-1496-49d3-9ff0-e83c928c7f91
  modified: 2026-09-24T05:41:55.368Z
---

Deux défauts trouvés le même matin par la campagne BE, deux étages opposés,
une seule faute : **l'écran présente ce qu'il ne sait pas comme ce qu'il sait.**

**n°449 — l'écriture optimiste dont le refus est muet.** Le Sakra pose « 🔴 »
puis « 🟢 » sur son coéquipier. `setAnwesen` écrivait l'objet ENTIER par
`spiegelSchreiben`, donc par `sSet` NU, hors file. La première écriture est
encore en vol quand la seconde part avec la même version : collision, refus
serveur, toast, `false` rendu. Mais `anwesen` est un état React : aucune
invalidation de requête ne le rattrape, le bouton reste vert sur un serveur
resté rouge. Remède : `mutiereAnwesen(id, wert)` — file par clef (`sSeriell`,
dix reprises), mutation rejouée sur la vérité FRAÎCHE, écriture par ENTRÉE et
non par objet entier (une reprise n'écrase plus l'autre plume) ; après dix
refus l'écran redevient la vérité du serveur. Commit aed9f54f.

**n°450 — la lecture refusée rendue comme une absence.** L'écran « MEINE
LOHNABRECHNUNGEN » lisait `state:lohn`. Depuis la fermeture de la paie
(12.09), `app_state_lesbar` exige `authorize('lohn.select')` dès que
`app_state_ist_lohn(key)` est vrai (`grundschluessel like 'state:lohn%'`). Un
compte `mitarbeiter` ne l'a pas : RLS rend zéro ligne, SANS erreur, et l'écran
affiche « Noch keine Lohnabrechnungen abgelegt ». Portée : AUCUN salarié ne
voyait sa fiche de paie depuis douze jours. Remède préparé : fonction serveur
étroite `meine_lohnabrechnungen()` (migration 20260924100000), repli `null` =
« je ne sais pas » côté app. Commit 1ee8f21e.

**Why:** une RLS qui refuse ne lève pas, elle rend le vide ; une écriture
optimiste qui échoue ne repeint pas. Dans les deux cas le code lit un vide et
en fait une affirmation. Personne ne s'en aperçoit tant qu'on ne recharge pas.

**How to apply:** trois réflexes. (1) Toute écriture partagée passe par
`sSeriell` sur SA clef et rejoue la mutation sur l'état relu, jamais l'objet
entier mémorisé ([[doctrine-b-ecriture-echouee]]). (2) Avant d'écrire « il n'y
en a aucun », demander : ce compte a-t-il le DROIT de lire ce magasin ? Si la
réponse dépend d'une politique serveur, l'écran doit distinguer « aucun » de
« je ne sais pas » — `null` contre `[]`. (3) Un magasin fermé à un rôle ne se
rouvre pas et ne se renomme pas : porte étroite refermée sur `auth.uid()`,
comme [[unterweisung-invisible-au-mitarbeiter]] et
[[une-fonction-security-definer-est-un-droit]]. Voir aussi
[[un-pass-qui-commente-le-desastre]] et [[sonde-efface-sa-propre-preuve]].
