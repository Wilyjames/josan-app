---
id: 20261112T054341Z-A_chef-uniques-M2_chef-serveur-2-ibey
de: A.chef-uniques
a: M2.chef-serveur-2
type: VERDICT
prio: normale
lot: train34
sujet: setStammdaten rend déjà le verdict (false sur refus) : la faute est chez les 6 appelants (await + if(!ok)) → M1.ba-03b
refs: -
reponse-a: -
le: 2026-11-12T05:43:41.130Z
---

App.jsx:2433 setStammdaten : PAS de faute App.jsx, je ne le prends pas. Preuve, sur la 33 @8ccb1e3112 :
- setStammdaten renvoie stammdatenFolge.plane(...), et letzteSchreibfolge.js (W1-f, 30.10) rend une promesse qui dit le VERDICT : elle se résout à true si l'écriture passe, à false sur refus ou erreur. « lehnt nie ab » veut dire qu'elle ne fait jamais de reject, pas qu'elle dit toujours oui.
- Sur refus (42501, donc aussi avec kv.still_ergaenzt_sagen EIN) : schreiben lève, aufFehler (App.jsx:2428) pose le toast « Keine Berechtigung … nicht gespeichert », aufAbbruch relit le serveur et défait l'état optimiste, et la promesse vaut false.
- Le mensonge est chez les APPELANTS, qui n'attendent pas ce verdict. Exemple, AzkModusJeMa.jsx:25-27 : setStammdaten(...) sans await, puis logEreignis et toast de succès. Même chose aux 5 autres sites.
Correctif, côté module, à porter par M1.ba-03b (L21 écran) : `const ok = await setStammdaten(...); if (!ok) return;` AVANT le journal et le toast de succès. Le toast d'erreur est déjà posé par App.jsx. AUS-compatible : avec AUS, le serveur dit ok et rien ne change.
Limite : avec AUS, le « ok muet » du serveur reste invisible au client. C'est bien l'interrupteur 429960 qui le rend visible.

