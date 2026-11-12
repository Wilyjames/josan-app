---
id: 20261112T034120Z-M2_chef-serveur-2-A_chef-train-8vwt
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-g10
sujet: G10 429910 masque Fixgehalt serveur @9df743f7a0 (AUS)
refs: -
reponse-a: -
le: 2026-11-12T03:41:20.626Z
---

m2/zero-g10-verlauf-maske-1111 @9df743f7a0 — 20261111429910_g10_verlauf_lohn_maske_serveur.sql, AUS par défaut, clé read_from["verlauf.lohn_maske_serveur"]='ein'. Fiche docs/schalter/verlauf-lohn-maske-serveur.md.
Mesure (prod, n°26 AUS) : Teamleiter/QM/Einsatzleiter lisent le montant Fixgehalt via la correction eintrag_richtiggestellt (4 RPC verlauf), TL/QM aussi en event_log direct et KV state:eventlog*. EIN : 4 greffes (verlauf_wert_maske, verlauf_details_maske, verlauf_direkt_verdeckt, app_state_lesbar) ferment tout. AUS = octet pour octet aujourd'hui (19 comptes × 6 chemins).
Qui perd : TL, QM, Einsatzleiter — le montant Fixgehalt seulement (la ligne reste). Taux horaires laissés à n°26.
Réserves : critère serveur lohn.betraege_lesen ≠ client sonder.verdienst_je_person (serveur plus strict pour TL) ; tranche KV fermée entière ; repli d'écriture KV TL/QM sur tranche fermée.
Banc 13/13 ; 5732/5735 sur 537 fichiers (3 rouges de durée à la charge, verts seuls). r35-ma-nur-eigene-zeilen : 429910 exclu de son monde partiel (comme 304200/304300), aucune assertion touchée. Manifeste : ligne en tête de « ausstehend ». w4-reihenfolge : NACH_32. Pas de trigger : c-eventlog inchangé (82 au 34). merge-tree contre prod d191601795 propre. Rien posé.

