# C2-PLAN-EINSTELLEN (ligne 17)

PRÊT · `einst_katalog`, `einst_auswahl`, `einst_wirkung`, `einstellen` · c2/direkt-einstellen-1223 @ 6de5892ba71 · égalité 15061/15061 · 1367 ms

- **Livrent** RKAT et RQ (catalogue et ses lectures), EAUS (réglages par maison), EWIRK (effets), EINSTELLEN (forme de `einstellen.json`, lue par `rest.mjs` → `ei`).
- **Besoins** : Q (`quellen`) et STUNDE (`graph`, C2-PLAN-DINGE). Sans STUNDE, `einst_wirkung` et `einstellen` sont « ausgelassen », avec la raison. Pour la preuve, STUNDE vient du script g2.
- **Égalité**, monde inventé du 23.12. : Geschäftsführung 15061/15061 (dix confirmations inventées en plus), Einsatzleitung 12060/12060. EAUS, EWIRK et EINSTELLEN comparés champ par champ.
- **Durée** (banc, PGlite dans le même processus, pas la prod) : 746 + 31 + 586 + 4 ms pour 202 effets, 0 trop long, 0 hôte réel. Six à la fois, 8 s par effet, 42 s pour l'ensemble ; au-delà : « dauert zu lange ».
- **Écarts voulus** : jour, semaine et heure viennent de K ; un instant (`seit`) est lu à l'heure de Berlin et non d'UTC ; champ de plus `nichtGelesen`.
- **Direct** : les valeurs des réglages sont relues ici et non prises dans Q. Une Frist changée ne fait repasser que ces quatre Teile (≈ 1,4 s sur le banc).
- **Tests** : `direkt/__tests__/einstellen.test.js`, 8/8. Preuve : `BANK_TMP=… node scripts/planspiel-direkt-1223/gleich-einstellen.mjs <ausfuhr> <CLES.tsv> [profil]` (`FAELLE=1` : les dix cas). Elle imprime aussi les tables derrière chaque appel.
- **Pas vérifié** : le navigateur, le temps réel, la vraie base.

## Pour C2-PLAN-QUELLEN et C2-VITESSE : risque de boucle
`quellenLesen` appelle `zwilling_vorwarnung_melden`, qui ÉCRIT dans `zwilling_fakten` (insert et update), et `zwilling_mein_zwilling_spiegeln` (volatile). Donc :
1. le Teil `quellen` n'est pas en lecture seule (règle 4) ;
2. si `zwilling_fakten` est dans une liste `tabellen` et que l'hôte s'y abonne, chaque passage peut en déclencher un autre. Lu dans le code et les migrations, pas joué.
À faire : ne pas appeler ces deux fonctions pendant un passage direct.

## R3 pris (réserve) : dates et cas en dur
PRÊT · `direkt/__tests__/nichts-festes.test.js` · même branche @ 6de5892ba71. Il lit chaque fichier de `teile/` et `bauer/`, présents et à venir : jour, semaine, `new Date()` sans K.jetzt, adresse, plaque, cas masqué « ‹…› ». Une fois dans h96, il contrôle tous les lots réunis. Un nom de personne ou de chantier écrit en clair ne se reconnaît pas ainsi : à relire à l'œil.
