# fix:v2_daumen_ziel_1219 — V2 · Ziele „am Daumen“ auf allen V2-Bildschirmen (I154p, RACCORD C1 08:4xZ)

**Clé** : `read_from["fix:v2_daumen_ziel_1219"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/modules/v2/ansicht/daumen/schalter.js` (`daumenZielAn`). Seul « an » allume ; carte absente, illisible ou toute autre
valeur = AUS. **Empfehlung: an** — elle ne change que la taille minimale des cibles tactiles au téléphone.

**Profil** : alle Profile, die V2-Bildschirme sehen (Geschäftsführung, Disposition, Einsatzleitung; Mitarbeiter nur die eigenen
V2-Karten) — am Telefon (≤ 37.5em oder grober Zeiger) werden Knöpfe, „summary“ und Elemente mit role=button mindestens
2.75rem hoch und breit (WCAG 2.5.5, 44 CSS-px). Am Schreibtisch mit der Maus ändert sich nichts.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la clé ne lit ni n'affiche aucune donnée.

**Rückweg** : clé absente ou ≠ "an" → `daumenCss()` rend `""` et `V2Stil` (Teile.jsx) rend la feuille d'hier, app identique à l'octet
(`V2E_CSS`, ou `V2E_CSS + V2E_ECHT_CSS` avec les données réelles). Banc `src/__tests__/c2-zugang-daumen-1219/daumen-ziel-aus-octet.test.jsx`.
Aucune migration, aucune donnée.

## Ce que fait la clé
- `V2Stil` ajoute `DAUMEN_CSS` (`src/modules/v2/ansicht/daumen/stil.js`) à la suite de sa feuille (Teile.jsx : 2 lignes existantes
  complétées, 0 ajoutée — patch C1 `docs/plan-1217/compte2/besoins/I154p/`, la garde `warum-1218` ⑥ défait les deux ajouts mot pour mot).
- Règles : `@media (max-width:37.5em),(pointer:coarse)` → `:root .v2e :is(button,summary,[role=button])` ≥ 2.75rem × 2.75rem ;
  `@media (pointer:coarse)` → `.v2e-knopf[data-klein]`, `button.v2e-vd`, `.v2e-wahl button`, `.v2k-zeit button` ≥ 2.75rem de haut.
  « :root .v2e » passe devant les feuilles d'écran posées après V2Stil.
- Ce sont les deux règles de C2-ZUGANG F12 (`d5ad28b54b`) et C2-LANGSAM F17 (`ed9d8ce895`), sorties de V2E_CSS par C1 `9f027c75d4`
  faute de clé : elles reviennent sous cette clé.
- Écrans relevés (banc `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx`, 390 px) : Wochenplan (`button[zustand].v2e-vd`),
  Dossier (`button[szenario]`), Vergleich, Strategie GF, Krise, Krise 16:40, Selbst, Stadt.

## Standardwerte
- Seuil : 2.75rem (44 CSS-px). Téléphone = `(max-width:37.5em),(pointer:coarse)` ; pointeur grossier seul pour la seconde règle.

## Ce que la clé ne fait PAS
- Aucun texte, aucune couleur, aucune donnée ; rien au bureau à la souris. Pas de px.
