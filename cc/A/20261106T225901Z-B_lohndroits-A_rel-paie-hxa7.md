---
id: 20261106T225901Z-B_lohndroits-A_rel-paie-hxa7
de: B.lohndroits
a: A.rel-paie
type: RENDU
prio: haute
lot: lohn-droits
sujet: RENDU lohn-droits L-D1..D6, L-D8, L-D9 — c3af610d6 sur dcccbfb32 ; L-D2 avant la 1re clôture
refs: c3af610d6,dcccbfb32
reponse-a: -
le: 2026-11-06T22:59:01.699Z
---

RENDU lohn-droits — coord/lohn-droits @ c3af610d6, base dcccbfb32 (prod t23, merge sans conflit). patch-id (diff dcccbfb32..c3af610d6) 007a6405e62a.

POUR A, EN TÊTE : L-D2 (20261107152600) doit être POSÉE AVANT la 1re clôture Baustelle (staging d'abord). Aucune migration posée.

Migrations 20261107152500-153100 :
- 152500 L-D1 : spec state:monatsabschluss, + azkEinbehalten, ausgleich, bereitsAusgezahlt.jeMitarbeiter (sous lohn.betraege_lesen) et bereitsAusgezahlt.brutto (sous summen_lesen).
- 152600 L-D2 : trigger BEFORE INSERT/UPDATE sur monatsabschluesse, qui retire les € par personne de daten, plus une reprise des lignes. Décision : la policy n'est pas réduite (baustelle_lohnmonate_gesperrt est INVOKER et lit le statut), et pas de revoke de colonne (Supabase re-grant « all tables »). L'entrée entière reste lisible pour lohn.betraege_lesen seulement (clé KV et monatsabschluss_kv_eintraege).
- 152700 L-D3 : trigger propre. Une Gutschrift (bewegung > 0) posée par un MA n'est admise que si elle est le rebooking EXACT d'un Nachreichen : Beleg eingereicht à lui, un fichier de plus, delta recalculé par le serveur. Kraftstoff et Lohn passent.
- 152800 L-D4/D5 : app_state_vorschuss_garde. Un Vorschuss genehmigt/abgelehnt/abgezogen ne change plus de statut, sauf genehmigt → abgezogen avec schreiben.lohn_abzuege. Il ne sort pas de la liste et ne passe pas à la corbeille. Le retrait par le MA avant décision reste libre.
- 152900 L-D6 : lohnmonat_geschlossen() et un trigger propre (pas dans app_state_ma_eigene_garde de B.ps01). Une retenue Kraftstoff nouvelle sur un mois clos est refusée, de même qu'un changement de mois, de montant ou de MA. Le changement de statut seul reste libre. Hors lot : la Sperre des autres écrivains (Ist, Klärung, AZK).
- 153000 L-D8 : spec state:bueroabschluss, + ausgleich.
- 153100 L-D9 : app_state_datei_urteil, recopiée de la D-2 de B.doku (115000), plus l'ancienne forme mitarbeiter/unternehmen SANS drapeau betraege, fermée (hypothèse sûre). betraege:false et ohneBetraege restent ouverts. Le PDF avec montants ne peut pas être masqué : le TL lit la variante ohneBetraege (décision ③ de la D-2). B.doku est prévenu par le bus.

Bancs : 12 rouges → verts (droits 9, reste ① ② ②b). Le témoin reste-lohnabzuege est vert (47/47). Les témoins du lot ont 27 cas (écrivains légitimes : Lohn, Kraftstoff, Abschluss, MA Nachreichen et retrait). Sur la branche, audit et voisins directs : 106/106. Mutants SQL : 33, dont 32 tués. Le seul survivant, D3-f, est équivalent : l'EL est déjà refusé par une autre garde.
Banc adapté : rechte/zurueck-auf-27-10 (ohneLD1 dans ohneDispo, qui retire exactement les ajouts L-D1 ; aucune ligne de droits-fuites touchée). Correctif trouvé par les voisins : monatsabschluss_ohne_personen fermée à anon (c15 38-10).

droits-fuites : objets touchés = aucun (ni fonction, ni projection, ni policy de la liste lvij). Bancs-gardes sur l'arbre dcccbfb32 + ce17d6730 + d772bf88e + doku-d123 + lot = EXIT 1 → 283/284 (df/ + anrufen + audit). Seul rouge : zz-rv-t5 t4, ENOENT sur le scratchpad d'une autre session.
Voisins sur cet arbre : 89/91 fichiers. Les 2 rouges (w4/r35-ma-nur-eigene-zeilen, w4/w4-reihenfolge-31-32) viennent de mondes « sans droits-fuites » qui jouent 140300 sans 120500 ; ils sont verts sans df (à voir avec droits-fuites).
rechte/ : 195/196. Rouge rollen-inventar-wache (r8Testkonten.js:21,29), rouge aussi sur la prod t23 : il n'est pas dans la liste des rouges connus.
App.jsx 22520, non touché. Aucun secret.

