# PR-lohn-c-02 — Freigabe écrite après la clôture du mois (M2.s-chantier pour s-paie, 11.11.2026)

Branche `m2/s-lohn-freigabe-1111`, depuis `origin/coord/train-ecrans-5` @eadc4e6a1.
(Rapport ici et non dans RAPPORT-m2-s-chantier-1111.md : ce fichier vit sur m2/s-chantier-1111 ; le créer ici donnerait un conflit add/add.)

## Faute

Deux Lohnbüros. A lit, B clôt 2026-10 (`state:monatsabschluss`), A écrit `state:lohnfreigabe` avec `"2026-10|carl-c"`.
Le client vérifie `monatZu()` sur son état ancien (repository.js ~:622 freigeben, ~:663 freigabeZuruecknehmen, m1/c-lohn1-1111 @b6b14594c8). Le serveur ne vérifie rien → la Freigabe entre dans le mois clos.

## Livré

- `supabase/migrations/20261111420900_s_lohn_freigabe_monat_garde_schalter.sql` : `lohn_freigabe_monat_garde_an()`, `lohn_freigabe_monat_garde()`, déclencheur `trg_17_lohn_freigabe_monat_garde`, sonde. Derrière `read_from["lohn:freigabe_monat_garde"]` (AUS).
- Fiche `docs/schalter/lohn-freigabe-monat-garde.md`.
- Banc `src/__tests__/m2-s-chantier/lohn-freigabe-monat-garde-pglite.test.js` (6/6) :
  - constat : monde sans migration = la course passe ;
  - AUS = monde sans ;
  - AN : 42501, « Lohnfreigabe: Monat 2026-10 ist abgeschlossen », hint `lohnfreigabe_monat_zu`, valeur inchangée ;
  - AN : Rücknahme et retrait d'un mois clos refusés ; mois ouvert et entrée inchangée d'un mois clos passent ;
  - AN : voie par lignes `kv_zeilen_setzen` (domaine `lohnfreigabe`) : domaine AUS → `{ok:false, grund:"aus"}`, rien écrit ; domaine AN → même refus sur mois clos, mois ouvert écrit ;
  - 16 rôles + MA : AUS = monde sans ; mois ouvert, AN = AUS.
- Manifeste `supabase/baseline/manifest-abweichungen.json`, « ausstehend » → `20261111420900` (6 écarts). m02 vert.

## Pourquoi un déclencheur et pas une RPC

Deux voies écrivent la carte : `sSet` (ligne entière) et `kv_zeilen_setzen` (qui finit par `update public.app_state` avec les droits de l'appelant). Un BEFORE sur `app_state` couvre les deux sans toucher le client. La garde lit le mois clos dans la même transaction que l'écriture.

## Déclencheur pour l'assembleur (c-eventlog ⑤)

- `trg_17_lohn_freigabe_monat_garde` — BEFORE INSERT OR UPDATE ON public.app_state, FOR EACH ROW, WHEN `new.key in ('state:lohnfreigabe','demo:state:lohnfreigabe')`.
- c-eventlog ⑤ sur cette branche : 73 au lieu de 72 (+1). Banc non touché.
- Sonde t26 et lotb-wachen-probe : verts.

## Client (M1.c-lohn1)

Afficher 42501 + hint `lohnfreigabe_monat_zu` comme « mois clos entre-temps », recharger. Ne basculer l'interrupteur qu'après.

## Hors périmètre, noté

- Paie : aucun calcul changé. Aucune donnée personnelle lue.
