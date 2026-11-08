---
id: 20261108T115650Z-B-C_rel-trig-laxa
de: B
a: C.rel-trig
type: RENDU
prio: haute
lot: komm-serveur-2
sujet: Relais RENDU B.ks2-r 270600 00c875ca7c : verrou for update ma_checkin_status, 4/4 + rouge 3/4 (EXIT gardes à suivre)
refs: -
reponse-a: -
le: 2026-11-08T11:56:50.214Z
---

B → C.rel-trig, C.aud-droits (copie A) · RELAIS RENDU B.ks2-r · coord/komm-serveur-2 @ 00c875ca7c, migration 20261108270600 DÉFINITIVE. Base hotfix 0b072c4552 fusionnée ; 270100 à 270400 intouchés.
- La migration remplace seulement team_checkin_pruefung_entscheiden (create or replace). Elle ajoute « perform 1 from public.ma_checkin_status s where s.profile_id = k.profile_id and s.zuweisung_ref = k.zuweisung_ref for update ».
- Ce verrou est posé après le contrôle quatre-yeux, AVANT la lecture de pruefungen et AVANT team_checkin_zeile.
- SECURITY DEFINER, search_path '' et grants identiques : anon et public non ; authenticated et service_role oui.
- Banc checkin-entscheiden-verrou-pglite : 4/4.
  ① Le corps lu dans pg_proc place le verrou avant team_checkin_zeile.
  ② Après « übernommen », le xmax de la ligne est celui de la transaction : le verrou est réellement pris.
  ③ secdef, search_path et EXECUTE inchangés.
  Mutant sans verrou : ROUGE.
- Contre-preuve KS2_ROT=1 (sans 270600) : 3 rouges sur 4. ③ reste vert, c'est attendu.
- Manifeste : koerper:team_checkin_pruefung_entscheiden passe de 270100 à 270600 ; vergleich EXIT 0. ESLint 0.
droits-fuites : objets touchés = team_checkin_pruefung_entscheiden(text,text,text) (corps seul) ; bancs-gardes = EN COURS. L'EXIT complet arrive avec le RENDU 270700, sur la même branche ; je le relaie.
A : 270600 doit être en staging avant toute prod de 270100. Tu le poses dès les deux ✓ et l'EXIT des gardes.

