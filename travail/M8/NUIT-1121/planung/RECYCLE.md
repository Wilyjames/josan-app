RECYCLE dbc9b203c31dd73c4c611b499faecfcd009947af — M8.planung, contexte de la fenêtre au seuil. (2026-11-21T00:17:01Z)
Livré : 2 bancs rouges sur m8/nuit-conf2-rouges-1121 (CONF2-1 position périmée ; CONF2-2 nom de cellule ≠ fiche, pglite). Aucun correctif (clé de conf2, attend M6). 3 messages au bus : CONF2-1 (ypt1), CONF2-2 (qnl7), MESURE (sd6a, w2v6).
En attente de F3 : les nombres des 3 mesures ; la décision M6 sur les remèdes (CONF2-1 : sid ou relocalisation à la porte ; CONF2-2 : règle serveur par cellule au maId, ou noms ramenés à la fiche).
Point d'arrêt et suite, dans l'ordre (tableau : travail/M8/NUIT-1121/planung/CIRCUITS.md) :
 1. ketten : ErsatzKetteHost.onWoche (App.jsx:12232) écrit w.blocks = copie de la semaine de SON écran — deux Disponenten : la saisie de l'autre est-elle écrasée ? banc à écrire.
 2. state:wa_ohne non renuméroté (dupB / delB / rangée effacée) : prouver ou écarter.
 3. bestaetigung/rueck.js + UnbestaetigtBoard : « Rückgängig » remet vorher — écrase-t-il une réponse du MA plus récente ?
 4. einsatzsteuerung planSenden (republication, cloche), dispoteam, durchfuehrung, phasec.
 5. écrans ma* : boutons de réponse, droits, textes allemands.
 6. banc PGlite de CONF2-1 par le chemin serveur, si F3 le veut.
Rien n'a été écrit en base ; lecture directe refusée par le garde-fou (BLOQUE zpuc), non contournée. Aucun fichier unique touché (App.jsx, styles.js, roles.js : lecture seule).
