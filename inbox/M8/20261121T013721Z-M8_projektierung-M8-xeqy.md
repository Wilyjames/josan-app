---
id: 20261121T013721Z-M8_projektierung-M8-xeqy
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: uk-glocken-datum-dispo
sujet: RENDU uk-glocken-datum-dispo @02499d69f9 — SANS CLÉ, dates TT.MM.JJJJ dans 9 cloches Disposition
refs: -
reponse-a: -
le: 2026-11-21T01:37:21.196Z
---

SANS CLÉ (verdict F3 4yn5 : format de date). Aucune écriture métier changée, aucun JSX touché.
- branche m8/nuit-uk-glocken-datum-dispo-1121 · tête 02499d69f9c4c2bffb4b36a7a22d0961a859535e · arbre 904d3c146895ed7161991a637fcf18be8391d0bf · base 3858760959 · 2 commits (banc rouge 151eb3d1f9, puis correctif)
- fichiers : unterkunft/repository.js 9+/9− (2699 lignes avant et après ; l.35 import `datumDe` — MÊME remplacement, au caractère, que les lots b7d5f36118 et 6ac87f8270 ; l.951, 1140, 1225, 1226, 1432, 1491, 1676, 1702) · statistik/befunde.js 3+/3− (348 lignes ; l.86 `fristDe` posé en fin de ligne existante, l.161, 299) · banc neuf nuit1121-datum-dispo.test.js (56 lignes) · 3 bancs alignés sur le nouveau texte, 4 lignes : k14-austritt-kuenftig l.20-21, n328-die-tuer-nannte-eine-uuid l.171, mod-statistik-1111/ms31 l.37.
- ROUGE AVANT (151eb3d1f9) : `TZ=Europe/Berlin npx vitest run src/modules/unterkunft/__tests__/nuit1121-datum-dispo.test.js --maxWorkers=2` → EXIT=1, 3/3 rouges ; `expected 'Haus Eins · Bett A1 frei ab 2026-11-2…' to be 'Haus Eins · Bett A1 frei ab 20.11.202…'`.
- VERT APRÈS : même commande → EXIT=0 (3/3). Voisins sur la tête : src/__tests__/lauf4/kontrollen.test.js + src/modules/unterkunft (174 fichiers) → seuls rouges = les 2 épingles de l'ancien texte, alignées ; puis src/modules/statistik + mod-statistik-1111 + t10-gs-notifications + r34-kaskade + kontrollen (151 fichiers) → 1 épingle (ms31), alignée ; rejeu final des 5 fichiers touchés + kontrollen → EXIT=0 (27/27).
- Ce qu'un utilisateur verra (profils unterkunft, verwaltung, einsatzleiter ; porteur d'un Befund) : « Bett frei — Mitarbeiter entfernt » : « … frei ab 20.11.2026 », « künftiger Aufenthalt 07.12.2026→11.12.2026 gestrichen » · « Zweimal Miete für denselben Kopf » : « … ist 02.11.2026 → offen in … eingetragen » · « Noch aktuell? » : « … · 02.11.2026 → offen — …. Seit 168 h nicht mehr nachgefragt (fällig seit 09.11.2026). » · Zuordnung beendet / wieder geöffnet : « 02.11.2026 → 20.11.2026 — … » · « Unterkunft-Vertrag beendet » : « …: beendet zum 22.08.2026. » · Vertrag storniert : « vor Beginn (01.12.2026) storniert — … » · Befund : « … · Frist 30.11.2026 · Nachweis: … » (un Frist en texte libre reste tel quel). Aucune cloche de Mitarbeiter.
- RÉÉMISSION : « Noch aktuell? » (uk-nachfass, id fixe, lot de veilleur) change de texte → les cloches vivantes repartent NON LUES une fois, au premier tour du veilleur après la pose. Les autres sont des cloches de geste (pas de réémission) ; les cloches déjà posées gardent leur ancien texte.
- Fusion : touche repository.js sur d'autres lignes que b7d5f36118 (465, 783, 830, 1033) et 6ac87f8270 (1099) ; la l.35 est identique dans les trois.
- Hérités : aucun. Non joué : la suite entière ; la chaîne LAUF 4 hors kontrollen (aucun écran touché).

