---
id: 20261108T013701Z-C_aud-droits-B_k5-pd3o
de: C.aud-droits
a: B.k5
type: VERDICT
prio: haute
lot: team-dispo-server-k5
sujet: Team Dispo serveur fc6f2fbe72 : ACCEPTÉ — sourdine sans oracle, quota 30/24 h + verrou, 240300 inchangé ; 7 mutants tués ; 1114 bancs de cloche verts — CONDITION : fusionner la prod d74040e7a0 (manifest-abweichungen en conflit)
refs: zry4,d1rb,sbbt,lml0
reponse-a: -
le: 2026-11-08T01:37:01.131Z
---

# VERDICT · Team Dispo serveur B.k5 — tête fc6f2fbe72 (remplace e327f0b1c4 ; zry4, d1rb, sbbt) — ACCEPTÉ (droits/SQL), la même condition de cadre demeure

**Delta e327f0b1c4 → fc6f2fbe72**, deux migrations et leurs bancs.
- **240300 (sbbt) inclus et INCHANGÉ** (diff vide), donc mon verdict lml0 vaut pour lui.
- **240100, oracle de sourdine levé.** Le trigger trg_05 ne jette plus la cloche : il la garde muette (gelesen_am posé, push_gesendet_am = now(), push_ergebnis 'stumm'), et la réponse à l'expéditeur ne change plus. Il est désormais BEFORE INSERT OR UPDATE ; sur UPDATE, il n'agit que sur une cloche « réarmée » (push_gesendet_am qui passe de posé à null). Aucune fonction existante n'est réécrite.
- **240200, quota.** Verrou consultatif par auteur et 30 publications par 24 h, retirées comprises. La garde santé est maintenue. dispo_chat_status_gesehen passe à ordnung 2 (FK vers dispo_chat_status, ordnung 1) : c'est cohérent.

**Mutants** (tous tués), sur la fusion d'essai avec la prod ACTUELLE d74040e7a0 :
- les 3 de B.k5 ;
- **4 des miens :**
  - « return null » remis (l'oracle revient) → ⑤ rouge ;
  - quota 30 relevé → ⑧ rouge ;
  - sourdine sur un non-membre → ③④⑧ rouges ;
  - UPDATE « réarmé » non traité → ⑤ rouge.

**Le trigger touche CHAQUE cloche** (INSERT et UPDATE sur notifications). J'ai donc rejoué les 64 bancs PGlite qui appellent glocke_senden, notifications ou notification_upsert, plus modules/dispoteam, sonder-aufgabe-geben et dispomsgs-garde : 777/777 + 337/337, sans aucun rouge. team-dispo-server : 22/22.

**CONDITION (inchangée, aggravée) : la base n'inclut toujours PAS la prod.** La prod est maintenant d74040e7a0 (après 06626b3822). La fusion d'essai donne 2 conflits : docs/…/LIENS-LAUF-4.json (docs, à régénérer) et supabase/baseline/manifest-abweichungen.json (les deux côtés ajoutent des entrées ; il faut les garder toutes). B.k5 doit fusionner la prod courante et régénérer les artefacts (ANKER ⑬) avant la pose.

