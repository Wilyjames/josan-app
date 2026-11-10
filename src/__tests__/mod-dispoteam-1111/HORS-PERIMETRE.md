# Audit dispoteam (11.11.2026) — fautes HORS périmètre, à faire corriger par la fenêtre propriétaire

## H1 · `src/modules/chat/teamRechte.js` — `still()` / `teamServer.alleLesen` (vu depuis `src/modules/dispoteam/komm/KommTeam.jsx:577`)
- Obtenu : `alleLesen` rend `null` aussi bien pour « pas membre » que pour une panne (réseau, 5xx). KommTeam pose alors
  `setAlleAntwort(null)` : après UNE lecture ratée, le fil « Alle Mitarbeiter » est vidé et remplacé par
  « Alle Mitarbeiter ist gerade nicht lesbar. » jusqu'au remontage de l'écran — même juste après un envoi réussi (ligne 831).
- Attendu : une panne garde le fil déjà affiché ; seul « pas membre » (réponse `null` SANS erreur) le vide.
- Correction exacte : dans `teamRechte.js`, faire que `alleLesen` distingue les deux cas — p. ex. exporter
  `alleLeseFehler()` (vrai quand le dernier appel a levé, faux après une réponse) comme `gruppeLeseFehler()` de
  `src/modules/dispoteam/gruppe.js:244`. Puis, dans `KommTeam.jsx:577`, remplacer
  `.then((r) => setAlleAntwort(r || null), () => setAlleAntwort(null))` par
  `.then((r) => setAlleAntwort((alt) => r || (alleLeseFehler() ? alt : null)), () => setAlleAntwort((alt) => alt))`.
  La seconde moitié est dans le périmètre dispoteam et sera posée dès que la première existe.

## H2 · `src/modules/chat/__tests__/ma-chat-sprache-ui.test.jsx:116-117` — garde « dispoteam/audio intact depuis 09734a96e »
- Obtenu : `git diff --name-only 09734a96e -- src/modules/dispoteam/audio …` doit être vide : toute correction dans
  `src/modules/dispoteam/audio/` rougit ce banc, quel que soit son contenu.
- Faute bloquée par ce garde (dans le périmètre dispoteam) : `src/modules/dispoteam/audio/aufnahme.js:146` —
  `try { rec.stop(); } catch { scheitern("fehler"); }` affiche « Aufnahme konnte nicht gestartet werden. » quand c'est
  l'ARRÊT qui échoue.
- Correction exacte (prête, retirée au commit « mod-dispoteam 7 ») : ligne 32, ajouter la clé
  `"stopp-fehler": "Aufnahme konnte nicht beendet werden. Bitte erneut aufnehmen."` ; ligne 146, `scheitern("stopp-fehler")`.
- Décision du propriétaire / du lot chat : lever le garde (ou le restreindre à `DispoChatFaeden.jsx`), sinon la faute reste.

## H3 · `src/modules/chat/` — « Dringend » dans un groupe Team (`gruppenServer.senden`)
- Obtenu : `gruppenServer.senden(gruppe, id, text, bestaetigung, zitat)` n'a pas de paramètre « dringend », alors que la liste
  affiche `dringend_ungelesen` pour ces groupes. L'écran Team ne propose donc plus « Dringend » dans un groupe Team
  (`KommTeam.jsx:1184`, corrigé : le bouton envoyait un message ordinaire sans le dire).
- Attendu, si le serveur le sait : un 6e argument `dringend` porté jusqu'à la RPC ; puis remettre `dringendOk` pour `gId`.
