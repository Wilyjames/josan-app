# concept:v2_terrain_l1_1218 — V2 · les faits du serveur, les actions faites et le critère de fin dans « Meine Signale » (audit §12, lot L1 ; plan 1217, V2-TERRAIN)

**Clé** : `read_from["concept:v2_terrain_l1_1218"] = "an"` — AUS par défaut. Client seulement (`src/modules/v2/anschluss/l1.js`).

**Profil** : jedes Profil mit „Meine Signale“ — Titel, „Erledigt, wenn“ und „Schon getan“ an der eigenen Signalzeile (`src/modules/v2/anschluss/signaleTor.js`, `src/modules/v2/anschluss/l1.js`).
Il faut AUSSI `concept:v2_audit_terrain_1218` (le moteur A1–A3) et les clés d'hier de « Meine Signale » (`concept:signale_v2_1216`,
`concept:v2_signale_1218`, état réel déposé). Sans le moteur, ce qu'on passe est ignoré.

**Rückweg** : clé ≠ "an" → `v2MeineSignale` appelle `v2Signale` comme hier ; lignes identiques (banc, avec faits et marques disponibles).

**Ce que fait la clé AN** :
- les faits « ereignis » ouverts DÉJÀ LUS par la file du Zwilling (`zwilling_fakten_lesen`, filtrés par le serveur pour le profil) entrent
  dans les dossiers V2 — aucune lecture neuve. La file tire la paie : la V2 ne l'importe pas ; `signale1216/anbindung.js` pose une porte
  (`v2FaktenTorSetzen`), l'appel `v2MeineSignale(profil)` est inchangé ;
- « Schon getan » : les marques R4 « ausgeführt » / « Ergebnis geprüft » d'un profil (jamais une personne) ; marques non lues → « nicht gelesen » ;
- la ligne prend le titre du catalogue §12.1 (« Panne am Fahrzeug »…) au lieu de « Schicht ohne Besetzung » (santé : toujours « Schicht ohne
  Besetzung », jamais le motif) et dit « Erledigt, wenn: … » (le critère de fin).
- Ni titre du serveur, ni melder, ni nom ne sont repris.

**Reste (L1b)** : la version de chaque Schicht atteinte vient de la confirmation (empreinte datum|uhrzeit|ort|treffpunkt|funktion) dont le
module tire la paie : non branchée, dite « nicht gelesen ». Banc : `src/modules/v2/anschluss/__tests__/l1-1218.test.js`.

**Empfehlung: an** — nur zusammen mit `concept:v2_audit_terrain_1218` (allein ohne Wirkung) : client seul, AUS = octet, aucune lecture neuve, aucun nom ni motif repris ; la version d’une Schicht (L1b) reste dite « nicht gelesen ».
