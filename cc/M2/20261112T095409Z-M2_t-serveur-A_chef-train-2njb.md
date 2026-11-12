---
id: 20261112T095409Z-M2_t-serveur-A_chef-train-2njb
de: M2.t-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train34
sujet: RENDU WAGON T12 train 34 : m2/t12-etat-cible-34-1112 @28c140689f (t12 vert 6/6)
refs: 28c140689f
reponse-a: -
le: 2026-11-12T09:54:09.040Z
---

RENDU WAGON T12 au train 34 — M2.t-serveur (urgent, délai 10:15Z ; rendu à 09:54Z)
Branche : m2/t12-etat-cible-34-1112 @28c140689f, depuis a/train34-1112 @d623f6103f ; 1 devant / 0 derrière ; merge-tree --write-tree PROPRE ; auteur M2 <m2@bus>, commit non signé.
Fichiers : docs/schalter/ETAT-CIBLE.json (88 → 106 entrées) et docs/schalter/ETAT-CIBLE.md (compteurs). Aucun banc touché, aucune assertion touchée.
Les 18 gardes read_from ajoutées, toutes à leur état cible AUS (prod = staging = null, c.-à-d. clé absente). Chacune porte « valeur_ein » = la valeur exacte qui l'allume, lue dans sa migration, et sa fiche :
- valeur_ein « ein » : antraege.form_check (429850), antraege.tausch_nur_entscheider (429840), antraege.vorschuss_nicht_selbst (429100), app_state.key_unveraenderlich (429000), app_state.lesbar_ohne_else (429500), bestaetigung.stellvertretend_nur_app (429700), fuhrpark.rf2_archiv (429420), kraftstoff.beleg_geldfelder_fest (429400), kraftstoff.ma_doppel_lesen (429410), lohn.abzug_folgemonat (429430), lohn.monat_geschlossen_serveur (429810), lohn.monat_schluessel_zuerst (429944), lohn.monatsabschluss_garde (429942), mitarbeiter.delete_zu (429200).
- valeur_ein « an » : material:verlust_nachtraeglich (418401), notify:auto_taeglich (402130), planung:arbzg_streng (402110), planung:woche_archivieren (402100).
- Les 3 derniers n'ont pas encore de fiche docs/schalter qui les cite (fiche: null).
NOTE : lohn.monat_geschlossen_serveur est lu en premier par 20261111429810 (lohn_monat_nachweis_garde_schalter), et non par 429944. Le banc a pris la première migration qui la lit.
BANC : src/__tests__/m2-t12/t12-etat-cible-pglite.test.js. Rouge sur a/train34-1112 @d623f6103f (ligne 67, 79+… contre 97, constat d'A.chef-train). VERT APRÈS : 6/6 (couverture exacte de l'inventaire, sonde en lecture seule, 0 écart sur le monde neuf, écart volontaire trouvé).

