# I166e · aufenthalt — H2 / R07 : la limite d'un séjour plus long que la semaine lue (PATCH C1, zone v2/anschluss)

Compte 2, 19.12.2026. Base : `origin/reprise/pose-1218-n-essai` @ ed033a29a9.
Cause (I160d, `audit/R33-ECHT.md` l.29 et l.39-41) : `gesamtEcht.js weltAusLesung` juge un lit par Schicht (`naechte = [jour]`) sur la
seule semaine lue ; un séjour de 90 nuits n'est jugé que sur 7 et **rien ne le dit**. Concept R07 : « Sinon limite visible, aucun prix
présenté comme complet ». `v2/anschluss` est une zone interdite au compte 2 → patch ici.

## Ce qui est déjà sur la branche c2 (reprise/c2-besoins-i166e-1219)
- `src/modules/v2/ressourcen/aufenthalt1219/aufenthaltGrenze.js` — règle PURE (aucune horloge, aucun prix, aucun nom/ville) ;
- `src/modules/v2/ressourcen/aufenthalt1219/schalter.js` — clé **`fix:v2_aufenthalt_grenze_1219`**, AUS, lecteur strict `schalterAn(…) === true` ;
- fiche `docs/schalter/fix-v2-aufenthalt-grenze-1219.md` ; `c2-cles-2bis` 72 → 73 ; `fichenIndex.json` par son script ;
- banc pur `ressourcen/aufenthalt1219/__tests__/aufenthalt-grenze-1219.test.js` (8/8 UTC + Berlin).
Sans le patch, personne n'importe `aufenthalt1219` : l'app est identique à l'octet.

## À poser par C1, dans l'ordre
1. `git apply docs/plan-1217/compte2/besoins/I166e/aufenthalt/01-gesamtEcht-aufenthalt-grenze.patch`
   - `gesamtEcht.js` : option `aufenthalt` de `weltAusLesung` ; si présente et le lit jugé, `pruef.bett.grenze` ; `pruefText` ajoute la phrase ;
   - `echt.js` : passe `{ von, bis }` de la semaine lue SEULEMENT si la clé est « an » ; la clé entre dans `laufSchluessel` (cache) ;
     `nichtGeprueftText` ajoute « Unterkunft: Aufenthalt über die gelesene Woche hinaus in N von M Schichten (nur diese Woche geprüft, kein Preis berechnet) ».
   - +3 lignes nettes (gesamtEcht +1, echt +1, une ligne d'import allongée) ; 0 CSS ; 0 lookbehind ; aucune migration.
2. `git apply docs/plan-1217/compte2/besoins/I166e/aufenthalt/banc/01-aufenthalt-pfad-1219.patch` (banc du chemin réel).
3. Allumer `fix:v2_aufenthalt_grenze_1219` si C1 valide (Empfehlung: an).

## Preuve (arbre jetable `git worktree` sur ed033a29a9 + branche c2 + patch 01 + banc 01)
- `aufenthalt-pfad-1219` 4/4 UTC, 4/4 Europe/Berlin :
  - AUS (clé absente, « aus », « ja ») : empreinte `bd78ee2c841cf265` = celle mesurée sur la tête SANS patch (pruef + gruende + écran EchtWochenplan) ;
  - AN : 5 Schichten d'Ost → `pruef.bett = { geprueft: true, grenze }`, dernier Grund « … Aufenthalt über die gelesene Woche hinaus —
    90 Personennächte erfasst, 7 in der gelesenen Woche 14.12.2026–20.12.2026 geprüft, 83 nicht geprüft. Kein Preis berechnet. »,
    écran : ligne résumé visible ; 0 data-v2-kopie ; ni €, ni nom, ni maison, ni « miete » ;
  - contre-épreuve : la tête sans patch → 2 rouges (AN, contre-épreuve) ; AUS reste vert (même empreinte).
  - **Sous surveillant** (`scripts/paie-garde.wache.mjs` de 323b38a40c, PAIE_GARDE_MODUS=laden) : 4/4 UTC, 4/4 Berlin, « [wache] 402 lectures,
    0 paie ; 0 fichier de paie chargé ». Le banc n'importe PAS `anschluss/__tests__/_rechte.js` (qui atteint lohnKontoProfile.js et LÈVE
    sous surveillant) mais la copie sans paie `ressourcen/aufenthalt1219/__tests__/_rechteLokal1219.js` (I160h, à l'octet sauf les chemins).
- Régression avec le patch, SOUS SURVEILLANT : 19 bancs verts (251 tests) UTC et Berlin ; 24 NON PROUVÉ (la garde lève, cause
  hors patch : _rechte.js → lohnKontoProfile.js, woche.js, lecture directe de LohnAusgleichHinweis.jsx). Détail et déclaration
  d'incident : `audit/BESOINS-SANS-PATCH.md`.

## Ce que le patch NE fait PAS (reste BESOIN C1)
- R07 / R60 : aucun prix de lit, aucun plafond, aucune annulation (le loyer peut être retenu sur la paie : `unterkunft:miete_anteilig`).
- Le calcul des nuits hors de la semaine lue (lire plusieurs semaines) : la limite est DITE, pas levée.

## Rückweg
Clé à « aus » → identique à l'octet (empreinte ci-dessus). Retirer le patch : `git apply -R` des deux fichiers (ou revert du commit de pose).
