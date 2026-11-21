# RENDU complément — chat-ruecknahme-glocke (n°7) — 2026-11-21T01:42:41Z
CLÉ NEUVE, AUS par défaut : chat:ruecknahme_glocke_1121 (s'allume avec "an").
Branche m8/nuit-chat-ruecknahme-glocke-1121 · tête 871521c8b1 (au-dessus de 10391eacb7, sans rebase) · tree 910d4bc62f · base 5e218490a6.
Ce commit : src/modules/chat/repository.js 2+/2− (1842 lignes, remplacé, rien inséré) — « if (ruecknahmeGlockeAn()) void raeumeNachrichtGlocken(…) » sur la même ligne 1302 + import ; src/modules/chat/ruecknahmeGlocken.js +12 (RUECKNAHME_GLOCKE, ruecknahmeGlockeAn, seul lecteur, erreur = AUS) ; docs/schalter/chat-ruecknahme-glocke-1121.md +26 (neuf) ; banc +26.
AUS = aujourd'hui : nachrichtZuruecknehmen n'appelle pas raeumeNachrichtGlocken ; la porte des cloches n'est ni lue ni écrite.
Banc : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal/chat-ruecknahme-glocke.test.js --maxWorkers=2 → vert, 8 tests (7 sous "an" dont les 2 HORS LIGNE qui conduisent la vraie porte chatRepository.nachrichtZuruecknehmen, + le TÉMOIN).
TÉMOIN neuf : clé absente / "aus" / "ein" → ruecknahmeGlockeAn()=false, bulle vidée, meldungenVomTyp et zurueckziehenAlle jamais appelées, la cloche du message reste (mêmes ids avant/après). Ce témoin est ROUGE sur 10391eacb7 (retrait inconditionnel).
Rejoués sur la tête : src/__tests__/lauf4/kontrollen.test.js + gate-sweep.test.js + nuit-1121-personal → 3 fichiers, 59 tests, EXIT=0 ; voisins chat (modules/chat/__tests__, src/__tests__/chat*, tous les bancs non-pglite qui citent nachrichtZuruecknehmen, gate-sweep.kommentar, gate-sweep.schreibhuelle) → 81 fichiers, 588 tests, EXIT=0 ; eslint 0.
Ce que voit l'utilisateur : AUS — rien ne change. "an" — chez le destinataire (Disposition, collègue, Abteilung), la ligne de cloche « Neue Nachricht: <aperçu> » du message retiré disparaît.
Hérités : aucun. Pas lancé : R9 navigateur (M6 le fait au staging), chaîne LAUF 4 entière (aucun écran touché), suite complète.
Le point « carton Dokument angefordert fermé à la lecture » est déjà rendu : message rs9p, branche m8/nuit-anforderung-karte-bleibt-1121 @ 9768f54608.
