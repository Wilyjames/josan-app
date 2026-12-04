# A4 — t16-verteilung : « Verteilung übernehmen » (décharge de l'Einsatzleitung)

**Branche** `m10/a-t16-verteilung-1204` @**d3f78dd6e8**, base prod `ecb654f141`, poussée. 34 commits M10-A4, un fichier par commit, sans attribution. Rien n'a été posé ; rien n'a été lu ni écrit en staging ou en prod.

## Ce qui a été repris, corrigé ou écarté
- **Repris de l'agent précédent** (Fable ; fichiers non suivis ; passation `/home/user/rapports/A/PASSATION-t16-verteilung.md`) :
  - la migration 20261204200500 et son inverse ;
  - `zwillingVerteilung.js`, `verteilungDienst.js`, `VerteilungKarte.jsx` ;
  - le banc PGlite et `_verteilung-aus-faelle.js` ;
  - les fixtures : AUS (md5 pris sur ecb654f141) et `verteilung-vorschlag-1204.json` (sortie de son `gen.py`, md5 identique).

  Tout est jugé juste sur le fond. Rien n'est retiré.
- **Corrigé dans le banc PGlite** (il était rouge dès le montage) :
  - `netz_schutz_klassen` est déjà rempli par 20261202000480 : insertion en upsert ;
  - versions de classe relatives ;
  - `netz:motor_1201` ajouté au monde ;
  - `proconfig` lu sous ses deux écritures.

  Les nombres du cas ⑦ (39 appliqués / 14 reclassés / 4 restés « neu ») sont maintenant **prouvés par exécution** ; avant, ils étaient calculés de tête.
- **Corrigé dans la migration** (non posée) :
  - l'Einstufung ne voyage que si sa porte est ouverte (moteur, Steuerung, schutz_erweitert). Sinon l'étape change de porteur et reste « neu » (niveau ≤ 1), au lieu de faire échouer tout l'Übernehmen ;
  - Zurücksetzen refuse avec 55000 quand il y a des classes à rendre et que la porte est fermée (cas ⑫).
- **Repris de `m10/zw-verteilung-1204` @a611b3562d** (FUSION §4 : la base est A4) :
  - le banc Chromium, adapté à cette carte ;
  - la mesure du réseau (`zwillingVerteilungNetz.js`), branchée sur « Durchspielen ». Elle donne les nombres de l'analyse : 72 signaux, 839 étapes ; Einsatzleitung en cascade 141 → 84 ; absence totale 63 → 44 étapes bloquées ; deux semaines 58 → 37 en attente ;
  - le bloc du manifeste, refait pour mes objets.
- **Écarté de a611b3562d** :
  - son API, plus permissive : la liste entière d'un coup, « frei » transportée sans confirmation, Vertretungen « quatre yeux » quand même écrites, U-liste reclassée en plan/frei ;
  - sa copie client de la liste. Ma carte lit la liste du serveur ; l'égalité serveur = proposition est le cas ③ du banc PGlite ;
  - son banc PGlite 15/15, écrit pour son API. Le mien (12) couvre AUS 55000 avant lecture, Lohn intact et Zurücksetzen à l'octet ;
  - le correctif « Kosten » de S17 : il venait de sa base. `netz-p4-paie-luecken` est vert 12/12 en UTC et en Berlin ici.
- **Supprimés** (temporaires désignés par la passation, plus mes sorties de bancs) : `gen.py`, `fixture.json`, `liste.sql.json`.

## Clés (AUS, fichiers neufs)
- `netz:verteilung_1204` (serveur, migration 20261204200500).
- `zwilling:verteilung_1204` (client, `zwillingVerteilung.js`) : carte repliée dans le Cockpit, Leitung avec le droit de la Steuerung.
- Fiches : `docs/schalter/netz-verteilung-1204.md` et `zwilling-verteilung-1204.md`. ETAT-CIBLE.json et .md : une entrée de plus chacun.

## Migration et edges
- `20261204200500_netz_verteilung.sql` :
  - objets neufs seulement : la table `netz_verteilung_versionen` (RLS, aucun droit pour authenticated, classe system) et 10 fonctions `netz_verteilung_*` (definer, `search_path ''`) ;
  - **aucune fonction existante n'est redéfinie**, donc aucun corps de départ à nommer ; 0 DELETE ;
  - inverse dans `supabase/rollback/` : il refuse avec 55000 tant que la clé est AN ou qu'une version vaut encore.
- Aucun edge.

## Ce que fait le serveur sous AN
- **Liste fermée** : 18 étapes (les 19 de l'analyse sans `ln_anforderung#4`), 9 Aufgaben, 17 Vertretungen, 2 Abteilungen.
- **Refus** : hors Leitung 42501 ; clé AUS 55000 avant tout ; pas de simulation 55000 ; état périmé PT409 ; élément hors liste 22023.
- **Lohn** :
  - classe `paie`, porteur Lohn avant ou après, mot de paie dans le titre, Aufgabe/Vertretung/Abteilung Lohn → `gesperrt/lohn`, 22023 ;
  - ceinture : les étapes Lohn d'un Ablauf écrit restent identiques.
- **Quatre yeux** : les Vertretungen avec exception ne sont jamais écrites.
- **Écriture** :
  - seulement par les portes existantes (`tagesbericht_ablauf_schreiben`, `tagesbericht_stamm_schreiben`, `tagesbericht_auftrag_abteilung_setzen`, `netz_schutz_einstufen`) ;
  - même classe, jamais plus haute ; « frei » seulement avec confirmation ;
  - trace versionnée.
- **Zurücksetzen** : le serveur vérifie lui-même que l'état rendu égale l'état d'avant, sinon PT409. Les lignes créées sont archivées, jamais supprimées.
- **Décision M10 n° 29 appliquée** : la garde Lohn couvre les Vertretungen. La U-liste n'a pas de classe cible dans le concept : elle reste geld (≤ 1).

## Fichiers partagés (ajout seulement)
- `NetzCockpit.jsx` : 1 import et 1 montage.
- ETAT-CIBLE.md/.json : une entrée chacun.
- `manifest-abweichungen.json` : bloc `ausstehend` 20261204200500 (45 écarts mesurés).
- `vertretung-pglite.test.js`, liste NACH : +200500, et +20261204300000. Ce second ajout corrige un **rouge préexistant sur ecb654f141** (206 ≠ 205).

## Bancs (tête d3f78dd6e8)
| banc | UTC | Berlin |
|---|---|---|
| netz-verteilung-1204-pglite (12) + gleichlauf-1201 (23) | 35/35 | 35/35 |
| netz-verteilung-1204-pglite + vertretung-pglite | 36/36 | 36/36 |
| netz-p4-paie-luecken | 12/12 | 12/12 |
| AUS md5 (rouge prouvé avant le montage, vert après) + carte/simulation/réseau + 8 voisins AUS/cockpit + audit-schirm-rendu + versions-eindeutig + bancs « schrift » : 15 fichiers | 728/728 | 728/728 |
| Chromium 390/1280 × clair/sombre, lancé `--seul` (détail ci-dessous) | 1/1 | 1/1 |
| db-manifest vergleich | 0 écart | — |
| build | 140 assets | — |
| eslint (fichiers du lot) | 0 | — |

- **Ce que vérifie le banc Chromium** : aucun débordement ; boutons ≥ 44 px ; contraste AA ; au plus 2 graisses ; case à cocher sur la ligne de son libellé ; appels comptés ; chaque geste < 1 s.
- **Rouge trouvé en route** : contraste 1,08 sur « Durchspielen » en sombre. Cause : mesure pendant la transition du survol. Corrigé par l'attente des animations dans le banc.

## Porte visuelle
24 captures dans `/home/user/bus/travail/M10/captures-visuel-1204/t16-verteilung/` : 390/1280 × clair/sombre × 6 états.

| défaut | corrigé | capture |
|---|---|---|
| emoji 🧭 isolé dans le titre | titre en texte seul, `--t-kopf` | 390px-*-zu |
| 4 graisses | 2 graisses (`--fw-text` et normal) ; le banc le vérifie | 1280px-hell-liste |
| carte de 5 300 px en 390 | parties repliables, seule Schritte ouverte | 390px-hell-liste / liste-offen |
| effets par fonction en texte brut | puces `.pa2-chip` | 390px-dunkel-durchgespielt |
| scène du banc en police serif | rendue sous `.app-bg` | toutes |

- Images regardées moi-même : 390 clair (liste), 390 sombre (repliée, durchgespielt), 1280 sombre (durchgespielt).
- Réserve : la carte est rendue seule, avec la vraie feuille de style. Les clés UI de prod ne touchent pas l'intérieur de la carte.

## Ordre d'allumage
1. Poser 20261204200500 (staging puis prod).
2. Allumer `netz:verteilung_1204`. Elle exige `tagesbericht:modul`, `tagesbericht:ablauf` et `tagesbericht:auftrag`. Pour transporter l'Einstufung, il faut aussi `netz:motor_1201`, `netz:steuerung_1201` et `netz:schutz_erweitert_1202` ; sans elles, les étapes déplacées restent « neu ».
3. Allumer `zwilling:verteilung_1204`. Elle exige `netz:cockpit_1202` et la Steuerung.

Retour : la clé AUS rend l'app d'hier à l'octet. Les versions déjà appliquées se défont par « Zurücksetzen ».

## Écarts au concept
- Q-R (30.11) limitait la décharge à Sicherung et Fuhrpark. La proposition validée par M10 le 04.12 va plus loin ; je l'ai suivie.
- Lus en entier : le brief, le PROMPT (§1), ETAT.md, VERTEILUNG-ANALYSE et le contenu de fond du VORSCHLAG.json.
- **Pas lus en entier** : CONCEPT-JUMEAU-INTEGRAL (sections Q-R et décharge lues par recherche) et ANFORDERUNGEN-WORTLAUT (selon la passation, aucune section n'y traite ce sujet).

## Questions
1. Les Vertretungen `personal_lohn ⇄ verwaltung` sont refusées par le serveur (garde confirmée par la décision n° 29). La Leitung veut-elle les poser à la main ?
2. Les exceptions quatre yeux (`sicherungsplan#2`, `eingangsrechnung#3` → GF) ne s'expriment pas dans les Zuordnungen. Faut-il un mécanisme par étape dans un autre lot ?
3. Trois étapes déplacées sont dans des Abläufe classés paie (`fahrzeug_schaden#2`, `material_verlust#2` et `#5`). Elles sont jugées étape par étape, donc applicables. À confirmer.
4. Le doublon « Steuerberater — Rechnungen » de `rechnung_unterkunft` est dans la liste, marqué `pruefen`. Les 5 Aufgaben « à vérifier » n'y sont pas.
5. M3 : `netz_qe_saisie_1202()` a-t-elle été exécutée en prod ? Quelles sont les classes réelles des 18 étapes en prod (une seule ligne « paie » bloque l'étape) ? Les titres d'Aufgaben en prod sont-ils exacts (sinon « nicht_gefunden ») ?
6. M3 : le rouge préexistant de vertretung-pglite (20261204300000 absente de NACH) est corrigé ici par simple ajout, à reprendre au train.
