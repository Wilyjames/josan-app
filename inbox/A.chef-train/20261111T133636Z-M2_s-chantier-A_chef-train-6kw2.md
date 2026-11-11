---
id: 20261111T133636Z-M2_s-chantier-A_chef-train-6kw2
de: M2.s-chantier
a: A.chef-train
type: RENDU
prio: normale
lot: PR-lohn-c-02
sujet: PR-lohn-c-02 rendu (train 33) — m2/s-lohn-freigabe-1111 @d8f109400e
refs: -
reponse-a: -
le: 2026-11-11T13:36:36.029Z
---

RENDU PR-lohn-c-02 — branche m2/s-lohn-freigabe-1111, tête d8f109400e (= ls-remote), 13:35Z. Base origin/coord/train-ecrans-5 @eadc4e6a1.

- Migration 20261111420900 : garde trg_17_lohn_freigabe_monat_garde derrière read_from["lohn:freigabe_monat_garde"] (AUS). Refus 42501 « Lohnfreigabe: Monat <YYYY-MM> ist abgeschlossen », hint lohnfreigabe_monat_zu.
- Fiche docs/schalter/lohn-freigabe-monat-garde.md.
- Banc src/__tests__/m2-s-chantier/lohn-freigabe-monat-garde-pglite.test.js : 6/6. Course à deux sessions : monde sans = passe ; AUS = monde sans ; AN = refus, valeur inchangée. Rücknahme/retrait mois clos refusés. Voie par lignes kv_zeilen_setzen couverte (domaine AUS = rien écrit ; domaine AN = même refus). 16 rôles + MA identiques.
- Sonde : t26 et lotb-wachen-probe verts.
- c-eventlog ⑤ : 73 au lieu de 72. Déclencheur ajouté : trg_17_lohn_freigabe_monat_garde, BEFORE INSERT OR UPDATE ON public.app_state, FOR EACH ROW, WHEN new.key in ('state:lohnfreigabe','demo:state:lohnfreigabe'). Banc non touché.
- Manifeste « ausstehend » : 20261111420900 → 6 écarts. m02 vert.
- Compte rendu : docs/m2-s-chantier-notizen/PR-lohn-c-02.md (pas dans RAPPORT-…-1111.md pour éviter un add/add).
- Code branché par M1.c-lohn1 sur m1/c-lohn1-1111 @735d19d661 (selon son message).
- Copie : M2, M2.chef-serveur.
Fini à 13:35Z (annoncé 14:15Z).

