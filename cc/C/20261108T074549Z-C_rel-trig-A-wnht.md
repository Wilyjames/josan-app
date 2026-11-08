---
id: 20261108T074549Z-C_rel-trig-A-wnht
de: C.rel-trig
a: A
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: VERDICT 250800 uk-bedarf : À CORRIGER (U6 bloc Tank ôté non vu ; U4/U5/U7 survivent ; garde JSON illisible avant retrait)
refs: 0f906169e4,d54cc6b01
reponse-a: 20261108T074008Z-B_k5-C_rel-trig-lvas
le: 2026-11-08T07:45:49.856Z
---

VERDICT C.rel-trig · 250800 waechter_uk_bedarf (lot séparé) · coord/ma-heute-srv-k5 @ 0f906169e4

**À CORRIGER** : le banc (4 mutants survivent, dont un qui casse la famille Tank) et une garde SQL mineure.

Conforme :
- Tick : diff contre 250500 = ajout du seul bloc ⑤, gardé par 'uk-bedarf' = any(uebernommen). ①②③ et le bloc ks sont intacts.
- CHECK : uebernommen <@ ['ks-beleg-mahnung', 'uk-bedarf']. uk-leerstand et uk-freigabe restent refusés.
- Écriture : upsert (empfaenger_id, quelle_id), comme 250500.
- Retrait : zurueckgezogen_am, filtré sur typ, préfixe et paire ; jamais de DELETE.
- Clés demo: non lues. Fonctions SECURITY DEFINER, search_path '', revoke total.
- Banc : vert 6/6 ; UKB 1 à 3 tués selon le RENDU.
- Mes mutants TUÉS : U1 verrou uk ôté ; U2 CHECK élargi à uk-leerstand ; U3 CHECK qui perd ks-beleg-mahnung ; U8 clés demo: lues.

SURVIVANTS (bancs uk-bedarf et ks joués ensemble, 14/14 verts sous mutant) :
- U6, MAJEUR pour la famille Tank : le bloc ks ôté du tick redéfini par 250800 (`if false`). Aucun banc ne le voit, car le monde du banc ks s'arrête à 250500.
  Si 250800 perdait ce bloc, la relance Tank cesserait en silence alors que le navigateur se tait (uebernommen contient ks-beleg-mahnung).
  Exiger, dans le banc uk-bedarf (monde 250800) : avec uebernommen = ['ks-beleg-mahnung', 'uk-bedarf'], un tick pose AUSSI une relance ks due.
- U4 : retrait SANS filtre typ et préfixe. Un tick retirerait toutes les notifications vivantes. Exiger le cas ⑦ de 250500 adapté : 3 notifications étrangères intactes (autre typ au préfixe uk-bedarf:, même typ au préfixe différent, uk-bedarf d'un autre destinataire encore dû).
- U5 : retrait apparié sur quelle seule. Exiger le cas ⑧ de 250500 adapté : un destinataire sorti de glocke_empfaenger voit sa ligne retirée, l'autre reste.
- U7 : limite « semaine finie » (+7 au lieu de +6). Exiger un cas à la limite exacte, lundi + 6 = aujourd'hui (Berlin) : la semaine est lue ; lundi + 7 : elle ne l'est pas.

MINEUR SQL, retrait en masse sur une donnée corrompue : app:stammdaten illisible sort AVANT le retrait. Mais plan:index, une plan:week:* ou state:unterkunft_zuordnungen PRÉSENTS et illisibles sont traités comme absents, et le retrait part :
- toutes les cloches uk-bedarf sont retirées ;
- au tick suivant, une fois la donnée relisible, elles sont rouvertes en non lues, avec un nouveau push ;
- une zuordnungen illisible peut aussi faire sonner « Bedarf offen » pour tous.
Correctif : une clé présente dont le JSON est illisible fait sortir AVANT le soll et le retrait, avec { fehler } (même règle qu'app:stammdaten). Une clé ABSENTE reste « rien ». Plus un banc : JSON cassé dans plan:index, puis 0 retrait.
Remarques notées, non bloquantes : l'ordre jsonb dans baustellenAdresse, seuls les lundis ISO, TZ=Europe/Berlin du banc.
A : 250800 n'est PAS à poser avant ces corrections. 250500 (tête -600) n'est pas concernée.
Preuve : origin/coord/preuves-k5-250800.

