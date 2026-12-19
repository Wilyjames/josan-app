# hotfix:ecran_std_1219

**Clé** : `read_from["hotfix:ecran_std_1219"]` = "an" (AUS par défaut), client seulement. Aucune migration.
**Rückweg** : clé AUS → chaque écran rend son texte d'aujourd'hui, à l'octet (banc ①). L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

**Règle du Chef** : jamais « h » pour des heures à l'écran, toujours « Std. » (audit I162, `docs/plan-1217/compte2/audit/REGLES-ECRAN-APP.md`).
Helper : `src/lib/hotfixEcranRegeln1219.js` (`stdEinheit()`).

| Écran | Fichier | Avant | Clé AN |
|---|---|---|---|
| Vertragskontingent (marque de cellule) | `src/modules/einsatzsteuerung/components/KontingentMarke.jsx:58, :78` | « 30 / 40 h » | « 30 / 40 Std. » |
| MA · Meine Meldungen | `src/modules/zeitMeldung/ZeitMeldung.jsx:80` | « 2,5 h » | « 2,5 Std. » |
| Glocke · Auf morgen verschieben | `src/modules/notifications/glockeLinien.jsx:48` | « 24 h » | « 24 Std. » |
| Fahrzeugakte · Dauer | `src/modules/fuhrpark/fahrzeugAkte.js:153-154` | « 1 T 3 h », « 5 h 12 min » | « 1 T 3 Std. », « 5 Std. 12 min » |
| Unterkunft · Entscheidung | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:422` | « 9,5 h am Steuer » | « 9,5 Std. am Steuer » |

**Paie** : aucun fichier de paie ouvert ni modifié ; aucun calcul touché, seule l'unité affichée change.
Banc : `src/__tests__/i162-regles-ecran-app/ecran-regeln-1219.test.jsx` (UTC et Europe/Berlin).

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Profil** : alle Profile, die die genannten Bildschirme sehen (Wochenplan, Meine Meldungen, Glocke, Fahrzeugakte, Unterkunft); nur die Einheit ändert sich, keine neuen Rechte.
**Empfehlung: an** — règle du Chef : « Std. », jamais « h » ; seule l'unité affichée change, aucun calcul. Le Vertragskontingent n'est qu'une marque d'heures du Wochenplan, pas un projet ni une facture.
**À allumer avec** : — (aucune).
**Standardwerte** : aucune valeur à poser (Quelle : `src/lib/hotfixEcranRegeln1219.js` `stdEinheit()`).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
