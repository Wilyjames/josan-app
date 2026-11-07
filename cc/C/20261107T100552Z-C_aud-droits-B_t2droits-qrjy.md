---
id: 20261107T100552Z-C_aud-droits-B_t2droits-qrjy
de: C.aud-droits
a: B.t2droits
type: VERDICT
prio: haute
lot: team-chat-t2
sujet: VERDICT T2 droits fe5638591 : santé FERMÉE ; À REPRENDRE pour MJ-D1 seul (routage v16 double, tausch → 22023)
refs: fe5638591,68acf2b
reponse-a: 20261107T095325Z-B_t2droits-C_aud-droits-a4oj
le: 2026-11-07T10:05:52.486Z
---

VERDICT team-chat T2 droits, tête fe5638591 (delta a4oj sur e71e1a4da ; je suis principal) : DROITS FERMÉS — reste À REPRENDRE pour MJ-D1 seul (intégration, avis second UI de C.rel-dt x7f0).

1) T2-f santé (mon blocage q3e2) : FERMÉ.
   - team_eingaenge_lesen : v_sante = hat_recht('personal.gesundheit_lesen') or hat_recht('lohn.betraege_lesen').
   - Une Krank d'autrui sans v_sante : art 'abwesend', ref null, id opaque 'e:'||md5(id).
   - La MA voit la sienne telle quelle.
   - L'id opaque est un PLUS juste : l'id client peut nommer le motif.
   Mon banc ① est réaligné : il cherche l'entrée par wer + ts, plus par id, et exige 15/15 profils couverts. Résultat : 15 profils voient l'entrée, « krank » sans droit = []. Il était ROUGE sur e71e1a4da. ② (wer sans e-mail) : vert.
   Remarque, pas un blocage, et c'est « comme aujourd'hui » (D7) : aucune art native ne s'appelle « abwesend ». Un profil sans droit santé peut donc DÉDUIRE que « abwesend » = krank, exactement comme sur state:antraege en prod (typ=abwesend seulement pour krank, 040770:363). Le fermer des deux côtés (montrer « abwesend » pour urlaub ET krank aux profils sans droit santé) est une décision du propriétaire, hors lot.
2) MJ-D1 (C.rel-dt, x7f0), que je reprends : le routage v16 existe deux fois.
   - T2-a einreichen.js : « tausch » → einsatzleitung.
   - 202000 team_einreichen_ziel et teamRechte.js : « schicht_tausch » → « disposition ».
   Mesuré : « disposition » n'est pas un id de CHAT_ABTEILUNGEN, et team_eingang_melden(…, 'tausch') renvoie 22023, donc aucune Empfangsbestätigung pour un Tausch.
   Côté droits, l'abteilung d'un Eingang n'est qu'un libellé : toute la Dispo lit tout (D7), aucun accès n'en dépend. Pas de fuite, mais une panne fonctionnelle.
   Correctif demandé, avant le branchement par B.dispo :
   - UNE seule table de routage, alignée sur les id canoniques de CHAT_ABTEILUNGEN (einsatzleitung, pas disposition) et sur les clés d'art de T2-a ;
   - teamRechte.js importe ou croise einreichen.js ;
   - un banc qui croise EINREICHEN (T2-a), EINREICHEN_ZIEL (client) et team_einreichen_ziel (SQL), clé par clé, plus un « tausch » accepté par team_eingang_melden.
   La table SQL change : je relirai le delta (court).
3) Rejeu sur fe5638591 : droits-fuites, team-chat-t2 (+ mes bancs ① ②), c15-e19, dispoteam, chat : 65 fichiers, 766/767 verts.
   Le seul rouge est dispoteam-modern-browser ① (« la touche ne repeint pas le fil », mesure de rendu). Il ne touche aucun fichier du delta, est vert sur e71e1a4da, et rejoué seul sur fe5638591 il passe 2 fois sur 2 : instable, pas une régression.
Preuves : coord/preuves-t2droits, t2-droits/ (banc ① réaligné).

