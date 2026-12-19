# I148g — Rallumage des 6 moteurs 1216 sur la prod 1ec2cda549 (hotfix7b)

Base : `1ec2cda549` (worktree local, jamais la prod réelle). Banc : `src/__tests__/c2-seul-moteurs-1216-prod-1219/moteurs-1216-prod.test.jsx`, 74/74 en UTC et en Europe/Berlin (`--maxWorkers=1`, grep `failed|skipped|:: *$` vide). 0 ligne d'app.

## Les clés V2 de la base
- `ohne-kopie-hotfix7-1219` (2f742e3f78 / 7d1b3c0a52) allume **toutes** les clés `concept:v2_*` lues par `src` (hors `__tests__`, hors paie) : 54 clés à 1ec2cda549. Ce banc reprend ce sur-ensemble : les « 13 clés V2 AN » de la prod y sont donc forcément, quelle que soit leur liste exacte (je ne l'ai pas trouvée écrite dans le code de 1ec2cda549 : `PROD-CLES-0519.tsv` date de 05:32Z, avant le hotfix7).
- Règle HOTFIX7 (`anschluss/schalter.js`, `datenWahl`) : clé `concept:v2_echte_daten_1217` AN → les vraies données, sinon `daten: null` + « nicht gelesen ». La copie n'est **jamais** décidée par une clé 1216.

## Ce que montre le banc
1. **Lecture statique.** La chaîne de chacune des 6 clés n'apparaît que dans le dossier de son moteur. Les portes (`v2PersonalAn`, `v2SzenarioAn`, `v2PropagationAn`, `v2RessourcenAn`, le `tor` de `index.js`) ne sont importées que par des tests. `l0` et `zeit` n'ont même pas de porte : une constante, c'est tout. Aucune lecture par préfixe `concept:v2_`. Les écrans importent les fichiers **purs** du moteur (`personal/motor.js`, `szenario/*.js`, `zeit/*.js`, `l0/*.js`…), qui ne lisent aucune clé : ces moteurs tournent déjà aujourd'hui, clé AUS.
2. **Banc dynamique.** On rend 17 écrans V2 en SSR dans 3 mondes : lecteur réel (`appStandMelden(echtStand())` + droits standard), aucun état lu, profil Mitarbeiter. Pour chacun des 51 cas, le rendu avec les 6 clés AN est **identique à l'octet** (sha256) au rendu avec les 6 clés AUS, sans aucune trace de copie (`erfunden`, `Kopie`, `data-v2-kopie`, `Baustelle A/B/C`, `v2·36cd`). Le monde vide dit bien « nicht gelesen ».
3. **Contre-épreuves.** Avec `echte_daten` AUS (et les 6 clés AN), la copie revient : le détecteur la voit. Avec une Kopie forcée en prop dans la Lage voll, la trace devient rouge. **Mutation** (hors commit) : une lecture de `concept:v2_personal_1216` injectée dans `V2Dossier` donne 4 rouges (1 statique, 3 dynamiques), puis on revient en arrière.

## Verdict par moteur

| Clé | Verdict | Raison |
|---|---|---|
| `concept:v2_l0_1216` | **ALLUMER** | Constante `L0_SCHLUESSEL` seule, aucun lecteur ; AN = octet identique, 0 Kopie (banc ②). |
| `concept:v2_personal_1216` | **ALLUMER** | La porte `v2PersonalAn` / `tor` n'est lue que par des tests ; les écrans prennent `motor.js` (pur) à travers `datenWahl` ; AN = octet identique. Clé signalée ANOMALIE AUTEUR (premier commit signé « Claude », comptée c2). |
| `concept:v2_propagation_1216` | **ALLUMER** | `v2PropagationAn` n'est lu que par des tests ; mz/modell.js et anschluss/signale.js importent les sous-fichiers purs ; AN = octet identique. ANOMALIE AUTEUR (idem). |
| `concept:v2_ressourcen_1216` | **ALLUMER** | `v2RessourcenAn` n'est lu que par des tests ; AN = octet identique. À ne pas confondre avec `ressourcenAn()` de `lib/hotfixChiffresRessourcen1215.js`, qui est une autre clé. |
| `concept:v2_szenario_1216` | **ALLUMER** | La porte `v2SzenarioAn` / `tor` n'est lue que par des tests ; Vergleich, Krise et Warum prennent les sous-fichiers purs ; AN = octet identique. ANOMALIE AUTEUR (idem). |
| `concept:v2_zeit_1216` | **ALLUMER** | Constante `ZEIT_SCHLUESSEL` seule, aucun lecteur ; AN = octet identique. ANOMALIE AUTEUR (idem). |

**Ce que cela veut dire.** Sur 1ec2cda549, ces 6 clés sont **inertes** : les allumer ne change rien à l'écran et ne peut pas ramener la Kopie. La protection contre la copie ne tient qu'à `echte_daten` (HOTFIX7). Le rallumage remet le registre dans son état d'avant l'incident, sans effet sur l'application. `gedaechtnis_1216` et `resilienz_1216` sont des clés C1 : ce banc n'y touche pas.
