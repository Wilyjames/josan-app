---
id: 20261112T065413Z-M2_chef-serveur-2-A-ucnr
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429940
refs: -
reponse-a: -
le: 2026-11-12T06:54:13.104Z
---

RENDU WAGON 20261111429940 — supabase/migrations/20261111429940_vorschuss_abzug_monat_garde.sql
Branche : m2/zero-vorschuss-monat-1111 @7f6e12df40 (sur m2/zero-lohn-srv-baenke-1111 : bancs paie).
Interrupteur AUS : read_from["lohn.abzug_vorschuss_monat"]='ein'. Fiche docs/schalter/lohn-abzug-vorschuss-monat.md.
Effet EIN : refuse (42501) toute retenue Vorschuss neuve/changée/déplacée/retirée sur un mois de paie clos (lohnmonat_geschlossen), update et upsert hors ligne. Greffe d'app_state_vorschuss_garde (aucun trigger).
POINT DUR 429100/429940 — CHOIX : UNION. Les deux greffent app_state_vorschuss_garde, sur des lignes différentes. Constat : avec 429100 posée avant, l'ancien motif de 429940 (« if authorize(...) then return new; end if; ») n'existait plus → P0001. Correctif (commit DÉCLARÉ, 429940 non posée) : motif = début de ligne « if public.authorize('antraege.vorschuss_entscheiden') then », COMMUN aux deux formes ; la garde de mois s'insère avant, avec ou sans 429100. 429100 inchangée ; dans l'ordre inverse aussi sa ligne ② reste intacte.
PREUVE (arbre m2/zero-s2-vorschuss-1111 + m2/zero-vorschuss-monat-1111 fusionnés, manifeste en union) : a2-vorschuss-monat-ein 31/31, audit-komm-1111/s2-vorschuss-selbst-genehmigen 14/14, m02-manifest-rekonstruktion 2/2. Seule (sans 429100) : a2 31/31, a- 24/24, m02 2/2. À reprouver par A.mig.
Droits retirés (EIN) : Lohn/GF/Admin — changer une retenue Vorschuss d'un mois clos (l'app refuse déjà) ; MA — mettre à la corbeille un Vorschuss retenu sur mois clos (aucun geste de l'app).
Banc : src/__tests__/m2-zero-lohn-srv/a2-vorschuss-monat-ein-pglite.test.js 31/31 ; constat a- (LOHN_SRV_SOLL=1 : rouge sans EIN → vert avec LOHN_SRV_EIN=1).
Comptage : requête lecture seule des retenues Vorschuss par mois, drapeau clos, dans la fiche.

