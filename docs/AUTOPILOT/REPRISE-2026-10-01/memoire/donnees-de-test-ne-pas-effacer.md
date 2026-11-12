---
name: donnees-de-test-ne-pas-effacer
description: "Ordre du 13.09 : ne pas effacer les donnees de test du staging (le geste master du 07.10 portait le cleanup et restait BLOCKED). LEVE le 23.09 par le propriétaire (« lève l'ordre »), pour un but precis : atteindre 100 % de PASS sur les 469 fonctions, en jouant A LA TOUTE FIN les gestes injouables sans detruire le monde, sur un monde qu on accepte de perdre — staging seulement, jamais production."
metadata:
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-23T17:11:46.729Z
---

**13.09** — le propriétaire ordonne de ne pas effacer les donnees de test : la campagne VT2609 (quatorze jours joues, 24.09 au 07.10) est le monde sur lequel les 469 fonctions se prouvent. Le geste master du 07.10 qui portait le cleanup reste BLOCKED. Tout le bloc BE est ecrit sous cette regle : un geste qui supprime, annule, defait, ecrase ou rouvre ne se joue que sur un objet que la recette a fabrique et marque.

**23.09** — Objectif reformule trois fois : « 100 % de PASS ». Une dizaine de fonctions ne peuvent y arriver qu en detruisant ce monde (`docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json`) : les sept gestes du Master (vider le Verlauf, restaurer une sauvegarde qui efface les quatorze jours, remettre les tableaux de bord a zero, liberer le stockage des LN et fiches de paie, inviter hors de la maison, basculer la Sperrregel de toute la maison), plus ce que le 23.09 a tranche comme « un refaire qui ecrit du neuf » et qui n a pas d inversion possible (la remise a zero de TOUTES les affectations, par exemple). J ai pose la question explicitement ; le propriétaire a repondu : **« lève l'ordre »**.

**Portee de la levee, telle que je l ai proposee et qu il l a acceptee :**
. **A LA TOUTE FIN**, apres que tout le reste est PASS et remesure : ces gestes detruisent le monde dont les 450 autres fonctions ont besoin pour se prouver. Ils viennent en dernier, et les plus destructeurs (Verlauf, Werksreset) en dernier des derniers.
. **STAGING SEULEMENT.** Jamais sur josan-cockpit.de : la levee porte sur les donnees de TEST.
. **SEQUENCE QUI SE REPARE ELLE-MEME** : faire d abord une sauvegarde (le geste `master-backup` est lui-meme une fonction a prouver), puis jouer les destructeurs, puis RESTAURER la sauvegarde — ce qui prouve du meme coup `master-backup-restaurer`. Le monde revient ; seules les traces de ce dernier acte sont perdues, et elles sont attendues.
. Ce qui n est pas de l effacement de donnees reste HORS de cette levee et se demande a part : la regle REZEPTE §1.3 (`mitarbeiter-passwort`, « aucun mot de passe n est jamais tape »), le bandeau `neue-version` retire par decision du 06.09 (la fiche est en retard sur l app : c est la fiche ou l app qui doit changer, pas le monde), et les comptes dans un autre etat pour `erstlogin` / `sans-fiche` (creation de compte = geste de le propriétaire).

**How to apply :** continuer a proteger le monde pendant TOUTE la phase de mesure et de correction ; n entrer dans la sequence destructrice qu une fois le reste vert, en le disant a le propriétaire au moment de commencer, avec la sauvegarde faite et relue AVANT le premier geste destructeur. Voir [[objectif-100-pour-cent-de-pass]], [[bloc-be-point-de-reprise]], [[verifier-la-porte-de-retour-avant-de-poser]], [[werksreset-portee]].
