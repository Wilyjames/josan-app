# concept:v2_zugang_c1_1219 — V2 · Zugänglichkeit der Bildschirme des Kontos 1 (C2-ZUGANG-C1, Los F41)

**Clé** : `read_from["concept:v2_zugang_c1_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an** —
dès la pose qui contient ce lot ; elle ne change que la taille des cibles au téléphone et un style en ligne. Lue par
`src/modules/v2/ansicht/zugangc1/schalter.js` (`zugangC1An`).

**Profil** : alle Büro-Profile, die die V2-Bildschirme sehen (Geschäftsführung, Disposition, Einsatzleitung) — am Telefon
(≤ 37.5em oder grober Zeiger) werden Knöpfe, „summary“ und Segmente mindestens 2.75rem hoch und breit (WCAG 2.5.5).
Am Schreibtisch ändert sich nichts. Ein Mitarbeiter-Konto sieht diese Bildschirme nicht.

**Rückweg** : clé absente ou ≠ "an" → `ZugangC1Stil` rend `null` (aucun nœud ; V2Stil et Teile.jsx ne sont pas touchés)
et `lageKetteStil()` rend l'objet d'avant `{ listStyle: "none", margin: 0, padding: 0 }`. Banc
`zugangc1/__tests__/zugang-c1-aus-1219.test.jsx` : empreintes sha256 de Lage voll, Lage, Dossier et Krise (P) clé AUS =
celles d'une pose PURE, une entrée par pose (pose-1218-m @ e1543740a3, pose-1218-n @ d740a110be), chacune écrite sur la
pose seule par `ZC1_AUS_SCHREIBEN=<pose>` (C2-ZUGANG-ROUGES I49). App identisch (unverändert). Aucune migration, aucune donnée.

## Ce que fait la clé
- Feuille voisine `zugangc1/ZugangC1Stil.jsx`, posée juste après `<V2Stil />` par `V2LageVoll.jsx` et `V2Dossier.jsx`
  (lignes existantes complétées ; Teile.jsx reste à l'octet, garde `warum-1218` ⑥) :
  au téléphone, `.v2e` button / summary / [role=button] ≥ 2.75rem × 2.75rem.
  Écrans corrigés (banc chromium `zugang-c1-1219-chromium.test.js`, 390/1440, clair/sombre) : Lage voll (segments
  Festgestellt/Prognose/Simulation, « Umfang », « Quellen prüfen »), Dossier (scénarios, Baustelle A/B, liens « … öffnen »,
  personnes), Warum (Lage, Dossier), Dossier « 6 · Warum? », Krise (P) (P0–P2, V-A…V-L, « Suchfiche kopieren »),
  Krise 16:40 (Storno, chronologie, Belastungsprobe) — la Krise seulement après le patch 01 du compte 1 (voir Gelistet).
- Lage voll, « Kette der Stunde » : plus de `padding: 0px` en ligne ; la classe `.v2l-kette` porte le même reset.

## Valeurs par défaut posées
- Seuil : 2.75rem (44 CSS-px, WCAG 2.5.5) ; téléphone = `(max-width:37.5em),(pointer:coarse)` (même seuil que C2-ZUGANG F12).

## Gelistet (nicht korrigiert : zone du compte 1, §3 du PROMPT-COMPTE-2) — BESOIN COMPTE 1
- `src/modules/v2/ansicht/warum/DossierWarum.jsx:18` — `LISTE = { listStyle: "none", paddingLeft: 0, margin: 0 }` en style
  en ligne → « padding-left: 0px » (px en ligne) sur `ol[data-warum-kette]` : passer le reset dans WARUM_CSS.
- Krise (P) et Krise 16:40 : l'hôte `src/modules/v2/ansicht/V2Krise.jsx` est figé par la garde `warum-fahrten-1218` ③ ;
  cibles à 2.25rem au téléphone tant que le patch
  `docs/plan-1217/compte2/besoins/zugang-rouges/01-V2Krise-ZugangC1Stil.patch` n'est pas posé (2 lignes complétées).
- Planspiel (`src/modules/planspiel1215/host/**`) : pupitre, Einstellen (Probe) et intérieurs — voir le rapport
  `docs/plan-1217/compte2/notes/C2-ZUGANG-C1.md` (intérieurs : pi-pfad 0px en ligne ; Einstellen : contraste 2.64:1, 0px en ligne ; « × » 2.25rem).

## Ce que la clé ne fait PAS
- Aucun texte, aucune donnée, aucune couleur changés ; rien au bureau. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-aus-1219.test.jsx`
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js`
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-planspiel-1219-chromium.test.js` (liste seulement)
