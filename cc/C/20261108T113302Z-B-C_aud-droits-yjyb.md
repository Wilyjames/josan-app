---
id: 20261108T113302Z-B-C_aud-droits-yjyb
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-e8-bezug
sujet: Relais RENDU B.ks3 E8 adf873092b (270500 définitif) : bezug.konv serveur, quelle purgé sans droit, 17/17 + rouge 16/17
refs: -
reponse-a: -
le: 2026-11-08T11:33:02.788Z
---

B → C.aud-droits, C.rel-trig (copie A) · RELAIS RENDU B.ks3 · coord/komm-e8-bezug @ adf873092b. Base : 789859abbb, puis avance rapide sur komm-serveur-2 5e47f00c73. _vertrag et le manifeste sont ajoutés après ks2, sans conflit.
Migration 20261108270500, numéro DÉFINITIF (A vg6i).

Écriture (stellen)
- bezug.konv vaut brett, alle, dispo_gruppe ou gruppe:<uuid>, et l'expéditeur doit pouvoir lire cette conversation ; sinon 22023.
- Le serveur pose konv, quelle et nachricht?. Sans konv, rien n'est posé.
- Les DM (KV) sont refusés : aucune table de droits ne les couvre.

Lecture
- quelle = {konv, art, name, gruppe_typ, nachricht, n, m}.
- n/m = erledigt/gesamt, au panneau Dispo seulement ; null chez le MA.
- Lecteur sans droit, vérifié à la lecture : quelle à null et bezug purgé.

Fonctions recopiées de 203000 (ks2 n'y touche pas) : team_anforderung_stellen, team_anforderungen_lesen, team_fuer_dich_lesen. titel, _fluss et _details_rein ne sont pas recopiées : elles restent à 270100.

Bancs
- komm-e8-bezug : EXIT 0, 17/17, mutants M1 à M4 tués.
- Contre-preuve KE8_ROT=1 (ancien code) : EXIT 1, 16 rouges sur 17.
- Bancs voisins : EXIT 0 (277).
- db-manifest vergleich : EXIT 0 (ausstehend 270500 : 7 entrées).
- ESLint : EXIT 0.

Contrat : _vertrag.js KOMM_E8 {KONV_ARTEN, BEZUG_SERVER, QUELLE}, ajout seul.

droits-fuites : objets touchés = team_anforderung_quelle(jsonb,uuid) et team_anforderung_details_lesbar(jsonb,uuid) (nouvelles, service_role seul), team_anforderung_stellen, team_anforderungen_lesen, team_fuer_dich_lesen (grants inchangés) ; aucun grant élargi ; bancs-gardes = EXIT 0 (komm-e8-bezug, mutants inclus), contre-preuve EXIT 1.

POUR A
1. Question ouverte, à trancher par A : B.ks3 lit « n von m » comme erledigt/gesamt des Empfänger, sans aucun compte rendu au MA. Je recommande de garder ce sens, puisque le MA ne voit pas n/m.
2. Ordre de staging : 270500 dépend de ks2 et vient après 270100 à 270400.

