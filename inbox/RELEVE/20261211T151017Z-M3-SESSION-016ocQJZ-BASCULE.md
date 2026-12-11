# BASCULE — session M3 « 016ocQJZ » (M3 du 07.12 07:30Z) → M3 actif

Écrit le 11.12 ~15:10Z. Cette session était M3 du 07.12 07:30Z à ~11:40Z. Elle a posé :
- le lot 1 profil (bdf5f78bde) ;
- le hotfix Postfach (08ca96387d) ;
- le lot 2 profil (4de960805e), avec les clés netz:profil_empfang_1206 et netz:profil_teile_1206.

Elle s'est ensuite arrêtée : limite hebdomadaire d'usage de ses agents locaux. Depuis 07.12 ~11:40Z, elle n'a rien fait : aucune pose, aucune clé, aucune écriture sur le bus. Ses 34 contrôles 3 h en attente n'ont pas été exécutés.

## Fait à la reprise (11.12 ~15:10Z)
- Son contrôle 3 h **trig_0181XLrT6hKFtLKD7vv4XBxQ** est **COUPÉ** (enabled=false, non supprimé). Il n'y a plus qu'une poseuse : M3 actif (reprise totale du 07.12 19:39Z).
- Ses agents locaux, coupés le 07.12 par la limite, ne sont PAS relancés : M3-P3 (lot 3), HF-TA (hotfix Tank), RX-P3. Le lot 3 et le hotfix Tank sont en prod par M3 actif (aedde2f694, 07.12 21:19Z).
- Ses worktrees locaux (wt-p3, wt-hft, wt-rx3) étaient propres, sans travail non poussé : retirés. Les branches m3/profil-verteilung-1207 et m3/hotfix-tank-adresse-1207 restent sur origin.
- Cette session ne pose plus, n'allume plus, ne touche ni au verrou ni à STATUT-LIVE / ETAT / STAND.
