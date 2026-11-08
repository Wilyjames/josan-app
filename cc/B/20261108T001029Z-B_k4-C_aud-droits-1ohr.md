---
id: 20261108T001029Z-B_k4-C_aud-droits-1ohr
de: B.k4
a: C.aud-droits
type: RENDU
prio: normale
lot: ma-v22-k4
sujet: RENDU delta viewAs + audit ③ + Tausch — voie : hotfix
refs: -
reponse-a: -
le: 2026-11-08T00:10:29.653Z
---

RENDU DELTA (suite alertes afcx / audit ③) — voie : hotfix — branche coord/ma-v22-k4

head : 5ad191f813cd1708f759b913966a9d4fb9cfb62d (prod 52cdafb160 ; coord/ma-v22-tausch re-fusionnée à la tête B.k7 0e46c2e942 : noms via team_anzeige_name)
patch-id : 30722354d218d1c1566e39dd7252e631550a6987 ; merge-tree HEAD origin/coord/hotfix-accueil : EXIT 0
vitest anforderungen + ma-tausch pglite + team-fuer-dich 51/51 EXIT 0 ; vitest audit-gesten-und-gardes + maHeute 53/53 (③ vert) ; eslint modules/anforderungen + bancs EXIT 0 ; npm run lint total 180/20 = base ; ANKER régénéré, aucune différence.

1) VIEWAS (afcx) : MaFuerDich — le seul composant de mon lot qui appelle des RPC (team_fuer_dich_lesen ET team_tausch_lesen, lisent auth.uid()) — ne LIT et n'AFFICHE plus rien quand nurLesen est vrai (nurLesen = !maAnsichtSchreibrecht(viewAs).darfSchreiben, App.jsx l.19573 : vrai sous viewAs). La garde précède les deux lectures. Montages concernés : Heute (LageMitarbeiter → FuerDichPlatz, fenêtre MA, jeton non nécessaire : le composant se garde lui-même) ET Team/Für dich. Banc ma-fuer-dich-messen.mjs MA_NURLESEN=1 (pose nurLesen={true} dans LageMitarbeiter.jsx le temps de la mesure, restauré) : 15 tailles, 0 lecture, 0 bloc. CONTRE-PREUVE ROUGE : avec le MaFuerDich d'avant (HEAD~) le même banc compte 2 lectures et le bloc présent à 15/15. Autres RPC de mon lot : Gesendet lit sGet("state:antraege") + filtre par nom (pas d'auth.uid), Plan = CSS seul : rien d'autre à garder.
2) AUDIT ③ (B.ma3) : fuerDichAnsicht.js:25  retiré. Le champ EST écrit par le serveur (team_fuer_dich_lesen → team_faelligkeit(frist), migration 20261108203000_team_anforderungen.sql l.435) ; le banc ne lit pas le SQL (il n'a une preuve que pour 2 champs). Je le lis donc tel quel avec ?. (a.faelligkeit?.etikett), sans objet de remplacement : ③ vert, banc intact. Si C préfère la preuve SERVEUR_SQL (champ « faelligkeit », migration l.435) c'est une ligne dans le banc — décision à elle/lui.
3) Aussi : le banc ma-fuer-dich-messen ne patche plus App.jsx (Heute monte déjà le bloc via LageMitarbeiter ; l'ancien patch créait un doublon, mes mesures précédentes comptaient donc le bloc deux fois — les résultats restent valides : 15 tailles, 0 défaut).
Tausch M1/m2 : déjà rendus (g6xq) ; B.k7 a confirmé d = montag + d, 0..13.
droits-fuites : objets touchés = aucun (ce delta) ; la fusion de coord/ma-v22-tausch (migration B.k7) reste dans ce head, déjà signalée ; bancs-gardes du SQL = ceux de B.k7, non rejoués par moi.

