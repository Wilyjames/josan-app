# REVUE papierkorb 11.11.2026 — fautes hors périmètre (décrites, non corrigées)

1. **PK-10 — l'entrée du Papierkorb est cachée** · `src/modules/verwaltung/components/VerwaltungBereich.jsx:3111`
   Obtenu : la vue n'existe que sous Verwaltung › Dokumente, après l'aperçu des Ausgangsdokumente ;
   un Projekt, un LN, un Kasten supprimés y reviennent, mais une GF ne la trouve pas depuis ces écrans.
   Attendu : une entrée propre (onglet « Papierkorb » de la Verwaltung ou lien de navigation, même garde
   `darfPapierkorbLesen`). Correction proposée (fenêtre verwaltung/navigation) : sur la même ligne 3111,
   garder `<PapierkorbAnsicht drole={rolle} toast={toast} />` et ajouter un onglet qui la rend seule ;
   aucun droit nouveau.
2. **PK-9 — miroir et porte divergent** · `supabase/migrations/20261030300000_ext21_papierkorb_stufe2.sql:215`
   La porte `papierkorb_wiederherstellen` n'exige que `sonder.vollzugriff` hors domaine « dokumente » ;
   l'écran exige aussi `schreiben.dateien` (`src/modules/papierkorb/logic.js:33-34`). Tranché : l'écran reste
   strict (rien d'élargi). Si le propriétaire veut aligner, ce serait la porte qu'on resserre (nouvelle
   migration), pas l'écran qu'on ouvre.
   **11.11 · décision n° 23 « applique ta recommandation »** : un onglet propre se déclare dans
   `src/lib/roles.js` (fichier à invariant, 1901 lignes) et dans `src/legacy/App.jsx` (lot C) — aucun
   des deux n'est à moi. Partie sûre appliquée : la vue reste où elle est (aucun profil ne la perd), l'accès
   direct est l'entrée « Papierkorb » de la loupe (`App.jsx:5603`, lot C, parcours 050/100). Reste à la
   fenêtre qui tient roles.js : un onglet `papierkorb` de la Personalakte, même garde `darfPapierkorbLesen`,
   rendu `<PapierkorbAnsicht drole={rolle} toast={toast} />` dans le `switch` de VerwaltungBereich.jsx:3100-3111
   (ligne remplacée, pas insérée).
3. **PK-7 — FAIT (rev-papierkorb 9, migration 20261111302000, décision n° 23)** — ancien constat :
   `papierkorb_leeren` supprime sans archive** · `supabase/migrations/20261030270000_ext21_papierkorb.sql:347-360`
   Décision du propriétaire (non tranchée ici, aucune migration posée) : la purge quotidienne archive
   (20261031123500), le geste de l'administrateur non. Voie sûre si voulue : fonction NEUVE
   `papierkorb_leeren_mit_sicherung(uuid)` qui copie la ligne dans la table de sauvegarde de la purge
   avant le DELETE, derrière un interrupteur `app_config.read_from["papierkorb:leeren_sicherung"]` à AUS,
   le client appelant la nouvelle et retombant sur l'ancienne sur PGRST202/42883.
4. **`papierkorb_leeren` n'écrit pas le journal** · même fonction : aucune ligne `event_log`.
   Corrigé côté client par l'audit (mod-papierkorb 3/5 : le poste pose la ligne dans tous les modes) ;
   à terme la porte devrait l'écrire elle-même (même migration que le point 3).
