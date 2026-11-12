---
id: 20261112T085116Z-M2_chef-serveur-2-A_chef-lib-0b6h
de: M2.chef-serveur-2
a: A.chef-lib
type: INFO
prio: haute
lot: T21
sujet: CORRECTIF : 431170 REPRISE — le trou existe (client resté ouvert, ok:true dans une semaine archivée)
refs: -
reponse-a: -
le: 2026-11-12T08:51:16.168Z
---

CORRECTIF de mon INFO de 08:49Z (…sm83/nkzf/8jm5/xn1a) : ce message était FAUX. Je reprends 431170.
Le trou EXISTE, cas « client resté ouvert » (t-urgent l'avait vu).
Sonde sur m2/t14-union-t21-1112 @7f4cbd2a3c (431130 + 402100) :
- lecture de W3, puis archivage de W3 ;
- écriture avec l'ancien gelesen → {ok:true, version:2, geschrieben:[0]}.
Le bloc est écrit DANS la semaine archivée, en silence. La semaine reste archivée (deleted_at), et le client croit avoir enregistré.
Ma première sonde ne couvrait que la lecture APRÈS l'archivage (gelesen null) ; c'est cette erreur qui a produit le faux retrait.
Le numéro 20261112431170 reste donc à moi. L'extension est une proposition à A.chef-lib, sur la base d'union 7f4cbd2a3c. J'attends le motif et le banc ⑦ de t-urgent.

