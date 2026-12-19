# ÉTAT PLANSPIEL — relais du 19.12.2026, 09:45 UTC

Le Chef a dit : « pousse ton état, arrête le travail ». Une autre fenêtre (un autre compte) reprend.
Ce fichier dit où tout se trouve et ce qui reste à faire. Il vit sur la branche `reprise/planspiel-relais-1219`, à ne pas fusionner.
Cette branche = tor2 (`4f30bcb1cd`) + ce dossier + 2 sondes. Tous les travails de la fenêtre PLANSPIEL sont poussés.

## 1. Le rôle

Fenêtre PLANSPIEL du plan 1217. Dépôt `wilyjames/josan-app` (React + Supabase ; textes de l'app en allemand).
Coordination : COORD. Fenêtres sœurs : PLANSPIEL-2, PLANSPIEL-3, P, QUELLEN, et C (scripts et surveillant de paie).

L'ordre du Chef : « Corriger le Planspiel actuel et l'adapter au concept final de la V2. Il doit partir du Planspiel qui est
actuellement en production. Il ne doit rien inventer. »

Le Chef est un homme : écrire « le Chef », jamais « la Chefin ». Le profil de l'app garde son nom technique `chefin`.

Les rappels sur les noms et le Mitarbeiter :
- Les 15 profils du bureau voient les vrais noms. Un compte MA ne voit que « Du ».
- Jamais de ville pour un MA, jamais de montant de paie, jamais de motif d'absence.
- Pas de Planspiel pour un compte Mitarbeiter (sa Liste seulement).

Les SYNC :
- Toutes les 15 minutes (20 au plus) : d'abord lire les notifications, puis envoyer « SYNC PLANSPIEL hh:mm UTC : lot en cours · étape · prochain point · bloqué ? ».
- Une « PRIORITÉ 1 » ou un « STOP » de COORD passe avant tout.
- Toute branche poussée est annoncée : PRÊT avec son sha, ou WIP dans une SYNC.

## 2. En prod

`reprise/hotfix-planspiel-1219` = `21309d3a82` est en prod (COORD 09:08Z, bundle `index-DjCNgtly.js`, smoke 8/8 en staging et en prod).

4 clés sont AN en staging et en prod :
- `fix:planspiel_null_1218` ;
- `fix:planspiel_laufend_null_1219` ;
- `fix:planspiel_probe_fest_1219` ;
- `fix:planspiel_keine_fakezahlen_1219`.

Depuis, COORD a déployé la prod `9d0a695fed` (lot SELBST : Eskalation lue vide → « keine geschützten Schritte gelesen »).

## 3. EN COURS — tor2, le 2e hotfix (COORD attend le PRÊT pour déployer)

Branche : `reprise/hotfix-planspiel-tor2-1219` = `4f30bcb1cd`, poussée (ls-remote = local). Elle contient deux commits :

- **`caf3622a3f`** : cherry-pick de `ed02f72820` (accord COORD 07:34Z). Il ferme la fenêtre du morceau `spaet.js` : la clé
  `fix:planspiel_keine_fakezahlen_1219` est connue AVANT la 1re peinture de la ville. Dans `PlanspielTor.jsx`, deux lignes
  existantes sont complétées, aucune n'est ajoutée :
  - l'import de `ohneFakezahlenAn`, sur la ligne de l'import du pouls ;
  - `if (ohneFakezahlenAn()) app.ohneFakezahlen = true; …`, sur la ligne `const app = …`.

  Les bancs d'épingle nomment ces lignes : `puls-1218.test.js` (3 lignes différentes de `18162ffef6`) et `stadt-1217.test.jsx`.
  Le nouveau ④b de `fakezahlen-1219-browser` retarde `spaet.js` de 15 s : la marque doit être là dès `PL_BEREIT`, et les clics
  ne montrent aucun nombre de daten.json. La fiche a son paragraphe « 2e hotfix ».
- **`4f30bcb1cd`** : fusion de la prod `9d0a695fed` (COORD 09:19Z). Elle s'est faite sans conflit ; la fiche keine_fakezahlen
  garde les deux paragraphes. Index et manifeste sont à jour (`--pruefen`). `planspiel.gen.js` est identique à l'octet (« 0 paie »).

### Bancs faits

Sur `4f30bcb1cd` :
- node, 53 fichiers (`outils/bancs-tor2m-node.txt`), en UTC ET en Europe/Berlin : 602 tests chacun, 0 échec, 0 ignoré ;
- build factice : 156 fichiers, 0 hôte réel, arbre propre ;
- navigateur UTC : `fakezahlen-1219-browser` 15/15 (avec ④b), `planspiel-1215-browser` 5/5 ;
- `visuel-1219-browser` a été interrompu par l'arrêt.

Sur `caf3622a3f` (même code tor2, avant la fusion) :
- node 51/51 en UTC et en Berlin (586 tests chacun) ;
- navigateur UTC 3/3 (15 + 5 + 2) ;
- sécurité UTC 9/9 (1344 s) ;
- build 156/0.

### Reste avant le PRÊT tor2, sur `4f30bcb1cd`

COORD : « bancs UTC et Berlin, build factice, puis PRÊT ».
1. Navigateur : `visuel-1219-browser` en UTC, puis les 3 fichiers en Europe/Berlin (`outils/bancs-merge2-browser.txt`).
2. Sécurité, en UTC et en Berlin : `src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js`, environ 25 min par fuseau, `--testTimeout=3600000`.
3. En plus, si le temps le permet : l'app réelle, chefin et master à 390, clé AN, avec la carte de prod à jour (`PROD-CLES-0918.tsv`, voir § 6) :
   `BANK_TMP=<tmp> node scripts/planspiel-1219/echt-fakezahlen.mjs --karte <PROD-CLES-0918.tsv> --profile chefin,master --breiten 390 --nur-an --json <x.json> --neu-bauen`.
   Le critère de vert : la sortie dit « VERT : clé AN, 0 motif interdit, 0 FEHLER, 0 erreur de console ».
   Sur `21309d3a82`, elle était VERTE : 1284 ids, 79 histoires, 0 motif interdit.
4. Ensuite : envoyer à COORD « PRÊT reprise/hotfix-planspiel-tor2-1219 4f30bcb1cd » avec les bancs. Si COORD a re-déployé
   entre-temps, fusionner d'abord la nouvelle prod (merge --no-edit), régénérer l'index par les scripts de C, refaire les bancs.

## 4. LOT SUIVANT — BODEN : `fix:planspiel_boden_1219` (feu vert COORD 09:29Z, après le PRÊT tor2)

Nom de la clé : COORD 09:19Z disait `fix:planspiel_boden_text_1219`, puis 09:29Z `fix:planspiel_boden_1219`. Je garde le second ;
la confirmation est demandée dans ma SYNC de 09:35Z.

**Constat** (relevé PLANSPIEL-2, `VERDICTS-CLES-PLANSPIEL2.md` l.64 de `f8c2e03643` ; mesures PLANSPIEL 09:20Z–09:27Z avec la sonde exacte, aux 4 largeurs, niveaux b/c/d, carte de prod) :
- Les textes du sol (`text.t-boden`, `docs/planspiel-1215/plan/p3-karte.js` l.265–266, fonction `linienMalen`) sont dans la
  1re couche du SVG (`g.linien`). Ils passent donc SOUS toutes les étiquettes.
- Une seule vraie rencontre avec une étiquette : la puce « Teamleiter · organisiert das Team ». C'est elle qui est dessus, l'ordre est juste.
- Le « recouvre » du relevé venait de la boîte droite d'un texte tourné de 26,57° : un faux positif.
- Le vrai défaut : le canvas des maisons (`stadtMalen`, `ZELLEN`) est SOUS le SVG. Les textes du sol sont donc peints PAR-DESSUS les maisons.
- Part de chaque texte qui traverse des maisons :

  | Texte | Part traversée |
  |---|---|
  | DRAUSSEN | 53,6 % |
  | DER WEG DER STUNDE | 77,6 % |
  | 8 BEDINGUNGEN, ouest | 69,7 % |
  | DAS FUNDAMENT | 75,4 % |
  | 8 BEDINGUNGEN, est | 0 % |

- Le même résultat sort avec la clé `planspiel:baustellen_1218` AN : le quartier des Baustellen ne change rien ici.
- Option écartée : le masque « sous les maisons » laisse un texte illisible, en morceaux.

**Choix COORD 09:29Z** (option A) : chacun des 4 textes est posé sur une rue libre mesurée, au même angle, sans masque. On
ne touche ni aux étiquettes ni à la puce Teamleiter. La part traversée doit baisser nettement, cible < 25 %. Clé AUS = octet identique.

**Positions trouvées** par `scripts/planspiel-1219/boden-sonde-1219.mjs` (ancre `[i, j]` de `boden()`, avec `pt(i, j) = [1300 + (i−j)·26, 130 + (i+j)·13]`) :

| Texte | AUS (prod) | AN | Traversé |
|---|---|---|---|
| DER WEG DER STUNDE (rotate 26.57) | [4.2, 43.75] | [4.2, 42.45] | 77,6 → 19,6 % |
| 8 BEDINGUNGEN ouest (rotate -26.57) | [21.95, 47.9] | [21.15, 47.9] | 69,7 → 0 % |
| DRAUSSEN: MITARBEITER UND BAUSTELLEN (rotate -26.57, l-b) | [23.95, 41.6] | [24.45, 41.6] | 53,6 → 19,5 % |
| DAS FUNDAMENT · WORAUF ALLES LÄUFT (horizontal) | y = H − 26 | y = H − 6 | 75,4 → 8,1 % |
| 8 BEDINGUNGEN est | [43.3, 21.95] | inchangé | 0 % |

**Implémentation prévue** (rien n'est codé) :
- `docs/planspiel-1215/plan/p1b-app.js` : à côté de `PL.ohneFakezahlen` (l.269), ajouter
  `PL.bodenFix = () => { … }`, sur le modèle de `TEXT_FIX` (l.71) : la clé est lue dans `PL_APP._q.karte`, et `"an"` ou `"ein"` vaut AN.
- `p3-karte.js` : une fonction `bodenSetzen()` qui, clé AN, pose les 4 positions ci-dessus sur les `text.t-boden` de `gLinie`
  (reconnus par leur texte) : `transform` pour les textes tournés, `y` pour DAS FUNDAMENT. Clé AUS : retour immédiat, rien ne change.
  L'appeler à la fin de `linienMalen()` et de `neuZeichnen()` (`neuMalen` de l'hôte l'appelle après les lectures ;
  `neuZeichnen` ne relance pas `linienMalen`).
- Régénérer `planspiel.gen.js` sous le surveillant (§ 6).
- Écrire la fiche `docs/schalter/fix-planspiel-boden-1219.md`, sur le modèle de `fix-planspiel-probe-fest-1219.md`, puis
  l'index et le manifeste par les scripts de C.
- Scène `src/modules/planspiel1215/host/__tests__/browser/planspiel.jsx` : ajouter `?boden=1`, qui met la clé dans la carte
  globale ET dans `laden().karte`, comme `FAKE_KARTE`.
- Banc navigateur `src/modules/planspiel1215/host/__tests__/boden-1219-browser.test.js` (à ajouter à la liste navigateur),
  aux 4 largeurs 360, 390, 414 et 1280 :
  - clé AN : chaque texte traverse moins de 25 % de maisons ;
  - clé AUS : les transform d'avant, à l'octet ;
  - étiquettes et puces identiques entre AN et AUS ;
  - 0 erreur, 0 hôte réel.
- Captures en 390, 768, 1440 et 1920, clair et sombre, gardées hors dépôt.

## 5. Autres points ouverts (anciens)

- Verdict CSS de mes clés `planspiel:innen_ansicht_1218`, `innen_baustelle`, `ablauf_innen`, `spiegel` :
  PLANSPIEL-2 (`f8c2e03643`) dit « Empfehlung: an » une fois KRUMEL (`3af9ad53c7`) posé. Je n'allume jamais une clé moi-même.
- « Auslöser [object Object] » dans l'intérieur d'un Ablauf : c'est PLANSPIEL-2 qui le tient.
- Ids bruts sous l'intérieur (« uebersicht: nicht gelesen. », `InnenAnsicht.jsx` l.463) : proposé par PLANSPIEL-2 sous
  `fix:planspiel_texte_1219`, en attente de COORD.
- Essai `4fc617b767` / `5eb3e94d5d` (préfixe `ps1215:seit-blick:`, liste-h6) : ancien, à reconfirmer avec COORD.
- Long terme, déjà demandé par le Chef : l'inventaire de ce qui manque, la réintégration lot par lot, les Abläufe et le
  Mitarbeiter, et « Steuern » depuis le Planspiel avec les gestes existants seulement.

## 6. Comment travailler (règles en vigueur)

- **Générateur** : TOUJOURS sous le surveillant de C, jamais nu (une exécution nue a été refusée).
  `node --import <surveillant>/paie-garde.wache.mjs scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js`
  Le surveillant est sur `reprise/c-paie-scripts-1219@7fd73ffd2a` (fichiers `paie-garde.wache.mjs` et `paie-garde.mjs`, à copier hors dépôt).
  La sortie attendue : « [wache] … 0 paie ».
- **Index / manifeste** : les scripts de C, `reprise/c-cles-corrections-1219@50dd612fee`
  (`zwilling-fichen-index.mjs`, `messung-schalter-manifest.mjs` et les 2 `*.gesperrt.json`, posés dans `scripts/` le temps du
  lancement, puis retirés), sous le surveillant. Voir `outils/c-index.sh` ; `--pruefen` vérifie sans écrire.
- **Paie** : jamais ouverte, lue ni affichée (fichiers `lohn*`, `src/modules/lohn/**`, `src/lib/woche.js`, `vertretungQuelle.js`,
  `AbwesenheitenView.jsx`, `lohnPruefung.js`). L'exécution transitive par le build ou boot-bank est tolérée (COORD 08:00Z).
- **Fichiers épinglés** : jamais touchés (`App.jsx`, `AssistentFrage.jsx`, `ZwillingModulBand.jsx`, `MeinZwilling.jsx`,
  `LeitstandPremium.jsx`, `planZwilling.js`, `NetzCockpit.jsx`). Pour `PlanspielTor.jsx`, il faut un accord COORD, et les bancs puls-1218 et stadt-1217 en nomment les lignes.
- **Tests** :
  - un fichier à la fois, `--maxWorkers=1`, en UTC ET en Europe/Berlin ;
  - contrôle par `grep -E 'failed|skipped|:: *$'`, jamais `grep -v passed`, et « skipped » compte comme rouge ;
  - jamais de Vite dev ni de Chromium dans deux arbres différents en même temps, car `node_modules/.vite` est partagé.
    Le banc sécurité et `maquette-sichtbar-1218.test.js` lancent eux aussi Vite et Chromium. Un build vite suivi d'un serveur statique n'est pas un serveur dev.
- **Build factice** : `outils/bau-build.sh` (faux Supabase), au plus 400 fichiers, 0 hôte réel.
- **Git** :
  - jamais `git add -A` ni `.`, pas de stash, pas de `--no-verify`, pas de force-push, pas de PR ;
  - commit par `git -c user.name=PLANSPIEL -c user.email=planspiel@bus commit`, avec les lignes Co-Authored-By et Claude-Session ;
  - push après chaque lot, puis vérifier que ls-remote = local.
- **Clés** : je ne les allume jamais. Elles s'allument par paquets après un verdict CSS. Avec une clé livrée AUS, l'app est identique à l'octet.
- **Ne rien inventer** :
  - chaque élément vient d'une donnée lue par une porte existante, avec sa date et sa source, sinon « nicht gelesen » / « nicht gemessen » ;
  - chaque changement cite le concept (CV:nnn), l'étude ou le relevé qui le demande.
- **Disque** : l'allocation est fixe. Un arbre de travail pèse 3,7 Go ; retirer les vieux arbres (`git worktree remove`, avec des chemins `"${X:?}"`).

## 7. Fichiers de ce dossier

| Fichier | Contenu |
|---|---|
| `PROD-CLES-0918.tsv` | read_from de prod (relevé COORD 06:02Z) + les 4 clés AN de 09:08Z ; format `clé<TAB>valeur JSON` ; pour `echt-fakezahlen.mjs --karte` |
| `outils/lauf-liste.sh` | lance une liste de bancs dans un arbre et un fuseau : `<arbre> <liste> <fuseau> <nom>` |
| `outils/sich-arbre.sh` | banc sécurité : `<arbre> <fuseau> <nom>` |
| `outils/bau-build.sh` | build factice, compte des fichiers et des hôtes |
| `outils/c-index.sh` | index et manifeste de C sous le surveillant |
| `outils/bancs-tor2m-node.txt` | la liste node, 53 fichiers |
| `outils/bancs-merge2-browser.txt` | la liste navigateur, 3 fichiers |

Les outils écrivent dans le scratchpad de l'ancienne fenêtre (`S=/tmp/claude-0/s/467241824141/scratchpad`) : changer `S` en tête de chaque outil.

Deux sondes, lecture seule, hors banc :
- `scripts/planspiel-1219/boden-sonde-1219.mjs` : la part traversée et la recherche d'une rue libre ;
- `scripts/planspiel-1219/boden-kontakt-1219.mjs` : les étiquettes touchées et qui est dessus.

## 8. Archives poussées (historique local, à ne pas fusionner)

Les branches `archive/planspiel-1219/*` contiennent mes anciennes branches locales de travail. Leur contenu a été livré
depuis par les lots poussés ; elles sont gardées pour ne rien perdre.

| Branche | Tête |
|---|---|
| `fenster-ed02f72820` | `ed02f72820`, le 2e hotfix, repris en `caf3622a3f` |
| `montage-26e8a7dc57` | `26e8a7dc57` |
| `wip-ablauf-essai-1218` | `f05135e948` |
| `wip-fil-1218` | `4f2d676692` |
| `wip-innen-1218` | `588540776c` |
| `wip-montage-1218` | `e35bc5718d` |
| `wip-zeit-1218` | `3d8576c09f` |
| `wip-zeit2-1218` | `e924bc35e6` |
