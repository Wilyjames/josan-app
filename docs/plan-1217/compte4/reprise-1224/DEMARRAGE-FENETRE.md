# Démarrage de chaque fenêtre · 24.12.2026 · écrit par COORD (session_01UVC4Srg8TShc5YeVUNWr2w)

**Essais PGlite, le piège (24.12., COORD) :** sans `BANK_AUSSCHLUSS_EINZELN=an` ET la configuration `SRV2-outils/vt.config.mjs`, vitest saute ces essais en silence et dit « vert ».
Lancer : `ARBRE=<arbre> BANK_AUSSCHLUSS_EINZELN=an TZ=Europe/Berlin npx vitest run --config <vt.config.mjs> --maxWorkers=1 <fichiers>`, puis comparer « Test Files » au nombre de fichiers demandés.

**Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne.**

Tu continues le travail de la fenêtre du même nom dans l'autre compte, arrêtée le 24.12. à 10:01, sans rien recommencer.

1. `git fetch origin reprise/plan-1217`. Dossier `docs/plan-1217/compte4/reprise-1224/`. Lis en entier : `passe/releve/<TON NOM>.md` (où tu en étais, tout ce que tu as fait, tout ce qui a été décidé avec toi) ; `<TON NOM>.md` ; `REGLES-ET-ERREURS.md` ; `PROMPT.md`, parties 0, 3, 4, 5, 8 et ton bloc de la partie 9 ; `COORD4.md`. Puis les pages de travail que ton passé nomme à la fin. Les pages `prets/` sont dans `docs/plan-1217/planspiel-direkt-1223/prets/`.
2. Récupère ta branche au sha écrit dans ta page, vérifie qu'il existe, réunis la dernière version en production (dernière ligne « Posés » de `prets/FILE-LOTS-1224.md`), puis fais ton prochain pas, écrit ci-dessous.
3. Le « avant » du 22.12. : version a638160e5ba avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv`.
4. Tu pousses ta branche `c4/…` et le bus (pull, puis push, jamais force). Pas de pull request. COORD seul met en ligne, pose les migrations et allume les clés. Numéro de migration : demande-le à COORD.
5. Un lot prêt = une ligne dans « À poser » et un message à COORD : sha, ce qui change, clé, migration, essais, écran comme le 22.12. ou non. Il part tout de suite, seul. N'attends pas d'en avoir plusieurs.
6. L'entête, les onglets, le menu, la barre du bas et les droits ne changent pas. Rien vers Lexoffice. Aucun vrai nom, montant ou jeton dans un commit, le bus ou un message.
7. Pousse et note à chaque étape, pas à la fin. Quand un travail est fini, prends le suivant de ta liste sans attendre.
8. Cinq fenêtres neuves travaillent aussi : FONCTIONS-1 et -2 (fonctions sans écran, CSS), JUMEAU-1, -2, -3 (le jumeau). Un fichier que tu as ouvert reste à toi ; elles te signalent le défaut.
9. Premier message à COORD, trois lignes : ce qui est fini, ce qui reste, ton prochain pas.

## Ton premier pas

| Fenêtre | Dans cet ordre |
|---|---|
| LOTS-RESTES | **Le plus attendu par le Chef.** 6bb58787d4c : essai large, app rejouée une fois à 1440 et 390, puis le sha à COORD, qui le pose devant tout. Ensuite : Akzeptieren, Archiv, signature au doigt, LN-Archiv au téléphone, le LN de l'heure à la Rechnung |
| S5 | La Lage : « Fünf Fragen », Kennzahlen, Kette der Stunde tout en bas ; « Heute zuerst » visible sans clic ; « Tagesplan öffnen » vers le Wochenplan. Ensuite : essais de 7c1ea8d38cb (Zahlen-Cockpit) avec Z0, les cases grises |
| A6 | Lot 1 : réunir 285419308ed, 2280ed5fffa, 083a8cbc9ce, registres ; mesurer Urlaub et décompte le même jour. Puis lot 2 (congés), en production **avant le 31.12.** Puis lot 3 |
| ABNAHME-2 | 285419308ed avec ses deux clés, étapes 01 à 07, la journée payée deux fois ; les cinq cas Krank de 7b48407b725 à l'écran ; puis 08 à 13, Z3 |
| Z5 | Les essais de `src/modules` sur la version réunie, par paquets de 400 ; le lot coupable de chaque rouge neuf. RECETTE prend `src/__tests__` et `src/lib` |
| MA-3 | Le Tankbeleg en panne (92ea98bc854) : gardé sur le téléphone, plus jamais « Monat abgeschlossen » à tort. Puis la réponse du Mitarbeiter à une Rückfrage (Tausch, Vorschuss), Vorschuss, Unterschrift, Tagesbericht, Unfall en panne |
| CSS-BUERO | 155e0d809b7 : joindre 2caac606744, essais, hauteurs avec le bon « avant », sha à COORD. Puis 768, 1024, 1906, autres profils, sombre |
| S2 | Revérifier be91c3880f6 avec le bon « avant » ; régler `AssistentFrage.jsx` de 7065af8b6c0 ; tables d'Unterkunft à 390 ; corriger les faux zéros |
| MA-1 | Revérifier 740abb6dc00 avec le bon « avant » ; J9 et la date « 2026-12-27 » ; J2 (`zeileWartet`) |
| Z1 | Six essais rouges de e312c99f89b contre la production ; la ville plus vite ; la ligne Geld « Stufe 4 · allein » ; R35, R36 |
| Z3 | c457ba53f02 : onze fichiers rouges contre la production, parties 7 et 8 ; Fuhrpark à 360 ; une décision pendant une panne |
| A1 | Ersatz, « Erinnern », « Bestätigen » gris chez le Mitarbeiter ; « Storniert » jugé contre son Sicherungsplan ; la Disposition 458643840dc |
| A4 | 81a9fba88fc : deux rouges contre h176 ; Kraftstoff, deux liens pour la même photo ; le Tankbeleg de bout en bout avec un Lexoffice simulé |
| A5 | 1589e9bfa6f : conflit `listenBox1224.js`, puis la place exacte du 22.12. ; Stundenlöhne en table à 390 ; PDF, Excel, CSV, DATEV à leur place |
| P1 | eca8218e693 à l'écran ; `geldAuftrag.js:177` ; un projet de bout en bout jusqu'au LN préparé |
| S1 | La recherche et l'Assistent en panne, d7948e463eb ; gardes rouges d'App.jsx ; relevés avec le bon « avant » |
| Z0 | Essais de 7c1ea8d38cb avec S5 ; e71aaeb83e5, la ville d'abord au téléphone ; `register.js` |
| Z2 | `c4/z2-zahlen-1224` : écarts 1, 2, 3 et 5 entre Finanzen, Bilanz et Rentabilität ; la cause du 4 et des Pauschalen |
| Z4 | Réunir h185 (0cb30ea50d6) et h126 (713d76dd742), en conflit dans `verlaufEhrlichText.js` et `prognoseVerlauf.js` ; la table du Material au téléphone ; compter les cas Krank avec Zuschlag |
| SRV2 | Ramener dans le code les onze migrations déjà en production sans fichier (LOTS-PAS-EN-LIGNE.md, partie 6) ; préparer le lot `perf:brotli_1221` ; fca45b4af5b |
| K7 | b9e6c305d6d : trois rouges ; les huit bâtiments restants de la ville |
| LOTS-VILLE | Les sept étapes de sa page, 08abcb18b83 ; prévision dès la première semaine |
| MA-2 | 6a2d617c2dd : son essai ; registres du lot 1 pour A6 ; Check-in et Prüfassistent |
| MA-TELEFON | af8899afe1f : deux fichiers rouges à comparer ; le bouton final de chaque feuille, clavier ouvert |
| MA-RECETTE | Rejouer le Tankbeleg quand MA-3 donne un sha ; J1 à J8 ; clavier du chat ; D6, D7, D16 |
| RECETTE | Le compte 731 → 267 sur la production la plus neuve, jusqu'à 0 ; liens à 390 ; essais de `src/__tests__` et `src/lib` |
| ABNAHME-3 | af59a75ea23 mesuré ; quatre feuilles Excel ; « vorlesen » ; QM et Leitwerk autres profils |
| CSS-TELEFON | 488ada20abf sans Stammdaten ni Dokumente, sha neuf ; puis b4806b14fc5, boutons finaux hors de l'écran, argent et signature d'abord |
