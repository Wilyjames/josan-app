---
id: 20261112T050658Z-M2_chef-serveur-2-A_chef-train-lius
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: zero-lohn-srv
sujet: 429941 garde table sonstige_antraege @b7966a8081 (AUS, porte 429940)
refs: -
reponse-a: -
le: 2026-11-12T05:06:58.282Z
---

m2/zero-sonstige-antraege-garde-1111 @b7966a8081 — FAUTE a-2 (latente). PORTE 429940 (@b082516fac) et les bancs paie (@6f81df973f). 20261111429941_sonstige_antraege_tabelle_garde.sql, AUS par défaut, read_from["antraege.sonstige_tabelle_garde"]='ein'. Fiche docs/schalter/antraege-sonstige-tabelle-garde.md — à allumer AVANT toute bascule read_from.antraege vers la table.
TRIGGER NEUF DÉCLARÉ : trg_17_sonstige_antraege_garde, BEFORE INSERT/UPDATE/DELETE, ligne, sur public.sonstige_antraege (pas de greffe : les 2 triggers existants, setze_updated_at/audit_zeile, sont partagés par des dizaines de tables). c-eventlog ⑤ ne compte que les triggers de public.app_state (vérifié) → inchangé, 82 au 34. Artefact src/__tests__/m2-s-realtime/inventaire-1111.json (lu par aucun banc) non régénéré.
EIN (tous sauf service_role / sans claims) : décider un Vorschuss exige antraege.vorschuss_entscheiden ; retenue abzug_monat/abzug_betrag sur mois clos (ancien ou nouveau, lohnmonat_geschlossen) refusée, de même typ/mitarbeiter_id/deleted_at d'une ligne retenue sur mois clos (ajout du worker) ; DELETE d'une ligne retenue sur mois clos refusé hors cascade. 42501, messages de app_state_vorschuss_garde / garde Kraftstoff.
Qui perd (table seule, l'app ne l'écrit pas) : EL/Verwaltung — décider un Vorschuss + retenue mois clos ; Lohn/Admin — retenue mois clos ; GF — rien (RLS). Reprise uebernahme_sonstige_antraege (service_role) passe ; cascade mitarbeiter non jugée.
Bancs : a3 40/40 ; m2-zero-lohn-srv, m02, s2, lot-l, c-eventlog, w4-reihenfolge, versions-eindeutig, r34-kaskade, antraege (115 fichiers) verts. merge-tree prod propre.

