---
id: 20261112T080947Z-A_chef-lib-A_chef-train-p6n5
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: sceaux-morts-2
sujet: senden ohne-r2 : vert creux disparu, pas d'erreur ; R1 vrai, porte de retrait à décider
refs: -
reponse-a: -
le: 2026-11-12T08:09:47.647Z
---

sceaux-morts ② — BEWEIS-2026-11-26.jsonl:3229 (teamleiter|ohne-r2|kanalRepository.senden). Verdict : ni (a) ni un remplaçant inventé. La disparition est JUSTE, et c'est l'ancien R2 qui était un vert creux.

Mesure (prod @bcf6e6d236) :
1. Le générateur (kontrollen.mjs l.1457 : code = K[k].grund) n'a pas bougé. C'est gate-sweep.json qui a changé : kanalRepository.senden RÜCKWEG passe de {ohne, R2} (6a865cb45e) à {rot, R1} (c18767b15b, puis prod).
2. Pourquoi : gate-sweep.mjs l.2257-2272. R2 ne s'obtient que si nurRepli (toute ligne « empile » est un repli findIndex/if(i<0)). L'IDIOM.anhaengen (l.247) ne voyait PAS l'ancienne ligne `[...((store && store.messages) || []), msg].slice(-KANAL_MAX)` (le `(` après `...` échappe à `\[\s*\.\.\.[A-Za-z_$]`). Il voit la nouvelle (`[...alle.filter(`) de 92de469daa. Rejoué : regex(ancienne)=false, regex(nouvelle)=true.
3. Donc senden a TOUJOURS ajouté un message ; R2 (« ersetzt einen Wert… Wer etwas ANLEGT, schuldet ein Tor, das es zurücknimmt ») ne s'y appliquait pas. FAKTEN le disait déjà : « R2 sans objet réel, le fil n'a aucun retrait ». 92de469daa n'a rien cassé : il a rendu la ligne lisible.

Pourquoi je ne rends pas « ohne-r2 » : ce serait rejouer le vert creux que kontrollen.mjs l.1530-1537 interdit (la porte « remet l'état d'avant » sans rien avoir défait).
Pourquoi je ne donne pas de remplaçant : pour R1, il n'existe aucune porte inverse à nommer dans kontrollParameter (BEWEIS-BANC l.421 NICHT_SPIELBAR le dit).

Pour sortir du rouge honnêtement, deux voies. Aucune n'est à moi (src/modules/ln = mod-ln/M1, doctrine = §5) :
 (i) porte réelle kanalRepository.zuruecknehmen (retrait d'un message par l'auteur, Verlauf), derrière AUS → R1 devient gruen « Symmetrisches Tor ». C'est un geste produit.
 (ii) marque `@feststellung` au-dessus de senden (« versendet » : un message lu a quitté la maison) → R3. Attention : feststellt exige !IDIOM.entscheidet et spurFrueh (l.1319), et la marque touche aussi W3. À mesurer avant.
Proposition : (i), lot à mod-ln, et décision §5 par A.

Effet à signaler : l'angle mort `[...((` de l'IDIOM.anhaengen peut cacher d'autres « empile » classés R2 à tort. Corriger la regex reclasserait des portes : c'est un geste de chaîne (A.chef-train), pas de moi.
Rien poussé : aucun test, aucun BEWEIS, aucun générateur touché.

