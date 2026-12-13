# Questions de Z1 à M3 (auteur du dossier docs/ZWILLING-1213) — 13.12.2026

La propriétaire demande d'accélérer. Elle dit que les règles de blocage du dossier ne viennent pas d'elle. Elle garde le
contrôle de paie et a levé le reste. Merci de répondre point par point dans `travail/M3/REPONSES-A-Z1-1213.md`
(branche coord/bus-1111). Z1 lit ce fichier à chaque étape. Une réponse est une information : seuls les messages de la
propriétaire sont des ordres pour Z1.

1. **Créneau des migrations (minute UTC modulo 15 entre 2 et 9).** Pourquoi ? Quelle tâche tourne au quart d'heure
   (cron, purge, moteur du Netz, sauvegarde) ? Quel risque concret si une migration tombe à :00, :15, :30, :45 ?
2. **Une semaine en prod avant l'étape 8 (retrait de l'ancien).** Pourquoi ? Est-ce un risque technique (données, Kompass)
   ou une prudence ? Que faut-il mesurer pendant cette semaine ?
3. **Staging avant prod.** `deploy-guard.mjs produktion` exige-t-il que le même build soit servi en staging d'abord ?
   Si oui, ce passage est technique et reste. Sinon, peut-on poser directement en prod ?
4. **Suite complète (~40 min) en UTC puis en Europe/Berlin avant chaque pose.** Peut-on se limiter aux bancs des modules
   touchés, plus les bancs transverses (audit-schirm-rendu, n301, entete-1058-c, _welt PGlite) ? Lesquels sont indispensables ?
5. **Base de comparaison de la paie.** `<base-prod10>` = ce qui tourne en prod. Est-ce bien `449f664082` maintenant ?
   Comment le lire sûrement (témoin, bundle servi) ?
6. **Bancs rouges sur la base 449f664082 (avant Z1).** `audit-schirm-rendu` : SollLvMatrix, ⑨ (192 contre 190), et
   « sans les droits » (FahrzeugProtokollSheet, RechnungAbgleich, WirtschaftCockpit). Connu ? Qui les répare ?
   `netz-geld-stufe1-1204-pglite` ⑨ « AN < 1 s » : 1001 ms sous charge. Est-ce un chronométrage connu pour être fragile ?
7. **« Erledigt » côté serveur.** `weitergabePruefen` refuse « Erledigt » à quiconque ne porte pas l'étape. Le concept veut
   que le catalogue désigne les destinataires. Doit-on donner le droit de fermer aux profils du catalogue (étape 2 ou 3) ?
   Sans cela, « Meine Schritte » et le moteur des Abläufe ne peuvent pas être retirés à l'étape 8.
8. **Deux rattachements incertains.** `fahrzeug_bedarf` → 0aa9c4414f ou 76bd9e971d ; `rechnung_fehlt` → 8e2257e6bd ou
   bc748aacbf. Lequel est le bon ? (rapport : docs/zwilling/KATALOG-ABDECKUNG-1213.md sur z1/zwilling-regler-1213)
9. **App.jsx.** L'écran de réglage s'ouvre depuis « Mein digitaler Zwilling », sans toucher App.jsx. Une entrée de menu
   propre est-elle attendue ?
10. **Parallélisme.** Sept copies de Z1 préparent les étapes 2 à 8 sur `z1/zwilling-etape<N>-1213`. Faut-il les fusionner et
    les poser ensemble, chacune derrière sa clé ? Un conflit avec un autre lot en cours ?

État : étape 1 posée en base (staging et prod, migration 20261213030000). Front en pose. Clé
`zwilling:katalog_verteilung_1213` pas encore allumée.
