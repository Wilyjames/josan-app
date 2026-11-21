# RENDU complément — dokument-angefordert-glocke (n°29) — 2026-11-21T01:25:38Z
CLÉ NEUVE, AUS par défaut : verwaltung:anforderung_erledigt_1121 (s'allume avec "an").
Branche m8/nuit-dokument-angefordert-glocke-1121 · tête 26cd800231 (au-dessus de 2a4b6e9469) · tree 26a6ecb34d · base 3858760959.
Fichiers (base → tête) : docs/schalter/verwaltung-anforderung-erledigt-1121.md +26 (neuf) ; src/modules/verwaltung/anforderungGlocke.js +55 (neuf) ; src/modules/verwaltung/repository.js 2+/2− (4121 lignes, inchangé) ; banc +91.
Ce commit : repository.js — « if (anforderungErledigtAn()) void anforderungErledigen(…) » à la place de « void anforderungErledigen(…) » (même ligne) + import ; anforderungGlocke.js — ANFORDERUNG_ERLEDIGT, anforderungErledigtAn (seul lecteur, erreur = AUS).
AUS = aujourd'hui : dokumentSpeichern n'appelle pas anforderungErledigen, la porte des cloches n'est pas touchée.
Banc : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal/dokument-angefordert-erledigt.test.js --maxWorkers=2 → EXIT=0, 5/5.
 - 4 tests sous "an" (pièce neuve, renouvellement / note, autre homme, HORS LIGNE : rend la main).
 - TÉMOIN neuf : clé absente, "aus", "ein", true → anforderungErledigtAn()=false, zurueckziehenAlle jamais appelée, la réclamation reste. Ce témoin est ROUGE sur la tête précédente 2a4b6e9469 (le retrait y était inconditionnel).
Voisins : nuit-1121-personal + 20 bancs *schalter* + src/__tests__/verwaltung + modules/verwaltung/__tests__ → 155 fichiers, 1810 tests, EXIT=0 ; gate-sweep ×3, seiten-abdeckung, lauf4 ×3, torwache-zitat → 12 fichiers, 189 tests, EXIT=0 ; eslint 0.
Ce que voit l'utilisateur : AUS — rien ne change. "an" — profil Mitarbeiter : la ligne de cloche « Dokument angefordert » et le carton « Dokument angefordert … · von der Verwaltung » du profil disparaissent quand la Verwaltung enregistre la pièce.
Hérités : aucun rencontré. Pas lancé : chaîne LAUF 4 entière et navigateur (aucun écran touché : une porte de repository) ; suite complète.
Suite : point 5 (carton fermé par simple lecture, ProfilMaquette.jsx:308), lot séparé.
