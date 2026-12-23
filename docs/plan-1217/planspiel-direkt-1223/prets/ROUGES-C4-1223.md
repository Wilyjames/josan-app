# Compte 4 : les rouges connus (22:51), cause, et qui corrige

Le dépôt a 13 277 bancs. L'audit complet, en six parts, tourne sur 425c6f4b61d ; ce tableau grandit avec lui.

| Banc | Cause connue | Qui |
|---|---|---|
| `eskalation-dokument-nennt-pglite` (QM) | à chercher : la réunion avec la tête A | A5 |
| `hint-err-warn-paie` (2) et tout le Lohn | à chercher ; personne n'y touchait à cause de la condition sur la paie | A5 |
| `chiffres-lage-1215` (4) | garde : trois longueurs de BilanzSchluss.jsx passées de px à rem (f991cd1fe5b), même dessin ; réparé, d5ae47d4faa | fait (S5) |
| `k713-1215` (1) | la même cause ; réparé, d5ae47d4faa | fait (S5) |
| `rueckkehr-1219` (1) | garde : MeinZwillingNeu.jsx importe le moteur Rückkehr | A5 |
| `t34-app-branchement` (1) | texte figé : cherche « lage.tor » dans App.jsx, déplacé | A5 |
| `kern-seite` (1) | 42 clés attendues, 38 trouvées | A5 |
| `audit-schirm-rendu` | UrlaubVoraus et HauptZahl pas déclarés | A5 |
| `referenzen20`, `test-25-stellen` D1 à 390 | à chercher | A5 |
| `pont-projekte` | réparé par P1, 560f91cd760 (tête B) | fait |
| `n447`, `n91`, `ma-telefon-netz-zurueck-1223`, `ma-karten-1222`, `titel-normal-ma-1222` et cinq bancs de `src/lib` | comptes ou textes figés, n447 peut-être un vrai défaut | Z0 |
| `ma-optionen-1219` | garde : deux commits de S5 pas nommés ; réparé dans 2a0e8271839 | K11, avec la réunion |
| `entlasten-1215` (1) | garde : MaKopfTor compte 7 lignes de plus (f22dbf46ff9), nommées ; c4/rouges-1-1223 | fait (S5) |
| `puls-1218`, `krise-selbst-1217` | le mot « Leitwerk » (7920a623274) et deux lignes nommées (d132fa7c007) ; version de P1 reprise | fait (P1, S5) |
| `sim5-t5` (session expirée après une panne) | seulement le banc ; réparé, e7f7a626380 | fait |

**Rouges qui n'existent qu'à cause d'une de nos gardes** : `rueckkehr-1219`, `ma-optionen-1219`, `t34-app-branchement`, `kern-seite`, `audit-schirm-rendu`. Les autres suivent avec l'audit.

## P1, grande série UTC sur 507db24decc, parts 0 à 35 sur 57 (24.12., 00:25 Berlin)
26 fichiers vus rouges, rejoués ensemble sur `c4/app-gardes-1223` @ a22b7c61549 : 22 verts, 4 rouges. Les corrections sont là, à reprendre avant d'en refaire une.

Encore rouges :
- `src/__tests__/p0.design-premium.test.js` : trois plafonds de la feuille (100 `!important`) ; donné à CSS-TELEFON
- `src/__tests__/p2.phasec-premium.test.js` : même cause, même fenêtre
- `src/__tests__/r355-css-kommentare-build.test.js` : le build demande les quatre adresses de staging, absentes de cette machine ; rouge aussi en production ; pas un défaut de l'app
- `src/__tests__/parcours-015-1111/garde-p015.test.js` : dépend de la machine ; rouge aussi en production

Corrigés (sha de la correction, ou « h99 » si la réunion l'a levé) :
- `lib/zwilling/__tests__/zwilling-kette-fusion-1204-aus`, `zwilling-katalog-1204-aus`, `jumeau-fonctions-1216`, `dispoteam/audit2-f2-kein-nacktes-lazy`, `w2-datenschicht` : verts depuis h99 (948ef09d7a3)
- `lib/navigation/n2-faden`, `lib/n91-euro-in-den-texten`, `lib/n447-ein-supabase-konstrukteur-hat-kein-catch`, `lib/ma-karten-1222`, `lib/agenten-zeit-monatsgrenze-und-mitternacht`, `lib/agenten-szenario-doppelrolle-dispo-und-mitarbeiter`, `lib/agenten-konf2-s37-die-tuer-des-mitarbeiter-portals`, `sprache-1218/francais-sichtbar` : 9a61cc830ff
- `planspiel1215/host/blatt-layout-1219-browser`, `ouverture-1219-browser` (8 tests, pas encore atteints par la série) : a22b7c61549, trois mots « Leitwerk » nommés
- `lauf4/kontrollen`, `lauf4/leser-anker-poser`, `c2-vitesse-1221/css-kritisch-1221`, `q11-perf-1213/tagesbericht-ablauf-faul`, `n3-q2-1213/3-schwellen-regler`, `m3-dispo-verw-fix-1208/module`, `corr-verwaltung-1111/r29a-f22b-eslint-drei-fehler`, `c3-recette60/pruefen`, `audit-knopf-ohne-grund` : verts entre b6db5980c11 et c2a23f21f64

Bancs du serveur (hors de la grande série), rouges sur h98-konto avec et sans mon filtre : `zwilling-schirm-1223` : « pult », « ⑥c la Lage », « ⑥ retour au caractère » (inverse de 20261223213000). Je les prends.

## S5, part 1 sur 6 (heure de Berlin, sur d5ae47d4faa = 425c6f4b61d + le lot « Bei dir »), corrections sur `c4/rouges-1-1223` @ 25cebd0d2be
Morceaux 1 à 4 sur 8 joués (8 555 tests) ; 5 à 8 en cours. Aucun défaut de l'app dans ces quatre morceaux.
- `r355-css-kommentare-build` (1) : le build demande les adresses de staging ; le banc donne maintenant des adresses inventées au build en mémoire. Corrigé, vert.
- `mission20-stufe3-vorschlag-1206-aus` (1), `zwilling-qv2-entlastung-1203-aus` (2), `zwilling-signal-regler-1204-aus` (2), `zwilling-kette-fusion-1204-aus` (3) : même cause, l'année ajoutée à une échéance (8dbed0ad4d3). Version de P1 reprise (`_datumMitJahr1223.js`), verts.
- `agenten-konf2-s37-die-tuer-des-mitarbeiter-portals` (1) : texte figé, la liste des profils passe par la suppléance du jour (7ce792859cb). Lu : un compte sans profil n'en gagne pas. Version de P1 reprise, vert.
- `integration-josan-reiter-1213-browser`, `integration-fristen-held-1213-browser` : pas des rouges de l'app, le navigateur demandé (1248) n'est pas sur la machine. Avec `PLAYWRIGHT_BROWSERS_PATH` vers un dossier où 1248 mène au navigateur installé : verts (11 tests).
