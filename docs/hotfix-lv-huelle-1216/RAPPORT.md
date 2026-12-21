# HOTFIX-LV-HUELLE — rapport (REPRISE, 16.12.2026)

**Base** : `reprise/lager-pose-1215` @ 8483d8f83e (= PROD). **Branche** : `reprise/hotfix-lv-huelle-1216`.
**Clé** : `hotfix:lv_huelle_gemessen_1215` (client, livrée AUS). Fiche : `docs/schalter/hotfix-lv-huelle-gemessen-1215.md`.

## Le défaut et sa cause

« Projekte & Nachträge » › Zwilling · Projekte (`src/modules/zwillingRegler/verhalten/projekteZwilling.js#projekteBefund`) :
- `huelle` et `nachtrag` sont incrémentés seulement quand `stundenStand` rend `ueber` ou `prognoseUeber`. Si la prévision
  n'existe pas encore (période entamée de moins de 10 %, ou pas de Zeitraum), le projet ne compte nulle part. Le résultat
  donne 0. R7 (`hotfix:chiffres_ressourcen_1215`) ajoutait seulement « Prognose für N Projekte noch nicht gemessen » à côté
  de ce 0 : c'est **un faux 0**. Dans le cas de la Chefin, aucun projet n'était mesuré.
- « 0 Nachtrag vorbereiten » : même faute, puisqu'il est compté dans la même branche que `huelle`.
- « 3 Funktion außerhalb LV » : le nombre est juste. Il compte une ligne par paire Projekt × Funktion, ce qui est
  exactement la liste (Mühlberg 275, Kaiserlei 275, Ledermuseum 200 → 3). En revanche, le libellé ne disait pas ce qu'il
  comptait. Deux projets portent la même fonction 275, donc on ne voit que 2 fonctions distinctes, et les Schichten
  (5 + 5 + 2) n'étaient pas dites.

## La correction (clé AN)

Module pur `src/lib/hotfixLvHuelleGemessen1215.js`, branché dans `projekteZwilling.js`. Ce branchement modifie 6 lignes
existantes et n'en ajoute aucune (le fichier reste à 126 lignes). L'ancre du banc voisin 1214, qui exige l'import en fin
de dernière ligne, est respectée.

**Base de la Hülle** : les projets actifs qui ont un LV-Soll.

**Projet mesuré** : il remplit l'une de ces conditions :
- Hülle déjà dépassée ;
- Prognose calculée ;
- Zeitraum terminé.

C'est exactement le complément de la règle R7.

**Ce que disent les tuiles :**
- 0 mesuré → `–` « Hülle reicht nicht — nicht gemessen (Prognose für N Projekte fehlt) ». Même chose pour « Nachtrag
  vorbereiten ». S'il n'y a aucun Soll : « (kein Projekt mit LV-Soll) ».
- Mesure partielle → le nombre des seuls mesurés, avec « · X von N gemessen ».
- Tout mesuré → le vrai nombre, avec « · N von N gemessen ».
- La tuile Funktion → « Funktionen außerhalb LV (je Projekt) · S Schichten geplant ». Son nombre est celui des lignes
  « geplant » de la liste.
- Le panneau calme dit sa base, au lieu de « bleiben bis zum Ende in ihrer LV-Hülle ».

Si R7 est aussi allumée, la clé remplace son texte (pas de doublon « noch nicht gemessen »).

### Décisions prises sans demander

1. « Mesuré » reprend la règle de R7, pour que les deux clés parlent de la même chose.
2. Un projet sans LV-Soll est hors de la base N : il n'a pas de Hülle.
3. Le nombre « non mesuré » s'affiche `–` (tiret), comme R3 et R9 de la veille. J'ai choisi ce signe plutôt que le mot
   dans le chiffre fort, parce que la ligne repliée (EntlastenFalte) affiche `n texte`.
4. La tuile Funktion garde son nombre (il était juste). On lui ajoute ce qu'elle compte et les Schichten. La compter en
   fonctions distinctes aurait cassé l'égalité avec la liste.
5. Pas de lecteur SQL dans ce conteneur. La vérification est faite sur des fixtures inventées (`src/__tests__/lv-huelle-1216/welt.js`) qui reproduisent les
   trois cas (aucun, partiel, tout mesuré) et le cas « même fonction dans deux projets ».

## Preuves

**Banc** `src/__tests__/lv-huelle-1216/lv-huelle-1216.test.js` (11 tests) :
- ① Clé AUS : identique à l'octet. Le relevé `fixtures/aus-8483d8f83e.json` est écrit par ce fichier sur 8483d8f83e.
  Il couvre la clé absente, « aus », « AN » et « ja », avec R7 éteinte et allumée.
- ② Clé AN : « nicht gemessen » / « X von N gemessen » / le vrai nombre, et le panneau calme.
- ③ La tuile Funktion est égale à la liste (3 lignes, 4 Schichten).

**Résultats :**
- Rouge avant : sur 8483d8f83e, 10 rouges et 1 vert. Le vert est ①, qui y écrit son relevé.
- Vert après, en TZ=UTC et en TZ=Europe/Berlin, sur le banc et ses voisins : `chiffres-ressourcen-1215`, `modul-verhalten-f5b-1213`,
  `hotfix-projekte-lv-zuordnung-1214`, `src/modules/projekte`. Résultat : 204 fichiers, 1669 tests verts, dans chaque fuseau.
- Banc visuel `lv-huelle-1216-chromium.test.jsx` : 390 et 1440, en clair, AUS et AN. Il est vert : pas de défilement en
  largeur, aucune erreur de page.

**Captures** : `docs/captures/hotfix-lv-huelle-1216/` contient 12 PNG, `{keinGemessen,teil,alle}-{aus,an}-{390,1440}-hell.png`.

**Fichiers générés par script :**
- `zwilling-fichen-index.mjs` ;
- `messung-schalter-manifest.mjs` (1039 clés, la nouvelle avec sa fiche), puis `--pruefen` qui confirme qu'il est à jour ;
- `echtzeit-karte.mjs --check` : à jour.

**Build** : `npm run build` est vert, avec les adresses factices du hook. Il produit 137 assets (≤ 140) et 0 hôte de projet
Supabase dans dist. dist a ensuite été supprimé. `src/diagnose/gate-sweep.json` était présent, il n'a pas été touché.

**Règles :**
- `src/legacy/App.jsx` : 22520 lignes, intouché. Même chose pour AssistentFrage.jsx, la paie et `telPremium/**`.
- Pas de `<select>`, pas de champ date ou heure, pas de px, pas de #000.
- Aucun nom réel. Aucune écriture en staging ni en prod.
