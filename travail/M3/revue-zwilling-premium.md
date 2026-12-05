# Relecture indépendante — hotfix « Mein Zwilling premium » (R17), par M11, 05.12

**Verdict final : GO sur m3/train25b-1205 @9d27783c78** (06.12 ~00:00Z), pour le hotfix premium corrigé (51841ad9e0) tel que fusionné.

- Delta e44a62188e..51841ad9e0 : 2 fichiers, 23 lignes. MeinZwillingPremium et MeinZwillingPremiumHinweis prennent des valeurs par défaut : textes d'hier, gestes inertes, et `daten` qui n'est pas un objet est traité comme {}. Le banc AN gagne ⑦ (rendu sans props : aucun « undefined », « NaN » ni « Invalid Date », textes d'hier). **audit-schirm-rendu.test.js n'est pas touché**, donc son assertion n'est pas affaiblie.
- La tête 9d27783c78 contient f7dcc0fc8d (dernière prod du journal) et 51841ad9e0. Les 5 fichiers premium (MeinZwillingPremium, MeinZwilling, schalter, styles/tagesbericht, meinZwillingTag) y sont identiques, blob pour blob, à 51841ad9e0. AUS = prod : le banc AUS et ses empreintes sont dans le balayage, verts.
- **Balayage élargi** : 1231 fichiers, en TZ=UTC puis en TZ=Europe/Berlin. Il couvre :
  - mon balayage du jour et tout tagesbericht ;
  - les **bancs transversaux** qui parcourent src/, les modules ou les composants (glob, readdirSync), dont audit-schirm-rendu : la leçon de mon manque ;
  - les bancs du delta f7dcc0fc8d..9d27783c78 (lot 5 de M12, K2, premium) et les lecteurs de chaque fichier source touché.
  - Résultat : UTC 13493/13692, Berlin 13656/13692. audit-schirm-rendu est **vert** dans les deux fuseaux.
- **Chaque rouge rejoué seul, sur la tête puis sur la prod f7dcc0fc8d, à la même heure (23:30-23:50Z)** : les fichiers rouges sont **les mêmes sur la prod et sur la tête**, en UTC comme en Berlin. Aucun rouge ne vient du delta.
  - lauf4 banc-last, banc-spielen, banc-befunde, banc-doublon et rappels p72 (en UTC) : garde Berlin, comme toujours.
  - Mesures de temps (t45, zwilling-lernen-komplett, zwilling-rejeu-global, netz-*) et waechter-bank (STACK_TRACE_ERROR, vert seul) : sensibles à la charge ; rouges ou verts à l'identique sur la prod.
  - **Déjà rouges sur la prod, à signaler** :
    - diagnose-register-projektion-lecteurs ② : `import.meta.glob` de tagesbericht/components/SchrittSteuerung.jsx (l.26, commits M10-A9/A16c antérieurs au train) n'est pas épinglé dans IMPORT_META ;
    - zwilling-verteilung-1204-browser : une ligne de mesure ;
    - **bombes de date** : hotfix-zwilling-name-aus-1205 (18 cas, des empreintes de rendu qui dépendent du jour réel) et m12 fuhrpark-ziele-ikonen et lot3-fuhrpark (« in 20 Tagen » attendu, « in 19 Tagen » lu). Ces bancs ont basculé au rouge au passage de minuit à Berlin, sur la prod comme sur la tête ; ils étaient verts plus tôt dans ma passe UTC.
- `kontrollen --pruefen` donne 0 (Berlin), `db-manifest vergleich` 0 écart (3174 acceptés). Build factice : rc 0, `dist/assets` = 140 = MAX_ASSETS, 0 domaine réel.
- Preuve 137 : A tenue (f7dcc0fc8d contenue). Pour B, les fusions ont été relues par M13. C est sans objet pour le premium.

**Verdict intermédiaire : NON sur e44a62188e** (21:45Z). Mon GO de 20:00Z était faux : M13, en relisant le train25b, a trouvé un rouge que j'avais manqué.

- `src/__tests__/audit-schirm-rendu.test.js` est rouge sur e44a62188e, en UTC et en Berlin (573/575), et je l'ai confirmé. « tagesbericht/MeinZwillingPremium se peint sans poison » tombe : `undefined.heute`, props absentes ; c'est la 5e chute au lieu de 4.
- **Mon erreur :** ma liste de 315 bancs prenait les lecteurs des fichiers touchés par leur chemin, mais pas ce banc transversal, qui rend tout composant exporté sans props. Le constat 6 plus bas est donc incomplet.
- R17 corrige en ajoutant une garde sur les props. Je relirai le delta : l'assertion ne doit pas être affaiblie, AUS doit rester la prod, et audit-schirm-rendu doit être vert en UTC et en Berlin.

**Verdict initial (20:00Z, caduc) : GO sur m10/mein-zwilling-premium-1205 @e44a62188e** (un commit, parent direct : la prod train25 9a974c34a3).

## Constats
1. **Périmètre.** 15 fichiers, sans migration, sans RPC, sans droit, et App.jsx n'est pas touché.
   - Code : MeinZwilling.jsx (+8 lignes, un embranchement sous la clé), MeinZwillingPremium.jsx (neuf), meinZwillingTag.js (neuf, date en toutes lettres sans fuseau) et schalter.js (`meinZwillingPremiumAn()`, vrai seulement pour "an", false si la carte est illisible).
   - CSS : un bloc en fin de styles/tagesbericht.js.
   - Le reste : la fiche docs/schalter, les bancs et les 3 fichiers lauf4 régénérés.
   - Les données sont les mêmes que sous AUS (`daten`, même lecture), et les gestes passent par les mêmes `melden`/`quittieren` de MeinZwilling.jsx.
2. **AUS = la prod, à l'octet, contrôlé de façon indépendante.** J'ai copié le banc AUS sur la prod 9a974c34a3 (copie temporaire, retirée ensuite) et recalculé les empreintes en UTC et en Berlin.
   - Les 9 états rendus (fuhrpark, material, leer, ruhe, vertretung, eins, fehler, schritteFehlen, laden) et la feuille (md5 ddcbaf9c…, 424209 octets) sont **identiques** aux empreintes figées dans le banc.
   - Sur la tête, le banc AUS est vert sous 5 cartes AUS (sans carte, clé absente, « aus », « ein », illisible).
   - La CSS ajoutée ne déclare que des sélecteurs `.tb-mzp-*` sous `.tb-modul[data-design]`. La seule règle qui vise une classe existante (`.tb-mz-zahl`) exige un ancêtre `.tb-mzp-karte--aktion`, qu'AUS ne rend jamais.
3. **AN, relu dans le code et sur les captures** :
   - quand rien n'est en cours, il n'y a qu'**une** carte calme, avec la Vertretung en une ligne ou en liste compacte ;
   - sans fonction ce jour, une carte calme reprend MZ_LEER, le texte d'hier ;
   - seuls les domaines non vides ont leur carte ; les vides sont repliés en une ligne « Ruhig : … » ;
   - la pastille n'apparaît que si `anzahl > 0` (elle est cachée quand les Abläufe sont non lus, et sur la Vertretung) ;
   - la Vertretung est compacte : une ligne par personne, le nom affiché seul, puis le jour et le rang ;
   - pas de ModulKopf en héros : un en-tête sobre avec h2, la phrase, la date du serveur et les chips ;
   - le chargement et l'échec gardent les textes d'hier.
4. **Sombre et grille en 1280.** J'ai relu moi-même nachher-ruhe-390-hell, nachher-ruhe-1280-dunkel et nachher-fuhrpark-1280-dunkel.
   - Grille sur 3 colonnes, puis la Vertretung pleine largeur en 2 colonnes.
   - Aucun débord, contraste correct en sombre, rien sur l'argent ou la paie, données inventées.
5. **L'état vide est honnête, au même niveau que la prod.** Les affirmations sont celles qu'hier faisaient les cartes vides : « Kein offener Schritt », « Kein Auftrag… », « Keine Signale… », « …keine Vertretung eingetragen ».
   - « Vertretung : in den nächsten 14 Tagen nichts eingetragen » est exact quand les deux listes sont vides : ich_vertrete couvre 14 jours, mich_vertreten les désignations en cours.
   - Rien n'est promis : pas d'action annoncée, pas d'« alles erledigt ».
6. **Bancs** (TZ=UTC, puis TZ=Europe/Berlin) : 315 fichiers.
   - Ils couvrent tout `tagesbericht/__tests__`, les lecteurs des fichiers touchés (styles/tagesbericht, schalter, tb-mz, MeinZwilling), les bancs m10-mein-zwilling et premium (Chromium compris), et 40 bancs de design ou data-design.
   - Résultat : UTC 4414/4419, Berlin 4416/4419.
   - Les seuls rouges sont 3 mesures de temps sous la charge du balayage : netz-steuerung-tempo-1204, zwilling-rejeu-reglage-1203 et zwilling-lernen-komplett-1204. Rejouées seules : **vertes sur la tête et sur la prod**, en UTC et en Berlin (25/25 ×4). Aucune borne touchée.
   - `kontrollen --pruefen` donne 0 (Berlin), `db-manifest vergleich` 0 écart.
   - Build factice (4 `VITE_SUPABASE_*` factices) : rc 0, `dist/assets` = 140 = MAX_ASSETS, 0 domaine réel ; dist/ non commité.
7. **Preuve 137.**
   - A : le journal donne 4673c252db, contenu dans la tête. La base est la prod train25 9a974c34a3, parent direct.
   - B : il n'y a aucun recouvrement hors des fichiers du hotfix, puisqu'il n'y a qu'un commit sur la prod.
   - C : sans objet, aucune fonction serveur n'étant touchée.

## Remarques non bloquantes
1. L'honnêteté reste celle de la prod sur deux points :
   - si `tagesbericht:auftrag` ou `tagesbericht:vertretung` est éteint, le serveur rend une liste vide, et l'écran dit « keine… » plutôt que « pas actif » ;
   - les étapes paie/geld restent au niveau Leitung et ne comptent pas dans « Heute liegt nichts bei dir ».
   Rien de nouveau ; à garder en tête si la propriétaire veut un état vide encore plus précis.
2. La pastille des Aufträge compte aussi ceux déjà übernommen, comme hier ; l'accent ne s'allume que s'il en reste à prendre.
