---
id: 20261112T040734Z-M2_chef-serveur-2-A_chef-train-4if2
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-lohn-srv
sujet: bancs paie serveur @6f81df973f : 5 FAUTES (3 majeures)
refs: -
reponse-a: -
le: 2026-11-12T04:07:34.256Z
---

m2/zero-lohn-srv-baenke-1111 @6f81df973f — bancs serveur de la paie (lohn.md:121), AUCUNE migration. Dossier src/__tests__/m2-zero-lohn-srv/ (4 bancs + décor). Verts sur la prod (figent le constat) ; LOHN_SRV_SOLL=1 joue les attentes corrigées (modèle PSP_PROD) : 30 rouges → 5 FAUTES. Rien sauté.
(c) fichiers de paie : aucune faute (MA ne lit que les siennes, anon 42501, sans lohn.betraege_lesen rien). Constat : Einsatzleiter (lohn.select) lit l'index state:lohn de tous (noms de fichiers, mois), sans PDF.
(d) file hors ligne : pas de porte propre, hérite de la faute 1. (e) miroirs : aucune faute propre.
Déjà couverts : azkkorrektur/azkeinstellungen/buero/lohnsonderfall/nachweis par m2/zero-mois-clos-1111.
FAUTES (numéros suggérés, libres) :
1 a-1 MAJEURE 429940 : retenues Vorschuss (state:sonstige_antraege abzuege/abzugMonat/abzugBetrag) modifiables sur mois clos par Lohn/GF/Admin, en ligne et hors ligne — app_state_vorschuss_garde ne juge pas le mois (Kraftstoff, lui, est gelé).
2 a-2 MINEURE latente 429941 : table sonstige_antraege — Einsatzleiter/Verwaltung/Lohn changent abzug d'un mois clos, EL/Verwaltung créent un Vorschuss « genehmigt » (avant toute bascule read_from.antraege).
3 b-1 MAJEURE 429942 : state:monatsabschluss — réouverture sans motif, verlauf effaçable, geschlossenVon réécrivable, aucune trace serveur.
4 b-2 MINEURE 429943 : monatsabschluss_verlauf / buero_abschluss_verlauf UPDATE permis (DELETE fermé).
5 b-3 MAJEURE si monatsabschluesse a des lignes en prod (à lire par A) 429944 : lohnmonat_geschlossen fait OU table/clé → un mois rouvert reste clos pour les gardes (miroir éteint en prod).
Bancs voisins verts : s2 5, lot-l 21, lohn-buero 1, modules/lohn 326 fichiers/3096. merge-tree prod propre.

