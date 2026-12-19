# concept:v2_ohne_id_null_1219

**Profil** : alle Büro-Profile der V2-Schirme (Geschäftsführung `chefin`, Administrator `master`, Teamleitung, Einsatzleitung, Verwaltung) — keine technische Kennung mehr sichtbar, und „nicht gelesen“ / „nicht geprüft“ statt „0“, wo nichts gelesen wurde. Mitarbeiter sehen weiterhin „Du“. Kein neues Recht.

**Clé** : `read_from["concept:v2_ohne_id_null_1219"]` = "an" (AUS par défaut), client seulement. **Empfehlung: an** (règles « aucun id technique visible » et « nicht gelesen au lieu de 0 », relevé r2-kreuz-chromium 19.12).
Lue par `src/modules/v2/ansicht/ohneIdNull.js` (`ohneIdNullAn`). Aucune migration, aucune écriture, aucun réseau, aucune paie.

**Rückweg** : clé absente, ≠ "an" ou carte illisible → chaque fonction de `ohneIdNull.js` rend exactement la valeur d'avant (l'expression de la prod est passée en argument) ; l'écran d'avant, à l'octet. Preuve : banc `src/modules/v2/ansicht/__tests__/ohne-id-null-1219.test.jsx` (① AUS à l'octet, ② AN, ③ contre-épreuve).

**Réserve déclarée (restes ouverts, à décider par le Chef)** — clé AN, la Kennung n'est PAS retirée partout :
- `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` l.69 et l.192 (fichier ÉPINGLÉ, 0 ligne changée permise) : l'id long reste au survol (`title={a.verdiktId}`, `title={b.verdiktId}`) ; le texte de la Kennung, lui, est vide (filtré dans `mz/modell.js`).
- `src/modules/v2/ansicht/krise/KriseChronik.jsx` l.29 (gardé à l'octet par `krise/__tests__/sprache-1219`) : « Dossier <id> » reste écrit (écran Krise, AUS en R2).

**Ce que fait la clé** (ORDRE N°12, lot P1 n°2 K-OHNE-ID-NULL ; relevé `src/__tests__/quellen-r2-kreuz/r2-kreuz-1219-chromium.test.js`, chefin 1280, 15 constats) :
- **I · keine Kennung** : la Kennung courte « v2·512c » (kurzId de `anschluss/echt.js`, `ansicht/krise.js`, `ansicht/tranche172.js`) n'est plus écrite (Lage voll, Dossier, Teile, Krise, Mein Zwilling, Terrain-Leitung, Tranchenvergleich, Warum) ni portée en `title` ; la ligne « Dieselbe Kennung wie in der Lage » disparaît (Wochenplan, EchtAnsicht) ; là où la Kennung servait de nom (Liste ↔ Karte, mode expert « Objekte », titre « Im Modul öffnen »), on écrit « Baustelle X · Tag ».
- **N · unbekannt ≠ 0** :
  - « Fahrzeug: 0 von 5 Schichten geprüft (Fahrzeuge nicht gelesen) » → « Fahrzeug: nicht geprüft (Fahrzeuge nicht gelesen) » (Wochenplan, Dossier, Mein Zwilling) ;
  - Dokumentdeckung : lecture des Einsätze échouée → « nicht gelesen · Einsätze nicht gelesen » (avant : « nicht gemessen ») ; Einsätze lus et aucun bestimmbar → « 0 % · 0 von N Einsätzen bestimmbar » reste, c'est un vrai compte (ordre n°20 de COORD2) ;
  - « Posten offen: 0 » → « kein Posten offen » ;
  - total des Einsätze de la Lage voll, plan non lu : « 0 · Prognose » → « nicht gelesen · Prognose » ;
  - Mein Zwilling sans source lue : « 0 » / « Geprüft: 0 Einsätze dieser Woche für kein Profil. » → « nicht gelesen » / « Eigene Aufgaben nicht gelesen » (le calcul « null statt 0 » de `mz/audit104.js`, déjà livré sous concept:v2_audit_10_4_1219, s'applique aussi sous cette clé).
- Un 0 calculé sur une source lue reste écrit (« 0 Lücken », « 0 Einsätze » de l'horizon lu, ERLAUBT du banc).

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Kennung à l'écran | aucune | règle « aucun id technique visible » (REGLES-FENETRES-C3) |
| Nom à la place de la Kennung | « Baustelle X · Tag » | champs déjà affichés à côté (baustelle, tag) |
| Domaine sans aucune Schicht jugée | « nicht geprüft » | même forme que la ligne Büro (`nichtGeprueftText`) |

**Signale** : aucun signal créé.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant de paie, aucun motif d'absence.
