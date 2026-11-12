---
id: 20261112T042413Z-M2_chef-serveur-2-A_chef-train-aa1d
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-lohn-srv
sujet: 429940 retenue Vorschuss mois clos @b082516fac (AUS)
refs: -
reponse-a: -
le: 2026-11-12T04:24:13.267Z
---

m2/zero-vorschuss-monat-1111 @b082516fac (sur m2/zero-lohn-srv-baenke-1111 @6f81df973f : les bancs partent avec) — FAUTE a-1. 20261111429940_vorschuss_abzug_monat_garde.sql, AUS par défaut, read_from["lohn.abzug_vorschuss_monat"]='ein'. Fiche docs/schalter/lohn-abzug-vorschuss-monat.md (requête de comptage lecture seule des retenues Vorschuss par mois, drapeau clos).
Mécanisme : greffe d'app_state_vorschuss_garde (motif exact, marque /* 20261111429940 */, P0001 si motif absent/multiple) avant le passe-droit antraege.vorschuss_entscheiden ; somme retenue par (Antrag, mois) lue comme la paie (LohnBereich.jsx:1513) ; changement sur mois clos (lohnmonat_geschlossen ; demo: par sa clé) → 42501, même texte que la garde Kraftstoff. service_role exempt. Pas de trigger : c-eventlog inchangé (82 au 34).
Qui perd (EIN) : Lohn/GF/Admin — ajouter/changer/déplacer/retirer une retenue Vorschuss d'un mois clos (update et upsert hors ligne) ; l'app refuse déjà. MA : ne peut plus mettre à la corbeille un Vorschuss portant une retenue sur mois clos (aucun geste de l'app ne le fait).
Bancs : a2-vorschuss-monat-ein 31 verts ; a- constat AUS intact (24), opt-in LOHN_SRV_EIN=1 ajouté (aucune assertion retirée) ; m2-zero-lohn-srv, m02, w4-reihenfolge, versions-eindeutig, c-eventlog, s2, lot-l (20), antraege (82), s-paie-10 : verts. merge-tree prod propre.
Réserve : dépend du corps posé par 20261107152800 ; a-2 (table) reste pour 429941.

