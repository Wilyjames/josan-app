# C2-PREUVES-LIGNES (I53) — preuves fichier:ligne recalées

Base : `reprise/c2-integration-1219` @fb60f911a4 + `reprise/c2-audit-revue-1219` @3d5b0e770f (rapport `AUDIT-REVUE-1219.md`).
Seules les références fichier:ligne ont changé. Le texte des règles et les verdicts restent tels quels. Aucun code source n'a été touché.
Banc : `src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js`, 33 tests verts en UTC et à Berlin. Il vérifie que la référence est dans le rapport, que le fichier et la ligne existent, que la ligne contient le motif attendu, et que l'ancienne référence a disparu.

## Corrigées (les 16 de la revue, plus les 4 lignes §08.5 qu'elle cite à part)

| Rapport:ligne | Exigence | Ancienne preuve | Preuve recalée | Motif vérifié |
|---|---|---|---|---|
| AUDIT-08:73 | 8.5 options 30/90 j | `strategie.js:81-132` (fichier de 69 l.) | `strategie.js:18-20`, `:46-69` | `OPTION_ARTEN`, `strategieVergleich` |
| AUDIT-08:74 | 8.5 date de disponibilité | `strategie.js:88` | `:25`, `:64` | `o.verfuegbarAb`, « ab ${o.verfuegbarAb} » |
| AUDIT-08:75 | 8.5 recrutement jamais confirmé | `:94`, `:124` | `:31`, `:61` | `bestaetigt: false, fiktiv: true` |
| AUDIT-08:76 | 8.5 besoin collectif | `:94`, `:125` | `:31`, `:62` | `anonym`, « keine Einzelperson » |
| AUDIT-14-15:54 | 14.3 n° 1 droits | `ausfuehren.js:142 → tore.js:107-108` | `ausfuehren.js:69 → tore.js:95, :109` | `torPruefen`, `recht !== true` |
| AUDIT-14-15:58 | 14.3 n° 5 portes | `ausfuehren.js:92-155` (fichier de 92 l.) | `:35-36, :71-77` | `haende`, `haende[op.geste]` |
| AUDIT-14-15:59 | 14.3 appel sans réponse | `:116-125` | `:11-12, :46-51` | `nachsehen`, « ein Mensch prüft » |
| AUDIT-14-15:65 | 14.4 reprise partielle | `wiederaufnahme.js:183-188, :203-219` (fichier de 74 l.) | `:19, :38-53` | « Anderes Bett », `teilStand`, `ausgesetzt` |
| AUDIT-14-15:66 | 14.4 renoncement | `:230-239` | `:65-74` | `verzichten` |
| AUDIT-14-15:67 | 14.4 annulation | `:191-196` | `:26-31` | `wasRueckgaengig` |
| AUDIT-18-20:53 | R06 | `sechs-versuche.test.js:124` | `:126` | describe « (R06, R42–R43) » |
| AUDIT-18-20:85 | R38 | `:76` | `:78` | « ② L0 R38 » |
| AUDIT-18-20:86 | R39 | `:56`, `:85` | `:57`, `:87` | describe « (R01, R37–R39) », « ② L0 R39 » |
| AUDIT-18-20:87 | R40 | `:99` | `:101` | describe « (R40–R41) » |
| AUDIT-18-20:88 | R41 | `:99` | `:101` | idem |
| AUDIT-18-20:91 | R44 | `:156` | `:158` | describe « (R10, R44–R45) » |
| AUDIT-18-20:92 | R45 | `:156`, `:175` | `:158`, `:177` | « ② L0 R45 » |
| AUDIT-18-20:93 | R46 | `:188`, `:203` | `:190`, `:205` | describe « (R46–R47) », « ② L0 R46 » |
| AUDIT-18-20:94 | R47 | `:188`, `:210` | `:190`, `:212` | « ② L0 R47 » |
| AUDIT-18-20:102 | R55 | `zeit.test.js:197` | `:201` | « 13.5 / R55 » |

Le décalage réel dans `sechs-versuche.test.js` est de +1 avant la ligne 72 et de +2 après (deux lignes ajoutées par C2-CITATIONS 380c901d96), et non de « +2 à +4 ». Chaque preuve garde la même cible : le `describe` reste le `describe`, le `it` reste le `it`.

## À revoir

Aucune. Pour les 16 preuves, le code qui soutient la règle est toujours présent.

## 2e passage : les 4 références hors des 16, plus une trouvée au balayage (corrigées)

| Rapport:ligne | Ancienne preuve | Preuve recalée | Motif vérifié |
|---|---|---|---|
| AUDIT-08:55 | `strategie.js:122` (fichier de 69 l.) | `strategie.js:59` | `NICHT_GEMESSEN` (coût) |
| AUDIT-14-15:57 | `wiederaufnahme.js:203-219` (fichier de 74 l.) | `wiederaufnahme.js:38-54` | `teilStand` |
| AUDIT-18-20:48 (R01) | `sechs-versuche.test.js:56` | `:57` | describe « (R01, R37–R39) » |
| AUDIT-18-20:84 (R37) | `:56`, `:72` | `:57`, `:73` | « ② L0 R37 » |
| AUDIT-13:11 | `zeit.test.js:163-207` | `zeit.test.js:166-212` | `it("13.1` … `it("13.6` |
| AUDIT-13:34 | `zeit.test.js:168` | `:171` | `it("13.2` |
| AUDIT-13:54 | `zeit.test.js:197` | `:201` | « 13.5 / R55 » |
| AUDIT-00-01:51 (balayage) | `ziel/gewinn.js:24-49` (fichier de 47 l.) | `ziel/gewinn.js:24-46` | `gewinnRechnen` |

## Balayage de tous les `docs/plan-1217/audit/*.md`

Méthode : le script relève chaque référence `fichier.ext:N`, `:N-M` et `, :N`. Les préfixes `pose:` et `niv4:` sont retirés. Le chemin est résolu dans l'arbre de c2-integration : chemin complet si la référence en donne un, sinon par le nom de fichier. Une référence est fausse si aucun fichier candidat n'atteint la ligne N (ou M). Le contrôle porte sur l'existence de la ligne, pas sur son contenu. Le banc (`it` « balayage ») refait ce contrôle et rougit dès qu'une fausse référence apparaît hors des exceptions ci-dessous. Il a été vérifié en injectant une fausse ligne.

### Compte 2 : exceptions non corrigeables, à revoir

| Rapport:ligne | Référence | Pourquoi |
|---|---|---|
| AUDIT-07:37 | `szenario/modellRessourcen.js:27` | fichier présent seulement sur `reprise/c2-solveur-1219`, non fusionnée (écart déjà rouvert par AUDIT-REVUE) |
| AUDIT-10-4:42, :43, :44, :63, :65 | `mz/modulWeg.js:21`, `:27-28`, `:47-57` ; `mz-modul-1218.test.jsx:75-110` | fichiers présents seulement sur `reprise/c2-essai-n-plus-1219` et `c2-fiches-pose-n-1219`, non fusionnées |
| AUDIT-403:110, 111, 199–202 | `src/modules/v2/dossier/speicher.js:…` | fichier présent seulement sur `reprise/dossier-c2-patchs-n-1218`, non fusionnée |
| AUDIT-403:160, 168, 169, 297, 328, 364, 454 | `src/lib/vernetzung/pontDomaenen/{netz,projekte,res,plan}.js:…` | fichiers présents seulement sur `reprise/b-projekte-deckel-1218` et `b59-pont-netz-k-1218`, non fusionnées |
| F50-403-pose-n:18–20 | `src/modules/v2/dossier/zweiter.js:29`, `:37`, `:47` | même branche `dossier-c2-patchs-n-1218` |
| RELECTURE-C2-ECRANS:18 | `GraphKarte.jsx:234` « (avant) » | état d'avant la correction, cité exprès : pas faux |
| RELECTURE-C2-MOTEURS:29 | `bilanzKontext.js:56-57` « (avant) » | idem |
| RELECTURE-SQL-C2:31 | `rollback/…503600…_inverse.sql:7-60` | chemin abrégé : le fichier `20261219503600_v2_chat_ereignis_inverse.sql` existe (63 l.) ; faux positif du script |

### Compte 1 (auteur REPRISE) : listé, non corrigé

| Rapport:ligne | Référence | Constat |
|---|---|---|
| AUDIT-09-10:28 | `ansicht/krise.js:90` | le fichier a 47 lignes |
| AUDIT-09-10:31 | `szenario/krise.js:207-211` ; `krise/KriseBelastung.jsx:123-127` | 206 et 38 lignes |
| AUDIT-09-10:34 | `szenario/krise.js:238` | 206 lignes |
| AUDIT-09-10:39 | `KriseChronik.jsx:168-173` | 64 lignes |
| AUDIT-09-10:44 | `szenario/krise.js:291` | 206 lignes |
| AUDIT-09-10:84 | `szenario/krise.js:227-230` | 206 lignes |
| AUDIT-09-10:85 | `KriseChronik.jsx:181-184` | 64 lignes |
| AUDIT-17 | aucune | toutes les lignes citées existent |

## Recalage sur la tête n @492ef8c0d9 (I138b, 19.12)

| rapport:ligne | avant (intégration) | tête n | motif contrôlé |
|---|---|---|---|
| AUDIT-13:11 | `zeit.test.js:166-212` | `:167-213` | `it("13.1` … `it("13.6` |
| AUDIT-13:34 | `zeit.test.js:171` | `:172` | `it("13.2` |
| AUDIT-13:54, AUDIT-18-20:102 | `zeit.test.js:201` | `:202` | « 13.5 / R55 » |
| AUDIT-14-15:99 | `ausfuehrung/wirkung.js:56-67` | `:41-52` | `export function tauschStand` (NIVEAUX et aktionUndErgebnis partis dans `kern/vertrag.js`, 7d2cd7fc6b) |

## Recalage sur l'essai @e47cec2c41 (A5 compte 3, K-PREUVES-LIGNES, 19.12 — après la fusion prod→essai de PLANSPIEL-3)

Lignes vérifiées une à une sur l'essai réel avant écriture (l'ordre donnait 176/181/211/222 ; l'essai réel dit 177/182/212/223).

| rapport:ligne | avant (tête n) | essai e47cec2c41 | motif contrôlé |
|---|---|---|---|
| AUDIT-13:11 | `zeit.test.js:167-213` | `:177-223` | `it("13.1` … `it("13.6` |
| AUDIT-13:34 | `zeit.test.js:172` | `:182` | `it("13.2` |
| AUDIT-13:54, AUDIT-18-20:102 | `zeit.test.js:202` | `:212` | « 13.5 / R55 » |
| SICHT-MA:95 | `v2/anschluss/juges/index.js:87` | `v2/anschluss/juges/richter.js:87` | `norm(a.name) === n` (index.js = réexportation depuis RACCORD 33fa27ea16 / e6bbf65603) |

Hors balayage, ajoutés : `COMPAT-IOS.md` et `COMPAT-IOS-ROH.md` (QUELLEN, 8c114b5dda, compte 1). Leurs renvois pointent dans `node_modules/`, hors du dépôt : c'est un faux positif nommé.
