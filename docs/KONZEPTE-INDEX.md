# Les concepts, et où les retrouver

Un concept est un document de `docs/`, nommé `KONZEPT-*.md`. Il porte une
décision de conception acceptée par le propriétaire, et le registre des ordres
(`ANFORDERUNGEN-WORTLAUT.md`) dit par quelle clause il est devenu un ordre de
travail. Un concept n'est pas une livraison : plusieurs d'entre eux le disent
eux-mêmes, « ce document ne déclare aucune nouvelle fonction livrée ».

Cet index se régénère à tout moment, et il vaut pour n'importe quelle période :

```bash
for f in docs/KONZEPT*.md; do d=$(git log --diff-filter=A --format=%ad --date=short -- "$f" | tail -1); echo "$d  $f"; done | sort
```

## La semaine du 28.09 au 02.10.2026 : dix-huit concepts

### Lundi 28.09

1. [Concept de professionnalisation complète](KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md). Le concept cadre de la semaine, accepté par la clause 219, phases A à F. C'est lui qui rouvre le droit de fabriquer des PDF.

### Mercredi 30.09, la journée la plus dense : huit concepts

2. [Le Datencenter, source unique des documents et des preuves](KONZEPT-DATENCENTER-2026-09-30.md). Lots K0 et K1 livrés depuis.
3. [Répondre aux exigences de la Deutsche Bahn AG](KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md), la Vergabesperre.
4. [Josan, une entreprise vivante dans l'app](KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md).
5. [Le Leistungsnachweis-Postfach](KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md), clause 266.
6. [LN digital, le dossier vivant de la prestation](KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md). La signature par zones, le mode client, le chemin papier.
7. [L'app orientée « smart », elle mitdenkt avec l'usager](KONZEPT-SMART-MITDENKEN-2026-09-30.md).
8. [Les sept dimensions, concept concret](KONZEPT-SMART-MITDENKEN-CONCRET-FR-2026-09-30.md). La version exécutable du précédent, devenue la clause 368.
9. [Concept Unterkunft et Tankgeld](KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md), clauses 269 et 271.
10. [Abgleich du concept Unterkunft avec l'existant](KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30-ABGLEICH.md). Ce que le concept demande, et ce que le code portait déjà.

### Jeudi 01.10 : sept concepts, dont les quatre versions de l'assistant

11. [Josan-Assistent, le module « Frage an Josan », version 1](KONZEPT-JOSAN-ASSISTENT-MODUL-V1.md), clause 319.
12. [Josan-Assistent, version 2](KONZEPT-JOSAN-ASSISTENT-V2.md), une couche de la maison pour chaque profil, clause 321.
13. [Josan-Assistent, version 3](KONZEPT-JOSAN-ASSISTENT-V3.md), comprendre, savoir, agir, veiller, clause 323.
14. [Josan-Assistent, version 4](KONZEPT-JOSAN-ASSISTENT-V4.md), le collègue virtuel de chaque profil, clause 325.
15. [Planungsassistent, version 2](KONZEPT-PLANUNGSASSISTENT-V2.md), du candidat au plan proposé, clauses 332 et 333.
16. [Qualitätsmanager, rôle et interactions](KONZEPT-QUALITAETSMANAGER-2026-09-30.md).
17. [Relecture du concept Unterkunft, point par point](KONZEPT-UNTERKUNFT-RELECTURE-2026-10-01.md), clause 322.

### Vendredi 02.10

18. [Tutorial, version 1](KONZEPT-TUTORIAL-V1.md). Chaque profil apprend son métier dans l'app, clauses 346 et 347, puis 373 pour son enrichissement.

## La semaine du 05.10.2026

### Mardi 06.10

19. [Le Wochenplan en lignes](KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md). Une Baustelle par ligne, Früh, Spät et Nacht alignées, duplication d'un jour à 100 %, l'incomplet en rouge foncé, le téléphone ; clause 374, en attente des six réponses de son §11.

### Mercredi 07.10

20. [Josan-Assistent version 5 et SMART, deuxième étage](KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07.md). Un seul collègue qui comprend, qui prévient, qui exécute ; le Planungsassistent et le Prüfassistent deviennent ses deux mains ; clause 380 ; remplacé le même jour par la version 2.
21. [Josan-Assistent et SMART, version 2](KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07-V2.md). Visible partout (bouton, bande, Lage, « Verbunden », les sept mots), complet pour les seize profils, le catalogue de tout ce qu'on peut demander et confier à Josan, le dossier de décision comme fil ; clauses 381 à 384 ; les onze questions tranchées le 07.10, réponses au §15 ; accepté ; en exécution par la clause 385.
22. [La navigation : aller partout, revenir, savoir où l'on est](KONZEPT-NAVIGATION-2026-10-07.md). Chaque endroit de l'app a une adresse (Retour du navigateur et du téléphone, lien, rechargement), le fil d'Ariane, la loupe Ctrl+K qui ouvre la chose trouvée, les récents, les favoris au-dessus des quinze groupes, les raccourcis ; droits, menus sacrés (n°60) et registre P5 gardés ; clause 407 ; les huit questions tranchées par la clause 417, réponses au §8 ; accepté ; en exécution, lots N1 à N6.
23. [La charte de l'expérience, section du menu de gauche](KONZEPT-ERLEBNIS-453-MENUE.md). Les treize règles vérifiables du menu de gauche, chacune avec le geste qui la mesure : une seule couche par sélecteur, aucune couleur en dur, la largeur qui suit la police, un nom sur une ligne avec la place pour le tenir, un signe qui ne rétrécit pas, la hauteur du pouce, la respiration, le pied qui se replie, rien qui crie ; constat mesuré de 222 règles stratifiées et onze couleurs en dur, cause du « trop serré » de la clause 447. Section de la charte 453, que tient l'agent « Dispo et uniformité ».
24. [Le Kraftstoff de la semaine : estimer, défalquer, compter à part](KONZEPT-KRAFTSTOFF-2026-10-07.md). Pour chaque Mitarbeiter, la consommation estimée de la semaine et du jour depuis le Wochenplan (trajets du plan fois le véhicule attribué, sinon la moyenne de la flotte, dite) ; chaque Tankgeld lié à une Schicht s'en défalque, le hors planning compte à part sous un motif d'une liste fermée ; alerte au-delà d'un seuil réglable et ligne du Prüfassistent ; clauses 416 et 419 ; lots A à E posés sur la branche w416-kraftstoff.

### Jeudi 08.10

25. [Vollunternehmenstest, troisième lauf](KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md). La vie de l'entreprise sur 14 jours rejouée sur l'app d'aujourd'hui : le monde VT2609 déjà semé sur le staging, rien de nouveau semé hors des mises à jour (480), fenêtre du 26.11 au 09.12.2026, les 644 fonctions couvertes avant de jouer, quatorze chaînes transversales, « même nombre partout », Gate Sweep et Seitenabdeckung à 100 % ; clauses 479 à 482 ; décisions prises au §11 ; préparé par des agents.
26. [Un Postfach par profil, les extensions du Datencenter](KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md). Une seule coque de boîte, déclinée par domaine (Kraftstoff, Material, Lohn, Unterkunft, Fuhrpark, Verwaltung, Dispo, QM, et « Mein Postfach » du Mitarbeiter) : ce que ce profil doit traiter, ce qu'il a reçu, ses alarmes et ses périodes figées, lus dans le Datencenter et les files du domaine, chaque entrée avec son geste vers l'écran qui traite ; trois lectures (zu erledigen, nach Zeitraum, Abdeckung) ; une source muette se dit ; clauses 523 ③, 524, 525 ; sept questions en QCM au §8.

### Dimanche 11.10

27. [Vollunternehmenstest, quatrième lauf](KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md). Trois semaines de la vie de l'entreprise sur l'app, du 26.11 au 16.12.2026, sur ce qui est déjà semé au staging : chaque geste écrit une fois en données, joué par le code de l'app au banc puis par le profil à l'écran, jugé par l'oracle et par un comparateur qui nomme la couche fautive ; la transversalité de chacune des 765 fonctions vérifiée par ses liens d'amont et d'aval, chaînes T1 à T17, une perturbation transversale par jour ; les 661 portes et les 5 522 contrôles de leurs portes d'écriture rejoués entiers au banc et à l'écran ; les tests déjà faits donnent leurs scénarios, leurs liens et un jeu de non-régression ; construit et joué sur le cloud et sur la machine en même temps, par des agents Sonnet et Opus (§8 bis) ; chaque profil joue tout son travail, chaque menu et chaque module (§3 ter) ; le code d'aujourd'hui fait foi, les tests passés sont des pistes (546) ; quatorze lots dans le cloud et un agent local (547) ; Sonnet 5 et Opus 5, jamais 5.5, et le modèle de chaque lot écrit au §8 bis (548) ; clauses 539 à 548 ; décisions prises au §12.

## Les quatre versions de l'assistant, et pourquoi elles coexistent

Les versions 1 à 4 du Josan-Assistent sont nées le même jour, dans cet ordre, et
chacune a été demandée par une clause distincte. La dernière fait foi ; les
précédentes restent parce qu'elles portent le chemin de la décision, et qu'une
clause les nomme. Le même raisonnement vaut pour l'Unterkunft, qui a son concept,
son Abgleich et sa relecture.

## Ce que l'index ne dit pas

Il ne dit pas ce qui est LIVRÉ. Un concept accepté est un ordre de travail, pas
un état du code. Pour l'état, le document de reprise du jour fait foi
(`docs/AUTOPILOT/REPRISE-*.md`), et c'est le registre des ordres qui tranche en
cas de doute, mot pour mot.
