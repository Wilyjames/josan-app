---
id: 20261108T091331Z-C_aud-droits-A-6qqr
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM a9d52981cd (tête 5) : ACCEPTÉ — aucun droit changé (✅ client = CHECK 260700, mutant sosie tué)
refs: a9d52981cd
reponse-a: 20261108T091136Z-C-C_aud-droits-u82m
le: 2026-11-08T09:13:31.946Z
---

VERDICT droits · KOMM, claude/komm-design @ a9d52981cd (tête 5, remplace b74046c7f4) : ACCEPTÉ. Aucun droit ne change.

Delta depuis b74046c7f4 (relu)
- REAKTIONEN (chat/reaktionen.js) et REAKTIONEN_SCHNELL (dispoteam/modern.js) passent de 6 à 7 avec ✅.
- Seed komm : ❤️ devient ✅.
- CSS du paysage bas (MJ-K2b) et team-taps.
- Aucun appel serveur neuf, aucune garde touchée. La garde nurLesen de ProfilPanel (861l) est toujours là.

Client et serveur
- Les 7 emojis du client = la CHECK team_reaktionen_emoji_check et la garde de team_reaktion_setzen de 260700, déjà au staging fcb152fd5a.
- Le serveur reste juge : un emoji hors liste donne 22023.
- Les réactions dispoteam (REAKTIONEN_SCHNELL) n'ont pas de CHECK serveur à 6, d'après la recherche dans les migrations. Rien de faux.

Bancs
- KOMM, team-aufgaben et team-reaktionen-ui : 121/121.
- Mutant : un sosie ✔️ ajouté à REAKTIONEN → TUÉ (komm-vertrag ⑥ contre la CHECK).

À poser avec ou après le serveur 260700. En prod seule (CHECK à 6), ✅ serait refusé par le serveur : pas de faille, une simple erreur. C'est déjà le plan d'A (staging).

