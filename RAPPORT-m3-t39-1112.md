# RAPPORT m3/t39-1112 — T39 Boîte commune par domaine (Postfach pro Profil)

Fenêtre : M3.t39-35 · base prod @bcf6e6d236 (garde 6dfaaf9adb présente).

## Fait
- Module neuf `src/modules/postfachDomaenen/` :
  - `logik.js` (pur) : domaines Kraftstoff, Material, Lohn ; `sichtbareDomaenen(ansichten)` ; forme d'entrée (concept §3.2) ;
    les trois lectures (§3.3) : zu erledigen (überfällig / heute / diese Woche / später), nach Zeitraum (Tag/Woche/Monat/Jahr),
    Abdeckung (Kraftstoff : Tankbelege ; Material : Mietvertrag ; Lohn : pas de couverture, la lecture n'est pas montrée) ;
    source muette (§3.1) : `ok:false`, jamais un zéro.
  - `quellen.js` : adaptateurs purs + lecteurs réels par les portes de lecture d'aujourd'hui
    (`kraftstoffRepository.leitstand`, `materialRepository.uebersicht().miete`, `kraftstoffRepository.lohnabzuege`). Aucune écriture.
  - `DomaenenPostfach.jsx` : l'écran ; chaque entrée renvoie à l'écran qui traite (`zuSchirm`, porte de la recherche).
- Montage : `DatencenterView.jsx` (concept §5 : extensions du Datencenter), 1 ligne d'import + 1 ligne de rendu.
- Droits : un profil voit un domaine SEULEMENT s'il ouvre déjà l'écran du domaine (`ansichtenVon`, matrice comprise) :
  fuel → Kraftstoff, material → Material, lohn → Lohn. Une source d'un domaine invisible n'est jamais lue. Rien de plus.
- Aucune partie serveur nécessaire (lectures existantes) : pas de DEMANDE à A.chef-lib.

## Interrupteur
`read_from["postfach:domaenen"] = "an"` ; AUS par défaut = rien n'est monté, rien n'est lu, l'app d'aujourd'hui.

## Bancs
- `src/modules/postfachDomaenen/__tests__/t39-domaenen-postfach.test.jsx` : rouge sur la base (module absent), 8/8 vert.
- Lecteurs : gate-sweep*, wortlaut-*, v10.loi, hotfix-*, design.klassen-existieren, src/modules/diagnose, src/modules/datencenter,
  bancs qui lisent DatencenterView : 197 fichiers, 1841 tests ; 2 rouges en collectif, verts seuls :
  - v10.loi ③c : le document calculé dérive de src (module neuf) → recompilé par `node scripts/v10/loi/wortlaut-abdeckung.mjs`, commité.
  - hotfix-team-css-1111/h1 (écran Team, navigateur, 95 s) : charge (deux suites en même temps) ; vert seul. Ne touche pas au Team.
- eslint 0 ; npm run build OK puis dist supprimé. Aucune classe CSS neuve.

## Gros fichiers
App.jsx 22520 · styles.js 21440 · roles.js 1901 (non touchés).

## POINT D'ARRÊT
Rendu. Suite possible : Unterkunft, Fuhrpark, Verwaltung, QM (concept §7, un lot chacun), compteur dans le menu (fichiers de A).
