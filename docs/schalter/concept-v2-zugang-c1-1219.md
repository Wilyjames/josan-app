# concept:v2_zugang_c1_1219 — V2 · Zugänglichkeit der Bildschirme des Kontos 1 (C2-ZUGANG-C1, Los F41)

**Clé** : `read_from["concept:v2_zugang_c1_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an** —
dès la pose qui contient ce lot ; elle ne change que la taille des cibles au téléphone et un style en ligne. Lue par
`src/modules/v2/ansicht/zugangc1/schalter.js` (`zugangC1An`).

**Profil** : alle Büro-Profile, die die V2-Bildschirme sehen (Geschäftsführung, Disposition, Einsatzleitung) — am Telefon
(≤ 37.5em oder grober Zeiger) werden Knöpfe, „summary“ und Segmente mindestens 2.75rem hoch und breit (WCAG 2.5.5).
Am Schreibtisch ändert sich nichts. Ein Mitarbeiter-Konto sieht diese Bildschirme nicht.

**Rückweg** : clé absente ou ≠ "an" → `ZugangC1Stil` rend `null` (V2Stil = une seule `<style>`, la feuille V2E, à l'octet)
et `lageKetteStil()` rend l'objet d'avant `{ listStyle: "none", margin: 0, padding: 0 }`. Banc
`zugangc1/__tests__/zugang-c1-aus-1219.test.jsx` : empreintes sha256 de Lage voll, Lage, Dossier et Krise (P) clé AUS =
celles de la pose m (origin/reprise/pose-1218-m @ 2a5c88e806). App identisch (unverändert). Aucune migration, aucune donnée.

## Ce que fait la clé
- Feuille voisine `zugangc1/ZugangC1Stil.jsx`, posée par `V2Stil` (Teile.jsx) après la feuille V2E :
  au téléphone, `.v2e` button / summary / [role=button] ≥ 2.75rem × 2.75rem.
  Écrans corrigés (banc chromium `zugang-c1-1219-chromium.test.js`, 390/1440, clair/sombre) : Lage voll (segments
  Festgestellt/Prognose/Simulation, « Umfang », « Quellen prüfen »), Dossier (scénarios, Baustelle A/B, liens « … öffnen »,
  personnes), Warum (Lage, Dossier), Dossier « 6 · Warum? », Krise (P) (P0–P2, V-A…V-L, « Suchfiche kopieren »),
  Krise 16:40 (Storno, chronologie, Belastungsprobe).
- Lage voll, « Kette der Stunde » : plus de `padding: 0px` en ligne ; la classe `.v2l-kette` porte le même reset.

## Valeurs par défaut posées
- Seuil : 2.75rem (44 CSS-px, WCAG 2.5.5) ; téléphone = `(max-width:37.5em),(pointer:coarse)` (même seuil que C2-ZUGANG F12).

## Gelistet (nicht korrigiert : zone du compte 1, §3 du PROMPT-COMPTE-2) — BESOIN COMPTE 1
- `src/modules/v2/ansicht/warum/DossierWarum.jsx:18` — `LISTE = { listStyle: "none", paddingLeft: 0, margin: 0 }` en style
  en ligne → « padding-left: 0px » (px en ligne) sur `ol[data-warum-kette]` : passer le reset dans WARUM_CSS.
- Planspiel (`src/modules/planspiel1215/host/**`) : pupitre, Einstellen (Probe) et intérieurs — voir le rapport
  `docs/plan-1217/compte2/notes/C2-ZUGANG-C1.md` (intérieurs : pi-pfad 0px en ligne ; Einstellen : contraste 2.64:1, 0px en ligne ; « × » 2.25rem).

## Ce que la clé ne fait PAS
- Aucun texte, aucune donnée, aucune couleur changés ; rien au bureau. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-aus-1219.test.jsx`
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js`
- `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-planspiel-1219-chromium.test.js` (liste seulement)
