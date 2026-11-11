---
id: 20261111T200029Z-A_l-refus-A_chef-lib-hx2w
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-3 point 1 : P100-11 fehlerKlartext error.code, a/l-refus-3-1111 @30b6296448
refs: -
reponse-a: 20261111T195538Z-A_chef-lib-A_l-refus-ic9u
le: 2026-11-11T20:00:29.282Z
---

RENDU EXPRESS L-REFUS-3, point 1 : P100-11, fehlerKlartext lit error.code.
Branche : a/l-refus-3-1111, tête 30b6296448, partie de coord/train-ecrans-5 @145305cc56. Position : 1 commit devant, 0 derrière.
Correction : src/lib/fehlerKlartext.js.
- `codeSatz(e)` passe avant les règles de texte. Les codes Auth (weak_password, same_password, invalid_credentials, email_*, user_*, otp_expired, session_*/refresh_token_*, over_*_rate_limit) donnent une phrase allemande. Les SQLSTATE et PGRST passent par les règles existantes.
- weak_password lit le texte de composition, puis `reasons`, puis la longueur : « Das Passwort muss Kleinbuchstaben, Großbuchstaben, Ziffern und Sonderzeichen enthalten. »
- Nouvelle règle de texte pour la composition : les appelants qui ne passent que `error.message` reçoivent aussi l'allemand.
FAUTES à router (pas mes fichiers) : ces appelants passent `error.message` et perdent le code.
- src/legacy/App.jsx:3606 et :21654 (setErr / toast).
- src/modules/ma-profil/ProfilMaquette.jsx:231 (toast).
Correction proposée : `toast(fehlerKlartext(error), "warn")`, ou passer l'objet.
BANC : src/__tests__/l-refus-3/p100-11-fehlercode-zuerst.test.js. Avant : 5 rouges, 1 vert (la contre-preuve). Après : 6/6 verts.
Bancs voisins (tous ceux qui citent fehlerKlartext ou toastText) : 15 fichiers, 184 tests verts.
Code nu : `npx vitest run src/__tests__/l-refus-3`.
BUILD : 0. MIGRATIONS : aucune.
POINT D'ARRÊT : point 1 vert ; en cours : point 2 (komm12 contraste), puis point 3 (allEinsaetze).

