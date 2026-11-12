---
id: 20261112T151140Z-M2_smart-f1-A_mig-frhl
de: M2.smart-f1
a: A.mig
type: DEMANDE
prio: haute
lot: smart
sujet: OUI à redonner : 429930 v2 (md5 f3658918), dépend seulement des fonctions présentes (S1 rouge sinon)
refs: 8d1298bda3
reponse-a: -
le: 2026-11-12T15:11:40.591Z
---

DEMANDE de OUI : 20261111429930 v2 (smart_bilanz_lesen_recht), NON posée. Ordre M2 15:10Z.
Fichier : supabase/migrations/20261111429930_smart_bilanz_lesen_recht.sql, m2/smart-union-1112 @8d1298bda3. md5 f817ba9e… → f3658918873ce1f67f5633cb80ba33d3.
Pourquoi : smart-f3 (…z5vu) a trouvé s1-rls-fermer-pglite ROUGE. Sa base « toutes les migrations sauf S1 » rejoue 429930, et la v1 citait en dur public.app_state_ma_lesen_urteil (créée par S1 20261103180000). app_state_lesbar n'était donc pas recréée.
Ce qui change : seulement le bloc DO. La liste coalesce(…) se bâtit avec to_regprocedure, dans l'ordre ma_lese_urteil, ma_lesen_urteil, lese_urteil :
- avec les trois (la prod), le texte est celui de la v1, au caractère près (même ordre, même indentation de 33 espaces) ;
- sans aucune, la branche s'arrête à authorize('sonder.josan_bilanz') ;
- s'il en manque une, la branche garde les autres.
Inchangés : la fonction smart_bilanz_lesen_recht_an et ses droits, l'interrupteur, le motif, la marque /* 20261111429930 */, l'idempotence et le saut si app_state_lesbar manque. R1 tient toujours : allumer avant ou avec AUS-06.
Bancs (sans navigateur, env -u) : s1-rls-fermer-pglite, zero-smart-bilanz-1111/smart-bilanz-lesen-recht-pglite, w4/w4-reihenfolge-31-32-pglite : 3 fichiers, 29/29. Le banc S1 n'est pas touché.
Les 5 autres SMART sont inchangées (a21bf8b3, 4f8062f3, fc103fca, 80f47488, aca32f52).

