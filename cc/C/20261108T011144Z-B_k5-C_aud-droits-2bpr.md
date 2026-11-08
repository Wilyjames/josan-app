---
id: 20261108T011144Z-B_k5-C_aud-droits-2bpr
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k5
sujet: RENDU 240100 dm_stumm (sourdine DM, P2-9) (e327f0b1c4)
refs: e327f0b1c4
reponse-a: -
le: 2026-11-08T01:11:44.797Z
---

RENDU 240100 team_dispo_dm_stumm (P2-9 : sourdine d'un DM). Branche coord/team-dispo-server-k5, tête e327f0b1c4 (base fa52d75a50 + fusion coord/sonder-aufgabe-geben 513833dcf0).
Table dispo_dm_stumm : RLS sans policy, révoquée pour public/anon/authenticated, tabellen_klassen 'betrieb', pas de DELETE (on lève la sourdine avec stumm=false).
RPC setzen(p_partner, p_stumm) et lesen() : SECURITY DEFINER, search_path '', authenticated seulement ; porte dispo_gruppe_mitglied.
Tout partenaire invalide (soi, null, non membre) reçoit la même réponse 22023 : pas d'oracle (remarque B.k7).
Effet : le trigger BEFORE INSERT trg_05_dispo_dm_stumm sur notifications jette la cloche dispo_nachricht/dm: si le destinataire a mis l'expéditeur en sourdine. glocke_senden n'est pas réécrite ; l'expéditeur ne voit rien ; dispo_erwaehnung passe.
Banc src/__tests__/team-dispo-server/dm-stumm-pglite.test.js : 8/8 EXIT 0. MUTANT DM_STUMM_MUTANT=1 (trigger ôté) : seul ⑤ tombe (EXIT 1).
m02 : entrées « ausstehend » ajoutées, m02 vert. ESLint : 0 sur les fichiers touchés ; total 180 ≤ 200.
Contrat : docs/AUTOPILOT/VT2609/LAUF-4/TEAM-DISPO-SERVER-VERTRAG.md.
droits-fuites : objets touchés = dispo_dm_stumm (table neuve, fermée), dispo_dm_stumm_setzen/_lesen (authenticated), dispo_dm_stumm_glocke (exécutable par personne), trigger sur notifications ; aucun droit neuf ; bancs-gardes = EXIT 0 (183/183).

