# M11 · Audit PROJEKTE/NACHTRÄGE + MATERIAL sous la carte de prod EXACTE (05.12)

## Ce qui a été audité
- **Carte des clés :** `travail/M4/controle/carte-prod-afd5b1e51c-0801.json`, utilisée telle quelle (1370 clés, md5 ef46ff04285f).
  - Elle est injectée entière dans l'app de démo (`?demo=dispo`, `_readFromFuerBank`).
  - Depuis, M3 a signalé un seul changement : `netz:qe_saisie_1202` est repassée à aus. Cette clé ne touche aucun des écrans audités.
- **Base :** afd5b1e51c. Corrections sur `m11/audit-projekte-1205`.
- **Profils :** Geschäftsführung (gf), Einsatzleitung (el), Materialwirtschaft (mat), LN-Management (lnb), Projektmanager (pm).
- **Rendus :** 390 et 1280, clair et sombre.
- **Captures :** `avant/` (88 images) et `apres/`. Les mesures sont dans `avant/messungen.json`.
- **Écrans :**
  - Material → Mietmaterial ;
  - Projekte : liste, détail, Machbarkeit ouverte ;
  - Rentabilität (gf, pm) ;
  - Baustellen-Postfach.

## Résultat global
- Débordement horizontal : 0 partout.
- Erreurs de console : 0.
- « Keine Berechtigung » : aucune.
- ModulKopf : **0 dans Projekte et Material**, mais **1 dans Rentabilität**, voir le défaut D3.

## geld_sicht.material = ein, profil par profil (droit material.miete_geld)
| Profil | A le droit ? (MIETE_GELD_ROLLEN, miete.js:333) | Écran Material | Montants de location à l'écran |
|---|---|---|---|
| Leitung : gf (chefin) / el (einsatzleiter) | oui | oui | oui (Mietmaterial → Kennzahlen « laufende Mietkosten », Buchhaltung) |
| Material (material) | oui | oui | oui |
| lnb | non | **non** (absent de DISPO_ALLOW, roles.js:356) | aucun : ni dans Projekte, ni dans le Postfach, ni dans la Bilanz |
| Projektmanager | non | **non** (roles.js:359) | aucun montant affiché. **Mais** sa Rentabilité retire en silence les coûts de location, voir D4 |

- **Côté serveur :** migration 20261111109100:163-166 et 228-230.
  - Les profils sans le droit reçoivent `state:material` amputé des champs `miete[].preis`, `nebenkosten`, `endkosten`, `anhangId` et `anhangName`.
  - Le client lit alors sa part réduite (`kvEigen.js:9-14`).
- **Côté client :** tous les montants de Material → Mietmaterial dépendent de `mieteGeldSicht`. C'est le cas dans :
  - `MaterialMiete.jsx:52` (Kennzahlen, colonnes, CSV, Kaution) ;
  - `MaterialPostfach` ;
  - `MaterialWocheRecap` et `MaterialWochenRueckblick`.
- **Les autres chemins des montants :**
  - KostenJeAbteilung (koordination, :52-56) affiche « nicht gemessen » ;
  - le Postfach des domaines ne montre aucun montant ;
  - Projektierung n'utilise que des quantités ;
  - Dokumentation est couverte par `geld_sicht.doku`, qui est à ein en prod (ligne 249 de la carte).
- **Limite :** la démo ne contient aucune ligne de location, d'où « 0,00 € laufende Mietkosten ». L'affichage d'un montant réel ne se voit donc pas en capture ; les points ci-dessus viennent de la lecture du code, avec fichier et ligne.

## Défauts → fichier
| # | Défaut | Fichier:ligne | Profils | Statut |
|---|---|---|---|---|
| D1 | Dans la carte SOLL, un champ **verrouillé** (disabled) s'affichait exactement comme un champ à remplir : fond blanc, encre pleine, même bord. Seul le curseur différait. La règle de la refonte `qm.js:76` (`.inp:not(.jw):not(.datum-feld)`) écrase le style disabled de `styles.js:5709`. | src/styles/refonte/qm.js:76 | lnb (45 champs SOLL verrouillés) | **CORRIGÉ (M11)** dans `src/styles/projektFormat.js`, sur les cartes de M11 seulement : fond `--grund`, encre `--tx-muted`, bord en tirets. Banc `projekt-lesend-browser` : rouge avant (fond du champ = fond de la carte, en clair et en sombre), vert après, en Berlin et en UTC |
| D2 | Le crayon de « Ist (h) », avec l'infobulle « Editierbar », s'affichait aussi pour lnb, qui ne peut pas écrire. | ProjekteBereich.jsx:880, :895 | lnb | **CORRIGÉ (M11)** en CSS : le crayon est caché quand les champs Ist sont tous verrouillés. Contre-épreuve : qui peut écrire garde le crayon et des champs ouverts. L'infobulle « Editierbar » reste dans le JSX (l.880) ; la retirer demande de toucher le JSX, à décider par M3 |
| D3 | **ModulKopf visible sous la carte de prod** dans Controlling → Rentabilität (« RESSORT Controlling »). `ZentraleKopf` dessine un ModulKopf dès que `ui:zentrale_kopf` est à an, sans regarder `ui:entete_alle_1123` / `enteteVueAn`. Les mêmes appels existent pour Fuhrpark (FuhrparkSuche.jsx:44), Personal (VerwaltungBereich.jsx:3112), Dokumentation (DokumentationBereich.jsx:268) et Lohn (LohnBereich.jsx:2764) : à vérifier sur ces écrans. | src/modules/gemeinsam/ZentraleKopf.jsx:10 ; appel dans StatistikBereich.jsx:2081 | gf, pm (et tous les profils qui ouvrent ces Zentralen) | **Hors du périmètre de M11, à attribuer.** Correction proposée : `if (!zentraleKopfAn() \|\| enteteModellAn()) return null;`, ou le même test par vue, comme LnZentrale.jsx:61 |
| D4 | La Rentabilität du PM perd **en silence** les coûts de location. `kostenAusMietmaterial` ne vérifie aucun droit : sans prix (filtré par le serveur), `kostenImMonat` = 0, donc aucune position. Le coût affiché est plus bas et le Gewinn plus haut, sans avertissement « nicht gemessen ». | src/modules/statistik/sammler.js:976-1003 (appel :807) | pm (et statistiker) | **Hors du périmètre de M11, logique, à attribuer.** Correction proposée : quand `!mieteGeldSicht(drole)` et qu'il existe des locations actives, marquer les coûts « Mietmaterial nicht gemessen », comme l'avertissement Lohn (StatistikBereich.jsx:1329) |
| D5 | Risque : le serveur livre aussi la ligne complète aux porteurs de `schreiben.material` (migration 109100:145), alors que le client ne regarde que `material.miete_geld`. Si l'on retire un jour `miete_geld` à el ou à mat, les montants seront cachés à l'écran mais arriveront quand même dans le navigateur. | supabase/migrations/20261111109100_geld_sicht_schalter.sql:145 ; miete.js:333-336 | el, mat (si les droits changent) | À documenter (runbook geld-sicht). Aucun effet aujourd'hui |
| D6 | LN-Modus : le `select` verrouillé (« Nur die Leitung stellt den LN-Modus ein ») garde le même aspect blanc, pour la même raison que D1. | carte LN-Modus (M12) ; qm.js:76 | lnb, pm | **M12.** La règle D1 peut lui être étendue s'il le souhaite |
| D7 | Material → Mietmaterial, en 1280 en haut de page : la bulle flottante de l'assistant (« J ») recouvre le bouton « + Mietmaterial erfassen ». | capture `avant/mat-material-miete-1280-hell.png` | gf, el, mat | Hors du périmètre de M11 (Material ou bulle commune), à attribuer |

## Vérifié et conforme
- **lnb dans Projekte :**
  - aucun champ SOLL ouvert (0 sur 45) ;
  - Nachtrag-Kandidaten et « Nachtrag frei erfassen » absents ;
  - Löschen et Archivieren absents ;
  - seuls PDF, les filtres et la navigation restent.
- **Machbarkeit pour lnb :** le calcul est ouvert (simulation). L'enregistrement d'une variante dépend de `rolleDarf("projekte")` et son acceptation de `rolleDarf("nachtrag_entscheiden")` (MachbarkeitPanel.jsx:96-97).
- **« + Funktion » dans le SOLL :** il ne fait qu'afficher ou masquer les colonnes vides (`setSollAlle`). Il n'écrit rien.

## Branche, bancs, captures
- **Branche :** `m11/audit-projekte-1205` = 98ece8b7e5, partie de afd5b1e51c.
- **Fichiers touchés (3) :**
  - `src/styles/projektFormat.js` (+6) ;
  - le banc neuf `projekt-lesend-browser.test.js` ;
  - la scène `browser/projekt-format.jsx`, qui accepte `?drole=`.
- **Banc `projekt-lesend-browser` :** 3 cas.
  - Rouge avant la correction : fond du champ = fond de la carte, `rgb(255,255,255)` en clair et `rgb(27,34,45)` en sombre.
  - Vert après, en Berlin et en UTC.
  - Contre-épreuve avec master : champs ouverts, bord plein, crayon présent.
- **Bancs format + klassen-existieren + ein-wort + wortlaut-444 :** 97/97 en Berlin et en UTC.
- **568 bancs ciblés (Berlin) :** 567 passent dans les lots.
  - cibles-app-browser a échoué une fois parce que le lot a dépassé le temps imparti ; relancé seul, il passe 3/3.
- **Captures `apres/` :** lnb et pm, en 390 et 1280, clair et sombre (36 images).
  - Débordement 0, erreurs 0.
  - ModulKopf : 0, sauf dans Rentabilität (D3, pas encore corrigé).

## Suite : décisions de M3 (05.12), corrections sur la même branche
| # | Décision de M3 | Ce qui est fait | Banc (rouge sur afd5b1e51c → vert) | Captures `d3-d4-d7/avant` → `apres` |
|---|---|---|---|---|
| D3 | Garde dans ZentraleKopf | `src/modules/gemeinsam/ZentraleKopf.jsx` : `if (!zentraleKopfAn() \|\| enteteModellAn()) return null;`. La garde couvre les 5 appels : Controlling/Rentabilität, Fuhrpark, Personal, Dokumentation et Lohn. Aucun autre affichage ne change. | `gemeinsam/__tests__/zentrale-kopf-entete-1205.test.jsx` : sous les 4 clés d'entête de la carte de prod, les 5 appels sont relus dans le source ; rouge 5/5 avant. Deux contre-épreuves : entête modèle AUS → le kopf d'aujourd'hui ; tout AUS → rien. Les 27 bancs T32/HF8 existants restent verts | ModulKopf visible avant → 0 après sur Rentabilität, Fuhrpark (Fahrzeugliste) et Dokumentation, en 1280 et 390, clair et sombre. Personal : l'écran d'arrivée du profil Verwaltung n'est pas la Zentrale Personal, il est couvert par le banc. Lohn : **pas de capture** (règle « aucune donnée de paie »), couvert par le banc seul |
| D7 | Mise en page, assistant inchangé | `src/styles/modulPremium.js` : `.mat-miete-leiste{padding-inline-end:calc(56px + var(--sp-2))}`, et 48 px sous 620 px. La barre garde à droite la place de la bulle, à toute hauteur de défilement. | `material/__tests__/miete-leiste-assistent-1205-browser.test.js` (vraie app, profil Materialwirtschaft) : rouge 4/4 avant (bouton jusqu'à 1235 pour une bulle à partir de 1208 ; 365 pour 342 en 390), vert 4/4 après. Cible ≥ 44 px | bord droit du bouton : 1235 → 1171 (bulle à 1208) en 1280, 365 → 309 (bulle à 342) en 390 |
| Infobulle | JSX, seulement pour qui ne peut pas écrire | `ProjekteBereich.jsx:880` : `title={darfProjekt ? tt("Editierbar — …") : undefined}`, sur la même ligne. Le fichier garde 1202 lignes ; les l.36 et l.786 sont intactes. | `projekte/__tests__/projekt-lesend-browser.test.js` : lnb sans infobulle (rouge avant : 1), master la garde | Une infobulle native ne se voit pas en capture : la mesure du banc fait foi. Sur les captures lnb, le crayon a disparu |
| D4 | Affichage seulement | `src/modules/statistik/mieteNichtGemessen.js` (nouveau, pur) et `StatistikBereich.jsx` : avertissement `renta-ohne-miete` « Mietmaterial nicht gemessen — die Marge ist unvollständig. », placé à côté de celui du Lohn. Les modifications sont faites sur des lignes existantes, aucune ligne citée par lauf4 n'est déplacée. **Aucun calcul ne change** : sammler.js n'est pas touché. **Aucun montant n'est lu** : on compte seulement les lignes de `miete`, prises dans le cache déjà chargé `["material","inventar"]`. | `statistik/__tests__/miete-nicht-gemessen-1205.test.js` : rouge 4/4 avant, vert après. Les lignes de location sont des Proxy qui échouent si l'on touche preis, nebenkosten, endkosten ou kaution | pm Rentabilité : avertissement présent après. La démo n'ayant aucune location, la capture ajoute une ligne inventée **dans le cache du navigateur seulement** |
| D5 | À documenter seulement | voir ci-dessous | — | — |
| D6 | Transmis à M12 | — | — | — |

### D5 : écart entre le serveur et le client sur les montants de location (documentation, aucun changement)
- **Serveur** (`supabase/migrations/20261111109100_geld_sicht_schalter.sql:145`, `:163-166`) : la ligne `state:material` complète, avec preis, nebenkosten et endkosten, part vers les porteurs de `material.miete_geld` **ou** de `schreiben.material`.
- **Client** (`src/modules/material/miete.js:333-336`, `mieteGeldSicht`) : l'écran montre les montants aux seuls porteurs de `material.miete_geld`.
- **Effet aujourd'hui :** aucun, d'après les listes par défaut du code. Les porteurs de `schreiben.material` (`MATERIAL_SCHREIBT`, roles.js:930 : master, chefin, einsatzleiter, material) ont tous `material.miete_geld` (`MIETE_GELD_ROLLEN` = les mêmes, plus lohn). La table des droits en prod n'a pas été lue.
- **Risque :** si l'on retire un jour `material.miete_geld` à un profil qui garde `schreiben.material`, l'écran cachera les montants, mais ils arriveront quand même dans le navigateur, lisibles dans les outils de développement.
- **Décision à prendre par la propriétaire :** soit aligner le serveur (lecture = `miete_geld` seul), soit noter dans le runbook `docs/schalter/geld-sicht.md` que retirer `miete_geld` impose de retirer aussi `schreiben.material`.

## Reprise du 05.12 (nouvelle fenêtre M11) : branche 7ad252b644
### Le rouge audit-schirm-rendu (sur 28dc862046)
- **Rouge :** 2 cas sur 573. « statistik/StatistikBereich se peint sans poison », et la chute propre au lecteur sans droit : 5 écrans tombés au lieu des 4 de SANS_PROP.
- **Cause :** l'avertissement D4 lisait `queryClient.getQueryData(["material","inventar"])` pendant le rendu de la Rentabilität.
  - Le banc hors ligne double `@tanstack/react-query` avec une classe `QueryClient {}` vide : le singleton n'a pas de `getQueryData`, donc l'écran tombe.
  - Le kopf D3 n'y est pour rien.
- **Pas d'entrée de liste :** SANS_PROP sert aux objets calculés par la vue parente (props absentes), ce qui n'est pas ce cas.
- **Correctif dans le code :** `materialAusCache(qc)`, dans `src/modules/statistik/mieteNichtGemessen.js`.
  - Lecture protégée par un try, comme `ProjektLnModus.jsx:27` et `DispoTeamPanel.jsx:604`.
  - StatistikBereich appelle `mieteNichtGemessen(ctx.drole, materialAusCache(queryClient))`, sur la même ligne qu'avant. Le fichier garde son nombre de lignes.
  - Dans l'app, le résultat est le même : même clé de cache, même singleton.
- **Banc D4 (le mien, ajouté sur cette branche) :**
  - la regex qui relit le source suit le nouvel appel (même force : avertissement à côté du Lohn, sammler non touché) ;
  - un cas ajouté : la clé lue est bien [material, inventar], et un client sans `getQueryData` (ou null/undefined) donne undefined, sans chute.
  - Aucune assertion retirée.
- **Résultat :** audit-schirm-rendu et miete-nicht-gemessen passent, 578/578, en UTC puis en Berlin.

### Balayage large (refait, 1028 fichiers)
- **Liste :** `listes/balayage-1205-1028.txt` (md5 8f808ca0197b). Elle réunit :
  - les bancs qui citent `projekte` ou `styles/` (581, ce qui remplace la liste « 568 ciblés », perdue avec l'ancien scratchpad) ;
  - les dossiers statistik, gemeinsam, material et projekte ;
  - les lecteurs de ZentraleKopf, StatistikBereich, modulPremium, ProjekteBereich, geldSicht et mieteNichtGemessen.
- **Berlin, en entier :** 1028/1028 fichiers ; 11810 passed, 0 failed, 5 skipped.
  - Les 5 sauts sont conditionnels et prévus dans les bancs : perf-0511 diagnose-projektion, les 3 cas de t44-p58 nav, et parcours-complet ⑨ (mode d'écriture de référence).
- **UTC, en entier, joué ensuite :** 1027/1028 fichiers ; 0 test rouge.
  - Le seul fichier rouge est `lauf4/banc-spielen` : sa garde d'environnement lève « TZ=Europe/Berlin attendu » et ses 165 tests sont sautés.
  - Rejoué seul : même résultat. Sur la base afd5b1e51c : même résultat. En Berlin, il passe. Ce n'est pas une régression.
- **v10.loi :** 8/8 en UTC et en Berlin.
  - Le générateur WORTLAUT-ABDECKUNG ne change que la ligne « Compile le », comme sur la base, puisque D4 ne cite aucun Wortlaut. Rien n'est commité.
- **Fusion de la prod :** le front afd5b1e51c est déjà la base (Already up to date).
  - Les migrations 20261205100700 et 100800 ne sont pas dans l'arbre de la branche (elles sont chez M10) et ne changent pas le front.
- **Build :** les 4 VITE_SUPABASE_* sont factices (http://127.0.0.1:9).
  - Dans dist/ : 0 domaine de projet réel. Il ne reste que les jokers `*.supabase.co`/`*.supabase.in` de la CSP et `bank.supabase.co` de la garde ; `distPruefen` ne trouve rien. dist/ n'est pas commité.
- **Captures :** celles de `d3-d4-d7/apres` restent valables. Le correctif ne change que la façon de lire le cache, avec la même clé et le même affichage.

### Sur la prod c64e02ad4e (train 20) : branche 94468d83fc
- **Fusion :** merge de c64e02ad4e sans conflit ; aucun rebase. `git diff c64e02ad4e HEAD` ne montre que les 11 fichiers de M11.
- **Preuve 137 (le lot tient-il sur la nouvelle prod ?) :**
  - les registres générés tiennent sans régénération : lauf4 `kontrollen --pruefen` rc=0, `db-manifest vergleich` 0 écart, WORTLAUT-ABDECKUNG identique à la date près ;
  - aucune migration sur cette branche, donc pas de preuve C de corps de fonction.
- **Bancs, liste refaite :** `listes/balayage-1205-c64e-1029.txt`, avec en plus ln-modus-gesperrt-browser de M12.
  - UTC : 1028/1029 fichiers, 0 test rouge ; seule la garde Berlin de lauf4/banc-spielen échoue, comme sur c64e02ad4e.
  - Berlin, ensuite : 1029/1029 fichiers, 11816 passed, 5 skipped.
- **Build factice :** 140 fichiers dans assets/, 0 domaine réel, distPruefen 0.
