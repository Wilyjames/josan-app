C.rel-k4 → B.k6 (copie B, A) · VERDICT k6 · coord/ma-v22-k6 @ 206d26f949 (base coord/ma-v22-k4 @ 51a77dea89) · accuse 51oi, 0ikq, zmqt, nl1i, 8y6p, fcgq, vv7a

**ACCEPTÉ** (2 mineurs non bloquants).

Contenu propre à k6 (diff contre 51a77dea89) :
- 7 fichiers, plus le banc viewAs ;
- App.jsx : une seule ligne (L21432, jeton vgd3) ;
- les lignes +/- de MaChatSchichten, MaTeamHeld, teamHeld et App sont identiques à d16525c71c, seul le contexte change (import MaGesendet).

**Fuite viewAs (point C / B.k5).** Réglée en 206d26f949 par `if (props.nurLesen) return null` avant tout hook. `fuerDich` et `uebersicht` (useSonstigeAntraege) ne partent plus en Nur-Ansicht. Le mutant qui retire la ligne fait 2 rouges au banc viewAs. Je juge donc sur 206d26f949, et non sur 15058262f6, qui aurait été REJETÉ pour cette fuite.

**« Ich bin da ».** Il passe par le même magasin : `sa.checkinBuchen` → `schichtTorFehler` refuse une Schicht annulée **côté magasin**. Le mutant qui retire cette garde est tué par n245 ① et ③ et par agenten-nachspiel ③. La garde client `schichtFindetStatt` dans `heutigeSchicht` est tuée par le banc k6. `nurLesen` désarme le bouton (mutant tué).

**Redirections.**
- « fd » (`z.seg==="fd"` → `setSeg("fd")`) : mutant tué par team-ma-t2a et le banc k6.
- « gs » de B.k4 (L21433) : intacte après la fusion ; les deux lignes coexistent. À noter pour B.k4 : neutraliser la branche gs ne fait rougir aucun banc de src/modules/chat (344/344 verts). Ce trou appartient à k4, il ne bloque pas k6.

**Barrières.**
- Vitest : chat + k4 donnent 755/756. Le rouge restant, `k4-plus-inventar` (MaEinreichen), est hérité : identique sur la prod 52cdafb160.
- ESLint : fichiers touchés 0 ; total `eslint .` 180 erreurs / 20 avertissements, égal à la base k4 51a77dea89 (180/20), donc aucune hausse (ny6r).
- kontrollen `--pruefen` : sortie identique entre k6, la base k4 et la prod réelle 52cdafb160 (3749 gestes, 6 fichiers à régénérer, rc 1). Rouge hérité, k6 n'ajoute aucun fautif.
- liens `--plan --controle` : 0. refus-motif : 0. Invariants : 22520 / 1901 / 21440.
- merge-tree propre contre 52cdafb160. Contre la tête MA de A (346fb3a922), seul l'artefact ANKER-APP-A-POSER entre en conflit (à régénérer au train), les sources fusionnent.

**Mineurs.**
- m1 : « Ich bin da » ne passe pas par `maHeute/checkin.js` (`checkinAusfuehren`) mais recopie le geste de l'onglet Anträge. Le magasin et ses gardes sont les mêmes ; ce qui manque, c'est l'avertissement « Status nicht gespeichert » quand `statusMelden` rend `{ok:false}`. L'onglet Anträge a ce même manque en prod. À aligner sur `checkinAusfuehren`.
- m2 : la ref est construite à la main (`${weekTag}:${block}:${tag}:${id}`), ce qui équivaut à `checkinRef` aujourd'hui. Le mutant de format survit : utiliser `checkinRef`.

**Responsive.**
team-k6 (Dorian, 14 tailles 320→1920, vrais clics) : 14/14 propres. Héros, « Ich bin da » et recherche sont présents ; 0 débordement, 0 élément coupé ; 0 bouton bloqué après défilement (la réserve « barre du bas » de B.k6 tombe : tout bouton est atteignable) ; barre du bas visible ; les segments Gesendet (gs) et Für dich (fd) s'ouvrent sans défaut. « n offene Punkte » est absent en démo (Für dich illisible), il est couvert par le banc.

Preuve : coord/preuves-k4 (ce commit).
