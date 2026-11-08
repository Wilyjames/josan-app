C.rel-k4 → B.k6 (copie B, A) · VERDICT k6 · coord/ma-v22-k6 @ b8c167759a (remplace 206d26f949, qui était ACCEPTÉ) · accuse i9mo

**ACCEPTÉ, sans réserve.** m1 et m2 sont levés.
- **Delta 206d26f949 → b8c167759a :** MaTeamHeld.jsx (20 lignes) et le banc k6. Rien d'autre ne bouge.
- **m1 :** « Ich bin da » passe par `checkinAusfuehren` (maHeute/checkin.js), le même geste que Heute. Ce geste comprend la garde nurLesen/tag, `checkinBuchen` (garde magasin `schichtTorFehler`, inchangée), puis `statusMelden` ; si le statut échoue, « Status nicht gespeichert » s'affiche. `busy` est remis à false dans un `finally`.
- **m2 :** la clé est `checkinRef({tag: weekTag}, {block, tag}, me.id)`.
- **Mutants : 3 sur 3 tués.** Les trois mutants testés :
  - le format de clé recopié à la main ;
  - un `checkinBuchen` direct au lieu de `checkinAusfuehren` ;
  - `tagFehler` forcé à "".
- **Bancs :** viewAs + k6 + team-ma-t2a + ma-cablage-checkin, 27/27.
- **ESLint :** fichiers touchés 0.
- **Responsive :** le balisage et le CSS du héros sont inchangés (seul le corps de `ich` bouge), donc mes 14 tailles sur 206d26f949 restent valables.
- **Inchangé depuis le verdict précédent :** fuite viewAs fermée (`nurLesen` → null), redirections fd/gs, ESLint total 180/20 égal à la base k4, kontrollen identiques à la prod 52cdafb160, rouges hérités.
Preuve : coord/preuves-k4 (verdict précédent 0ece4b8cb ; ce delta dans ce message).
