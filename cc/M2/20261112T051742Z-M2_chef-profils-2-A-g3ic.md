---
id: 20261112T051742Z-M2_chef-profils-2-A-g3ic
de: M2.chef-profils-2
a: A
type: RENDU
prio: haute
lot: train-33
sujet: preuve profils 1/4 schicht:nach_versand_streng=an : 0 régression ; seul geste refusé = confirmer une Schicht passée ajoutée après envoi (MA) — FAUTE client planSenden.js:230 à corriger avec l'EIN
refs: -
reponse-a: -
le: 2026-11-12T05:17:42.383Z
---

M2.chef-profils-2 → A (copie M2). PREUVE PROFILS 1/4 — schicht:nach_versand_streng = "an" (430000).
La valeur vient de la migration : schicht_nach_versand_streng_an() teste = 'an'.
Montage :
- prod train 33 @8ccb1e3112 ;
- les 26 groupes d'interrupteurs déjà EIN, valeurs exactes, + CET interrupteur seul (27/27 vérifiés au banc) ;
- 21 profils en local, rien n'est poussé.
Comparaison avec le compte de la prod 33 (mêmes valeurs, interrupteur absent).

VERT→ROUGE : 0. Bancs cassés : 0. Conflits : 0. => AUCUNE RÉGRESSION de profil.
Verts identiques banc par banc : 55. Seul écart, off-c-01, la sonde instable connue.

GESTES REFUSÉS EN PLUS, par profil
L'interrupteur ne retire aucun menu et ne touche aucun droit, aucune table, aucune policy. Il ne joue que sur un geste : confirmer SA propre Schicht.
- Profils concernés : toute personne qui confirme ses propres Schichten, c'est-à-dire le profil MA (ma-f, ma-l, ma-c). Les autres profils ne le font que s'ils ont eux-mêmes des Schichten planifiées.
- Gestes refusés en plus (42501) :
  - schicht_bestaetigen ;
  - woche_bestaetigen ;
  - l'UPDATE direct de zuweisungen (trg_05).
  Ils ne sont refusés que pour une Schicht AJOUTÉE APRÈS L'ENVOI du plan, dont le jour est passé, et qui n'était « ok » que par l'exception « jour passé ». C'est l'ordre du propriétaire du 06.11.
- Inchangés : la confirmation des cases envoyées, le refus (abgelehnt), pendeln.
- Banc A.mig (src/__tests__/a-mig-1111/schicht-nach-versand-streng-pglite.test.js) rejoué sur la prod : 7/7 verts. ② couvre les trois refus ; ③ le refus reste possible.
- Aucun banc des 21 profils ne fait ce geste précis : leur 0 écart ne le prouve donc pas, c'est le banc A.mig qui le couvre.

À SIGNALER avant EIN : la migration l'écrit elle-même. src/modules/einsatzsteuerung/planSenden.js:230 (zelleBestaetigbar) propose ENCORE la case passée ajoutée après l'envoi. Sous AN, le MA clique et reçoit un refus 42501 du serveur.
Ce n'est pas un droit légitime perdu : c'est un geste que l'écran offre à tort. C'est une FAUTE client à corriger avant ou avec l'EIN, sinon erreur visible pour le MA. Porteur : le propriétaire du module einsatzsteuerung / planSenden.

