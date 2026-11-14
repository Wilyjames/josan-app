# Lignes G du train 43 — part paie/droits/argent (M3.app37) : LISTE SEULE

14.11 17:15Z. Type G = geste (staging/prod, propriétaire ou M4). Je ne prépare aucun geste, je ne joue rien.
Candidat lu : m4/train42-cand-v2-1114 @e893d97ec2 (git seul).

| n° | item | quoi | porteur du geste | prérequis | ce que j'ai vu (git) |
|---|---|---|---|---|---|
| 8 | P2 A13 | droit séparé `sonder.ln_postfach_entscheiden` (LN-Postfach : accepter, archiver, clôturer), retirable à l'écran Droits | M4 (geste prod) | migration **433340** (ex-131500) + lecteur postfachFile.js (feat/qcm-los-l2 @0d1ef73e28) | 433340 absente du candidat 42 ; le droit n'est lu par aucun fichier src du candidat → item du 43 à poser (SQL A.mig + lecteur) AVANT le geste |
| 9 | P2 C4 | comptes de test : archiver les 16 (outil R8), désactiver les 2 actifs (S5), compte Dispo au rôle serveur « mitarbeiter » (S6), mot de passe commun changé | propriétaire (DÉCISION) | essai à blanc R8 (coord/r8-testkonten @f4c017f5b4) ; Admin › Konten | aucun nom de compte copié ici |
| 10 | P2 C13 | déconnexion forcée de tous les comptes après e16_01 | propriétaire (DÉCISION) | e16_01 posée | jamais écrit (UEBERGABE-K1-K2:90) |
| 12 | P2 E2 | fin de zuweisungen : retirer les 14 déclencheurs et lecteurs restants, puis REVOKE | M4 + A.mig (SQL) | E1 (40) allumé + 2 semaines d'observation | migration **433450** absente du candidat 42 ; à écrire au 43 ; aucun DELETE (règle dure) |
| 54 | P47 / A11 | Teamleiter : les 6 droits d'écriture (geste) AVEC `lohn:teamleiter_lesen` ; `lohn.betraege_lesen` EXCLU | M4, verrou CTRL | P47 et A11 en prod (42) | fiche lohn-teamleiter-lesen.md dans le candidat ; contrôle avant ET après par l'écran des droits, JAMAIS en SQL ; `sonder.verdienst_je_person` reste (propriétaire 13:35Z) |
| + | GF-05 (433790) | droit GF : rejouer le fichier à l'allumage, APRÈS B5 = 433310 posée et `lohn:urlaub_kuerzung_entscheidung` « an » | M4 / A.mig | B5 433310 (41) posée + allumée | 433310 dans le candidat ; 433790 absente du candidat 42 |

Remarque : ArbZG reste éteint (n°30, X) — rien ici ne le touche.
