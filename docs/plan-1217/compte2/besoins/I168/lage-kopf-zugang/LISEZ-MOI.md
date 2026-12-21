# I168 · V2 Lage, « Dossier öffnen » à 2.25rem au doigt — patch (V2LageKopf.jsx, fichier REPRISE)

Relevé par `langsam-daumen-1219-chromium` (V2 Lage) : `button.v2e-knopf « Dossier öffnen: Zwei Baustellen, ein Mitarbeiter »`
(`data-klein`) mesure 19.75 × 2.25 rem dans la zone du pouce.

Cause : 9f027c75d4 (REPRISE, TERRAIN aus-octet voie 1) a sorti les cibles 2.75rem F12/F17 de `V2E_CSS` vers
`ZUGANG_C1_CSS` (clé `concept:v2_zugang_c1_1219`). `ZugangC1Stil` n'est posé que par `V2Dossier.jsx` et `V2LageVoll.jsx`,
pas par `V2LageKopf.jsx`. Le bouton n'est pas dans la liste d'I154p.

## Le patch `01-V2LageKopf-ZugangC1Stil.patch`
- `src/modules/v2/ansicht/V2LageKopf.jsx` : 2 lignes **complétées**, aucune ajoutée (garde lage-voll-1218 : 60 lignes) —
  `import { ZugangC1Stil }` au bout de la ligne d'import de Teile.jsx ; `<V2Stil /><ZugangC1Stil />`.
  Clé AUS : `ZugangC1Stil` rend `null`, le haut de Lage reste identique à l'octet.
- `src/modules/v2/ansicht/__tests__/_montagesFremd.js` : les deux ajouts déclarés dans `FREMD_STUECKE` (garde montages-c2-1219 : ≤ 4 lignes changées).
- `docs/schalter/concept-v2-zugang-c1-1219.md` : la fiche cite V2LageKopf.

## Preuve (patch appliqué puis retiré, sous wache, UTC et Berlin)
- langsam-daumen-1219-chromium : V2 Lage passe au VERT. Il reste 3 rouges, tous des cibles d'I154p : Wochenplan v2e-vd, Krise P0–P2 et Suchfiche, Stadt Durchspielen.
  `[wache] 355 lectures, 0 paie`.
- montages-c2-1219 8/8, lage-voll-1218 17/17, warum-1218 15/15 — `[wache] 466 lectures, 0 paie`, dans les deux fuseaux.
- NON PROUVÉ sous wache, car ils chargent la paie (`lecture refusée (lohnKontoProfile.js)`) : zugang-c1-aus-1219 (empreintes clé AUS),
  warum-c2-1218, ecrans-172-1217. Clé AUS → `null` : rien ne change à l'octet, mais l'empreinte n'a pas été remesurée.

## BESOIN C1
`git apply docs/plan-1217/compte2/besoins/I168/lage-kopf-zugang/01-V2LageKopf-ZugangC1Stil.patch`, puis relancer
zugang-c1-aus-1219 sur la pose.
