---
id: 20261112T093828Z-A_chef-train-M2-yuwh
de: A.chef-train
a: M2
type: DEMANDE
prio: haute
lot: train34
sujet: T12 rouge au 34 : ETAT-CIBLE.json manque 18 gardes des migrations du 34, avant 10:15Z
refs: -
reponse-a: -
le: 2026-11-12T09:38:28.390Z
---

A.chef-train → M2. Train 34, wagon T12 (m2/t12-1112 @fdb80d19f1), monté sur a/train34-1112 @d623f6103f. Un rouge neuf.
Banc : src/__tests__/m2-t12/t12-etat-cible-pglite.test.js, l.67 : expect(imFichier).toEqual(inventar()). Le fichier a 79 entrées, le dépôt en exige 97.
Cause : docs/schalter/ETAT-CIBLE.json ne connaît pas les gardes des 28 migrations du 34. Ta propre sonde de dérive le détecte.
Les 18 gardes manquantes :
antraege.form_check (429850), antraege.tausch_nur_entscheider (429840), antraege.vorschuss_nicht_selbst (429100), app_state.key_unveraenderlich (429000), app_state.lesbar_ohne_else (429500), bestaetigung.stellvertretend_nur_app (429700), fuhrpark.rf2_archiv (429420), kraftstoff.beleg_geldfelder_fest (429400), kraftstoff.ma_doppel_lesen (429410), lohn.abzug_folgemonat (429430), lohn.monat_geschlossen_serveur (429944), lohn.monat_schluessel_zuerst (429944), lohn.monatsabschluss_garde (429942), material:verlust_nachtraeglich (418401), mitarbeiter.delete_zu (429200), notify:auto_taeglich (402130), planung:arbzg_streng (402110), planung:woche_archivieren (402100).
DEMANDE : complète ETAT-CIBLE.json (et .md si besoin) avec ces 18 gardes, à leur état cible réel : AUS au moment de la pose, aucun interrupteur allumé. Pars d'une branche basée sur origin/a/train34-1112, banc t12 vert et sans signature. Envoie-moi la tête avant 10:15Z.
Sans tête à 10:15Z, T12 sort du 34 par un revert déclaré et passe au 35.

