# RAPPORT (WIP, arrêt sur ordre) — a/mod-tutorial-1111 — 11.11.2026

## Fait (poussé, bancs verts : mod-tutorial-1111 + src/lib/tutorial = 141/141)
- 1–5 : l'hôte vérifie la vue / l'onglet de Zentrale ; plus de « Alle Kapitel » mort ; noms de zones ; focus / Escape ; la visite repart quand l'écran change ; Profil du Mitarbeiter par le menu de l'avatar.
- 8–9 : Kompass / Assistent ; un élément replié n'est plus « à l'écran » ; l'élément sorti de l'écran est ramené.
- 15 : le lecteur déplie un `<details>` quand il montre le geste ; un `<details>` fermé ancré se voit ; la patience repart à CHAQUE étape (elle n'était posée qu'une fois par chapitre).
- Chapitres réécrits et rejoués à l'écran (1280 et 360), 0 faute : mitarbeiter (10), lnb (11), kraftstoff (12), material (13), fahrgemeinschaft (14), unterkunft (16), chefin (18).
- 17 : le banc des ancres reconnaît les tuiles « Bereiche » (`<racine>.bereich-<id>`), avec témoins négatifs. DÉCISION : forme d'ancre réelle ajoutée au scanner, pas un assouplissement.

## Reste (mesuré, NON corrigé) — 13 chapitres dont une étape n'a pas son élément à l'écran
Toutes ces ancres existent dans la source mais dépendent d'une donnée absente du monde d'exercice, ou d'un geste préalable. Correction prévue : étape `anker: null` qui DIT le geste, ou toucher préalable.
- fuhrpark : fp-fahrzeuge 4 (fp.unnoetig) ; fp-protokolle 1, 3, 4 (fp.anfragen, fp.protokolle, fp.protokoll-unterschrift → viser `fuhrpark-protokoll-unterschreiben`).
- verwaltung : vw-nachweis-erfassen 3–5 et vw-nachweis-pruefen 1–3 (il faut d'abord choisir la personne : `verwaltung.ma-wahl`).
- teamleiter : tl-abweichungen-lesen 2–4 (df.abschluss / df.abweichungen / df.widersprueche) ; tl-durchfuehrung-pruefen 7 (df.zuruecknehmen) ; tl-lnw-vorbereiten 1–5 (passer par `ln.bereich-vorbereitung`).
- lohn : ze-chip-abweichung, ze-abr-minuten (lohn-abweichung-klaeren 2, 5 ; lohn-stunden-pruefen 6).
- statistiker : st-beitraege 3 ; st-reihen 3, 6.
- projektmanager : pm-machbarkeit 4–7.
- einsatzleiter (360 px seulement) : el-planungsassistent 2–4.
- src/lib/tutorial/seiten.js : visites écrites ma:plan, ma:heute (start.ma.naechste), ln (kopf / anmahnen), lohnmonat (ze-*) non revues.
- HORS-PERIMETRE-1111.md est à mettre à jour (périmètre étendu depuis) ; restent hors périmètre : MaKopfTor.jsx:57 (routé à ma-design), bandeau tronqué à 360 px (styles.js:17295), bandeau du harnais qui couvre le ✕ de la liste à 360 px (à vérifier sur un vrai compte).

## Outil
`node src/__tests__/mod-tutorial-1111/rejouer-les-chapitres.mjs [profils]` (vite sur 5199 ; `MOBIL=1`). Le banc vitest ne voit que la source ; « à l'écran » ne se prouve qu'avec cet outil.

## Invariants
src/legacy/App.jsx, src/styles.js, src/lib/roles.js : non touchés.

## Reprise M1.r23 (11.11, 04:40Z → arrêt sur ordre de sauvegarde du chef, 09:05Z)
- Fusionné (merge, jamais rebase) : `origin/coord/train-ecrans-5` @ac82d59cc9 puis `origin/a/rev-tutorial-1111` @32f2524cc0 (1 conflit, ligne d'import de `src/modules/tutorial-integriert/SeitenFuehrung.jsx`, résolu par UNION des deux imports). Tête e84f9eb96 : bancs mod-tutorial-1111 + rev-tutorial-1111 + src/lib/tutorial + src/modules/tutorial + tutorial-integriert = 14 fichiers, 156/156, code 0.
- RÈGLE reçue : `src/lib/tutorial/**` appartient au compte A → cette fenêtre n'y écrit plus rien. Les commits 10–18 (antérieurs à la règle) y ont écrit 8 fichiers `kapitel/*.js` : à relire par A. Ils portent aussi une ligne « Co-Authored-By » (antérieure à la règle §7 ; laissés tels quels, aucun force-push).
- Rejeu à l'écran (1280 px, 82 chapitres) sur e84f9eb96 : 12 chapitres en défaut, identiques à la liste « Reste » ci-dessus (el-planungsassistent = 13e, téléphone seulement, NON remesuré : le rejeu 360 px n'a pas fini).
- Cause trouvée pour chaque étape, et correction ESSAYÉE dans l'arbre de travail puis RETIRÉE (non commitée dans src/lib) : `src/__tests__/mod-tutorial-1111/PATCHS-KAPITEL/essai-6-profils.patch` (`git apply` propre sur e84f9eb96). Rejeu 1280 px avec le patch, 6 profils (28 chapitres) : 12 → 2 chapitres en défaut.
  - fuhrpark : `fp.unnoetig`, `fp.anfragen`, `fp.protokolle` ne sont rendus que s'il y a des données → étapes `anker: null` qui le DISENT ; signature → `fuhrpark-protokoll-unterschreiben`. VERT.
  - verwaltung : rien sans personne choisie → toucher `verwaltung.uebersicht.zeile` d'abord. vw-nachweis-erfassen VERT ; vw-nachweis-pruefen : RESTE l'étape `verwaltung.dokument-geprueft` (la pièce de la 1re ligne est déjà « geprüft » : VerwaltungBereich.jsx:1397 ne rend le bouton que si `pr !== "geprueft"`).
  - teamleiter : `df.abschluss` / `df.abweichungen` / `df.widersprueche` / `df.zuruecknehmen` conditionnels → `anker: null` ; tl-lnw-vorbereiten : toucher `ln.bereich-vorbereitung` d'abord (étapes 1–4 VERTES) ; RESTENT `lnwv.vorlage` et `lnwv.unterschreitung` (n'existent qu'une fois la Baustelle choisie).
  - lohn : `ze-chip-abweichung` n'existe que pour une ligne mesurée → `ze-zeile` / `ze-filter-abweichung` ; `ze-abr-minuten` est la valeur ENREGISTRÉE, le champ du formulaire est `ze-abr-eingabe-minuten`. VERT.
  - statistiker : `wirtschaft.beitraege.ungedeckt`, `wirtschaft.vergleich.kein`, `wirtschaft.reihen.ohne-datum` conditionnels → `anker: null`. VERT.
  - projektmanager : la demande du monde d'exercice n'a ni Zeitraum ni fonctions (« Kein Ergebnis… », MachbarkeitPanel.jsx:243) → étape 4 sur `machbarkeit.stand`, 5–7 `anker: null`. VERT.
- Outils de travail : `_sonde.mjs` (ancres visibles d'un chapitre), `_pas.mjs` (ancres visibles étape par étape, `FILTER=regex`, `W=`/`H=`).

## POINT D'ARRÊT (09:05Z) — poste NON fini
Fait : fusions ; mesure ; causes ; patch d'essai pour 10 des 12 chapitres du bureau.
Restant, dans l'ordre :
1. Finir le patch : vw-nachweis-pruefen 3, tl-lnw-vorbereiten 5–6 (probablement `anker: null`), el-planungsassistent 2–4 à 360 px (non analysé).
2. Rejouer avec le patch à 360/390, 820, 1440 px ; rejouer les bancs `src/lib/tutorial/__tests__` avec le patch (phrases neuves : vérifier le banc des cinq langues et `scripts/tutorial/texte.mjs`).
3. Écrire le banc `.rouge` (aucun n'est écrit) et envoyer le RENDU « FAUTE … » à A (propriétaire de src/lib/tutorial/kapitel) avec le patch. AUCUN RENDU ni FAUTE n'a été envoyé sur le bus.
4. `src/lib/tutorial/seiten.js` (visites ma:plan, ma:heute, ln, lohnmonat) : non revu. HORS-PERIMETRE-1111.md : non mis à jour.
5. CSS des écrans du module aux 3 tailles, collisions, lenteur : non faits dans cette reprise.
Migrations : aucune. Fautes reçues non traitées : aucune (boîte bus M1.r23 vide).
