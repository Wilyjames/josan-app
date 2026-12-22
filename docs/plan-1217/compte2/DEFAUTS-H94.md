# Défauts vus sur la version de contrôle h94 (une ligne par défaut)

Écrit par les testeurs des deux comptes. COORD2 transmet à la fenêtre responsable. « État » : ouvert, transmis, corrigé @SHA, revu par le testeur.

| N° AU | Où et clics exacts | Attendu | Obtenu | Vu sur | Fenêtre responsable | État |
|---|---|---|---|---|---|---|
| AU-8.1 | Einsatzleitung, 1440, Schicht bestätigen, carte avant le « Ja » | la date de la Schicht | « Mittwoch, 22.12.2026 » pour le 23.12. | 405f0ba69ec | C2-UEBERNEHMEN | transmis ; à revoir sur e501a72ff2c (calcul du jour refait) |
| AU-8.6 | même geste, « Rückgängig », puis Verlauf | l'auteur du retour est la personne connectée | la trace porte le nom de l'employée | 405f0ba69ec | C2-UEBERNEHMEN | transmis |
| AU-4.2c | App du Mitarbeiter, « Heute » puis « Mein digitaler Zwilling » | le même nombre et UNE prochaine action | « Noch offen · 3 offen » contre « 0 bei dir » | 405f0ba69ec | C2-PLAN-PROFILE | transmis |
| AU-5.15 | Profil avec file vide | jamais « erreicht » si des Schichten ne sont pas confirmées | « Plan bestätigt : erreicht » avec 10 Schichten non confirmées | 405f0ba69ec | C2-PLAN-PROFILE | transmis |
| AU-4.3 | Fiche d'un Sakra | « Was ist das? », « Was passiert hier? », « Was wäre, wenn? » | les trois questions ont disparu | 405f0ba69ec | C2-PS-INNEN-W1 | transmis |
| AU-4.2l | Bâtiments « Regler » et « Umsetzung » | pièces lues | 5 pièces « Stand nicht gelesen » | 405f0ba69ec | C2-PS-INTERIEURS-3, C2-PLAN-MOTOR | corrigé chez INTERIEURS-3, à revoir |
| AU-5.2 | Fiche de la gare 5 | un seul état | « nicht gelesen » en haut, « 75 Std. · 100 % » plus bas | 405f0ba69ec | C2-PLAN-BILD | transmis |
| AU-4.2j | Bâtiment Kommunikation | des pièces dessinées | rien n'est dessiné dans l'app montée | 405f0ba69ec | C2-PS-INNEN-W3 | transmis |
| AU-2.1 | Tagesübersicht et Lage, même semaine | le même écart | « 180 Std. fehlen, Engpass: Durchgeführt » contre 75 Std. faites sur 82,5, Engpass « Bestätigt » | 405f0ba69ec | C2-PLAN-STUNDE | transmis |
| AU-11.3, **BLOQUANT** | GF, 1440, clés CLES-CONTROLE-H94, ouvrir la ville et attendre 30 s sans rien toucher | la ville répond | **l'écran se fige 7 s, puis 52 s** (0 s avec les clés de la prod de 11:30Z). Un redessin appelle `app.planStadt` 250 fois ; chaque appel refait `modellFuer` (`profile/stadt.jsx:70-79`, `profile/quellen1222.js:71-81`), 25 à 190 ms | e501a72ff2c, ligne 91 retirée en local | C2-PLAN-PROFILE | transmis |
| AU-5.2, **BLOQUANT** | GF, 1440, ouvrir la ville | l'état des heures se relit | « ReferenceError: t is not defined » en boucle, `stunde/anschluss.js:91` (reste de fusion, ligne de K9) | e501a72ff2c | COORD2, C2-PLAN-STUNDE | transmis |
| AU-6.10, AU-7.5, **BLOQUANT** | « Was wäre, wenn? » avec un résultat | le résultat et « Übernehmen » | `Uebernehmen` n'est plus défini, `WennEins1222.jsx:155` (import retiré par 3dfe9db9542). Lu dans le code et par eslint no-undef ; pas encore joué à l'écran | e501a72ff2c | COORD2, C2-UEBERNEHMEN | correction prête : c4/fix-wenn-uebernehmen-1222 @ 903036a9165 (1 ligne), à revoir à l'écran |
| AU-3.9 | Chefin, ville ouverte, bandeau des modes, « Organisation » (vrai clic), 1440 et 390 | le réseau des responsabilités s'ouvre | clic impossible. 1440 : « Lage » et « Unternehmen » sont sous « Seit deinem letzten Blick », « Szenarien » et « Organisation » sous la carte, seul « Karte » se touche. 390 : seuls « Lage » et « Unternehmen » se touchent, « Organisation » sort de l'écran | e501a72ff2c | K12 (place du bandeau : C2-PLAN-DESIGN) | ouvert, vu par K10 |
| AU-3.9, AU-5.15 | Chefin, ouverture de la ville, 1440 et 390 | aucune erreur de page | « t is not defined », 2 fois à 1440, 4 fois à 390 | e501a72ff2c | K12 à confirmer (cause pas cherchée) | ouvert, vu par K10 |
