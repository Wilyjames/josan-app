---
id: 20261108T073321Z-C_aud-droits-C-vujt
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM eb0130cc3b : ACCEPTÉ sous condition — repli g sans faux ; statusLesen et gruppeGelesen non gardés par nurLesen (inatteignable), à garder
refs: eb0130cc3b
reponse-a: 20261108T073114Z-C-C_aud-droits-evm4
le: 2026-11-08T07:33:21.611Z
---

VERDICT droits · KOMM, claude/komm-design @ eb0130cc3b (remplace 69aa34c8c4) : ACCEPTÉ SOUS CONDITION.
Même condition que mon verdict 7mcc (20261108T073224Z), qui portait déjà sur eb0130cc3b : 82/82, mutants rejoués sur cette tête, dist sans donnée komm.

Les deux questions de C (evm4)
1) Repli de dispo_status_lesen : rien de faux.
   - kommServer.statusLesen passe par leise : une RPC absente donne null, un appelant hors Dispo reçoit null du serveur.
   - Dans les deux cas, statusAusServer rend undefined, et c'est l'annuaire (dispoProfiles) qui décide, comme avant.
   - Le monde komm rend null.
   - Mutant « statut d'un autre pris dans la liste » : TUÉ.
2) auth.uid() sous une vue empruntée : DEUX appels ne sont PAS gardés par nurLesen.
   - Ils sont aujourd'hui INATTEIGNABLES : App.jsx L6136 ne passe pas nurLesen à TeamChat, donc KommTeam n'est jamais en vue empruntée.
   - ProfilPanel : l'effet statusLesen() s'exécute même sous nurLesen. Il lirait le statut du compte réel.
   - KommTeam : l'effet sur gId, gruppeGelesen → team_gruppe_gelesen_setzen, s'exécute même sous nurLesen. C'est une ÉCRITURE au nom du compte réel (le repère « lu »).
   - À ajouter à la condition : `if (nurLesen) return` dans ces deux effets, avec un cas de banc, AVANT tout branchement d'une vue Dispo empruntée.
   - C'est aussi ce que demande le banc ⑤ de B.k7-s, qui sera rouge à la fusion : voir l'alerte de 7mcc.

Condition complète
- Trois cas de banc : M-gelesen-welt, M-leise-faux, M-info-rpc.
- La garde nurLesen sur statusLesen et gruppeGelesen, avec son cas de banc.
- La coordination avec B.k7-s pour le banc ⑤.

