# HF-TEXTE — passation 15.12.2026

Session HF-TEXTE (hotfix textes), sous DOK (session_01XpNVG498HdkQGJ7YzCpC6T, qui a repris la coordination de Z1).
Branche `z1/hf-texte-1214`, tête **fd3586b2d6**. Remplace `ETAT-1214.md` (état du 14.12 matin, avant les lots ci-dessous).

## Règles en vigueur (brief, inchangées)

- Paie intouchable : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx ; jamais un lien vers la paie
  (l'étape 6 est désactivée : « Die Freigabe für den Lohn öffnest du im Lohnmodul. »).
- `src/legacy/App.jsx` et `AssistentFrage.jsx` : aucune ligne ajoutée. Bloc WORTLAUT 489 de `src/styles.js` intact.
- Pas de `<select>`, pas d'input date/heure, pas de px sauf 1px, pas de #000. Aucun nom réel, aucun secret.
- Lignes **complétées**, jamais ajoutées dans les fichiers existants (des bancs épinglent des numéros de ligne), jamais derrière un
  `//` de fin de ligne ; sous une clé, la version AUS reste mot pour mot.
- Git : chemins explicites (jamais `git add -A` / `.`), pas de stash, pas de --no-verify, pas de force-push, pas de PR, main intouché.
  Commit `git -c user.name=Z1 -c user.email=z1@bus commit`, sans Co-Authored-By. Push : `git push -u origin z1/hf-texte-1214` seulement.
- Tests en TZ=UTC **et** TZ=Europe/Berlin (TMPDIR séparés, --maxWorkers=2) ; rejouer seuls les rouges ; `df -h` d'abord.
- On ne pose rien en staging ni en prod, on n'allume aucune clé, on ne déploie pas (c'est DOK).
- Messages à DOK : `send_message`, ≤ 12 lignes, français.

## Ce qui est livré

| Lot | sha | Statut |
|---|---|---|
| Premium ①② | a80ea8309b / a57918753b | en prod |
| DRINGEND | 6ea00db673 | en prod |
| AUTO-LN | c11bf49304 | en prod |
| hf-ios | db7c9c4f9e | en prod |
| Kraftstoff « Stellvertretend hochgeladene Belege » | ccb6a8debb + captures 7c01b121bc | en prod |
| Lage lot 1 (Kette der Stunde, Tempo) | 8a6fe88474 + captures ad4795be7b | en prod |
| Dialogue d'upload px → rem | 18b9a27f83 | en prod |
| Lot 2 : tuiles claires et cliquables | 7cf207837a | en prod (pose DOK ce5534b662) |
| **Lot 3 : `hotfix:lesbar_1215`** | **badbab92f4** (enfant de ce5534b662) | **rendu à DOK, en attente de sa pose** |

Détails : `tuiles-1214.md`, `lesbar-1215.md` (avant → après), captures dans les dossiers du même nom ; fiches
`docs/schalter/hotfix-texte-1214.md` et `docs/schalter/hotfix-lesbar-1215.md`.

## Lot 3 en bref (à suivre)

- Affichage seul. (a) chaque % de la Lage, des Ziele et de la Kette dit « x von y Std · KW » ; Beauftragt « aus Wochenplan » ;
  base < 20 Std « wenig Daten ». (d) Kraftstoff « teilweise erfasst ». (e) autonomie « eingestellt », Autopilot
  « ausgeführt (laut Protokoll) ».
- **Partage de la clé (DOK 15.12)** : (b) « Alles erledigt » et (c) complétude des Berichte, hors Leitstand → **AUTO-KOMM**
  (`src/lib/lesbarErledigt1215.js`, `src/__tests__/hotfix-lesbar-1215/`, fiche `hotfix-lesbar-1215-erledigt.md`, et ensuite
  MeinZwilling*, OffenePunkte, WochenVorrat, TeamCockpit, netzCockpit.js, maHeute/*, ma-design/MaHeute, maTeamB1/*, dispoteam/komm/*,
  MaZwillingPremium). **Ne pas toucher ces fichiers.** À HF-TEXTE : zwillingRegler/leitstand/*, leitstandPremium/*, kettePremium/*,
  premium/kachel*1214.jsx, ProfilZieleVoll*, Regelkreis*, et la fiche hotfix-lesbar-1215.md.
- **LeitstandPremium.jsx** (leitstandPremium/) : AUTO-RES y remet la frise ZpKette en tête (`hotfix:kette_kopf_1215`, avec KetteKopf).
  Le lot 3 n'y complète que les l. 27, 136, 169, 208 (pas la l. 231, pas la zone de la Kette en tête). Si AUTO-RES
  (session_01XpNVG735ybD5uUtNGkXUVL) demande la coordination : l'aider.
- Preuves : bancs `src/__tests__/hf-lesbar-1215/` 18/18 UTC et Berlin (rouges sur la base) ; AUS = base à l'octet (7 rendus, deux TZ) ;
  delta 443 fichiers ; manifeste des clés régénéré (`node scripts/messung-schalter-manifest.mjs`, 1011 → 1013).

## Ouvert

1. Pose du lot 3 par DOK (rien à faire tant qu'il ne revient pas).
2. Proposé à DOK pour leurs propriétaires : les cartes « Heute automatisch erledigt » de Kommunikation (AUTO-KOMM), Ressourcen
   (AUTO-RES), Geld (AUTO-GELD) → « ausgeführt (laut Protokoll) ». Pas fait ici (fichiers des autres).
3. Rouges connus **hors diff** (sur la base aussi) : `zwilling-verteilung-1204-aus`, `zwilling-kette-fusion-1204-aus`,
   `netz-cockpit-1202-aus` (la date ; FUSION les a corrigés dans 7773d79c84, z1/zwilling-fusion-1213, pas encore dans ma base) ;
   `beleg-flex-1208` (bascule de jour, transmis par DOK) ; `p015 tl-antraege` (refuse hors lanceur-sur.sh, garde d'environnement).
   Sous charge seulement, verts seuls : design.klassen-existieren, design.kontrast-kopfzeile, m9 audit-netz-browser, lernSichtKomplett < 50 ms.

## Façon de faire (reprise)

- Clé : un module pur `src/lib/hotfix<Nom><date>.js` (`…An()` via `schalterAn`, jamais d'exception), une fiche `docs/schalter/…md`.
- Banc SSR : `renderToStaticMarkup` des vrais composants avec les mondes inventés
  `src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js` / `hotfix-regler-1213.welt.js` ; AUS sous ses trois formes
  (absente, « aus », autre valeur) identique.
- Banc Chromium : `chromiumOeffnen()` (src/__tests__/mod-gemeinsam-1111/_chromium.js) ; un composant à effet se monte par un paquet
  rolldown (imports dynamiques laissés dehors, filtrer « Failed to resolve module specifier ») ; envelopper dans
  `section.tb-modul[data-design]` (sinon les jetons --tbd-* manquent) ; captures `animations: "disabled"`, police Inter (installée).
- Preuve AUS = base : un fichier de rendu temporaire joué dans un worktree de la base et dans la branche, comparaison des HTML, puis
  supprimé (chemins littéraux pour rm -rf).
- Delta : les tests des dossiers touchés + ceux qui nomment les fichiers modifiés ; ne jamais modifier les sources pendant qu'il tourne.

## Retours de la propriétaire (à garder)

- « Des mots compréhensibles dans les tuiles » : pas de Glied, Totzeit, Lücke, Regelkreis, Engpass, Quelle, Soll, Median ni Beobachter
  dans les tuiles ; sigles de fonction nommés ; arrondis lisibles (« 74 Tage », jamais « 1784,7 Std. » à côté de « Tage »).
- « Les tuiles cliquables » : chaque chiffre est un `<button>` vers ce qu'il compte, par un chemin existant (onGehZu/GLIED_VIEW,
  section de la page), sans appel réseau. S'il n'y a rien à ouvrir, le bouton est désactivé avec un title. Jamais vers la paie.

## Pièges rencontrés

- Ne jamais modifier les sources pendant qu'un delta tourne dans le même worktree : il faut l'arrêter et le relancer.
- Kit zp : les jetons `--tbd-*` sont absents hors `.tb-modul[data-design]` ; il faut des valeurs de repli dans le CSS ajouté.
- Spécificité : `.tb-modul[data-design] .tb-mz-zahl` l'emporte sur un sélecteur (0,2,1).
- Les bancs à empreinte md5 dépendent de la date. Un rouge identique sur la base est hors diff (FUSION l'a corrigé en figeant l'horloge).
- Ajouter une fiche de clé oblige à régénérer `schalterManifest.json` (`node scripts/messung-schalter-manifest.mjs`), sinon
  messung-alles-1213 est rouge.
- Un disque plein redémarre le worker. Supprimer les worktrees déjà poussés (chemins littéraux pour rm -rf).

## Où je me suis arrêté · commande suivante · fusion

- Arrêt après le RENDU du lot 3 (badbab92f4, tête fd3586b2d6, puis cette passation). Rien en cours, rien de non poussé.
- Commande suivante : attendre le retour de DOK sur le lot 3. S'il veut une vérification sur une base plus récente :
  `git worktree add -b z1/hf-lesbar-recheck <dossier> <base>`, puis `git cherry-pick badbab92f4`, et rejouer
  `TZ=UTC npx vitest run src/__tests__/hf-lesbar-1215/` et la même chose en `TZ=Europe/Berlin`.
- Conflits attendus à la fusion :
  - `src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx` l. 27 (fin de la ligne `import { q6An }`), l. 136 (zahlFuss
    du héros), l. 169 (`<small>` du maillon), l. 208 (Gewicht). AUTO-RES change la zone de la Kette en tête (`hotfix:kette_kopf_1215`).
    Garder les deux : mes ajouts sont des fins de ligne sous `lesbarAn()`.
  - `src/modules/zwillingRegler/messung/schalterManifest.json` : ne pas fusionner à la main, régénérer par le script après la fusion.

## Tester vite

- `TZ=UTC npx vitest run src/__tests__/hf-lesbar-1215/ src/__tests__/hf-lage/` puis la même chose en `TZ=Europe/Berlin`
  (lot 3 : 18 cas ; lots 1-2 : 32 cas ; Chromium préinstallé).
- Clé AUS = base : les cas « AUS (absente / aus / autre valeur) » des bancs ; pour l'octet près, comparer un rendu sur la base.
