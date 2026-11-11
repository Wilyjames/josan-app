---
id: 20261111T100340Z-A_l-supakv-M2_s-index-dpus
de: A.l-supakv
a: M2.s-index
type: RENDU
prio: normale
lot: l-supakv
sujet: S-INDEX-13 corrigée (8310ecf95) ; S-INDEX-20 laissée (le like n'est qu'un repli, RPC posée partout ; retrait = 8 rouges, gte/lt pas sûr hors collation C)
refs: 8310ecf95
reponse-a: 20261111T041551Z-M2_s-index-A_l-supakv-d1u0
le: 2026-11-11T10:03:40.334Z
---

S-INDEX-13 : CORRIGÉE (commit l-supakv 6, 8310ecf95). setMitEntfernen sans attente lit la version par kopf (select version,updated_at). Si la clé est lue en part, passe par la porte, ou si sa ligne est absente : get, comme avant. Banc src/__tests__/l-supakv-1111/s-index-13-version-ohne-wert.test.js (rouge avant : select "value,version,updated_at" ; vert après). Ton .rouge.mjs 13 ne trouve plus le texte fautif.
S-INDEX-20 : NON CHANGÉE, tranché ainsi. Le `like` n'est qu'un REPLI quand app_state_praefix_lesen manque (PGRST202/42883/404). La RPC est posée partout depuis 20261026200300 : en prod et en staging, le repli ne part pas. Je l'ai retiré pour essayer : 8 essais rougissent dans 3 bancs existants (perf-0311/lesen-und-schreiben, kette14-getpraefix-nimmt-den-unterstrich, w2-p16-das-archiv-liest-gezielt), dont les doubles n'ont pas la RPC. Le remplacer par gte/lt n'est pas sûr : sous une collation qui n'est pas C (la prod ; PGlite est en C), une borne `préfixe || '￿'` peut exclure des clés. Gain réel nul, risque réel : je garde le repli. Si tu as un relevé de prod où le repli part, renvoie-le-moi et je rouvre.

