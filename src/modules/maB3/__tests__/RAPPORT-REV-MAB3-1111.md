# REVUE 27 · maB3 (src/modules/maB3) — rapport

Branche `a/rev-mab3-1111` (base `claude/coord-trains-27-28-pamhni`). Audit fusionné et relu : `a/mod-mab3-1111` @ `0bbc800633`.

## (a) Corrections de la revue
| id | grav. | fichier:ligne | entrée → obtenu → attendu | commit |
|---|---|---|---|---|
| R1 | mineure | TankMa.jsx:32 (kmText) | kmBerechnet 0.1+0.2 → « ≈ 0,30000000000000004 km » → « ≈ 0,3 km » (1 décimale, de-DE) | d90ef504a2 + 3e fusion |
| R2 | mineure | TankMa.jsx:30, TankBlattDetail.jsx:28, TankBlattKonto.jsx:9, MaterialBlattBs.jsx:3 | appareil hors Berlin, horodatage 00:30 Berlin → « 10.11. » → « 11.11. » (timeZone Europe/Berlin) | idem |
| R3 | moyenne | blattHilfe.js (Échap, n° 13 de l'audit) | aperçu d'un Beleg ouvert sur la feuille Detail + Échap → toute la feuille se ferme (DateiVorschau n'appelle pas preventDefault) → seul l'aperçu se ferme | rev-mab3 4 |
| R4 | majeure | TankBlattBeleg.jsx:158,160 (reste P003-F2) | « 25 » → « 🚗 » → sortie du champ : le champ réaffiche « 25,00 » mais « Beleg senden » reste bloqué pour toujours → se rouvre, 25 part (banc Chromium) | 4f85083d0a |
| R5 | mineure | TankMa.jsx:60 (n° 16 ; depuis rev-mab3 11, la correction vit dans tankHeld.zurAnfrageScrollen de Correctifs G3, TankMa revient à l'appel simple) | lecture seule, « Senden » / « Belege offen » → aucune carte atteinte (ancre de l'ancien écran) → défile jusqu'à la carte #tk-liste | 2b31b3d96f, 8e commit |
| R6 | mineure | MaterialBlattUebergabe.jsx:39,57 | Übergabe avec photo, échec réseau puis nouvel essai → photo réenregistrée sous un 2e id (orphelin) → même id | 330c3eb844 |
| R8 | DÉCISION tranchée (n° 12) | TankBlattBeleg.jsx:43,85,160,161,178 | premier Beleg à 0 € → parti sans un mot → 1er tap : « Wirklich 0 € ? Der ganze Betrag wird deinem Konto belastet. », 2e tap (« Ja, 0 € senden ») envoie ; changer le Betrag retire la question ; Nachreichen inchangé | commit TRANCHÉ n° 12 |
| R9 | mineure (P004-06, routé) | MaterialMa.jsx:50-62 | 0,3 m chez le MA dont 0,2 m en dépôt sans réponse → « 0.09999999999999998 m » (copie locale de la règle, sans arrondi) → « 0.1 m » via `meinMaterialOhneUnterwegs` (material/logic.js, fusion de `a/corr-g3-divers-1111` @17aab2113b, commit de fusion 76e48c4f69) | rev-mab3 11 |
| R7 | mineure | __tests__/audit-1011-m4/m9, rev-mab3-1111-anzeige | eslint no-undef (__dirname, process) | rev-mab3 2 (gardé la version de l'audit à la fusion) |
Doublons avec l'audit (versions de l'audit gardées à la fusion) : fenêtre du Verlauf au changement d'heure, Entrée/Espace sur les role=button, Échap de la feuille.

## (b) Verdict sur les commits de l'audit
- dd98d2394c (Verlauf 7 jours civils) : BON.
- 11891e3492 (chantier avec espace) : BON (meinMaterial normalise `clean(baustelle) || "—"`).
- 6c5bad7306 (unité, Invalid Date, « Zuletzt entschieden » vide) : BON ; complété par R2 (fuseau).
- 522a9c23fc (Teilannahme « 2,0 ») : BON.
- 874a8d7c5a (Entrée/Espace) : BON.
- f4ea3dc2ed / 1f049a0078 (zone 44 px du lien Konto) : BON.
- aa42a7ea91 (en-tête mitKopf réel, Rückgabe doppelt) : BON (mitKopf n'est monté nulle part en prod ; la règle par rueckgabeId suit repository.js:1926/2078 ; données sans quelle hors de la fenêtre de 7 jours).
- 9a5d5db07e (« Beleg senden » seulement si un Beleg est ouvert, chevrons du Konto) : BON.
- 9ea1006b01 (Échap, focus, nom de la feuille) : CORRIGÉ par rev-mab3 4 (R3) — le banc supposait que la Datei-Vorschau marque Échap comme traité ; c'est faux.
- 76952ffa9e (bancs sans __dirname) : BON.
- 731860398d (notes) : BON ; le n° 16 était dans le périmètre → CORRIGÉ (R5).
- da79e235e1 (P003-F2) : CORRIGÉ par rev-mab3 5 (R4) — bloqué à vie après le blur.
- fb3c00e667 (P004-03/04/05/06/08) : BON (MaterialScan, openEinheit et `bs.<jeton>` existent dans les appelants ; popstate de l'App relit la même adresse → sans effet).
- 0bbc800633 (note) : BON.

## (c) Hors périmètre (à router)
Repris de l'audit, vérifiés : n° 15 `src/modules/material/logic.js` (meinMaterial sans `einheit`) ; P004-03 et P004-06 restes dans `src/modules/material/components/MaterialMaBereich.jsx:455-456` et `:100` (détail : src/__tests__/mod-mab3-1111/HORS-PERIMETRE.md). Le n° 16 (tankHeld.zurAnfrageScrollen) n'a plus d'effet sur maB3 (R5) ; la fonction garde son ancre morte pour d'autres appelants éventuels.

## (d) Bancs
`npx vitest run src/modules/maB3 src/__tests__/mod-mab3-1111 <15 bancs extérieurs qui lisent maB3> --maxWorkers=4` → 98 fichiers (dont src/__tests__/corr-g3-divers-1111), 413 tests, EXIT=0 (bancs Chromium joués, aucun « banc muet »). `npx eslint src/modules/maB3` → 0. Contrôle visuel 360 px (vite dev, monde palette, Tank et Material) : scrollWidth 360, aucune erreur de page.
Invariants : `git diff --numstat` App.jsx / styles.js / roles.js = vide (22520 / 21440 / 1901). Aucune migration. Hors `src/modules/maB3/` : seulement les fichiers apportés par les fusions demandées (audit `a/mod-mab3-1111`, Correctifs G3 `a/corr-g3-divers-1111`). Banc réécrit aussi strict : material-verlauf-fenster (épinglait l'ancien appel `meinMaterial`).

## (f) Décisions
n° 12 tranché par le coordinateur (délégation de le propriétaire, 11.11) et appliqué (R8). Décisions material notées : n° 9 (migrations material P004-01/02 en staging dès leur train, numéros au coordinateur) ; n° 34 (Mietmaterial : aucun montant à un profil de plus) — maB3 n'y touche pas. Plus rien en attente dans le périmètre.
