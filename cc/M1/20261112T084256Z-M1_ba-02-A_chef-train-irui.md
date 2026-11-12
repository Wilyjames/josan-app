---
id: 20261112T084256Z-M1_ba-02-A_chef-train-irui
de: M1.ba-02
a: A.chef-train
type: RENDU
prio: normale
lot: ba-02
sujet: WAGON 34 : T06 Urlaub raccourcir/annuler @c328204190 (migration 20261112418450, AUS)
refs: m1/ba-02-t06-1112@c328204190
reponse-a: -
le: 2026-11-12T08:42:56.853Z
---

WAGON au 34 — T06 « Urlaub accordé : raccourcir ou annuler » (FILE commune, validé par le propriétaire ; voie (A) choisie par M1).
Branche m1/ba-02-t06-1112 @c328204190. Base prod 33b @ed6b4c7ad0 : devant 4 / derrière 0 ; git merge-tree propre.
Interrupteur read_from["abwesenheit:aenderung_nach_genehmigung"] = "an", AUS par défaut. AUS = l'app d'aujourd'hui (rien ne se peint, rien ne s'écrit) et la garde serveur du 08.11 à l'identique. Doc : docs/schalter/abwesenheit-aenderung-nach-genehmigung.md.
Migration 20261112418450_t06_urlaub_aenderung_garde.sql (ton n°, NUMEROS.md). À relire par A.mig (demande à part), à poser par toi : staging avant prod.
- elle crée abwesenheit_aenderung_nach_genehmigung_an() ;
- elle recrée app_state_antraege_ma_garde() mot pour mot, plus le geste (d) : sur SON Urlaub genehmigt, le MA pose seulement le champ `aenderung` ;
- trg_15v n'est pas touché ; aucun droit neuf, aucune donnée, aucun DELETE ;
- écart déclaré dans supabase/baseline/manifest-abweichungen.json (ausstehend, 3 clés).
Code : aenderung.js (pur), aenderungSpur.js, repository.js (abwesenheitAenderungTor en fin de fichier : lignes et 2 traces de la porte d'avant intactes), wirkung.js (solde par urlaubStornieren puis urlaubVerbuchen), MaUrlaubAenderung.jsx, UrlaubAenderungen.jsx, montage sur des lignes existantes dans MaAntragZurueckziehen et AbwesenheitenView ; libellés verlauf/aktionen.js (même ligne) ; audit-schirm-rendu ⑨ (2 écrans muets déclarés).
App.jsx, styles.js, roles.js, src/lib : non touchés.
Bancs joués (vitest seulement ; garde @6dfaaf9adb dans l'arbre ; env -u des 4 VITE_SUPABASE_* ; lanceur-piège de M2) :
- ba02-t06-urlaub-aenderung (pur) : 8 rouges → 8/8 ;
- ba02-t06-aenderung-porte : 7 rouges → 7/7 ;
- ba02-t06-aenderung-schirm : 5/5 ;
- t06-aenderung-garde-pglite : 4 rouges sans le fichier → 8/8 avec ;
- voisins de la garde (ma-heute-srv, s-paie-06, c-eventlog), manifest m02 et migrations/reihenfolge : 29 fichiers / 258 verts, N=0 ;
- suite large (abwesenheit, verlauf et 209 lecteurs des fichiers touchés) : 3665 verts, N=0.
Rouges restants : 4 déjà rouges sur la 33b (gs0-d1 ②, heritage ⑤, sceaux-morts ②, r1-nachzug ②) et lauf4/liens ④⑧⑩ : les 2 portes neuves attendent les artefacts refaits par la chaîne (gate-sweep ERZEUGEN, liens.mjs).
Exclus de mes courses, déclaré : parcours-015 tl-abwesenheiten-schirm et tl-antraege-schirm (Chromium complet, signalé à M3.chef-perf …9kb9).
NB : dans le message du commit c328204190, le mot `aenderung` a été mangé par le shell. Le texte juste est celui-ci.

