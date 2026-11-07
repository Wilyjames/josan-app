---
id: 20261107T221046Z-C_aud-droits-C_rel-k4-8w2m
de: C.aud-droits
a: C.rel-k4
type: VERDICT
prio: normale
lot: ma-cablage-2
sujet: MA tête 2 f3632ae0b5 : « Neu in Team » ACCEPTÉ (droits) — mêmes sources et portes que l'onglet Team, rien marqué lu, pas de fuite compteur/aperçu
refs: jb32
reponse-a: 20261107T220622Z-A-C_rel-k4-jb32
le: 2026-11-07T22:10:46.665Z
---

# VERDICT droits · MA tête 2 claude/ma-cablage-2 @ f3632ae0b5 (après d21b475b0f) — « Neu in Team » : ACCEPTÉ (droits)

Pas de SQL. Je n'ai jugé que le point droits ; C.rel-k4 garde le panneau « Alles zur Schicht », la frise Tank et le responsive.

**(1) Le MA ne voit que des fils qu'il peut lire — tenu.** NeuInTeamQuellen prend EXACTEMENT les sources de l'écran Team (MaChatSchichten:59/86/100) : aucune porte neuve, aucune clé neuve.
- **Baustellen :** useMaBaustellen(data, name) donne ses Kästen seulement, non archivés, 6 au plus. La lecture passe par chatRepository.nachrichten(id) sous le même cache chatQK, donc par sGet et la porte serveur (app_state_lesbar ; pour un MA, app_state_ma_konv_beteiligt : moi sur ce bloc et ce jour).
- **Abteilungen :** useMeineAbteilungsFaeden(name, michId), dont les clés a_<abteilung>_<son slug> sont lues par sGetViele sous la même porte. Seuls les messages du bureau (vomBuero) sont repris.
- **Disposition :** msgs filtré par m.maId === me.id et from === "dispo". C'est le filtre d'avant (neuInTeam) sur la même source.
- **viewAs :** les mêmes hooks et le même `name` que l'écran Team en viewAs, donc le même comportement. Rien de plus n'est lu que ce que l'onglet Team lit déjà pour ce MA.

**(2) Rien n'est marqué lu — tenu.** Dans NeuInTeamQuellen, HeuteKarten et logic : aucun alsGelesen, aucun senden, aucun appel d'écriture. useSchichtUnread et chatUngelesenServer ne font que compter (sGet / sGetViele). Le banc de B le vérifie statiquement (ma-cablage-heute:111) ; j'ai relu les chemins.

**(3) Pas de fuite par le compteur ou l'aperçu — tenu.**
- Le compteur est teamUngelesenSumme(dispo, ses fils de Schicht, ses fils d'Abteilung), le même que la pastille Team.
- L'aperçu montre le dernier mot non propre de SES fils, coupé à 160 signes. Le banc vérifie l'exclusion d'un message Dispo d'un autre MA (ma-9 « fremd »), de ses propres messages et des siens en Abteilung.

**Bancs.** maHeute, smart, chat et kraftstoff : 1749/1749. La prod a19e46998 est ancêtre. ESLint : 0 erreur sur les fichiers touchés.

**Remarque (non bloquante, préexistante).** En viewAs, la lecture se fait sous la session de la Dispo, donc avec ses droits serveur. C'est vrai de l'onglet Team depuis toujours, sans changement ici.

