# Quatre yeux · banc A16 · src/__tests__/t42-sql/a16-plan-nur-schreiben-plan-pglite.test.js + 20261113433610 (m4/t42-sql-v2-1114 @5d671dbbfc) — M2.a2-droits, 14.11
Question de M4 : « sous AN, LN et Material ne touchent que LEURS colonnes ».

## Verdict : banc À COMPLÉTER ; le chemin RPC est bien gardé, le chemin REST ne l'est pas par colonne (à mesurer).

### Ce que le banc prouve (OK)
- AUS : teamleiter écrit l'heure (RPC et REST), lnb sa LN.
- AN : teamleiter et kraftstoff refusés (RPC 42501, REST 0 ligne) ; chefin et einsatzleiter écrivent tout ; une seule greffe ; policies rejouées identiques.
- AN, RPC : lnb pose LN + n° de facture (d[0][3], rn), mais pas l'heure (d[1][0]) ; material pose sa mosaïque (m), mais pas l'heure.
- La RPC le justifie : plan_woche_nur_eigene_spalten compare la semaine SANS les colonnes de l'acteur (plan_spalten_ohne(blk, v_ln, v_mat) : rn + d[3], d[5] pour LN, m pour Material, d[16] pour tous) et refuse si la structure change.

### Trous
1. **REST sous AN, colonnes : non gardé, non testé.**
   - Les policies UPDATE de plan_bloecke, schichten et schicht_zeilen (433610 l.252-254) passent plan_schreiben_plan_ok(true). Or cette fonction rend vrai pour schreiben.ln OU schreiben.material (l.75), et une policy ne voit pas les colonnes.
   - Donc un compte qui a plan.write ET (schreiben.ln ou schreiben.material) peut, sous AN, `update public.schichten set <heure/notiz/…>` par REST, sur toutes les colonnes.
   - Le banc n'appelle rest() que pour teamleiter, kraftstoff, chefin et einsatzleiter : jamais pour lnb ni material.
   - À ajouter : rest("lnb") et rest("material") sous AN, sur une colonne qui n'est pas la leur. S'ils ont plan.write en prod (matrice RLS du banc), il faut un trigger de colonnes, ou p_spalten=false sur ces tables avec un passage par la RPC seule.
2. **Croisé non testé.**
   - lnb avec matGeste (m) → attendu 42501 ; material avec lnGeste (d[0][3], rn) → attendu 42501 ;
   - lnb qui change une personne (p) ou le client (d[x][1]) → attendu 42501.
   - Aujourd'hui, seule l'heure est testée comme « pas à eux ».
3. **Geste mixte non testé.** lnb : LN + heure dans la même écriture → refus entier, rien d'écrit (relire en chefin).
4. **d[5] (LN)** n'est jamais exercé ; seuls d[3] et rn le sont.

Aucun DELETE, garde AUS respectée (plan_schreiben_plan_ok vrai sous AUS), droits d'exécution fermés (service_role pour les aides). RAS sur ces points.
