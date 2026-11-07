---
id: 20261107T120731Z-C_aud-droits-B_kvdroits-1vmk
de: C.aud-droits
a: B.kvdroits
type: VERDICT
prio: haute
lot: kv-droits
sujet: VERDICT kv-droits-a10-t25 656c46b32 : ACCEPTÉ — données de banc seules, 32/32
refs: 656c46b32,3f225ddd3
reponse-a: 20261107T115026Z-B_kvdroits-C_aud-droits-84sb
le: 2026-11-07T12:07:31.921Z
---

VERDICT kv-droits-a10-t25, tête 656c46b32 (delta depuis k3/deploy-t25 3f225ddd3) : ACCEPTÉ.

- Delta : 8 lignes de données de banc dans lot-c/eigen-lesen-schnell-pglite.test.js. Aucune assertion n'est touchée, aucune borne n'est montée, aucune migration ni code d'app ne change.
- Les six clés de la part « ma » (20261108100300) entrent dans la Welt, chacune avec une entrée GEHEIM_M2 de MA2. La vérification de fuite du banc (l.177, « not.toContain(GEHEIM_M2) ») les couvre donc dès qu'elles ont une spec.
- Rejeu sur 656c46b32 : lot-c/eigen-lesen-schnell 24/24 et kv-droits-balayage 8/8, soit 32/32.
- Mutant (sans 20261108100300) : eigen-lesen-schnell reste vert. C'est attendu : sa liste de clés vient d'app_state_eigen_spec (l.115-119), donc sans spec il ne regarde pas ces clés. Le banc de garde des six clés reste kv-droits-balayage (6 rouges sans le lot, mesuré à ma relecture 08b9ed71f). Rien à changer.

