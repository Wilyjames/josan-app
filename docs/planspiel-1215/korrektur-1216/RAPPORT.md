# Planspiel 1215 · Korrektur 16.12 — rapport

Branche : `reprise/planspiel-korrektur-1216` (base `reprise/planspiel-prod-1215` @f1677c774b, le front en prod).
But : corriger les quatre points des audits du 16.12 pour que la clé `concept:planspiel_1215` puisse rester / être rallumée.
Aucune clé nouvelle. Tout vit dans le code du Planspiel (`src/modules/planspiel1215/**`) et dans ses sources générées
(`docs/planspiel-1215/**` → `scripts/planspiel-1215/app-bauen.mjs` → `host/planspiel.gen.js`). Une ligne hors Planspiel :
`eslint.config.js` (les sources de la maquette ne sont pas lintées, comme le fichier généré qui est `eslint-disable`).
Paie ni lue ni touchée. Aucune lecture ni écriture en staging ou en prod (« nicht gelesen »). App.jsx et AssistentFrage.jsx intacts.

## 0. Périmètre lu en entier (LECTURE INTÉGRALE)

21 fichiers, 4 658 lignes (relus après la fusion de pose-1216-b : PlanspielTor.jsx, appDaten.jsx, quellenLeser.js, geschichten.js, p1b-app.js l.102-151) — registre `docs/planspiel-1215/korrektur-1216/registre.json` :

- sources de la ville : `docs/planspiel-1215/plan/p1-daten.js`, `p1a-korrektur.js`, `p1b-app.js`, `p2-motor.js`, `p3-karte.js`, `p4-blatt.js` ;
- hôte et lecteurs : `src/modules/planspiel1215/host/quellenLeser.js`, `host/appDaten.jsx`, `host/PlanspielTor.jsx`, `host/leser.js`,
  `lesen/regelkreis.js`, `lesen/hilfe/ficheSaeubern.js`, `lesen/fiche.js`, `lesen/geschichten.js`, `lesen/wasWaere.js` ;
- la source des chiffres du Leitstand : `src/modules/zwillingRegler/leitstandPremium/modell.js`, `leitstandPremium/chiffresLage1215.js`,
  `src/lib/hotfixChiffresRegler1215.js` ;
- outils et banc : `scripts/planspiel-1215/app-bauen.mjs`, `scripts/planspiel-1215/korrektur-messen.mjs`,
  `src/modules/planspiel1215/__tests__/korrektur-1216/gleich-leitstand-1216.test.js`.

Exclus : la paie (non ouverte) ; `host/planspiel.gen.js` (17 000 lignes GÉNÉRÉES : ses sources ci-dessus sont lues à la place,
et la régénération est prouvée identique à l'octet au commit 1).

```
$ node scripts/lecture/registre-pruefen.mjs docs/planspiel-1215/korrektur-1216/registre.json <les 21 fichiers>
périmètre : 21 fichiers, 4658 lignes ; registre : 21 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## 1. Revérification des constats (un constat faux est signalé, pas corrigé)

| Audit | Constat | Verdict |
|---|---|---|
| 1 B2 | l'Ist d'un Bahnhof prend `g.stunden` (offen compris) ; `ketteVoll` brut, sans le goulot par le Soll | **vrai** (`regelkreis.js:186`, `quellenLeser.js:74-79`) |
| 1 B3 | `selbstSatz` copie `vorschauSatz` sans `vorschauOhneDoppel` | **vrai** (`regelkreis.js:201-208`) |
| 4 §3.1 | noms de fichiers, clés, notes de dev à l'écran | **vrai pour le texte DOM** (mesuré : « Konzept sagt programmiert », « Korrektur 7 », « Kap. 9 », « E-0745 », « Audit A », « 13.12. · Q1 », « Stadt json#Konzept », « RPC », « noch nicht programmiert »…). **Faux** pour la cause « dessinés sur des panneaux 3D » : dans l'app, la 3D n'est jamais construite (`p0-drei.js` est un remplaçant muet de three.js, `ZS.aufbauen` n'est appelé que par `stadt/seite.js`, absent de l'app) ; espion sur `fillText` : **0 texte peint** sur canvas. |
| 4 §6.1 | 57 réglages `prog:false`, « Noch nicht programmiert » | **vrai** (atteignables par « Alles finden » et l'essai) |
| 4 §6.2 | suivi de chantier « Korrektur N », phases | **vrai** (familles Korrekturen, Phasen, Audit, Umsetzung… au lieu « Umsetzung und Schalter ») |
| 3 D1 | `requestAnimationFrame(loop)` l. 383 sans fin | **faux dans l'app** (boucle 3D jamais démarrée, cf. ci-dessus) ; `setInterval(sync, 400)` l. 5088 : idem (couche 3D jamais bâtie). **Vrai** pour la boucle 2D `takt` (p3-karte) : se replanifiait à chaque image, même cachée ou quittée ; plus des animations CSS infinies. Mesuré : 9,9 s de CPU sur 10 s ville ouverte (390, CPU ×4). |
| 3 C3 | 617 Ko gz | **vrai** (mesuré 617 099 o gz) |

## 2. Ce qui a été fait

### Lot chiffres (audit 1 B2, B3) — Planspiel = Leitstand
- `quellenLeser.ketteAus` appelle **`leitstandRechnen`** (`leitstandPremium/modell.js`), la fonction même de l'écran du Leitstand,
  sur la même lecture (`leitstandLesen`) et la même période de départ (`zeitraumHotfix("woche", heute)` : le lundi, sous
  `hotfix:anzeige_1214`, la dernière semaine close — écart trouvé à la relecture et corrigé). Aucune copie du calcul.
- `regelkreis.js` : l'Ist = la part prouvée (`g.ist` si des heures sont offen, sinon `g.wirksam`, comme `gliedAnzeige`), l'offen
  dit à part (« X Std. noch offen »), « geschätzt » et la KW ; non mesuré = « nicht gemessen », jamais 0. Le goulot = celui du
  Leitstand (sous Q1 : « liegt am weitesten unter seinem Ziel »). La puce de la carte montre « Ist … » et « + … offen ».
- B3 : « Was von allein läuft » = `vorschauSatz` (la phrase de l'écran Regler), nombres via `vorschauOhneDoppel` sous
  `hotfix:chiffres_regler_1215`.
- **Source unique** : la branche FIX-CHIFFRES (`reprise/fix-chiffres-1216`) n'était pas poussée (fetch : « couldn't find remote ref »).
  Le Planspiel lit donc la même source que le Leitstand (`leitstandRechnen`) sans la dupliquer. À rebrancher sur la source
  unique quand elle sera poussée.
- **Banc d'égalité** `__tests__/korrektur-1216/gleich-leitstand-1216.test.js` (7 cas) : chaque maillon même Ist / même offen /
  « nicht gemessen », même goulot (Q1 AN et AUS), la KW, le lundi, la phrase Regler (clé AN et AUS).

### Lot texte (audit 4 §3.1, §6.1, §6.2) — mots de la ville
- À la source (`p1-daten.js`) : dans l'app, les familles « histoire du chantier » n'existent pas (Phasen, Korrekturen, Audit,
  Umsetzungsschritte, Umsetzung, Schalter, Anschlüsse) ; le lieu « Umsetzung und Schalter » devient « Werkstatt » (sans liste de clés).
- À la génération (`app-bauen.mjs`, `stellFuerApp`) : les 57 réglages `prog:false` et les réglages de ces familles sortent de la
  ville de l'app ; aucun réglage n'embarque ses champs `code` (fichiers, RPC, clés) ni `inv` (E-…).
- Au point d'affichage (`p1b-app.js`, le filet qui passe déjà sur chaque nœud de texte de la ville) : chapitres « Kap. », numéros
  E-/Z-/PH-, « RPC », clés entre guillemets (« n3:„…“ »), hachés, ancres « x#y », « Konzept », « (noch nicht) programmiert »
  → retirés ou dits en mots de la ville ; les lignes de fiche à étiquette technique (« Im Code », « Konzept sagt », « Datei »,
  « Schalter », « Name im Code »…) et le tiroir « Für die Technik » sont retirés.
- Mesure (sonde, 1440, tous les lieux × 4 onglets, tous les éléments, toutes les lignes du catalogue, les cinq questions) :
  avant (prod) : 40+ notes de dev, 13 numéros de registre, 2 ancres de code ; après (390 et 1440, 3 127 textes chacun) : **0** — les seules
  trouvailles restantes sont des mots métier (« Datei » d'un justificatif, « Inventar » du stock, statut « in Arbeit ») ;
  « (technische Migration) » d'une ligne du catalogue, trouvé à la dernière passe, est dit « technische Umstellung ».
  0 texte peint sur canvas, 0 erreur console, 0 requête sortante.

### Lot animation (audit 3 D1)
`p3-karte.js` : l'horloge ne tourne que s'il y a quelque chose à bouger ; elle s'arrête d'elle-même ville quittée (hôte détaché ou
caché), onglet caché, et quand plus rien ne bouge (décor 12 s après le dernier geste, puis animations CSS en pause, classe
`still`) ; jamais de décor avec prefers-reduced-motion. Tout geste, vol ou effet la réveille.

CPU mesuré (Playwright, CPU ×4, `Performance.getMetrics` TaskDuration sur 10 s ; onglet caché = `document.hidden` simulé) :

| état (10 s mesurées) | 390 avant | 390 après | 1440 avant | 1440 après |
|---|---|---|---|---|
| ville juste ouverte (décor actif) | 9 867 ms · 415 images | 9 442 ms · 573 | 9 789 ms · 495 | 8 867 ms · 573 |
| ville ouverte, immobile (14 s sans geste) | **9 866 ms** · 339 | **811 ms · 0** | **9 765 ms** · 507 | **740 ms · 0** |
| onglet caché | **9 520 ms** · 569 | **50 ms · 0** | **7 798 ms** · 601 | **47 ms · 0** |
| ville quittée (onglet « Mein Zwilling ») | 880 ms · 593 | 298 ms · 0 | 1 424 ms · 568 | 297 ms · 0 |
| prefers-reduced-motion | 680 ms · 588 | 297 ms · 0 | 742 ms · 588 | 321 ms · 0 |

(images = requestAnimationFrame demandés ; le reste du CPU immobile vient de l'app autour, pas de la ville.)
Limite : pendant les 12 s de décor après un geste, le coût reste élevé (animations SVG/CSS du décor validé) ; il retombe ensuite.

### Lot poids (audit 3 C3)
Build `VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x`, 139 assets (≤ 140) :

| morceau | avant (o gz) | après (o gz) |
|---|---|---|
| `planspiel.gen` (la ville) | 617 099 | 590 237 |
| `fiche` (O7, 1,3 Mo bruts) | 148 284 à l'ouverture | 148 101 à l'ouverture (le « à la demande » du lot 1 est retiré au lot 3, voir § 7) |
| `spaet` (lectures) | 50 611 | 50 928 |
| **chargé à l'ouverture de l'onglet** | **815 994** | **789 266** (−3 %) |

Non fait (effort L de l'audit) : sortir les données de la ville en flux / par quartier et réduire le niveau de détail au téléphone
(tas de 186 Mo) — demande de restructurer la ville validée.

## 3. AUS
Aucune clé nouvelle. Le code hors Planspiel n'est pas modifié. Le build n'est pas identique à l'octet au sens des fichiers : le
morceau Planspiel (`spaet`) importe désormais quatre fonctions déjà présentes dans le morceau partagé (`leitstandRechnen`,
`kwText`, `zeitraumHotfix`, `vorschauOhneDoppel`), ce qui ajoute des exports et renomme des symboles minifiés (−11 o sur 6,6 Mo).
L'identité AUS est prouvée comme le dépôt la définit : `garde-aus-octet`, `vues-1215-aus-octet` (verts) et la partie A du banc
O11 avec `--basis` (DOM AUS ligne à ligne contre la prod f1677c774b).

## 4. Bancs

- vitest du Planspiel (`src/modules/planspiel1215/**`, 29 fichiers dont gardes paie / clés / écran / AUS-octet, rechte-matrix,
  pruefung, lecteurs, gestes, vues, navigateur) : **verts en TZ=UTC et en TZ=Europe/Berlin** ; banc d'égalité
  `korrektur-1216/gleich-leitstand-1216.test.js` : 7/7 dans les deux fuseaux.
- Banc O11 de bout en bout (`scripts/planspiel-1215/app-pruefen.mjs . --basis <f1677c774b>`), Chromium, aucun réseau :
  - sans `--tel-premium` : 107/108 au premier passage ; le seul rouge, « 1440 · AUS : la tournée », est un délai dépassé (180 s)
    de la compilation à froid du serveur Vite ; rejoué seul (`--nur-aus --groesse 1440`) : **VERT** (DOM de « Mein Zwilling »
    et page entière identiques à la prod, 0 erreur, 0 requête) ;
  - `--tel-premium` : 107/108, même rouge de délai sur la même tournée, rejouée verte ci-dessus (la tournée AUS ne dépend pas de
    la couche téléphone) ;
  - histoires (`--nur-geschichten`, 1440) : **VERT** — 852 histoires, 3 530 pas, 231 décisions, 0 erreur · 0 requête · 0 écriture,
    0 mot interdit · 0 nom technique, paie jamais jouée.
  - Couverture contre la maquette : la référence retire désormais, en les lisant dans les sources (`sollFuerApp`), les 67
    éléments et 102 réglages de chantier retirés volontairement ; tout le reste est présent (0 manque, 0 en trop).
- Build `VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x` : 139 assets (≤ 140).
- Générés : `node scripts/zwilling-fichen-index.mjs` et `node scripts/messung-schalter-manifest.mjs` rejoués : aucun changement.
  `planspiel.gen.js` = sortie de `node scripts/planspiel-1215/app-bauen.mjs` sur les sources commitées (vérifié par réextraction de l'index).

## 5. Captures
`captures/vorher/` et `captures/nachher/` : `planspiel-390-hell.png`, `planspiel-390-dunkel.png`, `planspiel-1440-hell.png`,
`planspiel-1440-dunkel.png` (avant = f1677c774b, après = cette branche ; monde de démo de l'app, données inventées).

## 6. Restes notés (non bloquants)
- `fiche` reçoit `kette: null` (hôte) : l'Ist d'un Bahnhof dans la fiche reste « nicht gemessen » (pas faux, incomplet).
- Les attributs `aria-label` / `title` ne passent pas par le filet de texte (non visibles, lus par les lecteurs d'écran).
- `fiche.js:86-90` : une ligne de catalogue sans colonne `b` fait jeter `kanalVon` (la fiche tombe en « nicht gelesen »).
- `PL_DATEI` / `fiche.gen.json` gardent les textes de la maquette : ils sont filtrés à l'écran, pas à la source (régénérer
  `fiche.gen.json` demande la maquette dans un navigateur).

## 7. Lot 3 (16.12, après fusion de `reprise/pose-1216-b` @d62ee87597)
- **Cause du rouge `planspiel-1215-sicherheit`** (« Sakra vor Ort » sur `prof.sakra`, « Z23 · Übungswelt » sur `as.Z23`) : le lot 1
  chargeait la fiche O7 à la demande ; tant qu'elle n'était pas là, la fiche de repli (`p1b-app.js · blatt`) prenait le NOM de la
  maquette. Un parcours synchrone (le banc, ou un clic rapide après l'ouverture) le voyait.
- Correction : la fiche est de nouveau attendue à l'ouverture de l'onglet (comme f1677c774b) ; et le nom de repli passe au crible
  (`sauber` : mots de l'app, phrases de l'Übungswelt retirées → « nicht gelesen »). Le gain de poids à l'ouverture retombe à
  −27 Ko gz (la ville seule).
- `planspiel-1215-sicherheit.test.js` : **8/8 en TZ=UTC et 8/8 en TZ=Europe/Berlin** (7 profils + Mitarbeiter sans Planspiel) ;
  les autres fichiers vitest du Planspiel verts dans les deux fuseaux.
- « Übungswelt » reste dans les données de la maquette : c'est la marque par laquelle l'écran retire toute phrase inventée.

## Constats de la relecture après fusion (non corrigés ici, signalés)

- `quellenLeser.js` : avec `concept:ablaeufe_v2_1216` actif et `concept:signale_v2_1216` inactif, `signalPlan` vaut `undefined`
  (`V2_1216.signale` n'existe pas dans le catalogue) — laissé à l'intégration ADAPT-JUMEAU comme demandé.
- `quellenLeser.js` : la fiche reçoit `kette: null` → l'Ist des gares n'y est jamais mesuré (« nicht gemessen » à l'écran, pas de faux 0).
- `p1b-app.js` : fiche lue mais sans nom → `f.name || id` (l'identifiant passe ensuite par le filtre de texte de l'app).
- `geschichten.js` : renumérotation 1..N des pas alors que les appariements se font par numéro ; replis `|| id` possibles
  (profil sans nom, `SCHUTZ_WORT`, `regelName`) ; phrase « Auch der Sakra vor Ort bekommt es. » à aligner sur le libellé
  retenu par le banc de sécurité.
- `PlanspielTor.jsx` / `appDaten.jsx` : en quittant l'onglet, le conteneur est détaché ; la carte 2D s'arrête seule (conteneur
  non affiché). La racine `<Einstellen/>` n'est pas démontée ; la ville ne démarre qu'une fois par session.
