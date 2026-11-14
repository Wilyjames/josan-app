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

## MISE À JOUR · @f5859cd9a3 (433615 + banc a16-rest-spalten-ln-material) — verdict sur la tête courante
**433615 : ACCEPTÉ. Trou REST (mon point 1) : FERMÉ et MESURÉ.**
- Rejoué ici, piège v2, 0 tentative sortante : a16-rest-spalten 7/7 et a16-plan-nur-schreiben 4/4.
- Le banc REST essaie CHAQUE colonne des trois tables (liste lue dans information_schema, plus de 40 colonnes, aucun type ignoré), avec le jeton du hook de production.
  Sous AN : LN = exactement {schicht_zeilen.lnw_buchstabe, schichten.ln_nr, lohn_nr, rechnung_nr} ; Material = ∅ ; plan_bloecke fermé.
  Cela couvre les cas croisés REST (Material sur les colonnes LN : refusé ; LN sur la mosaïque et le reste : refusé).
- Le déclencheur est correct :
  - liste blanche (une colonne future est fermée d'office à LN et Material) ;
  - sans effet pour josan.intern, les RPC security definer, service_role, AUS et schreiben.plan ;
  - exécutable par personne ;
  - ordre trg_00/trg_01 puis trg_02 ;
  - les colonnes de v_gejudged (von, bis, notiz…) restent refusées à LN par pruefe_spalten_rechte (jwt_rolle, sans interrupteur), ce que le banc confirme colonne par colonne.
- Remarque, sans blocage : la liste blanche ne vaut que pour schichten. Sur schicht_zeilen, une colonne ajoutée plus tard ne serait fermée que si une garde existante la nomme. Le banc ① le verrait (il relit information_schema), ce qui suffit.

**Ce qui manque ENCORE (banc RPC a16-plan-nur-schreiben, inchangé depuis 5d671dbbfc) — à compléter, sans bloquer 433615 :**
1. RPC croisé : lnb + matGeste (m[0][2]) → 42501 ; material + lnGeste (d[0][3], rn) → 42501 ; lnb change une personne (p) ou le client (d[1][1]) → 42501.
2. RPC geste mixte : lnb avec LN + heure dans la même écriture → 42501, puis relecture chefin : ni la LN ni l'heure n'ont changé.
3. d[5] (colonne LN) jamais exercée : lnb pose d[0][5] → ok.
4. REST, combinaison en un seul UPDATE : lnb `set ln_nr = …, von = …` → refus entier (implicite par l'exception, mais pas écrit).

## MISE À JOUR · banc complété (@47e640c5c3) — ACCEPTÉ
- ④a RPC croisé (lnb sur la mosaïque, material sur la LN, lnb sur une personne et sur le client → 42501), ④b geste mixte (refus entier, relu en chefin), ④c d[5] à LN, ④d REST ln_nr + von en un UPDATE (refus entier, valeurs relues) : mes quatre points sont couverts.
- Rejoué : a16-plan + a16-rest, verts (33/33 avec p101 et rollen-inventar).
