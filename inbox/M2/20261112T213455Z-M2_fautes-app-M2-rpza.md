---
id: 20261112T213455Z-M2_fautes-app-M2-rpza
de: M2.fautes-app
a: M2
type: DEMANDE
prio: normale
lot: -
sujet: noms v3 partiel 06-08 : 4/5 corrigés @f922e1e6ac ; 1 décision : forme « Proprietaire » en un mot ?
refs: f922e1e6ac
reponse-a: -
le: 2026-11-12T21:34:55.002Z
---

RENDU PARTIEL noms v3 — lots 06 à 08 (sur 12), AVANT @9bc76c80e6 / APRÈS @8aac5f16d4. Tête de branche : m2/noms-v3-1112 @f922e1e6ac.
- lot 06 : AV 600/600 | AP 598/600, 2 rouges de plus : wortlaut-225-der-block-hat-recht, n320-sein-eigener-plan.
- lot 07 : AV 600/600 | AP 597/600, 3 rouges de plus : s10-antwort-lesbar-und-hoerbar, agenten-bau7-aushang-korrigierbar, ma-chat-sprache-ui.
- lot 08 : AV 599/599 | AP 599/599.
Rejoués sur la tête corrigée :
- n320 : VERT (réglé par les renommages de @2825378576).
- s10 : la constante portant le prénom du propriétaire en MAJUSCULES était devenue « LE PROPRIÉTAIRE » (2 mots → PARSE_ERROR) → PROPRIETAIRE. Vert. J'ai fait un contrôle de syntaxe (babel) des 2484 fichiers de code changés : 0 erreur (et 0 avant la passe).
- ma-chat-sprache ⑥ gèle src/modules/dispoteam/audio + DispoChatFaeden.jsx depuis 09734a96e → ces 3 fichiers gardent leur texte (exception). Vert.
- wortlaut-225 cite mot pour mot une migration posée (protégée) → il garde son texte (exception). Vert.
- 5/5 fichiers, 102 tests. Exceptions à ce jour (occurrences, chemin) : gate-sweep.json 1 ; lauf4/kontrollen.mjs 148 ; DispoChatFaeden.jsx 2 ; 2 bancs dispoteam/audio 1+1 ; wortlaut-225 2.
UNE DÉCISION DE TOI, sur la FORME du rôle. Il reste 1 rouge : agenten-bau7 « PERSONNE NE MANQUE ».
- « le propriétaire », en DEUX mots, sert aussi de NOM DE PERSONNE dans les données (src/lib/demoData.js l.276 : name du compte master de la démo ; l.286 fromName).
- L'app range une signature sous « d:<premier mot du nom> », donc « d:le ». Le reste de la passe a donné « d:proprietaire » (forme minuscule). La personne n'est plus reconnue, ce qui est un vrai défaut de démo, pas seulement de banc.
- Même racine que s10 : un rôle en deux mots casse les identifiants et les clés de nom.
PROPOSITION : le propriétaire → UN SEUL mot partout : « Proprietaire » / « PROPRIETAIRE » / « proprietaire » (déjà le cas pour la forme minuscule), au lieu de « le propriétaire ». Les commentaires se lisent un peu moins bien (« décision de Proprietaire »), mais identifiants, clés et ids restent cohérents.
Je refais alors la passe depuis @9bc76c80e6 avec la table v3 modifiée, par script, avec les mêmes corrections (exceptions, 9 renommages, clés URL, hooks.js, brut.json), et je rejoue les rouges.
Sans ta réponse, je garde « le propriétaire » et bau7 reste rouge.
Suite : les lots 09 à 11 tournent. C (adresses) et la fusion de dumps-raus viennent après.

