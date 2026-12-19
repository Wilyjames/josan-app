# besoins/I161f — « Mein Zwilling » sous echte_daten AN (compte 2 → compte 1)

Base : `reprise/pose-1218-n-essai` @ a75a845981. Branche : `reprise/c2-seul-i161f-1219` (commits COMPTE2).

## ① BESOIN (5) d'I160d — « mz/modell.js importerait la Kopie » : NON CONFIRMÉ, aucun patch
`mz/modell.js:22` importe `eingabe` et `referenzVerdikte` de la copie, utilisés seulement par `kopieVerdikte()` (l.126-129). Cette fonction
n'est passée qu'en `fiktiv` à `useV2Verdikte` (V2MeinZwilling.jsx:113 ; audit104/HeuteZuerst.jsx:117) ; `datenWahl`
(anschluss/schalter.js:14-23) ne l'appelle que si echte_daten est AUS ; clé AN → la lecture réelle, ou « Echte Daten nicht gelesen »,
jamais la copie. Mesuré :
- SSR (`src/__tests__/c2-i161f-1219/mz-echt-1219.test.jsx`) : relevé réel (appStandMelden(echtStand()) + alsProfil), relevé absent,
  `qualis` manquante, semaine vide → 0 valeur et 0 marque de la copie ; contre-épreuve echte_daten absente ou « aus » → la copie.
- Chromium A61 (`mz-echt-1219-chromium.test.js`, porte remplie par espaces de noms, faul = fonction, écran non vide) : 4/4 en UTC et
  Berlin, aucun réseau, aucune erreur de page.

## ② vollstaendigGelesen — DÉFAUT : 01-mz-rechte-ungelesen.patch (zone mz)
- **Constat** : sous echte_daten AN, quand les DROITS ne sont pas lus (`L.gelesen` faux, anschluss/sicht.js:67), `useV2Verdikte`
  (anschluss/EchtAnsicht.jsx:29) rend `[]` (`L.darf.plan` faux) ; `datenWahl` le prend pour une lecture réelle ; mzModell
  (mz/modell.js:215, `vollstaendigGelesen: !unvollstaendig || alleAufgaben.length > 0`) conclut : en-tête « Keine eigene Aufgabe offen »,
  « Geprüft: 0 Einsätze dieser Woche », sous la bannière « Rechte nicht gelesen ». Un faux « rien à faire ».
- **Correctif** : module c2 `src/modules/v2/ansicht/mzRechte/rechteUngelesen.js`, clé `fix:v2_mz_rechte_ungelesen_1219` AUS + fiche
  (`docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md`) : AN et droits non lus → aucune donnée, motif « Rechte nicht gelesen: keine Aussage
  über eigene Aufgaben. » → « Noch nicht vollständig geprüft ». Le patch le monte dans V2MeinZwilling.jsx : 4 lignes changées, 0 ajoutée
  (import complété l.18, `const L = useLeser()` sur la ligne de `echtAn`, `mitRechten(…, L)` dans le choix, `L` dans ses dépendances).
- **AUS** : `mitRechten` rend son entrée (même objet) → HTML identique, mesuré (banc « AUS = octet » : droits non lus, relevé absent, copie).
- **Bancs** (arbre patché) : mz-echt-1219 en mode `I161F_STRENG=1` 9/9 UTC et Berlin ; les 22 bancs qui citent V2MeinZwilling ou
  `ansicht/mz/` identiques avec et sans patch ; montages `--pruefen` 0 ; zeit 33/33 ; lot6 10/10 ; recette 24/24 ; montages-c2 8/8 ;
  keine-paie-jsx 85 + 4 expected fail (comme sans patch). architektur-16-1-2 : 1 rouge DÉJÀ sur la tête (arête gedaechtnis → propagation,
  corrigée par I161e e810b64385), le même sans patch.
- **Non couvert** : `audit104/HeuteZuerst.jsx:117` suit le même chemin (`useVerdikte` + mzModell) ; non mesuré ici.
- Constat mineur, non corrigé : source obligatoire manquante ET tâches trouvées → l'en-tête dit « 5 eigene Aufgaben offen » (le bloc
  « Noch nicht vollständig geprüft » suit juste en dessous) — `vollstaendigGelesen` vaut vrai dès qu'une tâche existe (règle R26 « jamais
  « rien » quand la lecture est incomplète » : respectée, ce n'est pas « rien »).
