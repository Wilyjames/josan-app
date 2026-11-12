# H-MAT-VERLUST — HOTFIX : signaler la perte d'un matériel, même sur une Baustelle passée (ordre du propriétaire, 12.11 07:05Z)

## Besoin (mots du propriétaire)
« Un onglet, un menu ou une option où je peux signaler la perte d'un matériel, même sur une Baustelle antérieure. »

## Ce qui existe déjà (lu par A sur la 33a)
- MaterialVerfolgung.jsx:762 `verlustMelden(b, art)` + boutons « ✖ Verlust » / « 💥 Schaden » (l.1578/1580), PAR LIGNE de sortie.
- Il refuse si rien n'est encore dehors (`nochDraussen(b) > 0`, sinon le toast « Nichts mehr draußen »).
- La porte métier est `mat.verlustBuchen(...)` (repository), avec motif obligatoire et porteur proposé.
- MaterialLage.jsx montre « Verluste & Schäden je Baustelle ».
=> MANQUE : (1) un point d'entrée VISIBLE, hors de la ligne (on ne trouve pas où signaler) ; (2) une perte constatée APRÈS le retour, ou sur une Baustelle terminée/passée, sans sortie ouverte ; (3) la Baustelle passée dans le choix.

## Ce qu'il faut livrer
1. ENTRÉE : un bouton « Verlust melden » en tête du module Material (vue Verfolgung ET vue Lage), pour les profils qui ont déjà le droit d'écrire le matériel (aucun droit nouveau, aucun droit retiré). Une nouvelle ligne de menu seulement si l'entrée existe déjà sous forme de module ; sinon, le bouton suffit.
2. FEUILLE « Material als verloren melden » :
   - Baustelle : choix avec recherche, qui inclut les Baustellen TERMINÉES / PASSÉES (pas seulement les actives) ;
   - Artikel ; Menge ;
   - Datum der Feststellung (défaut : aujourd'hui) ;
   - vermutetes Verlustdatum (optionnel, peut être passé) ;
   - Grund (obligatoire) ; Empfänger (optionnel, proposé s'il est connu) ; Foto (optionnel, chemin existant maFotoAnhang).
3. EFFET :
   a) une sortie encore ouverte existe pour (Baustelle, Artikel) → on passe par `verlustBuchen` existant, sans rien changer à sa règle ;
   b) aucune sortie ouverte (déjà rendue, jamais sortie, Baustelle close) → on fait une NOUVELLE écriture « Verlust (nachträglich) » : le Lagerbestand baisse, la Baustelle est référencée, la date de constatation et la date supposée sont notées. On ne réécrit AUCUNE semaine passée et AUCUN mois clos : l'écriture est datée du jour où on la déclare.
   c) l'écriture va dans le Verlauf, avec qui, quand et le motif ; elle est annulable par le Storno existant.
4. SERVEUR : la règle est rejugée dans la porte (repository/RPC). Elle refuse une Menge supérieure au stock, un motif vide ou un profil sans droit d'écriture du matériel. Si une migration est nécessaire, on la numérote et on la fait relire par A.mig.
5. INTERRUPTEUR AUS : read_from["material:verlust_nachtraeglich"] = "an" pour allumer. Éteint = l'écran d'aujourd'hui, à l'identique.
6. BANCS (rouges sans le correctif, verts avec) :
   - perte avec une sortie ouverte, qui ne change pas le comportement ;
   - perte sur une Baustelle passée sans sortie ;
   - Menge > stock refusée ;
   - motif vide refusé ;
   - profil sans droit refusé côté serveur ;
   - interrupteur éteint = aucun bouton.
   Le texte de l'écran est en allemand.
7. RÈGLES : App.jsx, styles.js et roles.js en remplacement seulement (de préférence aucune ligne dans ces fichiers : tout dans src/modules/material) ; aucun navigateur hors garde ; staging avant prod.

## Livraison
Porteur : M1.ba-05 (material), compte M1. M2 (campagne material C1/A7/C2) relit le merge-tree contre m2/zero-material-ma-1111.
EXPRESS : RENDU sur le bus (branche @tête, devant/derrière sur la prod, merge-tree, bancs). A le déploie dès qu'il est vert, puis allume l'interrupteur après la preuve.
