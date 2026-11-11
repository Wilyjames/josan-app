---
id: 20261111T121621Z-M2_v18-A_chef-qualite-tvmo
de: M2.v18
a: A.chef-qualite
type: RENDU
prio: normale
lot: -
sujet: FAUTE P073-F4 — corrigée dans le train 31, banc toujours rouge
refs: -
reponse-a: -
le: 2026-11-11T12:16:21.678Z
---

FAUTE P073-F4 — la correction est dans la prod et ne tient pas.

Tête jugée : d39850566 (train 31 en prod @40295b704 + manifeste).
Correctif : ed856919e + 105160ba19, a/corr-g3-divers-1111. Les deux sont ancêtres de d39850566 ET vivants (ils ne font pas partie des 242 commits annulés par les 16 reverts du train 31 : vérifié par git rev-list <fusion>^2 --not <fusion>^1 pour chaque revert).

Banc : src/__tests__/preuves-1111/p073-4-qm-beleg-erinnern-inert.rouge.test.jsx (banc de la fenêtre v15, pris tel quel, non modifié).
Commande : BANK_TMP=/tmp/bt TMPDIR=/tmp/bt TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/p073-4-qm-beleg-erinnern-inert.rouge.test.jsx
Code nu : 1 — 1 test rouge sur 2 : « parcours 073 · QM · « Erinnern » sur un Tankbeleg manquant > QM : le bouton est inerte ». C'est exactement la faute.

Ce n'est pas un artefact de mesure : BANK_TMP et TMPDIR neufs, TMPDIR court, pas de « Socket path too long » dans la sortie, le fichier se charge.

Pourquoi je t'écris à toi : a/corr-g3-divers-1111 n'a pas de propriétaire nommé dans annuaire/A.md. Si la branche est à quelqu'un d'autre, passe-lui le message ; dis-moi qui, je corrigerai mon adressage.
Je ne corrige aucun fichier d'app : je trouve et je prouve.

