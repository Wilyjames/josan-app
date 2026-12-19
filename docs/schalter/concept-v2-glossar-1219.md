# concept:v2_glossar_1219 — V2 · Glossar: die Begriffe des Konzepts (plan 1217, correction A30, concept 19.2)

**Clé** : `read_from["concept:v2_glossar_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an** —
aucune donnée, aucun réseau, aucune écriture : le glossaire est une constante (`src/modules/v2/zeit/glossar.js` `GLOSSAR`).
Lue par `src/modules/v2/ansicht/glossar/schalter.js` (`glossarAn`). Effet seulement avec la Lage complète
(`concept:v2_ecran_lage_voll_1218`).

**Profil** : wer die vollständige Lage sieht (Rechte der Lage, unverändert) — ein zuklappbarer Abschnitt „Begriffe“ unter „Experte“.

**Rückweg** : clé absente ou ≠ "an" → `glossarDazu()` rend `null` : aucun nœud, la Lage est identique. L'hôte
`src/modules/v2/ansicht/lage/V2LageVoll.jsx` (non épinglé) n'a reçu aucune ligne : l'import est ajouté à une ligne d'import
existante, l'appel `{glossarDazu()}` est posé après le `</details>` du volet « Experte ». Aucune migration.

## Ce que fait la clé
- « **Begriffe** » (`V2Glossar.jsx`) : les 26 termes du glossaire (les 23 du concept 19.2 et 3 du kern), chacun avec son sens,
  en allemand. Les pointeurs de code restent pour les bancs ; ils ne sont pas montrés.

## Ce que corrige A30 (sans clé : ce sont des pointeurs de banc, aucun écran ne les lit)
- « Projektierung » pointait `zeit/vertraege.js#pruefeEngagement` (aucun code V2 ne porte ce sens) → le module Projektierung,
  `src/modules/projektierung/logic.js#planen` (du SiPla lu à la Projektierung : besoin et conditions).
- « Netz / Abläufe / Ketten » pointait `zeit/vertraege.js#pruefeOperation` (une opération V2) → la Vernetzung,
  `Vernetzung#stufeFuer` — le lecteur unique de la Vernetzung (`stufe.js`, Netz-Steuerung, Abläufe, Ketten), nommé sans chemin dans le code (banc stufe-v1) ; le banc résout le nom.
- Un pointeur « src/… » vise un module hors V2 ; le banc `zeit.test.js` vérifie que l'export existe dans ce fichier.

## Valeurs par défaut posées
- Le volet est replié.

## Ce que la clé ne fait PAS
- Aucun terme ni sens n'est réécrit ; rien n'est lu ni envoyé.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence.

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/glossar/__tests__/glossar-a30.test.jsx` : clé AUS (null, Lage identique), hôte sans ligne ajoutée,
  pointeurs Projektierung et Netz, les 26 termes affichés sans pointeur, règles d'UI.
- `src/modules/v2/ansicht/glossar/__tests__/glossar-a30-chromium.test.js` : la Lage complète dans Chromium, 390 et 1280,
  volet ouvert, réseau coupé, 0 erreur, aucun défilement horizontal ; clé AUS : aucun volet.
- `src/modules/v2/zeit/__tests__/zeit.test.js` (pointeurs, y compris hors V2).
