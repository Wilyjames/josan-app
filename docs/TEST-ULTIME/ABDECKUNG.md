# TEST-ULTIME — ABDECKUNG

Cette matrice est construite au HANDOFF-1 à partir des fonctions exportées réelles de `src/modules/**` et `src/lib/**`.

| module | fonction | banc(s) | chaîne(s) | preuve écran / RESERVE | impact node | fait(s) autoritaire(s) | dernier commit | état |
|---|---|---|---|---|---|---|---|---|
| `bestaetigung/logic.js` | `faelligeVon` | `n222` (UNIT+KETTE) | — (P1) | vue MA `T4-MA-STORNO` KW 34 : bouton « Wochenplan bestätigen (1) », clic → 1 Schicht confirmée | `logic.js#faelligeVon` | « combien ce clic confirmera » | n222 | `COVERED` |
| `bestaetigung/logic.js` | `nichtBestaetigbareTage` | `n222` (UNIT+KETTE) | — (P1) | KW 32 « 🚫 Vorbei …: Mittwoch · Donnerstag » · KW 33 « 🚫 Nicht bestätigbar: Montag · Dienstag · Samstag · Sonntag » · KW 34 « 🚫 Nicht bestätigbar: Mittwoch » | `logic.js#nichtBestaetigbareTage` | « quels jours ce MA ne peut pas confirmer, et pourquoi » | n222 | `COVERED` |
| `bestaetigung/logic.js` | `selbstAntwortErlaubt` | `n222` (UNIT) | — (P1) | différentiel KW 32 (passée, 0 fällig) vs KW 34 (à venir, 1 fällig) sur le même MA et le même bouton | `logic.js#selbstAntwortErlaubt` | « le MA a-t-il encore le droit de répondre » | n222 | `COVERED` |
| `bestaetigung/logic.js` | `offeneVon` | `n222` (UNIT) | — (P1) | KW 32 : 2 Schichten « NICHT BESTÄTIGT · offen » affichées alors que 0 est fällig | `logic.js#offeneVon` | « ce qui attend une réponse » | n222 | `COVERED` |
| `bestaetigung/repository.js` | `wocheBestaetigen` | `n222` (KETTE), `n192` | — (P1) | KW 34 : Do 20.08 « NICHT BESTÄTIGT » → « ✓ bestätigt » ; Verlauf +1 entrée | `repository.wocheBestaetigen` | `state:conf2.schichten` + trace `woche_bestaetigt` | n222 | `COVERED` |
| `lib/verlauf.js` | `gedeckteTage` | `n222` (KETTE), `n192` | — (P1) | Verlauf 17.08 09:38 : « ✓✓ Donnerstag » sur une entrée écrite APRÈS le correctif | `gedeckteTage` | jours couverts par une entrée | n222 | `COVERED` |

États terminaux : `COVERED` ou `RESERVE`.
Une ligne exportée vide/intermédiaire reste du travail.
