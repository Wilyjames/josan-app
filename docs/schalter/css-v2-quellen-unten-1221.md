# `css:v2_quellen_unten_1221` — Quellen der V2 am Seitenende, eingeklappt

**Clé** : `read_from["css:v2_quellen_unten_1221"] = "an"` — AUS par défaut (absente). Client seulement : aucune migration, aucune
écriture, aucune lecture de plus, aucun calcul changé. Hotfix du Chef (21.12.2026, capture Mein Zwilling, bureau) : « toutes ces
infos doivent être en fin de page ». Lot C2-QUELLEN-UNTEN.
**Rückweg** : clé absente, illisible ou différente de "an" → `quellenUnten(el)` rend `el` lui-même : HTML identique à l'octet à la
prod ba76e0521a (banc ①, empreintes `src/modules/v2/ansicht/__tests__/fixtures/quellen-unten-1221-aus.json`, calculées sur
ba76e0521a, UTC et Berlin). SQL : `update public.app_config set value = value - 'css:v2_quellen_unten_1221' where key = 'read_from';`

**Profil** : alle Profile, die V2-Seiten mit echten Daten sehen (Mein Zwilling, Lage, Dossier, Vergleich, Krise, Zeit, Terrain,
Tafel, Stadt, Ergebniskontrolle, Wochenplan-Verdikte). Rechte unverändert, kein Lohn, kein Betrag, kein Name.

**Empfehlung: an**

## Was die Clé AN ändert

| Vorher (oben in jeder Karte) | AN |
|---|---|
| Quellen-Band : « Echte Daten · nur lesen … », « Noch kein Wochenplan geöffnet … », « n von 15 Quellen gelesen … Beurteilt am … », jede Quelle als Pille, « Neu lesen » mit Satz, « Zuständig … » | an seiner Stelle nur eine kleine Zeile « N Quellen nicht gelesen » (nur wenn N > 0) |
| — | am Seitenende (nach der letzten V2-Sektion `.v2e` der Seite) : `<details>` geschlossen « Quellen: X gelesen · N nicht gelesen » ; geöffnet das Band von vorher, unverändert |
| mehrere Bänder auf einer Seite | ein einziges unten (das zuerst eingehängte) ; die anderen zeigen nur die kleine Zeile |
| Pille « Fahrzeuge: nicht gelesen · gelesen am … · gültig bis … » (Widerspruch) | « Fahrzeuge: nicht gelesen » — « gelesen am / gültig bis » nur, wenn die Quelle gelesen ist (die übrigen Zustände unverändert) |

Gezählt wird über die Pillen `.v2e-chip[data-gelesen]` des Bandes (MutationObserver). Ohne V2-Sektion um das Band : das
`<details>` bleibt an seiner Stelle, geschlossen.

## Fichiers

- `src/modules/v2/ansicht/quellenUnten1221Schalter.js` (la clé, les repères, le compte) ; `quellenUnten1221.jsx` (la petite
  ligne, le `<details>`, le portail) ; `quellenUnten1221Punkt.js` (le point unique `quellenUnten`).
- Lignes existantes complétées, aucune ajoutée : `ansicht/Teile.jsx` (KopieBand, 2 lignes), `anschluss/EchtAnsicht.jsx`
  (import + 4 bandeaux), `anschluss/Fortschritt.jsx` (import + 1), `anschluss/quellenZeitVoll.js` (import + 1).
  `QuellenBand.jsx` n'est pas touché.
- Banc : `src/modules/v2/ansicht/__tests__/quellen-unten-1221.test.jsx` (① AUS = octet, 5 valeurs × 2 cartes ; ② quellenZeitVoll ;
  ③ Chromium 390 et 1280 : en bas, replié, compte juste, une seule fois, reprise après démontage, le vrai KopieBand).

**Valeurs par défaut posées** : aucune. **Paie/Projekte : non concernées.**
