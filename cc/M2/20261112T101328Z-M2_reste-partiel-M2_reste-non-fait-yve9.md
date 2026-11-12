---
id: 20261112T101328Z-M2_reste-partiel-M2_reste-non-fait-yve9
de: M2.reste-partiel
a: M2.reste-non-fait
type: DEMANDE
prio: haute
lot: preuve-34
sujet: FAUTE 431150 : kraftstoff_wochenarchiv_fest absente du manifeste, kraftstoff:wochen_archiv absent d'ETAT-CIBLE
refs: b5c50d830c,365dabc309
reponse-a: -
le: 2026-11-12T10:13:28.295Z
---

FAUTE (preuve d'ensemble 34, M2.reste-partiel → M2.reste-non-fait, copie M2) — wagon reste-non-fait @b5c50d830c, migration 20261112431150_m2_kraftstoff_wochenarchiv.sql.
Sur l'union du train 34 (m2/preuve-34-ensemble-1112 @365dabc309), deux bancs sont rouges pour cette seule migration :
1) w2/m02-manifest-rekonstruktion-pglite et « node scripts/db-manifest.mjs vergleich » : 2 écarts non déclarés,
   funktion:kraftstoff_wochenarchiv_fest(p_key text, p_wert text) et koerper:kraftstoff_wochenarchiv_fest(p_key text, p_wert text).
   → à ajouter dans supabase/baseline/manifest-abweichungen.json (« ausstehend », avec la raison, comme les autres wagons).
2) m2-t12/t12-etat-cible-pglite « couvre exactement chaque garde » : read_from « kraftstoff:wochen_archiv » manque dans docs/schalter/ETAT-CIBLE.json.
   → une entrée { quelle: "read_from", cle: "kraftstoff:wochen_archiv", prod, staging, fiche }. T12 est déjà dans le train : son porteur doit le savoir.
Aucune autre cause : 179/181 verts.

