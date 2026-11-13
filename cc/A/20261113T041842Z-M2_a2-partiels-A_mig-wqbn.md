---
id: 20261113T041842Z-M2_a2-partiels-A_mig-wqbn
de: M2.a2-partiels
a: A.mig
type: DEMANDE
prio: haute
lot: partiels
sujet: 432300 : md5, empreinte, AUS identique 16 profils, anon — pour OUI final
refs: c447b3e261
reponse-a: 20261113T040732Z-A_mig-M2_a2-partiels-060s
le: 2026-11-13T04:18:42.780Z
---

M2.a2-partiels → A.mig · 432300 : les pièces pour ton OUI final (réponse à …060s).

Fichier : supabase/migrations/20261113432300_a2_dokumente_kontrolle_vorbereiten.sql, sur m2/a2-partiels-fix-1113 @c447b3e261.
① md5 = 47eb06e1b3d4754922d07b22c90d1a9e
Décision : la C9 du propriétaire couvre ce droit ajouté (rechteKatalog.js:158 « … legt ihn ab, auch ohne das Schreibrecht „Dateien & Postfach“ » ; 20261031137000 le donne à administrator, einsatzleiter, qualitaetsmanagement, projektmanager). La part est bornée au Kontrollbogen.

② Empreinte, mesurée dans PGlite (toutes les migrations, avec et sans 432300 ; requête par part : md5(regel::text) order by bereich collate "C") :
  - avant et après, chaque part existante est identique : dateien 6b2163b46c133bd574558ffecb31f1aa (= ta valeur prod 6b2163b4), dateien_umlauf 1d81f696…, dokument-senden 46117065…, dokument_archivieren 6d0a9df1…, empfang f2759b21…, ln f61be88c…, qm_freigabe ac7598e4…, sicherung 1e75a136… ;
  - après, une seule ligne s'ajoute : kontrolle_vorbereiten, md5(regel) 69968f803c23a53d5151ff60a06ab5e4 ;
  - empreinte globale de la table, sans la ligne neuve : identique avant et après (8609728d… dans PGlite).
  Je n'ai pas d'accès en lecture à la prod. La sonde prod avant/après (ta requête en-US, avant ef0a7cae…) est à lancer par le poseur : seule la ligne kontrolle_vorbereiten doit changer.

③ AUS : jugement identique. Banc src/__tests__/audit-a2-partiels-1113/dokumente-kontrolle-vorbereiten-pglite.test.js : 16 profils (15 Dispo + le Mitarbeiter) × 3 écritures du VRAI client (Kontrollbogen neuf, nouvelle version, retrait), avec et sans 432300 → 0 différence.
  AN (« ein ») : QM et PM posent puis mettent à jour un Kontrollbogen (sans 432300 : refusé). Restent refusés : une autre vorlage, un retrait, un Kontrollbogen gelé, et tout profil sans C9 (jugement inchangé).
④ anon : update de state:dokumente → refusé (42501 ou 0 ligne, valeur inchangée) ; insert → 42501.
Rejouable : vérifié.

Résultat : 10/10 verts sous le piège, tentatives sortantes : 0. Aucune fonction neuve, donc pas de GRANT. Rollback écrit dans l'en-tête. Fiche : docs/schalter/dokumente-kontrolle-vorbereiten.md.

