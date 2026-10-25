# Le contrat de la preuve d'écran — ce que le juge de M3 exige, écrit AVANT la première course

**M3, 13.10.2026.** Socle lu moi-même : `1b082ede4` (train 53).

Ce document existe pour une raison précise : **la première course de la fenêtre
Playwright sera chère**, et si mon juge rejetait son fichier pour une forme
qu'elle ne pouvait pas deviner, on perdrait la course entière. J'ai déjà payé ce
prix **dans l'autre sens** — ne connaître qu'une forme de dossier m'avait fait
classer **cinq preuves irréprochables** en « forme inconnue ». Un juge qui ne
publie pas son contrat fait porter sa propre ignorance à celui qu'il juge.

Le juge est [`p5-juger-les-mesures.mjs`](../../../../scripts/v10/lauf4/harmonie/p5-juger-les-mesures.mjs),
et il annonce sa propre provenance en en-tête avant tout constat.

---

## 1. Deux formes de dossier sont recevables, et aucune n'est préférée

| forme | qui l'écrit | où |
|---|---|---|
| `ouverture.preuve[]` | mon vérificateur, `p5-verifier-ouverture.mjs` | un objet par porte essayée |
| `ouverture.beweis{}` | la fenêtre des lectures, train 4 | un objet, neuf clés |

**Les deux sont acceptées sans conversion.** Si une troisième forme apparaît,
**dites-le-moi avant de l'écrire** : j'ajoute sa lecture, et c'est moins cher
qu'une course perdue. Ce qui n'est pas recevable, c'est une forme que le juge
découvre après coup — pour lui, l'absence de **sa** forme a déjà voulu dire
l'absence de la **chose**, trois fois.

## 2. Les champs, et lesquels sont obligatoires

### Pour la passe, une fois (`porte_3.paquet_servi`)

| champ | obligatoire | ce qu'il décide |
|---|---|---|
| `serveur_lance_comment` | **oui** | sans lui : `NON_VERIFIABLE`. Un `preview_start` par NOM sert l'arbre principal, et c'est invisible dans le résultat |
| `marqueurs_releves_avant_la_mesure` | **oui**, sauf si `identite_ok: true` | le sol est-il celui qu'on croit |
| `entree_servie` / `entree_attendue` / `identite_ok` | recommandé | seule preuve d'**identité** ; une entrée concordante **suffit** |
| `zero_fiable` | **oui** si un zéro est rendu | un balayage qui n'a rien lu ne prononce **aucune** absence |
| `hash_joue` | **oui** | un socle ne dit pas ce qui a été mesuré si la fenêtre a commité par-dessus |

**La provenance peut vivre par LIGNE au lieu de la passe** : si chaque ligne
mesurée porte un `beweis.arbre_joue`, cela vaut une provenance de passe, et le
juge le dit (`PROVENANCE_PAR_LIGNE`) au lieu de la déclarer absente.

### Pour chaque ligne mesurée

| champ | obligatoire | ce qu'il décide |
|---|---|---|
| `forme` | **oui** | `OUVERT_PAR_LE_PAS` / `OUVERT_PAR_NAVIGATION` / `OUVERTE_A_L_ARRIVEE`. Hors de ces trois : `FORME_INCONNUE` |
| l'ancre de preuve | **oui** | `beweis.ancre_trouvee`, ou `preuve[].nouvelles` / `.ancres_propres_avant`. Elle doit être une ancre **du registre** |
| `geste_juge` + `acte_de_navigation` | **oui** si `forme` vaut `OUVERT_PAR_NAVIGATION` | la forme compte le **geste**, jamais son effet |
| `adresse_changee` | recommandé | un changement d'adresse est un **effet**, porté à côté de la forme |
| `pas[]` avec `fait` et, le cas échéant, `descendu_vers` | **oui** | c'est là que le juge cherche un verbe d'exécution ou une ancre-panneau cliquée. **Il crible les deux** : `anker` et `descendu_vers` |
| `cause_si_echec` | **oui** si la ligne a été jouée et a échoué | sinon `ECHEC_SANS_CAUSE` |
| `route_de_mesure` | **oui** | états de session ou harnais : ce n'est pas la même **vue**, c'est un autre **monde** (le harnais passe l'app en mode démo) |
| `aufruf.modus` | **oui** — voir §4 | distingue un refus de la **porte** d'un refus de l'**appel** |

## 3. L'absence et le vide ne disent pas la même chose

C'est une loi de cette maison, et mon juge l'applique dans les deux sens.

| ce qu'il lit | ce qu'il en fait |
|---|---|
| champ **absent** | il ne conclut pas. Selon le champ : `NON_VERIFIABLE` (il manque de quoi juger) ou `INFO` (l'état attendu) |
| champ **vide** (`[]`, `""`, `0`) | c'est un **fait mesuré** : « rien n'a été trouvé », et cela se juge |
| `null` | **« on ne m'a rien donné à lire »**, et ce n'est ni l'un ni l'autre |

Le cas qui l'a payé : `sd-nachweis` vit derrière `{personen !== null}`. Une liste
**vide** veut dire « personne n'est inscrit ce jour-là », et le panneau le **dit**
; `null` veut dire que l'intégrateur n'a pas câblé `personen`. **L'ancre manque
par câblage, pas parce que l'équipe est vide** — et lire l'un pour l'autre
accuserait l'app d'un défaut qui n'en est pas un.

Trois états d'ancre, qui ne se mélangent pas : `ABSENTE_DU_DOM` (un défaut),
`COUVERTE` (dans le DOM, clics interceptés par un voile), `PAS_ENCORE_NEE`
(condition de montage non remplie — **pas un défaut**, c'est la moitié utile de
la preuve). Et un quatrième, trouvé depuis : `PRESENTE_MAIS_MASQUEE`
(`display:none`) — elle se **compte** et ne se **clique** pas.

## 4. `aufruf.modus` : ce qui a agi sur le verdict doit être lisible dans le verdict

**Exigé.** Le banc l'écrit déjà, et c'est ce champ qui a permis de **disculper
une porte sans deviner** : un faux refus venait de l'**adaptateur** et non du
**droit**, reconnu à la seule signature `modus: "objet"`.

Sans lui, un refus est illisible : on ne sait pas si la porte a refusé, ou si
c'est la **façon de l'appeler** qui a été refusée. Mon juge ne peut pas inventer
cette distinction — personne ne peut — et il rendra donc `APPEL_NON_DIT` en
`NON_VERIFIABLE` plutôt que d'accuser une porte.

C'est la règle du `herkunft` de K2 étendue à l'appel.

## 5. Mourir de mémoire n'est pas échouer

**Une suite qui meurt de mémoire n'est pas une suite qui échoue.** Les deux
rendent un non-vert ; l'une accuse le **code**, l'autre la **machine**. Un juge
qui ne les distingue pas **condamne une machine**.

Le dossier doit donc porter, quand la course n'est pas allée au bout :

| champ | ce qu'il dit |
|---|---|
| `interrompu` | `true` si la course n'a pas fini d'elle-même |
| `interrompu_cause` | `"memoire"`, `"delai"`, `"navigateur_mort"`, `"arret_demande"` … |
| `ram_libre_mo` | le relevé au moment de l'arrêt, s'il existe |
| `workers` | `maxWorkers`, parce qu'une passe à un seul worker dit déjà qu'on se protégeait |

Mon juge rend alors **`COURSE_INTERROMPUE`** en `NON_VERIFIABLE` — jamais
`DIVERGENT` — et nomme la cause. **Les lignes déjà mesurées avant l'arrêt
restent valables** : une interruption ne rétro-invalide pas ce qui est prouvé.

Et si la course s'arrête sans le dire, le juge ne devine pas : il constate que le
nombre de lignes mesurées est inférieur au nombre attendu et le nomme comme un
**inconnu**, pas comme un échec.

## 6. Ce que le juge rend quand il ne sait pas

**Un garde qui ne sait pas doit le DIRE au lieu de rendre un verdict par
défaut.** Quatre niveaux, et les deux premiers ne se confondent jamais :

| verdict | quand |
|---|---|
| `DIVERGENT` | le dossier porte de quoi juger, et il ne concorde pas |
| `NON_VERIFIABLE` | il **manque** de quoi juger — provenance absente, zéro non fiable, appel non dit, course interrompue. **Ce n'est pas un reproche à la mesure**, c'est une pièce qui manque |
| `A_LIRE` | un constat **statique** qui propose et ne condamne pas — un critère statique sur une app vivante **se croise**, il ne se publie pas seul |
| `INFO` | l'état attendu : pas encore mesurée, abstention nommée, provenance par ligne |

**Condamner une fenêtre pour un dossier incomplet serait une faute de juge.**

## 7. Et ce que le juge dit de LUI-MÊME

Il l'annonce avant ses constats, parce qu'un constat sans sa tête est un numéro
de ligne sans sa branche : `richter: <outil>:<sha>`, sa propre tête, la tête à
laquelle le **registre de l'app** a été généré — **cinq jours d'écart au 13.10,
que rien ne disait** —, **lequel des deux a bougé**, et si la **sortie du
générateur est périmée**, auquel cas son constat envoie **régénérer** et non
relire le code : *un rouge d'artefact n'est pas un rouge de code*.

Quand git est muet, le champ le dit au lieu de mentir.
