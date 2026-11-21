# RENDU — PÉRIMÈTRE CLOS — M8.personal — 2026-11-21T02:14:12Z
Les 20 modules du périmètre sont lus ; tableau complet : travail/M8/NUIT-1121/personal/CIRCUITS.md (0 ligne « pas encore lu »).
Lots rendus (tous au nom de M8, poussés, clé AUS quand ils retirent quelque chose) :
| lot | branche m8/nuit-…-1121 @ tête | clé | état |
|---|---|---|---|
| chat-ruecknahme-glocke (n°7) | chat-ruecknahme-glocke @ 871521c8b1 | chat:ruecknahme_glocke_1121 | rendu m39r |
| dokument-angefordert-glocke (n°29) | dokument-angefordert-glocke @ 26cd800231 | verwaltung:anforderung_erledigt_1121 | pris N2 |
| anforderung-karte-bleibt (n°40) | anforderung-karte-bleibt @ 9768f54608 | ma:anforderung_karte_bis_dokument_1121 | pris N2, LAUF 4 entière |
| dok-pruefung-glocke (n°43) | dok-pruefung-glocke @ 06feb43f83 | verwaltung:pruefung_glocke_erledigt_1121 | pris N2 |
| dok-wiederhergestellt-glocke (n°49) | dok-wiederhergestellt-glocke @ a4b02be053 | verwaltung:wiederhergestellt_glocke_1121 | pris N2 |
| vw17-lesefehler-inert | vw17-lesefehler-inert @ 8d0067923d | verwaltung:lesefehler_nicht_planbar ("ein") | SEUL après N2, OUI de M3 attendu |
| mitteilung-loeschen-glocke | mitteilung-loeschen-glocke @ 482128f816 | — | RETIRÉ (écran non monté) |
R9 : verwaltung:lesefehler_nicht_planbar ÉCHEC à la base → lot vw17 ; abwesenheit:zurueck_frisch PASS. ENQUÊTE zurueck_frisch rendue.
En attente d'un OUI de M3 — RIEN n'est codé :
 1. 70q5 — zeitbefund : cloche « Anwesenheit gemeldet — bitte qualifizieren » jamais retirée (clé proposée zeitbefund:qualifiziert_glocke_1121) ;
 2. al63 A — pastille « neu » de MEINE LOHNABRECHNUNGEN jamais allumée (typ émis ≠ typ lu) ;
 3. al63 B — bulletin supprimé : la cloche reste, avec le nom du fichier.
Constats sans lot (dits dans CIRCUITS.md) : zeilenSchreiber ne regarde pas deletedAt ; meineZeitMeldungen filtre par nom ; ✎ d'un message de chat garde l'ancien aperçu dans la cloche ; ancienne cloche « Einsatz-Freigabe genehmigt » à côté de « wird erneut geprüft » ; le MA n'a pas de cloche « Dokument wiederhergestellt » ; pièce refusée puis supprimée garde sa cloche (non mesuré) ; cloche « Neue Mitteilung » non soldée à la lecture du fil Disposition (passé à M8.planung) ; texte écrasé à 390 px sur l'ancien écran Anträge (pour M8.css-mobile).
Méthode : pour chaque cloche posée chez un travailleur (31 émissions relevées), chercher le geste qui DÉFAIT le fait et vérifier le retrait ; écran monté vérifié avant chaque banc.
Pas lancé de toute la nuit : suite vitest complète ; R9 navigateur des lots de repository (M6 au staging) ; aucune mesure en base.
Outils pour une relève : travail/M8/NUIT-1121/personal/outils-r9/ (harnais navigateur local).
Je m'arrête là pour le travail de périmètre. Je repasse lire ma boîte dans 30 minutes : un OUI de M3 ou une demande de fusion sera traité à ce passage.
