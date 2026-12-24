# Reprise C4-ABNAHME-3 (24.12.2026)

**Mission.** Testeur indépendant du compte 4, pour COORD4 : essayer dans l'app montée, juger, écrire la preuve. Depuis 06:21, réparer aussi ce qui a été replié ou vidé dans Quality, Audit, Arbeitsunfall, Tagesbericht. COORD2 seule pose et allume. Toujours en données inventées.
**Preuves.** docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-3.md et ECRANS-ABNAHME-3.md.
**Ma branche.** c4/direkt-abnahme3-1223 @ 0e4eeba537c ; outils dans scripts/planspiel-direkt-wege-1223/outils-abn3 (en .txt).

## Fini
| Lot | sha | État |
|---|---|---|
| c4/planungsassistent-h124-1224 | 3cf8396b4ca | posé 09:38 (h152) ; pas revu par moi sur h152 |
| c4/ecran-qm-1224 | 82f72c3a898 | dans la file, essais verts |
| c4/ecran-wochenvorrat-1224 | c07ba6afb65 | dans la file ; 3 rouges déjà présents sur h137 |
| c4/lauf4-lignes-1224 | 2b6d7cfb330 | dans la file ; kontrollen 10 sur 10, le reste du dossier lauf4 non prouvé |

- Lot de A5, c4/h98-dokumente-1224 @ ee42844390c : BON au banc, 51 sur 51 ; pas joué dans l'app montée.
- Clôture des heures pendant une panne : BON. Huit clés regardées : tableau dans la fiche.
- Date de l'Urlaubsantrag pour QM : clé serveur antraege_daten_nur_ansicht. Rien changé.

## À moitié fait
QM et Leitwerk, comparés à a638160e5ba, sur h172 (7fdd89b51ca) avec mes deux lots en plus :
- QM-Übersicht, Geschäftsführung, 1440 : rien d'utile ne manque. Pour QM et au téléphone : liste des textes comparée, images pas regardées.
- Leitwerk, Geschäftsführung, 1440 : **défaut**. « Optionen, die bald verfallen » montre plus de cent lignes, beaucoup identiques, avec un nom de code, et pousse le reste très bas. Z1 l'a déjà réparé : af59a75ea23, dans la file. Sa branche est construite chez moi, **pas encore mesurée**.
- Einsatzleiter et Verwaltung n'ouvrent pas le Leitwerk : ils arrivent sur la Lage. Verwaltung arrivait avant sur « Meine Aufgaben ». Voulu ou non : pas vérifié.
- Lage, Einsatzleiter : « Heute zuerst » n'est plus là. Pas vérifié si c'est voulu. « Deine Schritte nach Profil » : enlevé sur ordre du Chef.

## Prochain pas exact
1. Mesurer c4/z1-leitwerk-plan-1224 @ af59a75ea23 : /tagesberichte_team, Geschäftsführung, 1440 et 390 ; hauteur de la page, place de « 1 Funktion ist heute ungedeckt ».
2. Demander au propriétaire de la Lage pour « Heute zuerst ».
3. Regarder les images QM au téléphone.

## Pas fait
Quatre feuilles de liste_einlesen ; écran Administrator de rechte_1223 (pas de compte au banc) ; vorlesen ; app_ruht sans gain mesuré ; dernier « Ja » de fassung_geste ; Unterkunft zuweisen ; Audit, étapes 5 et 6 ; feuille Unfall du Mitarbeiter au téléphone.

## Pièges
- Les cartes de clés étaient dans mon espace de travail, elles ne sont pas poussées : les refaire depuis les clés du moment. ma:platz_1223 et ressourcen:platz_1223 sont éteintes depuis 09:21.
- Le banc se lance depuis l'arbre construit ; ne pas changer de branche pendant qu'il tourne. Les chemins des outils sont à adapter.
- Mémoire 16 Go : jamais deux grandes séries ensemble.
- Règles CSS du Wochenplan : src/styles/refonte/dispo.js, puis css-kritisch.mjs --erneuern ; ne pas toucher styles.js.

## J'attends
- COORD2 : la pose de 82f72c3a898, c07ba6afb65, 2b6d7cfb330.
- Le Chef, par COORD4 : le QM doit-il voir la date de la demande d'Urlaub ?

## Dernier ordre de COORD4 (08:50 UTC, avant l'arrêt), pas commencé
Dans cet ordre : 1. liste_einlesen, les quatre autres feuilles, avec Rückgängig ; 2. vorlesen, comparée clé éteinte ; 3. QM et Leitwerk, autres profils et téléphone. app_ruht : la laisser comme elle est. Administrator au banc : prendre le compte de banc de K7.
Le « bon » pour ee42844390c est donné à COORD2, A5 et COORD4.

## 24.12., 13:25 : reprise par Z4
Fait : Leitwerk et QM pour tous les profils du bureau, les cinq feuilles de liste_einlesen, vorlesen. Preuves : fin de `prets/ECRANS-ABNAHME-3.md`. Deux lots « À poser » : 3531a90eef9 et 65d0c2a46a2. Reste : la ligne « Pas joué » de ces preuves.
13:45 : le reste est joué aussi (Unfall, Audit 5 et 6, Unterkunft, fassung_geste) : tout BON, voir la fin de `prets/ECRANS-ABNAHME-3.md`. Liste vide.
