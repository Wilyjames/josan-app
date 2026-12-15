# hotfix:abdeckung_nenner_1215 — Machbarkeit et Deckung sur le même dénominateur (correction 7, R39)

**Clé** : `read_from["hotfix:abdeckung_nenner_1215"]` = "an" ; client seulement (`src/lib/hotfixAbdeckungNenner1215.js`,
`nennerAn()`, lue par `schalterAn`). Aucune migration, aucune écriture, rien dans ETAT-CIBLE.json. **Livrée AUS.**
**Rückweg** : clé absente ou ≠ "an" (« aus », « AN », vide, carte illisible) → le Vorausblick d'aujourd'hui, à l'octet
(banc ② : rendus et données identiques à la base 2cfbe7e8a3). Rien à rejouer.
**À allumer avec ou après `hotfix:machbarkeit_paar_1215`** (une personne, un poste par créneau) : sans elle, la tuile le
dit (« je Block einzeln geprüft ») et peut montrer moins que la Deckung.

## Pourquoi (concept V2 ch. 18, R39 ; REPRISE-COORDINATION-1215 §5 correction 7)

Dans le Vorausblick, « Deckung je KW » disait « −53 · fehlen · SI, SA » et, juste dessous, « Machbarkeit je KW » disait
« 6 · offen · machbar ». Les deux tuiles ne comptaient pas la même chose, et aucune ne disait quoi :
- la Deckung compte des **Posten** d'un jour (un poste un jour) sur tout le plan à partir d'aujourd'hui ; une personne compte
  une fois par jour ; déficit Σ max(0, Bedarf_t − Kapazität_t) des personnes sûres (correction 1, d9fc6c4134) ;
- la Machbarkeit comptait des **postes** ouverts et des **lignes** « Lücke » (bloc × jour × fonction), toute la semaine,
  jours passés compris.
R39 : un bloc avec 3 postes SI et un seul candidat, comparé à 3 blocs simultanés d'un poste SI → deux postes manquants
dans les deux présentations ; le nombre de blocs en défaut dit à part.

## Ce que fait la clé (AN)

- `q3/vorausO2.js` (`machbarkeitJeKw`) : chaque semaine porte `nenner` = { offen, ohneSicher, fehlen, zuBestaetigen,
  bloecke, gemeinsam, ab }, recompté à partir des lignes de « Diese Woche prüfen » (`wochePruefen`, intouché :
  `offen`, `fehlt`, `zugeteilt`), à partir d'aujourd'hui (le jour lu comme dans `bedarfsprognose`). Aucun moteur neuf.
- `q3/vorausO2.js` (`machbarkeitKachel`, la tuile que lit aussi le registre Z) : la tuile Machbarkeit dit
  « **2** · Posten fehlen · 3 offen · in 2 Blöcken » (KW de la tuile ; le chiffre = les Posten sans personne sûre, un
  nombre lisible, comme le « −2 » de la Deckung ; « Posten ohne sichere Person · … · n zu bestätigen » si des places ne
  tiennent qu'à une personne à confirmer ; sans machbarkeit_paar : « … · je Block einzeln geprüft ») ; rien d'ouvert à
  partir d'aujourd'hui : « ✓ · ab heute kein Posten offen ».
- `q3/VorausO2.jsx` : la phrase dessous dit ce qui est compté : « Gezählt wie „Deckung je KW“: Posten je Tag ab heute,
  ohne sichere Person — dort alle Posten des Plans, hier die offenen. » ; un bloc = un chantier un jour.
- `premium/VorausblickPremium.jsx` : la tuile Deckung dit son unité (écart E5) : « −2 · Posten fehlen · Bedarf 3 · SI »
  (sans déficit : « Personen verfügbar · Bedarf n Posten ») ; le chiffre fort « −2 · Posten fehlen · KW 51 » (au lieu
  de « größte Lücke »).

Le verbe s'accorde au nombre (Z-VO2-01, branche reprise/k713b-1215) : « 1 · Posten fehlt », « 2 · Posten fehlen »,
dans la Machbarkeit, la Deckung (« −1 · Posten fehlt · Bedarf 2 · SI ») et le chiffre fort (`fehlenWort`,
VorausblickPremium l.31). Valeur d'or de Z-VO2-01 à reprendre : « 1 · Posten fehlt · 2 offen · in 1 Block ».

Registre Z (/home/user/outils-reprise/zahlen, REGISTER-1215) : Z-VO2-02 et Z-VO2-03 (or « 2 Posten fehlen · 3 offen »),
écarts E4 (Machbarkeit 1 puis 2 contre Deckung −2) et E5 (la Deckung sans unité) — passent clé AN. La carte « train »
du banc wartet-auf-korrektur doit porter la clé une fois posée.

Couleurs, formes, ordre : ceux d'aujourd'hui. Lecture seule (`schreibt: false`). Aucune donnée de paie lue.

## Bancs

`src/__tests__/k713-1215/k713-1215.test.jsx` (monde factice fixe `k713.welt.js`, valeurs d'or calculées à la main),
UTC et Europe/Berlin. Rouge sur 2cfbe7e8a3 avec les seuls fichiers neufs, vert après.
Captures : `docs/captures/k713-1215/` (Vorausblick, AUS / AN, 390 / 1440, clair / sombre).

## Fichiers

`src/lib/hotfixAbdeckungNenner1215.js` (neuf, pur, ne lève jamais) ; lignes existantes complétées, aucune ajoutée :
`q3/vorausO2.js` (12, 40, 67), `q3/VorausO2.jsx` (7, 54), `premium/VorausblickPremium.jsx` (15, 31, 50).
