# C2-ROUGES-ESSAI-2 (lot I86) — les rouges c2 d'ESSAI-N-PLUS 2

19.12.2026 · branche `reprise/c2-rouges-essai-2-1219`, depuis `reprise/c2-essai-n-plus-2-1219` @ 617eacbd16.
Liste de départ : `docs/plan-1217/compte2/ESSAI-N-PLUS.md`, « Rouges : essai 1 (18) → essai 2 (21) », lignes 9 à 12.
Aucune zone interdite touchée, donc aucun patch ni BESOIN. Paie : aucun fichier ouvert (le correctif d'einmal-1219 supprime
justement une lecture de fichiers lohn* par un banc). init_logic : déjà confié au compte 1, non traité ici.

## Rouge → vert (chaque banc seul, `--maxWorkers=1`, TZ=UTC et TZ=Europe/Berlin, mêmes comptes)

| Banc | 617eacbd16 | Après | Cause | Défaut c2 ou banc ? |
|---|---|---|---|---|
| `kanal/__tests__/einmal-1219` | 11/12 (73 fichiers « lohn » atteints) | **12/12** | **Défaut c2, dans le banc.** C2-PAIE-JSX (20c064e1ea) a rendu `kern/__tests__/reinheit.js` à la base et a déplacé `halt`/`jsx` dans le voisin `_reinheitJsx.js`. einmal-1219 (C2-EINMAL-PUR, fc5adecbc5) passait encore `{ halt, jsx }` à `reinheit`, qui les ignorait : il suivait les maillons coupés et **ouvrait** les 73 fichiers lohn* atteints. Rouge aussi sur integ seule, comme dit au bus. | Corrigé : `_reinheitJsx.js` + `erreichbar(einstieg, { halt })` (coupe, n'ouvre jamais la paie, `NIE_OEFFNEN`), utilisé par einmal-1219. Contre-épreuve : sans coupe, `erreichbar` voit bien la paie (par son chemin). |
| `ansicht/haus/__tests__/ziel-haus-1219` | 11/12 (`ziel/voreinstellung.js` appelle `zielSuche(` en direct) | **12/12** | **Vrai écart, petit.** `zielSucheEingestellt` (C2-EINSTELLEN-A 3385d89e21, remis par le compte 1 dans la pose n) ne recevait pas la recherche. Les autres moteurs de `ziel/` la reçoivent (`suche`, hausSchalter.js), si bien que sous `concept:v2_ziel_haus_1219` un écran qui l'appellerait aurait oublié la règle de repos de la maison (8.1). Personne ne l'importe aujourd'hui. | Corrigé dans `ziel/voreinstellung.js` : 4e argument `suche = zielSuche`. Sans lui, la sortie est identique. Banc `ziel/__tests__/voreinstellung-suche-1219` (3/3) : ① même sortie, ② la recherche reçue est appelée une fois avec le mandat complété, ③ zielSucheHaus pose la règle de 11 Std. `voreinstellung-1219` reste à 9/9. |
| `architektur/__tests__/architektur-16-1-2` | 96/97 (3 arêtes nouvelles) | **97/97** | **Base du banc trop vieille, pas de défaut.** `ausfuehrung/voreinstellung.js` et `dossier/voreinstellung.js` (C2-EINSTELLEN-B, entrés par la pose n) lisent des **constantes** : `autonomie/zulaessigkeit.js` (STANDARD_STUFE, EINSPRUCH_STUNDEN) et `zeit/zeitachse.js` (HORIZONTE). Aucune règle du §1b n'est enfreinte : `autonomie` ne dépend de rien, `zeit` va vers kern et l0, il n'y a pas de cycle, ni écran ni `ausfuehrung/` importé. | Mis à jour par le moyen prévu du banc (« eine neue Kante lässt die Bank rot werden, bis diese Zeile nachgeführt ist ») : `docs/v2-1216/architektur/ARCHITEKTUR-16.md` §1b n° 5 (ausfuehrung → dossier, autonomie ; dossier → kern, autonomie, zeit, avec les fichiers sources) et la table attendue du banc. |
| `ansicht/__tests__/c2-recette-an-1219-chromium` | « no tests » (le chargement lève : `m` null) | **chargé ; 2/2 verts c2** · 21 hôtes rouges **init_logic** (compte 1) | **Le banc avait tort, la fiche est juste.** `docs/schalter/fix-ereignis-frist-vorwaerts-1219.md` décrit la clé `fix:ereignis_frist_vorwaerts_1219` (C2-PATCHS-SQL 07, F44), nommée selon la règle des fiches (`<préfixe>-<reste>`). Le banc n'acceptait que `concept-` et `zwilling-`. | Corrigé dans le banc : préfixe générique `^([a-z]+)-(.+)$`, et un nom illisible lève avec le nom du fichier ; la règle de forme des clés accepte `fix:`. Les 21 hôtes restants échouent tous sur une seule erreur, `pageerror : init_logic$17 is not a function` (`window.__zeigen` jamais posé), soit le rouge init_logic du compte 1. |

## Contrôles

- `keine-paie` 367/367 et `keine-paie-jsx-1219` 63 verts + 17 expected fail (inchangé), en UTC et à Berlin.
- `paie-garde-graphe-1219` 4/5 : même rouge qu'avant (`vitesse-1218/week-einsaetze-gemerkt.test.js → woche.js`), sans lien avec ce lot.
- Manifeste et index des fiches : `--pruefen` à 0 (aucune clé ni fiche nouvelle).
- Build factice (6 `VITE_SUPABASE_*` à faux) : OK, aucun hôte réel dans `dist/`.
