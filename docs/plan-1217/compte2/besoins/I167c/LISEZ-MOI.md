# I167c (compte 2, 19.12.2026) — R45, R58 sur la tête reprise/pose-1218-n-essai, echte_daten + sans_kopie AN

## R45 · Motifs 22–02 et 00–06, fractionnable puis indivisible — concept couvert par le repli (aucun correctif)
Les juges réels (anschluss/gesamtEcht.js, lesen.js) rendent un verdict par Schicht ENTIÈRE ; `teilbar` ne fait que traverser
(gesamtEcht.js:83, lesen.js:126) ; aucune source ne porte une cause sur une PARTIE de Schicht (22–02 Unterkunft, 00–06 Material).
La règle elle-même (l0/regeln.js stundenEinmal, dossier/segmente.js) est tenue par l0/__tests__/sechs-versuche.test.js:177 et
dossier/__tests__/segmente.test.js:64 ; sur vraies données, src/__tests__/c2-echt-r-serie-1219/echt-repli-kopie-1219.test.jsx
(déjà dans la tête) prouve « nicht gemessen », jamais la Kopie. Statut : **GETESTET-PRÊT (repli prouvé, source absente)**.

## R58 · Covoiturage du lendemain, conducteur changé — défaut c2 corrigé sous clé AUS + un patch C1
I161d disait « ni l'heure ni le déclencheur ne sont enregistrés ». Mesuré : l'HEURE de la dernière analyse EST enregistrée
(`state:fahrgemeinschaft_vorschlaege.staende[jour|baustelle]`, fahrgemeinschaft/repository.js vorschlagWert, U8 31.10.2026) ;
seul le déclencheur ne l'est pas. Le conducteur actuel du véhicule est lisible (fuhrpark.zuordnungen, déjà dans appStand).
`fix:v2_fahrer_echt_1219` (I160e) traite R09 (permis, véhicule gardé) : ce n'est pas le lecteur de R58 (il ne lit pas les propositions).
- c2 (branche) : `src/modules/v2/ansicht/fahrgemeinschaft/fgEcht.js` sous `concept:v2_fg_echt_1219` (AUS), fiche, ligne plan.js, banc.
- C1 (zone anschluss) : `r58-fg/01-fg-vorschlaege-appstand.patch` — zusatz.js lit `state:fahrgemeinschaft_vorschlaege`
  SEULEMENT si la clé est AN et dépose `fgVorschlaege` ; appStand.js l'ajoute à TEIL_FELDER. Clé AUS : aucune lecture de plus,
  champ absent. `git apply --check` OK sur 7f29601cca. Banc du patch : `r58-fg/02-patch-probe.test.js.txt` (posé à la main
  sous src/__tests__/…, 1/1 sous wache, puis retiré).

## Défaut c2 trouvé en mesurant R45 (corrigé, bancs seulement)
`src/__tests__/c2-sans-kopie-1219/schluessel.js` (I159) parcourait src/ et LISAIT `src/components/LohnAusgleichHinweis.jsx` :
son filtre `LOHN` (comme `PAIE_NAME`) est sensible à la casse et rate `Lohn*`. Le surveillant le prouve
(« garde de paie : lecture refusée (LohnAusgleichHinweis.jsx) », pile `schluessel.js:31`). Correctif : `PAIE_NAME` testé avant
lecture + `/lohn/i` sur le nom. Aucun fichier de l'app touché. Relais sous surveillant : `src/__tests__/c2-seul-vsk-r45-r58-1219/
r45-repli-wache.test.jsx` (rejoue echt-repli-kopie-1219 tel quel, avec les vi.mock de BUEHNE-KERN.md + `LohnAusgleichHinweis.jsx`).
BESOIN C1 : `PAIE_NAME` (docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:18) est lui aussi sensible à la casse (rate `*Lohn*`).

## I167d — R58 à l'écran + patch d'hôte (pour C1)
- c2 (branche) : `src/modules/v2/ansicht/fahrgemeinschaft/FgEcht.jsx` (modèle TauschEcht, 0 CSS : V2Stil ; AUS ou profil sans
  droit → rien rendu) ; banc Chromium `src/__tests__/c2-seul-vsk-r45-r58-1219/r58-fg-echt-chromium.test.js` (porte A61,
  paquet sans paie : greffon paieHorsScene d'I164d, copié à l'octet sous src/__tests__/c2-paquet-1219/, bouchons nommés).
- C1 : `r58-fg/03-hote-fgecht.patch` (le nom 02 est pris par la sonde) — FahrgemeinschaftBereich.jsx +2 lignes : import de
  FgEcht et fgEchtLesen, et `{seg === "vorschlaege" && <FgEcht r={fgEchtLesen({ profil: drole })} />}` au-dessus de
  FgVorschlaege. Clé AUS : fgEchtLesen rend `{ aus: true }` sans rien lire, FgEcht rend null → DOM identique à l'octet.
  À poser APRÈS 01 (sans 01, le bloc dit « Fahrgemeinschaft: nicht gelesen »). Ce fichier hôte importe src/lib/woche.js :
  le banc ne le monte pas (il monte FgEcht seul) ; C1 vérifie l'hôte avec ses propres bancs (règles d'architecture
  modules/ → v2/ansicht comprises).

## I167e — l'hôte (patch 03) et l'architecture : AUTORISÉ, pas de patch 04
- §1b (ARCHITEKTUR-16, banc architektur-16-1-2) ne règle que l'INTÉRIEUR de V2 (kern, moteurs, ansicht/anschluss) ; il ne dit
  rien d'une arête app → v2/ansicht. Précédent sur la tête : material/components/FallEinheiten.jsx et
  unterkunft/components/FallNacht.jsx importent déjà v2/ansicht/mz/fallOrt.js ; tagesbericht, zwillingRegler, ma-design aussi.
- Banc `src/__tests__/c2-seul-vsk-r45-r58-1219/r58-hote-architektur.test.js` (parcours d'imports, PAIE_NAME + /lohn/i AVANT
  lecture) : depuis FgEcht.jsx et fgEcht.js on n'atteint NI l'hôte NI src/modules/fahrgemeinschaft/ → la nouvelle arête ne
  ferme aucun cycle ; aucun écran hors v2, aucune paie ; l'hôte patché n'importe de v2 que ces deux fichiers.
- Worktree jetable, patchs 01 + 03 posés, sous surveillant, UTC et Berlin : r58-hote-architektur 5/5 ; vertraege-16-3 15/15 ;
  architektur-16-1-2 96/97 — le rouge (règle 5, `gedaechtnis` n'a plus l'arête → propagation) est AUSSI rouge sur la tête
  f6a860c6f8 sans aucun patch : préexistant, sans lien avec l'hôte (BESOIN C1 : retirer "propagation" de gedaechtnis dans le
  banc et au §1b.5 — l'arête venait de gedaechtnis/lesen/rechnungenEcht.js, déplacé en ansicht/rechnungen/ par I161e).
- `src/__tests__/architektur.befehle.test.js` : lève sous le surveillant (lohnKontoProfile.js, puis lohn.js avec la recette
  BUEHNE-KERN) → **NON PROUVÉ** (non relancé sans surveillant).
