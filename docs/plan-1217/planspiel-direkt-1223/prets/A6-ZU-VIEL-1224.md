# Trop de congés pris en 2026 : dit à l'écran, retiré seulement sur un clic (A6, 24.12.2026)

Branche `c4/a6-zu-viel-1224`, base `c4/zug32-stand-1915`. Aucune migration, aucune clé neuve, aucun droit changé.

- « Jahreswechsel buchen » le dit d'abord : « 1 Person hat 2026 mehr Urlaub genommen, als ihr zustand. », avec le nom et les jours.
- Dans l'onglet Urlaub, une ligne par personne : « Von 2027 abziehen », puis « Rückgängig ». Le geste passe par la porte du formulaire, il est donc dans le Verlauf.
- Qui ne peut pas modifier le compte lit seulement. Une personne partie avant 2027 n'est pas dans la liste.
- Une maladie avec AU déclarée après coup réduit le nombre de jours montré.
- Fenêtre de question : les boutons ne se posent plus sur le texte quand la liste est longue (`blattFuss1224.js`, toutes les questions du bureau).

Preuve : `scripts/planspiel-abnahme-1222/jahreswechsel-1224.mjs`, 1440 et 390 px, clés de la production : les 12 comptes, puis −2 (reste 22), puis retour à 0 (reste 24), justes. `BREITE=390 HOEHE=700` pour le téléphone.

Vu en passant, pas à moi : une Verwaltung reçoit 403 sur `planspiel_qm_woche_lesen` (« Nur für das Qualitätsmanagement »). La requête part alors qu'elle n'en a pas le droit ; absent sur zug30, présent sur zug32.

## Rouges déjà sur zug32-stand-1915 (3d04ddcbe28), pas de cette branche
- src/__tests__/c2-inventar-outils-1219.test.js > I154l (C) — relevé statique des outils de docs/ et tests/ > --check vert, 44 lignes de table, 0 accès 
- src/__tests__/c2-inventar-outils-1219.test.js > I154l (C) — relevé statique des outils de docs/ et tests/ > contre-épreuve : un relevé altéré rougi
- src/__tests__/c3-dossier-audit-3-1219/dossier-audit-3-1219.test.jsx > ③ gardes > DossierSchirm.jsx, DispoChatFaeden.jsx (garde ma-chat-sprache-ui ⑥) e
- src/__tests__/css-seitenweit-1223/css-seitenweit.test.js > CSS : aucune règle ne vise toute la page > toutes les sources : rien hors de la liste fermée,
- src/__tests__/design.schrift-einheitlich.test.js > les tailles de texte suivent une échelle > aucun écran ne pose une taille hors de l'échelle
- src/__tests__/fix-gros1-1208/lohn-schirm.test.jsx > AUS · l'écran rendu est celui d'avant, octet pour octet > md5 des six rendus = la base
- src/__tests__/gate-sweep.test.js > GATE SWEEP · la mémoire du fichier committé > GARDE — aucune porte ne PERD un contrôle déjà vert
- src/__tests__/gate-sweep.test.js > GATE SWEEP · la mémoire du fichier committé > GARDE — un changement de règle ne perd des verts QUE sur les contr�
- src/__tests__/gate-sweep.test.js > GATE SWEEP · la mémoire du fichier committé > le registre est écrit dans src/diagnose/gate-sweep.json, pour l'écra
- src/__tests__/hf-ma-sicht-1129/b6bis-wa-leser-garde.test.js > ③ la garde : tout lecteur de state:wa est classé > la liste vivante (src, scripts, supaba
- src/__tests__/m2-reste-1112/k436-gemeldet-nur-doppelschicht.test.js > 436 · « gemeldet » ne fonde aucune indication hors Doppelschicht > ② src/ ne po
- src/__tests__/profils-1111/verw-c-sondes.rouge.test.js [ src/__tests__/profils-1111/verw-c-sondes.rouge.test.js ]
- src/__tests__/q9-textes-garde-1213.test.jsx > ① aucun message technique brut à l'écran > dans tout src (hors paie) : aucun
- src/__tests__/q9-textes-garde-1213.test.jsx > ② aucune taille de police hors de l'échelle --fs-* (rem, pt, raccourci font:) > dans tout src (hors paie)
- src/__tests__/start-ma-leicht-1223/start-ma-leicht.test.js > le démarrage du Mitarbeiter ne tire pas le bureau > la réserve hors ligne du Service Worker
- src/__tests__/w4/q-seed-patch02-ohne-prod-wirkung.test.js > PATCH 02 (NACH_W4 lot J) — sans effet en prod > ② le bloc W4 tiré du code est byte-égal 
- src/__tests__/w4/q-seed-patch02-ohne-prod-wirkung.test.js > PATCH 02 (NACH_W4 lot J) — sans effet en prod > ④ le bloc W4 du code est le même avec ou 
- src/lib/__tests__/a2-droits-03/verdienst-eigen-leer.test.js > FAUTE-A2-droits-03 · sonder.verdienst_eigen > ⑤ aucun lecteur : hors bancs, seul rechteKa
- src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js > W4 — die Rückfall-Listen des Codes sind der Standard des Katalogs > lohn.select in modules/
- src/lib/zwilling/__tests__/netz-p6-paie-an.test.js > ③ G2 : pas de groupe « antrag » > aucune migration ni l'edge n'appelle ou ne définit un groupe �
- src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js > ⑥ garde d'invariance de la paie (condition de la coordination) > le diff des cinq JSX
- src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js > ⑥ garde d'invariance de la paie (condition de la coordination) > les fichiers de calc
- src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js > ⑥ garde d'invariance de la paie (condition de la coordination) > une autre ligne chan
- src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js > ④ garde statique > les lignes citées portent toujours le balisage reproduit dans ①
- src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js > ④ garde statique > ④ [data-rf-pilotage] (WirtschaftCockpit.jsx:71) : les .hint.rot r�
- src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js > ④ garde statique > ④ les marques de racine : six appels de useWurzelMarke("data-rf-�
