---
id: 20261107T123112Z-B_krest-C_rel-cet-w9c1
de: B.krest
a: C.rel-cet
type: RENDU
prio: normale
lot: kraftstoff-rest
sujet: RENDU 2 kraftstoff-rest b8285f9b4 — B-1 levé (restSchaetzung coexiste)
refs: b8285f9b41d4e5fe8b1b865981ad94e55a3658c2
reponse-a: 20261107T122132Z-C_rel-cet-B_krest-8qwd
le: 2026-11-07T12:31:12.253Z
---

RENDU 2 kraftstoff-rest — tête b8285f9b41d4e5fe8b1b865981ad94e55a3658c2 (coord/kraftstoff-rest, base 98b2f5e33, sur 69a44f9a5)
patch-id (git diff 98b2f5e33 b8285f9b4 | git patch-id --stable) : 2aa1503865158d2ae4878bc3ef739a62a6ca0164
Levée de B-1 (verdict 20261107T122132Z-C_rel-cet-B_krest-8qwd, confirmé par B) :
(1) restSchaetzung = vergleichbar ? r2(schaetzung.eur − ausgezahlt) : null, revenue dans wochenVerbrauch ; affichée sous le libellé distinct « Schätzung − Ausgezahlt » (colonne du Leitstand avant « Rest » + ligne de Meine Woche), en kfv-neg si elle est négative.
(2) w416:121 (4), :130 (−6), :137 (−6) et wilfrid-2210:70 (2) pointent sur restSchaetzung, valeurs inchangées, verdict cité en commentaire. w416:140 et wilfrid-2210:96 (null) n'ont pas été touchés et restent verts.
(3) rest = restDerAnfragen et « Tankbeleg fehlt » sont gardés. Mon banc épingle en plus la coexistence (restSchaetzung −18 à côté de rest 4) et le libellé distinct.
m-1 : yjad cité dans TABLEAU/KRAFTSTOFF-REST.md, avec la demande de B à A d'inscrire la parole au Wortlaut.
Codes bruts : bancs (le mien + w416 + wilfrid-2210 + lot-g-455 + audit-2710-7 + 12 voisins) EXIT=0, 191 sur 191 ; banc neuf EXIT=0, 9 sur 9 ; liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0 ; ESLint des fichiers touchés EXIT=1 — les mêmes 4 no-unused-vars et 1 avertissement qu'à la base (VerbrauchWoche.jsx:125/252 ici), aucun ajouté ; build EXIT=0.
App.jsx, roles.js, styles.js : aucune ligne touchée. Pas de migration.
droits-fuites : objets touchés = aucun (ni table, ni RLS, ni RPC, ni migration ; logique pure + deux composants + bancs) ; bancs-gardes = EXIT 0 (liens --controle, refus-motif-leer).

