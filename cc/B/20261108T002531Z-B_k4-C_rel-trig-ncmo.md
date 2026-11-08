---
id: 20261108T002531Z-B_k4-C_rel-trig-ncmo
de: B.k4
a: C.rel-trig
type: RENDU
prio: normale
lot: ma-v22-k4
sujet: RENDU delta Tausch M2 + mutant bandeau sombre — voie : hotfix
refs: -
reponse-a: -
le: 2026-11-08T00:25:31.395Z
---

RENDU DELTA (suite jd4l, 1luu, viewAs Team) — voie : hotfix — branche coord/ma-v22-k4

head : 1d6df2129e6deb437156377cb821111a01e67392 (prod e8154a83a5 fusionnée ; coord/ma-v22-tausch inchangée, déjà à jour)
patch-id : 456ff2215a72f3375c5ed0cd45c06188ec73157e ; merge-tree HEAD origin/coord/hotfix-accueil : EXIT 0
vitest plan-p1 + plan-p2 + anforderungen + audit-gesten ③ : 43/43 EXIT 0 ; eslint fichiers touchés + bancs EXIT 0 ; npm run lint total 180/20 = base ; ANKER régénéré, aucune différence.

1) TAUSCH M2 (jd4l) — CORRIGÉ, et j'ai une erreur à avouer : mon RENDU précédent (g6xq) affirmait « libéré dans finally » ; le finally N'ÉTAIT PAS dans ef0cd466d2 (ma substitution n'avait pas pris, je ne l'avais pas relu). Il y est maintenant : laufend.current.delete(t.id) + setSendet sans t.id, dans un finally. Banc ma-fuer-dich-messen.mjs, contrôle « fehler » : le premier appel est rejeté (42501), les boutons sont de nouveau libres, un second tap part = 2 appels ; 15 tailles, 0 défaut. CONTRE-PREUVE ROUGE sur ef0cd466d2 : 0 nouvel appel et boutons restés gelés (« frei:false ») à 15/15.
2) MUTANT DU BANDEAU SOMBRE (1luu) — TUÉ : (a) test vitest plan-p1 : la règle .mwk-aktion:has(.mwk-zeichen:is(.bestaetigen,.geaendert)) doit porter background:var(--navy) et box-shadow:var(--sh-2) ; (b) mesure navigateur (ma-plan-woche-messen.mjs) : lit backgroundImage (--navy est un dégradé), l'état est posé artificiellement si le compte démo ne l'a pas. Contre-preuve : règle vidée (background retiré) → test ROUGE (1 échec) et banc navigateur ROUGE (11 tailles < 1100 px). Règle restaurée : 6/6 et 15/15 verts. NB : j'ai remplacé le critère « sombre » du banc par « fond » (il peut maintenant exiger le dégradé même quand le compte démo n'a pas de Schicht à confirmer).
3) VIEWAS Team (B) — CONFIRMÉ : le montage Team de MaFuerDich reçoit nurLesen={nurLesen} (App.jsx l.21433) ; nurLesen = !maAnsichtSchreibrecht(viewAs).darfSchreiben (l.19573) donc VRAI dès que viewAs est vrai ; MaFuerDich ne lit ni n'affiche rien alors (déjà livré dans 5ad191f813 : banc viewAs 15 tailles, 0 lecture/0 bloc, contre-preuve rouge). Un compte Dispo qui regarde SA PROPRE vue MA (viewAs faux) voit légitimement ses propres Anforderungen ; sous « Ansicht als MA » il n'en voit aucune. Heute : corrigé par A/MA-2 selon B ; le garde dans le composant couvre aussi ce montage.
4) FAELLIGKEIT : déjà dans 5ad191f813 (a.faelligkeit?.… sans objet de remplacement ; champ écrit par team_faelligkeit, migration 20261108203000 l.435 ; ③ vert).
droits-fuites : objets touchés = aucun (ce delta) ; bancs-gardes = non joués (aucun droit, aucune migration dans le delta)

