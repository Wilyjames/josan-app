# josan:antwort_premium_1213 — les réponses de Josan en « cartes à chiffres » (Z1 · D16, 13.12.2026)

**Clé** : `read_from["josan:antwort_premium_1213"] = "an"` — **AUS par défaut**.

**Pourquoi.** La règle ULTRA PREMIUM demande les chiffres clés lisibles d'un coup d'œil, aussi dans les réponses de Josan. Hier, la phrase de tête mettait tout dans une seule ligne grasse : « Mein Regelkreis: 0 von 3 Zielen rot; deine Liste: 16 Fälle, ≈ 96 Std. (geschätzt) blockiert. »

## AN

La même carte de réponse : l'en-tête, « Verstanden », les blocs, « Woher? », « Zu beachten », le relais et les gestes sont ceux d'hier. Seule la **phrase de tête** change de forme :

1. **le titre** : ce que la phrase annonce avant ses chiffres (« Mein Regelkreis ») ;
2. **les chiffres clés en tuiles** (`.kpi`) :
   - chaque tuile porte le chiffre et ce qu'il compte, mot pour mot (« 16 · deine Liste: Fälle ») ;
   - un trait de couleur donne le ton : rouge si le mot dit un problème (rot, verloren, blockiert, fehlen, abgelehnt…) et que le chiffre n'est pas 0 ; vert si c'est 0 ; sinon la couleur d'accent ;
3. **le reste de la phrase**, mot pour mot (« Engpass: Nachgewiesen (LN-Management). »).

**Grille sans trou** : 1 tuile = une colonne ; 2 ou 4 = deux colonnes ; 3 = la première sur toute la largeur, puis deux. Quatre tuiles au plus : un cinquième chiffre reste du texte.

**Rien d'inventé, rien de perdu** : chaque mot et chaque chiffre de la phrase d'origine se retrouve dans le titre, les tuiles ou le reste (banc ②). La voix (« Vorlesen ») lit toujours la phrase entière : elle part de l'entrée d'origine, que le composant ne touche pas. Les gestes, propositions et relais repartent aussi avec l'entrée d'origine.

**L'écran d'hier, au caractère près, quand** :
- la clé est éteinte ;
- la réponse est un refus ou une précision ;
- la langue n'est pas l'allemand ;
- aucun chiffre sûr n'est trouvé, par exemple :
  - un ordinal (« 5. Nachgewiesen »), une date (« 16.12. »), une heure (« 06:00 ») ;
  - un reste d'un seul mot (« rot, 1 Fall » donnerait « Rot. » sans son sens).

Classes et jetons existants seulement : `.kpi .ka .kv` (clair et sombre dans la feuille commune), `.ja-satz`, `.ja-karte-z`, `--st-gefahr`, `--st-ok`, `--akzent`, `--fs-*`, `--sp-*`. Pas `.kpis` : sous 420 px, la feuille la force en une colonne (`!important`), donc la grille est posée par le composant.

## Code

- `src/modules/assistent/antwortPremium/zahlen.js` : pur. Il découpe la phrase (phrases, morceaux, « Titel: Rest »), lit les chiffres et pose la grille.
- `src/modules/assistent/antwortPremium/AntwortPremium.jsx` : `AntwortPremium({ Standard, …props })`.
- `src/modules/assistent/components/AssistentFrage.jsx` : **aucune ligne ajoutée** (951 avant et après). Deux lignes existantes ont été modifiées :
  - l. 69 : l'import, au bout de la ligne de `lesart.js` ;
  - l. 828 : `<Antwort eintrag={x} …` devient `<AntwortPremium Standard={Antwort} eintrag={x} …`.

  Les bancs qui citent ce fichier par numéro de ligne (600/603, 765, 200-240, toutes dans des commentaires) restent justes. `handbuch-neben-oeffnen-und-zeigen` cherche `: <Antwort` : la ligne y répond toujours.

## Bancs

- `src/modules/assistent/__tests__/d16-antwort-premium.test.jsx` : 33 tests.
  - ① le découpage ;
  - ② rien ne se perd ;
  - ③ clé éteinte = les props d'hier, identiques ;
  - ④ clé allumée : seule la tête change, les rappels gardent l'entrée d'origine ;
  - ⑤ 13 vraies réponses (faktenraum + formulierung, mondes inventés des bancs J2) ;
  - ⑥ fichier et feuille.
- Scène : `src/modules/assistent/__tests__/browser/josan-voll.html?kette=1&premium=1&f=…`.

## Retour

`read_from` sans la clé (ou ≠ « an »). Rien en base, aucune migration.
