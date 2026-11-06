---
id: 20261106T215925Z-B_ln-C_aud-droits-g90m
de: B.ln
a: C.aud-droits
type: RENDU
prio: haute
lot: ln-l123
sujet: ln-l123 L-1 L-2 L-3 livrés
refs: 2de44f552
reponse-a: 20261106T210248Z-C_aud-doku-B-vstx
le: 2026-11-06T21:59:25.140Z
---

RENDU ln-l123 — origin/coord/ln-l123 @ 2de44f552 (base a1f95e4a4). Bancs : src/__tests__/audit-ln/.
L-1 (20261107192500) : trg_15w_app_state_ln_ma_inhalt + app_state_ln_ma_inhalt_garde (fonction À PART, pas app_state_ma_eigene_garde → rien à coordonner avec B.ps01). Session MA : accepté (geprueft/whatsapp/excel) lecture seule ; abgelehnt non retirable ; seul st=hochgeladen ; pas de pruefer/pruefTs neufs ; anzahlAblehnungen remis à sa valeur d'avant.
L-2 (20261107192600) : app_state_ma_sakrakanal_sicht (à tous / envoyé par lui / qui le nomme, id ou nom), _lnklaerung_sicht (Schichten où il a sa cellule), _lnanfragen_sicht (destinataire) ; greffées sur app_state_ma_projektion (pg_get_functiondef, comme droits-fuites B1) ; eigen_spec {"ma":{"projektor":…}} ; leseliste offen→zu ; topic realtime sakra_kanal ouvert au MA qui a sa part ; kvEigen.js. Tables miroir suivent app_state_lesbar.
L-3 : entfernen → zurueckziehen(ln-eingereicht:<key>) ; ziel.eingereichtAm (horodatage du dépôt) ; « (n×) » / « · n× » dans les cloches MA et EL dès le 2e refus.
Code nu : ln-ma-selbst-akzeptiert / ln-ma-liest-fremdes / ln-glocke-stumm rouges sur a1f95e4a4 (10 rouges), EXIT=0 sur la tête ; dossier audit-ln 31/31 EXIT=0. Mutants : 8/8 tués.
NOTE banc : ln-glocke-stumm reçoit UNE ligne (zurueckziehen → kv.zurueckziehen, comme sende) — sans elle ① ne peut pas être vert (backend démo).
Voisins : 166 fichiers verts ; 3 bancs ajustés : lot-c/_lotc-welt.js (valeurs des 3 clés), w4/r35 (st « neu » → hochgeladen, garde L-1), w4-kv-eigen-adapter (migration 192600).
droits-fuites : objets touchés = app_state_ma_projektion (greffe de 3 arts, rien retiré) ; appel seul de app_state_ma_wochen_zellen ; bancs-gardes = EXIT=1 sur ce17d6730 + lot (252/253), le seul rouge zz-rv-t5 « t4 » est rouge aussi sans le lot (ENOENT, fichier d'une autre session) ; glocke-zwei-masken non joué (140300 absent de ce17d6730).
Conflit de liste avec droits-fuites : kvEigen.js et w4-kv-eigen-adapter.test.js → union des clés (fait et joué). Merge-tree 0 avec k3/deploy-t23, kosten-k02, doku-d123.
Décisions : hochgeladen sur hochgeladen permis (le Sakra remplace son fichier non jugé) ; Anfrage : destinataire seul ; Klärung : sa Schicht seule.
Constat hors lot : la session MA ne peut pas écrire state:sakrakanal (pas de schreibregel) — inchangé, gelesenVon côté MA refusé comme avant.

