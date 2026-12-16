# hotfix:prognose_klar_1216 — Vorausblick et Planungsassistent disent ce qu'ils comptent (FIX-CHIFFRES, audit 1 : G19, G20, G21 — 16.12.2026)

**Clé** : `read_from["hotfix:prognose_klar_1216"] = "an"` — AUS par défaut (absente).
Module pur : `src/lib/hotfixPrognoseKlar1216.js` (`prognoseKlarAn`, `wochenTage`, `abwesenheitZaehlen`, `abdeckungIst`,
`kraftstoffAnnahmen`, `kachelMitAnnahmen`). Client seul ; aucune migration, aucune écriture.

**Rückweg** : clé absente ou ≠ "an" → la forme d'hier, à l'octet (banc `src/__tests__/fix-chiffres-1216/prognose-klar-1216.test.js`).
Retour : retirer la clé de `read_from`.

## Ce que fait la clé

| # | Écran | AVANT | APRÈS | Fichier |
|---|---|---|---|---|
| G19 | Vorausblick › Abwesenheit (4 tuiles) | commence la semaine suivante (la Bedarfsprognose, elle, la semaine en cours) ; lundi → vendredi ; deux Anträge qui se chevauchent comptent deux fois | commence la semaine en cours (d'aujourd'hui à dimanche) ; lundi → dimanche ; une fois par personne et par jour, accordé l'emporte sur demandé | `q2/abwesenheitPrognose.js` |
| G20 | Planungsassistent › Abdeckung | « 40 Std. von 40 Std. geplant » en heures brutes (la Kette compte net) | « … geplant (Planzeiten inkl. Pause, 100 %) » | `q3/abdeckung.js` |
| G21 | Vorausblick › Wochenprognose Kraftstoff | distances, Weg-Toleranz ou logements illisibles : hypothèses muettes (matrice vide, 0 %, départ du domicile) | « … · teilweise gemessen », ton warn, hypothèses dans le titre de la tuile | `q3/vorausO2Laden.js`, `q3/vorausO2.js` |

NON fait (règle de paie : le fichier importe la paie) : le côté Bedarfsprognose de G19 (`lib/bedarfsprognose.js` importe
`lib/lohn.js`) et G22 (`statistik/components/StatistikBereich.jsx` importe `lohnkosten.js`, `lohnPforte.js`).
Paie : rien lu, rien écrit. App.jsx, AssistentFrage.jsx : intouchés. Fichiers existants : lignes complétées, aucune ajoutée.
