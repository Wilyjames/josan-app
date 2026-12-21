# fix:projekte_kein_falsches_gruen_1219 — Projekte : jamais « rien facturé » ni « aucun Hinweis » quand une lecture tombe

**Clé** : `read_from["fix:projekte_kein_falsches_gruen_1219"] = "an"` — AUS par défaut (absente). Client seulement, aucune
migration, aucune écriture, aucun réseau. Lecteur pur : `src/lib/projekteKeinFalschesGruen1219.js`.
**Empfehlung: an** — **wird vom Chef selbst eingeschaltet** (le Chef a exclu les Projekte du « tout automatique » : personne
ne l'allume à sa place). Même règle que `fix:kein_falsches_gruen_1219` (audit FAUX VERTS du 19.12.2026, DOSSIER, prod 42dc6dfa54).

**Profil** : Geschäftsführung, Projektleitung und Büro-Profile mit Projekte (LV & Lose, Nachtrag-Tracker, Projekt-Dokumentation). Rechte unverändert, kein Lohn.

**Ce que fait la clé AN** (lignes complétées, aucune ligne ajoutée) :

| Écran | Avant (lecture tombée ou en cours) | Après (AN) |
|---|---|---|
| Projekte · LV & Lose (`LvLosePanel.jsx`) | registre LV (`state:rechnreg`, Rechnungszuordnung, Nachträge) non lu → `{ reg: [], zuordnung: {} }` → « Rest » = Soll entier, Lose sans facture, Tracker et Alarm calculés sur rien | puce « nicht gelesen », « LV-Abrechnung nicht gelesen — Rest und Alarm nicht berechnet » (ou « wird gelesen … ») ; Lose, Cockpit et Alarm-Zentrale ne sont pas montrés sur des données absentes |
| Projekte · Dokumentation (`ProjektDokumentation.jsx`) | Hinweise, LN ou Bautagebuch non lus → `{}` / `[]` avalés par `sicher()` → la documentation générée dit « aucun Hinweis », « aucune entrée » | l'erreur reste une erreur ; « Hinweise, Leistungsnachweis oder Bautagebuch nicht gelesen — die Dokumentation wird nicht erzeugt. » ; « Dokumentation erzeugen » fermé ; une documentation déjà enregistrée reste lisible |

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « true », vide) → l'app d'hier à l'octet (banc : HTML de 42dc6dfa54
sur les mêmes entrées ; chaque ligne changée porte la clé). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Banc** : `src/modules/projekte/__tests__/projekte-kein-falsches-gruen-1219.test.jsx` (UTC + Europe/Berlin).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun écran de paie n'est touché.
