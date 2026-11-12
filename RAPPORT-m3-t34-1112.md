# RAPPORT m3/t34-1112 — T34 Tableau de bord métier (Lohn, Verwaltung, LN, Material)

Fenêtre M3.t34-45. Base : prod origin/coord/train-ecrans-5 @bcf6e6d236 (33a). Garde @6dfaaf9adb présente.

## Fait
- Module `src/modules/cockpitMetier/` : `logik.js` (indicateurs = règles existantes de `entscheidungenFuer`, droits
  d'aujourd'hui, compte = pastille du menu, Stichtag ; tâches dues = `meineTodos` + `aufgabenZonen().heute`),
  `CockpitMetier.jsx` (lecture seule, kpis existants), `schalter.js` (`read_from["cockpit:metier"]`, AUS).
- Indicateurs : lohn 6, verwaltung 6, lnb 6, material 5. Lohn : comptes de cas seulement, aucun montant, aucun calcul de paie.
- Fiche `docs/schalter/cockpit-metier.md`. Aucune migration. Aucun fichier de A touché.
- Banc `src/modules/cockpitMetier/__tests__/t34-chiffres-gleich-quellen.test.jsx` : 9/9 vert ; ROUGE sur la base
  (Cannot find module '../logik.js').

## En cours / ouvert chez A
- Branchement App.jsx (2 lignes REMPLACÉES, wc -l 22520 tenu) : FAUTE à A.chef-uniques (patch + banc
  `t34-app-branchement.test.js`, rouge sans le patch). Ligne 225 : import statique après `import LageSchirm …` ;
  ligne 5697 : `<CockpitMetier drole={drole} kontoId={emLow(props.account?.email)||null} welt={menueWelt} onGehZu=…/>`
  après `<LageSchirm …/>`, dans `<div data-anker="lage.tor">`.
- Lecteurs d'App.jsx (838 fichiers + src/modules/diagnose) rejoués AVEC le patch : voir résultat dans le RENDU.

## POINT D'ARRÊT
- Tête : voir `git log -1 origin/m3/t34-1112`. Reprendre par : lire la réponse de A à la FAUTE T34 ; si appliquée,
  merger le train (jamais rebase), rejouer `npx vitest run src/modules/cockpitMetier`, puis RENDU WAGON à A.
- Bancs : t34-chiffres-gleich-quellen 9/9 vert. eslint du module : 0.

## État 08:07Z
- RENDU WAGON à A : 20261112T080653Z-M3_t34-45-A-6k2s ; RENDU final à M3 : 20261112T080655Z-M3_t34-45-M3-hyvy.
- FAUTES App.jsx chez A.chef-uniques : T34 20261112T080638Z-M3_t34-45-A_chef-uniques-aan4, T45 20261112T080650Z-M3_t34-45-A_chef-uniques-onwd.
- Lecteurs App.jsx avec le patch T34 : 855/856 (seul P067-5, rouge aussi sur la base). Build 0.
- PROCHAINE ÉTAPE : attendre le VERDICT de A, puis merger le train (jamais rebase) et poser le banc de branchement.

## Rejeu sous lanceur-piège (demande M3, 08:10Z)
- Lanceur : scripts/profils-1111/lanceur-sur.sh (m2/chef-profils-2-1111), par vitest, env -u des 6 VITE_SUPABASE_*, garde @6dfaaf9adb, patch FAUTE T34 appliqué en local puis retiré, dist supprimé.
- 28 fichiers navigateur parmi les lecteurs d'App.jsx ; 2 exclus car ils posent executablePath (ext11.ma-mobil-390, h2bis-tour7).
- **tentatives sortantes : 0**. Résultat : 27/28 fichiers, 272/273 tests verts ; seul rouge P067-5 (p067-gf-team-browser), rouge aussi sur la base @bcf6e6d236 (bandeau team.push caché, timeout).

## POINT D'ARRÊT (final)
- Ligne rendue. Attendre le VERDICT de A sur la FAUTE T34 (…aan4) ; ensuite merger le train (jamais rebase), poser le banc de branchement (faute-m3/), rejouer, wagon final. Fenêtre à archiver.
