# Fenêtre 2 — « Module Unterkunft et Tankgeld »

## Description
Fenêtre de le propriétaire ouverte le 30.09 sur le concept `docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md` (et son `…-ABGLEICH.md`) : l'Unterkunft liée au carburant. Elle a inscrit les clauses 269, 271, 272, 273 et exécuté le concept dans un arbre séparé (`C:\Users\wilfr\AppData\Local\Temp\josan-269`, Vite sur le port 5179, `?dev=dispo`), vérifié au navigateur (l'onglet Entscheidung peint ses filtres et dossiers, « lohnt sich bis … € », la Freigabe Kraftstoff peint la ligne de mission). Elle ne pousse pas : elle remet des shas à la fenêtre 1.

## Branche et shas
`unterkunft-tankgeld-269`, poussée. Fusionnés dans v2-socle : 4c87396e/d85c6bd3 (a8e6ea45), 11ab9f42 (f84b46d1), 49116707 (9adbb709), 24166743 (af2ecd35). **Dernier sha : 15c37d97 = WIP** commité par la fenêtre 1 le 01.10 vers 00h15 (la fenêtre était fermée) : `tankgeld.js`, `UnterkunftBereich.jsx`, `UnterkunftEntscheidung.jsx`, banc `w269-tankgeld-oder-unterkunft`, banc neuf `w269-revue-nouvelles-exigences.test.js`, `i18n.auto.js`, une ligne d'App.jsx ; 232 lignes, NON vérifiées par la fenêtre. Base : 953fa6d6.

## Travail fait
- Wortlaut 269 : alerte et contrôle obligatoire à la Freigabe Kraftstoff quand une Unterkunft aurait coûté moins, orientation des dossiers, candidat à la main, recherche Booking et Airbnb (seuls domaines permis, aucune personne dans un lien), étapes jusqu'à la réservation, budget carburant de la mission ; quatre seuils Tankgeld au panneau des paramètres ; ancres sans soulignement ; case à cocher 44 px.
- Wortlaut 271 : mémoire des bons logements (`src/modules/unterkunft/erfahrung.js`, banc w271 à 14 cas), bilan prévu contre réel.
- Wortlaut 272 : le temps de trajet n'est pas payé comme temps de travail (tranché).
- Wortlaut 273 : quatre décisions tranchées par délégation (« tu tranches selon ton Vorschlag ») : seuils 150 € / 2 j / 400 € / 5 j, règle de trajet = Tankgeld sur les valeurs de Kraftstoff (`kraftstoffStamm` passé à UnterkunftBereich), pas de blocage de la publication du planning, pas de plafond fixe par nuit (limite = prix de bascule de chaque dossier, dépassement avec motif).
- Deux défauts vus au navigateur corrigés (repère unique « règle de trajet absente », « Einsatz läuft seit n Tag(en) »).

## Où elle s'est arrêtée exactement (lu dans sa transcription, 01.10)
Ouverte le 30.09 à 21h05 (« voici ce à quoi il faut achten pour le module unterkunft… le module unterkunft doit être également lié au carburant… voici les anforderungen de la chefin », « bearbeiten bien ça avec opus 5.5 »), dix-sept messages de le propriétaire ; les deux derniers ordres : « non update selon les nouvelles exigences, update et corrige » puis « commit tout ». Le WIP 15c37d97 (banc `w269-revue-nouvelles-exigences`, tankgeld.js, UnterkunftBereich, UnterkunftEntscheidung, i18n, une ligne d'App.jsx) est sa réponse à « update et corrige », coupée par le plafond à 00h05 avant qu'elle ne commette elle-même.

## Reste à faire
- Vérifier et finir le WIP 15c37d97 (banc des « nouvelles exigences de la revue 269 »), remettre un sha ; la fenêtre 1 fusionne.
- Les rouges qui lui reviennent sur 953fa6d6 : quatre codes du Verlauf sans libellé (`unterkunft_kandidat_angelegt`, `unterkunft_kandidat_entfernt`, `unterkunft_rueckblick_gesetzt`, `unterkunft_schritt_gesetzt` : `AKTION_LABEL` dans `src/modules/verlauf/aktionen.js` + cinq langues), trois `<input type="date">` nus dans `UnterkunftEntscheidung.jsx` (l. 453, 458, 841) à remplacer par `DatumFeld` ; la fenêtre 1 les corrige si la fenêtre 2 ne revient pas avant la chaîne.
- Décision ouverte : l'accès partenaire Booking / Airbnb.
- Vérification au navigateur de l'état fusionné (la fenêtre 1 n'en a fait aucune : un banc n'est pas un navigateur).

## Premiers fichiers à lire en rouvrant
`docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md`, `…-ABGLEICH.md`, Wortlaut 269 à 273, `git log unterkunft-tankgeld-269 -8`, `src/modules/unterkunft/` (entscheidung.js, erfahrung.js, tankgeld.js, components/UnterkunftEntscheidung.jsx), `memoire/unterkunft-tankgeld-269.md`.
