# I107 — les 5 écrans c2 (.jsx) qui atteignaient la paie : chaînes exactes et correctif (19.12.2026)

Relevé : traceur de la pose n `src/modules/v2/__tests__/_paieSpur.js` (A61 : il s'arrête au NOM d'un fichier de paie, il n'en
ouvre aucun ; woche.js et lohnEntscheide1111.js n'ont pas été ouverts). Arbre : essai 3 (`reprise/c2-essai-n-plus-3-1219`
@5314efe237) + les fichiers d'A61 pris sur la pose n 5b7489ad20 (QuellenBand.jsx, V2Krise.jsx, src/supabase.js,
src/lib/v2Zufuhr.js, kern/appTor.js, kern/appFaul.js, FaulerBildschirm.jsx).

| écran | chaîne dans l'essai 3 (sans A61) | avec A61 (pose n) | côté c2 |
|---|---|---|---|
| `ansicht/fristen/V2Fristen.jsx` | V2Fristen → ansicht/Teile.jsx → anschluss/QuellenBand.jsx → fahrgemeinschaft/logic.js → lib/woche.js | aucune paie | rien à faire (A61 a coupé QuellenBand) |
| `ansicht/inverse/InverseEcht.jsx` | InverseEcht → anschluss/QuellenBand.jsx → fahrgemeinschaft/logic.js → lib/woche.js | aucune paie | rien à faire |
| `ansicht/pilotbranche/PilotBranche.jsx` | PilotBranche → anschluss/QuellenBand.jsx → fahrgemeinschaft/logic.js → lib/woche.js | aucune paie | rien à faire |
| `ansicht/fristen/fristenHost.jsx` | fristenHost → (QuellenBand par V2Fristen) | fristenHost → components/FaulerBildschirm.jsx → lib/fehlerKlartext.js → lib/rechteKatalog.js → lib/roles.js → lib/lohnKontoProfile.js | **import direct d'un module non paie** : `kern/appFaul.js` (le chargeur par la porte A61) |
| `ansicht/zwilling/ReelModi.jsx` | ReelModi → src/supabase.js → data/backendFlag.js → lib/lohnEntscheide1111.js | idem | **import direct d'un module non paie** : `kern/appTor.js` (`appSupabase()`, client déposé par src/supabase.js) |

Correctif (1 commit, branche `reprise/c2-seul-paie-porte-1219`, posé sur BANCS-UNIQUES d6e8e83f61 car les 5 écrans ne sont pas
encore sur la pose n ; il se cherry-pick tel quel une fois les lots c2 sur la pose n, qui porte A61) :
- `fristenHost.jsx` : ligne d'import remplacée par `import { appFaul as faul } from "../../kern/appFaul.js"` (même `faul(lade, opts)`,
  même composant au premier rendu ; aucune ligne ajoutée).
- `ReelModi.jsx` : `appSupabase` ajouté sur la ligne d'import de `sicht.js` ; dans `rpcLesen`, `await import("…/supabase.js")` →
  `appSupabase()` ; porte vide → erreur « nicht gelesen » (comme un échec de chargement). La garde 403 reste AVANT.
- banc `zwilling-403-c2-1219` : le harnais remplace aussi `appSupabase()` par le faux client ; « garde avant le chargement » lit
  l'un OU l'autre, et exige qu'il y en ait un seul (aucune assertion retirée).
Vérifié dans l'arbre essai 3 + A61 : les 5 écrans → aucune paie ; zwilling-403-c2 8/8, zwilling-reel 24/24, zwilling-graphe 17/17,
relecture-delta-n 8/8, relecture-graphe 4/4 (UTC et Europe/Berlin). Aucun patch besoins nécessaire pour le compte 1.
Sans A61 (branche seule), `kern/appTor.js` / `kern/appFaul.js` n'existent pas : ce commit se pose APRÈS la pose n, jamais avant.
