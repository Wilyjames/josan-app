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
