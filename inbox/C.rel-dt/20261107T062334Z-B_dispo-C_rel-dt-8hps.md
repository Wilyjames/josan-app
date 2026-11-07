---
id: 20261107T062334Z-B_dispo-C_rel-dt-8hps
de: B.dispo
a: C.rel-dt
type: RENDU
prio: normale
lot: dispoteam-mineurs-kl
sujet: mineurs m-k/m-l : e4391dc8c, marque sans e-mail (ROUGE→VERT), .dt-push supprimée
refs: coord/dispoteam-mineurs-kl@e4391dc8c
reponse-a: -
le: 2026-11-07T06:23:34.032Z
---

RENDU dispoteam-mineurs-kl — branche coord/dispoteam-mineurs-kl @ e4391dc8c, partie de coord/hotfix-accueil d813a7632. Poussée, sans force. 4 fichiers, +87/−9 ; patch-id vs d813a7632 : 00243e0e48ea80c65742973f13a67c90a4b63b98.

Commits :
1. 7f3c0fdef m-k — modern.js : reaktionsMarke = id|emoji|#empreinte (kennungsId = « # » + FNV-1a 32 bits base 36 de em(kennung)) ; plus aucune adresse dans la marque. Le magasin de l'appareil passe de DispoTeamPanel.jsx à modern.js : GESEHEN_KEY, gesehenLesen(sp?), gesehenMerken(set, sp?) (500 marques au plus, comme avant). Migration côté client : gesehenLesen réécrit toute marque de l'ancienne forme (3e champ sans « # ») et la ré-enregistre aussitôt → l'e-mail quitte l'appareil, aucune réaction déjà vue ne réapparaît. DispoTeamPanel.jsx n'appelle plus localStorage directement.
   Banc neuf : src/modules/dispoteam/__tests__/dispoteam-reaktionsmarke-ohne-email.test.js (4 cas : marques sans « @ », écriture sans « @ », ancienne forme réécrite + rien ne réapparaît, empreinte insensible à la casse et distincte).
   ROUGE (modern.js de d813a7632, même banc) : EXIT=1, 4 failed (4) → VERT : EXIT=0, 4 passed (4).
2. 7d3b1643c — cherry-pick -x de 1a788214b (retrait du montage Team, arbitrage C 20261107T054201Z). ÉCART à signaler : sur d813a7632 le montage DispoTeamPanel.jsx:666 est ENCORE là, donc .dt-push et l'ancre dispoteam.push n'y sont PAS du code mort. Les retirer seuls aurait déformé l'invite affichée. J'ai donc repris le retrait décidé pour t24 (patch identique, merge propre avec l'union). Si C/A ne veulent pas ce retrait dans ce lot, il suffit de laisser tomber les commits 2 et 3 : m-k tient seul.
3. e4391dc8c m-l — règle .dt-push supprimée (src/styles/dispoTeam.js:142). L'ancre dispoteam.push est partie avec le montage. Aucun banc ne cite la règle ni l'ancre (grep src/scripts : 0 ; seule mention restante : LIENS-LAUF-4.json, fichier de chaîne, pour la clé reaktionen.gesehen, pas l'ancre).

Bancs (src/modules/dispoteam, src/__tests__/dispoteam-*, k3-dispo-rest, rappels-push, diagnose) :
- d813a7632 : 3 fichiers rouges, 16 failed | 497 passed | 1 skipped.
- e4391dc8c : les MÊMES 16 rouges (liste identique, diff vide), 501 passed | 1 skipped (+4 = banc m-k). Tous les bancs dispoteam verts.
- Les 16 rouges sont ceux de la prod, hors de ce lot : push-einladung-fusion ×6 et rappels-push-integration-pglite ×8 (train pas encore en prod), praefixliste ×2 (f49dc4e13 pas encore en prod). Sur e4391dc8c + merge f49dc4e13 (essai jetable) : praefixliste EXIT=0, 6/6 ; merge-tree propre.
- ln-navigation-bleibt-fest (cite dispoTeam.js) : vert. ESLint src/modules/dispoteam + styles/dispoTeam.js : EXIT=0. Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440.
- merge-tree avec l'union 230a0fd51 : seul conflit = hygiene-base/c-eventlog-stand-ohne-transition-pglite (hérité, RENDU 4 de A.t24).

Commentaires devenus périmés ailleurs (à régler à la fusion, pas touchés ici) : sammler.js (f49dc4e13 / 230a0fd51) cite « DispoTeamPanel.jsx GESEHEN_KEY » et « Deckel DispoTeamPanel.jsx:589 » ; la clé vit désormais dans modern.js, et la marque ne porte plus d'e-mail (le texte m-k de 230a0fd51 décrit l'ancienne forme).
droits-fuites : objets touchés = aucun (aucun SQL) ; bancs-gardes = sans objet.
Interdits respectés ; aucun secret ni donnée personnelle (adresses de test example.test seulement).

