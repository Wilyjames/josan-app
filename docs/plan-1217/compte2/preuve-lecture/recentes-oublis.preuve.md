# Preuve de lecture intégrale — recentes / oublis / oublis2 / oublis3 / oublis-cherry

Dossier : /tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/coord-compte1/controle/
Lecture : outil Read, morceaux consécutifs, aucune plage sautée. Aucun autre fichier ouvert, rien modifié.

Avertissement d'interprétation : aucun des cinq fichiers ne contient les mots « prod » ou « essai » comme colonne d'état.
Ils donnent seulement VERDICT / SANS-VERDICT (oublis*) et un nombre par branche (oublis-cherry, lu comme le nombre
de commits non repris selon `git cherry` : 0 = tout est déjà repris). « Ouvert » ci-dessous = SANS-VERDICT dans le
relevé le plus récent (oublis3.txt) ET (nombre cherry > 0 ou branche absente d'oublis-cherry). C'est une déduction,
pas une vérification contre prod/essai.

---

## 1. recentes.txt — 470 lignes (`wc -l` : 470)

Format : `origin/<branche> <date> <sha>`, du plus récent au plus ancien.

| plage lue | fait précis cité |
|---|---|
| 1–120 | l.1 `origin/reprise/c24-garde-f-1217 2026-12-19 9d2b630041` ; l.120 `origin/reprise/dossier-rouges-n-1218 2026-12-19 c4631e4c39` |
| 121–240 | l.201 `pose-cloud-alte-assets-1218 2026-12-19` est la dernière au 19 ; l.202 `c2-pilot-p3-1219 2026-12-18 cc7e048099` première au 18 |
| 241–360 | l.258 `klassen-nachtrag-1218` et l.259 `pose-1217-l` ont le même sha `975579de5c` |
| 361–470 | l.429 `pose-1217-j 2026-12-17 de7348af1b` première au 17 ; l.470 `recup-historique-1217 2026-12-17 b2c1fb1b57` (dernière ligne) |

Oublis : ce fichier est une liste de branches récentes sans statut ; il ne désigne aucun oubli à lui seul.
Recoupement : l.11 `dossier-listes-fermees-1219`, l.24 `c-fermeture-2-1219` sont absentes des fichiers oublis (donc pas signalées comme oublis).

---

## 2. oublis.txt — 230 lignes (`wc -l` : 230)

Format : `VERDICT|SANS-VERDICT <branche> <sha> <date>`.

| plage lue | fait précis cité |
|---|---|
| 1–120 | l.1 `SANS-VERDICT reprise/pose-1219-hotfix2 f22cf06dc2 2026-12-19` ; l.30 `SANS-VERDICT reprise/c2-essai-n-plus-3-1219 a51ef0deb9` |
| 121–230 | l.166 `VERDICT reprise/recup-historique-1217` = dernier VERDICT ; l.167 à l.230 tous SANS-VERDICT (de `fix-vitesse-2-1216` à `m3/offenbach-baustellen-1211`) |

Oublis ouverts (à cet instant, remplacé par oublis3) : SANS-VERDICT l.1, 3–5, 7, 9–10, 12, 15–17, 19–20, 24, 26, 28, 30–35, 167–230.
Plusieurs ont ensuite reçu un VERDICT (voir oublis2/oublis3). Cas non suivi ensuite :
- l.1 `reprise/pose-1219-hotfix2 f22cf06dc2` : absente d'oublis2 et d'oublis3 ; oublis-cherry l.34 la donne à 2 → **statut inconnu, possiblement encore ouverte**.

---

## 3. oublis2.txt — 236 lignes (`wc -l` : 236)

| plage lue | fait précis cité |
|---|---|
| 1–120 | l.1 `VERDICT reprise/raccord-zeit-doublon-1219 357d51b842` (nouvelle) ; l.4 `c2-essai-n-plus-3-1219` passe au sha `5314efe237` (SANS-VERDICT) |
| 121–236 | l.172 `VERDICT reprise/recup-historique-1217` ; l.173–236 SANS-VERDICT, identiques à oublis.txt l.167–230 |

Oublis ouverts (remplacé par oublis3) : SANS-VERDICT l.4, 5, 7, 8, 10–17, 22, 24, 25, 31, 33, 35, 37–41, 173–236.
Cas non suivi ensuite :
- l.14 `reprise/c2-seul-reinheit-paie-1219b ff3983e6c1` : SANS-VERDICT, absente d'oublis3 (seule la variante sans « b », l.39, y a un VERDICT) → **statut inconnu**.

---

## 4. oublis3.txt — 251 lignes (`wc -l` : 251) — relevé le plus récent

| plage lue | fait précis cité |
|---|---|
| 1–130 | l.1 `VERDICT reprise/c2-besoins-audit-final-1219 1c7b0cad03` ; l.17 `SANS-VERDICT reprise/c2-train-essai-1219 cc32ec37b4` |
| 131–251 | l.206–214 les z1/auto-* passent en VERDICT ; l.249–251 `m3/*` restent SANS-VERDICT ; l.251 `m3/offenbach-baustellen-1211 457d00770c` (dernière ligne) |

### Oublis encore ouverts (SANS-VERDICT dans oublis3, croisés avec oublis-cherry)

A. Nouvelles du 19/12, absentes d'oublis-cherry (nombre de commits non repris inconnu) :
- l.2 `reprise/c2-seul-nach-vollstaendig-1219 7d164d1d18`
- l.4 `reprise/c-skips-1219 8132b3580d`
- l.10 `reprise/c2-seul-pglite-berlin-1219 490972f2b7`
- l.12 `reprise/c2-seul-403-relance-n2-1219b 5c6445887d`
- l.13 `reprise/c2-seul-ma-optionen-maxalter-1219 ac14b73ca9`
- l.15 `reprise/c2-rouges-tete-2-1219 6642f95cc1`
- l.17 `reprise/c2-train-essai-1219 cc32ec37b4`
- l.18 `reprise/c2-seul-epingles-1219 63cd7c2ead`
- l.21 `reprise/c2-seul-appelants-a-1219b e30ef5b986`
- l.22 `reprise/quellen-reponses-1219 d2bbaef3e3`
- l.25 `reprise/c2-seul-warum-liste-karte-1219 ae0b1acbc7`
- l.33 `reprise/raccord-verdicts-cles-1219 95265d8b45` (déjà SANS-VERDICT dans oublis2 l.5)

B. Du 19/12, SANS-VERDICT depuis le premier relevé, avec commits non repris :
- l.54 `reprise/recette-pose-n-1219 41ebcaa173` — cherry 1 (oublis-cherry l.24)
- l.55 `reprise/dossier-a61-analyse-1219 9b47774aa8` — cherry 1 (l.16)
- l.57 `reprise/rollen-inventar-ps3-1219 2e7e0cf223` — cherry 1 (l.25)

C. Anciennes (11–16/12), SANS-VERDICT dans les trois relevés :
- l.188 `reprise/fix-vitesse-2-1216` — cherry 1 (l.18)
- l.189 `coord/bus-1111` — cherry 68521 (l.86 ; branche de bus/coordination, pas du code)
- l.190 `reprise/pose-1216-c` — cherry 1 (l.23)
- l.191 `reprise/hotfix-planspiel-reiter-1216` — cherry 1 (l.19)
- l.192 `reprise/fix-audits-1216` — cherry 1 (l.17)
- l.194 `reprise/sync-autre-compte` — cherry 3 (l.48)
- l.195 `reprise/planspiel-maquette-1215` — cherry 111 (l.83)
- l.196/197 `tel-premium-t1-1215` = `telefon-premium-t1-1215` (même sha 8033465226) — cherry 1 (l.26/27)
- l.198 `reprise/telefon-premium-lv-1215` — cherry 4 (l.53)
- l.199 `reprise/tel-premium-t3-1215` — cherry 2 (l.35)
- l.200/201 `tel-premium-t2-1215` = `telefon-premium-t2-1215` (sha 16c6df195a) — cherry 4 (l.52/54)
- l.202 `reprise/planspiel-o11-pruefung-1215` — cherry 1 (l.20)
- l.203 `reprise/planspiel-o7-fiche-1215` — cherry 1 (l.21)
- l.204 `reprise/planspiel-contrat-1215` — cherry 3 (l.47)
- l.205 `reprise/l-1215` — cherry 7 (l.64)
- l.216 `ultra/uploads-zwilling-1214` — cherry 1 (l.29)
- l.249 `m3/zwilling-konzept-1213` — cherry 4 (l.51)
- l.250 `m3/ln-alt-entwuerfe-archiv-1212` — cherry 1 (l.5)
- l.251 `m3/offenbach-baustellen-1211` — cherry 5 (l.57)

D. SANS-VERDICT mais cherry 0 (rien à reprendre, donc pas vraiment ouvertes) :
- l.193 `reprise/lecture-integrale-1216` (cherry l.2 = 0)
- l.215 `dok/geld-nie-1215` (cherry l.1 = 0)

---

## 5. oublis-cherry.txt — 86 lignes (`wc -l` : 86)

Format : `<nombre> <branche> <sha> <date>`, trié par nombre croissant. Les sha correspondent à oublis.txt (ex. l.9 `c2-seul-audit-10-4-1219b 4cf7d4cb31` = oublis.txt l.15).

| plage lue | fait précis cité |
|---|---|
| 1–86 | l.1 `0 dok/geld-nie-1215 723b51269b` ; l.84 `139 reprise/c2-essai-n-plus-3-1219 a51ef0deb9` ; l.86 `68521 coord/bus-1111 b6a3902284` (dernière ligne) |

Oublis ouverts selon ce fichier : toutes les lignes avec un nombre > 0 (l.5–86) sont des branches dont des commits ne sont pas repris ;
une fois croisées avec oublis3, celles qui restent SANS-VERDICT sont listées en 4.B/4.C. Les plus lourdes encore ouvertes :
`coord/bus-1111` (68521, l.86), `planspiel-maquette-1215` (111, l.83), `l-1215` (7, l.64), `m3/offenbach-baustellen-1211` (5, l.57).
Branches à fort nombre mais passées en VERDICT dans oublis3 : `z1/c-reste-1213` (209, l.85 ; oublis3 l.218), `c2-essai-n-plus-3-1219` (139, l.84 ; oublis3 l.32, nouveau sha).
