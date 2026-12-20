# C2-BANCS-UNIQUES (I90) — 19.12.2026 · une seule version par banc recalé

Branche `reprise/c2-bancs-uniques-1219`, depuis **B** = `reprise/c2-sens-essai-n-1219` @16a26fc6fb (C2-DEFAUTS-ESSAI-N, I72).
**A** = `reprise/c2-codiert-getestet-1219` @51d65fb3bb (C2-CODIERT-GETESTET, I77).
Méthode : A ne pouvait pas être fusionné tel quel. Il repose sur la pose n e1a1bffb40, que B n'a pas (B : pose n d740a110be) : la fusion
tirait toute la fin de la pose n (13 conflits, dont ETAT-CIBLE, REGISTRE-LIVRAISON, c2-403, zugangc1, fichenIndex). On a donc
**cherry-pické les 5 commits propres d'A** (e7db294a26, 9fe5eff595, ffee2c20de, 5d18f3889c, 51d65fb3bb) ; aux conflits, version B,
puis les gardes d'A rajoutées à la main.

| banc | version A (I77) | version B (I72) | retenue | pourquoi |
|---|---|---|---|---|
| `v2/vergleich/__tests__/vergleich-r11-1219` | `__tests__` exclus ; aucun importeur de l'app (`[]`) ; motif + import nu et dynamique | `__tests__` exclus ; importeur EXACT nommé (`PilotBranche.jsx`, branché par F36) ; appel `vergleichEcht(lauf, echteVerdikte)` | **B + motif d'A** | B nomme l'importeur réel de son arbre (plus strict que « aucun ») ; le motif d'A attrape l'import nu/dynamique (mutation `vgl-app-importe` verte avec le motif d'hier) |
| `v2/pilot/__tests__/pilot-173-174` ② | texte : ligne `T(…)` unique, frist, clé | structure : `SIGNALE.filter(typ)` = 1, nom, profils, canal, ablauf, moment, frist, clé, `vorher` absent ; phase pilot `von: 10` | **B** | même preuve, plus de champs, par l'objet et non le texte |
| `v2/ansicht/karte/__tests__/liste-karte-1219` | hôte « sans nos 4 compléments » (chaînes écrites) + garde « aucune trace, autant de lignes, 4 lignes » | hôte « sans nos compléments » TIRÉS DU DIFF du lot (cb5839e187) + chaque autre commit sur l'hôte doit être un lot accepté | **B + garde d'A** | B prouve aussi l'origine des écarts (lots acceptés) ; la garde d'A ajoute « aucune trace » |
| `v2/ansicht/tafel/__tests__/tafel-1219` | hôte sans nos 2 morceaux : aucune trace, autant de lignes, 2 lignes | aucune ligne ajoutée depuis la base (tous lots), retrait exact des 2 morceaux, `tafelDazu` ×2 | **B + « aucune trace » d'A** | B garde le nombre de lignes de la base, plus strict ; A ajoute « aucune trace » |
| `v2/ansicht/__tests__/montages-c2-1219` | — (non touché) | essai : le montage 7c62bc90a8 garde sa règle ; chaque autre commit accepté ; les portes « toujours là » | **B renforcé** | mutation `montages-stamm-retire` (appel retiré) VERTE en B, parce que le mot restait dans l'import. Corrigé : chaque appel posé (`w(`) est encore appelé |
| `v2/ansicht/maoptionen/__tests__/ma-optionen-1219` | hôte sans nos 2 compléments ; MaHeute/App sans trace | — (non touché) | **A** | seule version |

## Vérifications (arbre de cette branche)
- Chaque banc seul, `--maxWorkers=1`, UTC ET Europe/Berlin, grep `failed|skipped|:: *$` vide : vergleich-r11 10/10, liste-karte 10/10,
  tafel 15/15, ma-optionen 11/11, montages 8/8. **pilot-173-174 : 16/17**. « liste exacte » est rouge : la fiche
  `concept-v2-parallel-1218` n'a pas sa ligne **Profil** (déjà signalé par B en patch compte 1, 8af77792f2) → BESOIN COMPTE 1.
- Mutations : `liste-codiert-getestet-1219.mjs` (assertions d'A) 9/9 ROUGES, `liste-bancs-uniques-1219.mjs` (assertions de B)
  3/3 ROUGES, en UTC et en Berlin. Les mutations pilot sont lues « base rouge » (liste exacte), mais chacune ajoute un échec (2 contre 1).
- `docs/plan-1217/compte2/besoins/registre/tests-c2-*.txt` (venus d'A) ont été mesurés sur e1a1bffb40, pas sur cet arbre.
