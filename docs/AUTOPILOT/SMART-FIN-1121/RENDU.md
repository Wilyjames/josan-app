# SMART-FIN-1121 — RENDU

Branche : `m3/smart-fin-1121` · base : `m6/pile-v8f4-1121` @ `0a06c4facc` · dates : 21.11.2026 (lots 0–6), nuit du 21 au 22.11 (lots 7–9, sur « continue » du propriétaire).
Rien n'a été posé : ni staging, ni prod, aucune requête, aucune migration, aucune clé allumée. Local seulement (vite, `?demo=dispo`, vitest).

## 1. Inventaire (détail : `INVENTAIRE.md`)

- 43 branches « smart » : 33 sont des ancêtres de la base ; 8 y sont par une autre voie (fichiers identiques ou plus avancés) ;
  2 portaient du contenu absent (`m2/smart-entscheide-1112`, `m2/smart-kein-modell-fiche-1112`) → lot 1.
- Plan SMART : CH1–CH14 et JA1–JA9 sont dans la base, chacun avec son banc et sa clé ; tout vert (115 fichiers, 1460 tests).
- Le reste est venu de l'écran. Signalement du propriétaire (21.11) : « l'assistant Josan ne marche pas, les Aufträge ne
  fonctionnent pas ». Reproduit en local : cinq défauts → lots 2 à 6 ; puis trois restes du premier rendu → lots 7 à 9.

## 2. Lots

| Lot | Quoi | Clé AUS (valeur allumée : `"an"`) | Commits (rouge → vert) | Banc |
|---|---|---|---|---|
| 0 | Inventaire | — | `605c11a91a` | — |
| 1 | Banc de la décision Q5 (« Heute zuerst »), paragraphes « Entscheid » Q5/Q8 des fiches, plan Q6, fiche d'allumage `smart.kein_modell` — repris tels quels des deux branches | aucune (bancs et docs seuls) | `96240de836`, `4804955116`, `bfe9ae574a` | `entscheid-q5-heute-zuerst.test.jsx` 61/61 |
| 2 | « ZEIT : [object Object] » dans la ligne « Verstanden » | `josan:zeit_wort_1121` | `fdd7f1518a` → `81ffdfb233` | `lib/assistent/__tests__/zeit-wort-1121.test.js` 18/18 |
| 3 | « Plane … ein » n'échouait qu'APRÈS le « Ja » (Baustelle, jour, Schicht, nom) : le refus du plan se dit avant, le brouillon est bloqué | `josan:plan_vorab_1121` (demande `josan.handeln` = `"ein"`) | `4ac0680659` → `e3a4dec1bc` (+ `8f23280430`) | `modules/assistent/__tests__/plan-vorab-1121.test.js` 16/16 |
| 4 | « Zeig mir die offenen Anträge » ouvrait le Wochenplan → ouvre l'écran des Anträge | `josan:ziel_antrag_1121` | `5433c202b4` → `022b94d6d2` | `lib/assistent/__tests__/ziel-antrag-1121.test.js` 11/11 |
| 5 | La question tapée était illisible dans sa bulle (texte foncé sur fond foncé, écran Josan-Assistent) — **défaut présent en prod** | `josan:frage_lesbar_1121` | `be973ab7e8` → `f4fe10885c` (+ `8f23280430`) | `modules/assistent/__tests__/frage-lesbar-1121.test.js` 10/10 |
| 6 | « Wer arbeitet am Freitag? » recevait « An welchem Tag? » → répond pour le prochain vendredi | `josan:wochentag_frage_1121` | `f677ee4528` → `26c538c10e` | `lib/assistent/__tests__/wochentag-frage-1121.test.js` 24/24 |
| 7 | « Schick eine Nachricht » sans destinataire n'échouait qu'après le « Ja » : l'ordre reçoit le brouillon de « Erinnern », bloqué si le destinataire manque | `josan:nachricht_vorab_1121` (demande `josan.handeln` = `"ein"`) | `c074210399` → `12fa2ddb50` | `modules/assistent/__tests__/nachricht-vorab-1121.test.js` 10/10 |
| 8 | « in Germersheim » est lu comme la Baustelle « Germersheim Bf » quand UNE SEULE Baustelle porte ce mot ; sinon rien n'est deviné | `josan:ort_teilname_1121` | `65a539f54f` → `cfcb26038c` | `lib/assistent/__tests__/ort-teilname-1121.test.js` 15/15 |
| 9 | Quatre ordres de bureau ouvrent l'écran du geste (Nachtrag/Projekt anlegen, Aufgabe zuweisen, Fahrzeug zuweisen, Fahrgemeinschaft zusammenstellen) ; Josan n'écrit rien | `josan:buero_auftraege_1121` | `846b7d07c2` → `c6c4780bc7` | `lib/assistent/__tests__/buero-auftraege-1121.test.js` 22/22 |

Chaque clé : lecture `schalterAn(K) === true` dans un try/catch, éteinte par défaut, fiche dans `docs/schalter/josan-*-1121.md`.
Sous AUS, chaque banc tient « l'écran d'hier » (témoin des cartes : absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` = AUS).

Fichiers d'app touchés : `src/lib/assistent/grammatik.js`, `auftragKatalog.js`, `faktenraum.js` ;
`src/modules/assistent/handeln.js`, `handelnTueren.js`, `components/AssistentFrage.jsx` ; nouveau `src/modules/assistent/frageLesbarStil.js`. Les lots 7–9 touchent les mêmes fichiers (`handeln.js`, `grammatik.js`, `auftragKatalog.js`, `AssistentFrage.jsx` : 951 lignes, inchangé).
**Non touchés** : `src/legacy/App.jsx` (22520 lignes), `styles.js`, `roles.js`, toute la paie, toute migration, ORAKEL, WELT-DUMP.

## 3. Preuves

- Rouge d'abord : chaque lot 2–6 a son commit « banc ROUGE », puis le correctif.
- `npx vitest run src/modules/smart src/modules/assistent src/lib/assistent src/__tests__/josan-mass src/__tests__/smart-mass`
  + les 34 bancs qui lisent `faktenraum` : **116 fichiers, 1526 tests, verts**.
- Les 35 bancs qui lisent `AssistentFrage.jsx` + modules smart/assistent : 79 fichiers, 952 tests, verts.
- `npm run build` : passe.
- `npx eslint` sur les fichiers touchés : 0 erreur (les 2 erreurs `react-refresh` de `JosanVorwarnung.jsx` existaient avant, fichier non touché).
- `git grep "Ihre Antwort wurde nicht übernommen" HEAD -- src` : 0 ligne. `787766da52` n'est pas ancêtre de la tête.
- Au navigateur (local, démo, Administrator), clés posées en mémoire : « ZEIT : Montag » ; « Zeig mir die offenen Anträge » ouvre `/antr` ;
  « Plane … ein » affiche « Entwurf — so nicht möglich » avec le motif et sans bouton « Ja » ; texte de la bulle `rgb(28, 32, 39)` → `rgb(255, 255, 255)` ;
  « Wer arbeitet am Montag? » répond « Am Montag, 23. November sind 2 Personen eingeplant … ».
- Série large (269 fichiers de bancs qui touchent les modules changés) : 267 verts, 1 sauté, 1 rouge corrigé — voir §6.

## 4. Décisions prises seul (à relire)

1. **Une clé par lot**, pour un retour arrière indépendant. Valeur allumée `"an"` (modèle de la clé la plus récente, `assistent:handbuch_deutsch_titel_1121`).
2. **Lot 6, lecture d'un jour de la semaine** : la prochaine occurrence, aujourd'hui compris (« am Montag » dit un lundi = aujourd'hui) ;
   « nächste Woche am Freitag » = le vendredi de la semaine suivante. La date est toujours dite dans la réponse. À confirmer par le propriétaire avant d'allumer.
3. **Lot 3** : le contrôle vit dans le brouillon de `josan.handeln` (c'est lui qui porte les contrôles avant le oui) ; sans `josan.handeln`, la clé ne change rien.
   `planSchreiben` n'est pas touché.
4. **Lot 4** : pas de nouvel objet « Antrag » dans la grammaire (« Beantrage … » le contient et aurait changé d'autres lectures) ; seule la cible de « zeig » sans objet change.
5. **Lot 5** : une règle CSS posée dans `<head>` sous clé (modèle `smart.ziele_44`), pas de changement dans `styles.js`.
6. Lot 1 : commits repris avec leur auteur d'origine (M2), sans annotation ajoutée.
7. Mon banc du lot 6 comparait la réponse entière à celle de la date écrite ; la provenance de la date diffère à juste titre (« relativ » / « frage ») :
   l'assertion nomme cette différence et compare tout le reste (corrigé dans le commit vert, dit ici).

## 4 bis. Décisions des lots 7–9 (à relire)

8. **Lot 7** : « Nachricht senden » reçoit le brouillon « nachfassen » tel quel, SAUF la proposition de Ersatz-Kette, qui reste à « Erinnere … ».
9. **Lot 8** : mot porteur = premier mot d'au moins cinq lettres, hors mots de service ; une seule Baustelle doit le porter. C'est une décision de métier
   (Josan complète un nom) : à confirmer par le propriétaire avant d'allumer.
10. **Lot 9** : les quatre ordres OUVRENT l'écran (niveau « zeigen »), ils n'écrivent rien — une vraie écriture demande une porte dans `App.jsx` et des droits.
    Mon banc rouge supposait trois verbes neufs ; la grammaire les lisait déjà (`bereite_vor`, `ordne_zu`) : l'ajout n'apporte que deux objets, le banc le dit dans son en-tête.
    Effet voisin voulu : « zeig … Aufgaben / Fahrgemeinschaft » ouvre le bon écran. Un banc existant (G3) épingle `ZUSATZ_ORDNUNG` : je ne l'ai pas touché,
    mes ordres sont dans `BUERO_ORDNUNG`.

## 4 ter. Deux questions tranchées le 22.11 (propriétaire absent ; sa règle : « ne bloque pas, tranche » ; avis de M3 pris comme appui)

- **Lot 6** : « am Montag », dit un lundi, désigne le lundi SUIVANT ; « heute » dit aujourd'hui. Raison : usage courant de l'allemand, et la date calculée est
  toujours affichée dans la réponse. Changé par banc rouge puis correctif (lot 6 bis). Ceci REMPLACE la décision 2 du §4 (« aujourd'hui compris »).
- **Lot 8** : OUI, Josan complète un nom de Baustelle — seulement si UNE seule correspond ; zéro ou plusieurs : rien n'est complété, on demande.
  Le nom complété est affiché (pastille « Verstanden », ligne « Baustelle » du brouillon) avant toute écriture, et corrigeable. C'était déjà le comportement livré : aucun changement de code.

Les deux restent sous clé AUS : le propriétaire peut revenir dessus avant tout allumage.

## 5. Reste, et pourquoi

- **État des clés en prod inconnu de moi** (je ne lis pas la prod). Les lots 3 et 7 demandent `josan.handeln` allumée.
- **Écritures par l'assistant** (créer la tâche, affecter le véhicule, inviter un compte, créer le Nachtrag) : chacune demande une porte d'écriture chez l'hôte
  (`App.jsx`) et une décision de droits. Non pris. « Lade … ein » n'est pas lu du tout (« lade » est le verbe de l'envoi de document).
- **Mesure JA1** (`josan-16`) : woher 0/16, lernen 0/16, handeln 3/16 — elle mesure au niveau `lib` et ne compte que les ordres préparés avec oui.
  JA3/JA8 sont livrés au niveau module ; relever la mesure = un lot de banc.
- « Wer arbeitet heute in <Ort>? » lit le lieu mais la réponse liste encore toute la journée (comportement d'avant, non touché).
- Lint : 2 erreurs anciennes dans `JosanVorwarnung.jsx` (non touché).

## 6. Série large des appelants

269 fichiers de bancs (tous ceux qui lisent `grammatik`, `auftragKatalog`, `auftragAusSatz`, `handeln`, `handelnTueren`, `schalterKarte`), `src/__tests__/lauf4/liens` compris :
267 verts, 1 sauté (déjà sauté sur la base), **1 rouge trouvé puis corrigé** — `lauf4/liens.test.js` ⑦ :
le registre des liens (`LIENS-LAUF-4.json`, artefact de la coordinatrice, non touché) lit des NUMÉROS DE LIGNE, et mes ajouts décalaient
`handeln.js` (223, 269), `handelnTueren.js` (158, 177) et `AssistentFrage.jsx` (374). Correctif `8f23280430` : `handeln.js` (282 lignes) et
`AssistentFrage.jsx` (951 lignes) gardent leur nombre de lignes, le bloc `planVorab` passe en fin de `handelnTueren.js`. Comportement inchangé.
Rejoué ensuite : `lauf4/liens` 11/11 ; modules smart + assistent + les 35 bancs d'`AssistentFrage.jsx` : 79 fichiers, 952 tests, verts ; build : passe.
Aucun artefact fabriqué (LAUF-4/*.json, gate-sweep.json) n'a été régénéré ni modifié.

## 6 bis. Série large après les lots 7–9

Sur la tête des lots 7–9 (`c6c4780bc7`) : `npm run build` passe ; 179 fichiers de bancs (tous ceux qui lisent `grammatik`, `auftragKatalog`, `auftragAusSatz`, `handeln`, `handelnTueren`, `schalterKarte`, `faktenraum`, `AssistentFrage`) : **178 verts, 1 sauté par le banc lui-même, 2064 tests verts, 0 rouge**. `lauf4/liens` 11/11 (rejoué avec le lot 9). Lint des fichiers touchés : 0 erreur.

## 6 ter. Revue CTRL (22.11.2026) — correctif du lot 7

- Demande : la mise à l'écart de la Ersatz-Kette pour « nachricht-senden » doit lire la clé elle aussi.
- Fait : `src/modules/assistent/handeln.js`, même ligne (`&& nachrichtVorabAn()`), aucune ligne ajoutée. Commits `556bc0ec60` (rouge) puis `696b86a496`.
- Banc `nachricht-vorab-1121.test.js` : 13/13. Garde tenue dans la source ; AUS = « Erinnere …, sie ist krank » propose encore « Ersatz-Kette öffnen »
  et le message reste sans brouillon ; AN = « Erinnere » la propose toujours, le message non.
- Dit franchement : sous AUS, la branche du brouillon n'est PAS atteignable pour `auftrag.id = "nachricht-senden"` par la porte publique
  (`artVon` lit le même id et rend `null`). Le cas « appel direct » demandé n'a donc pas pu être écrit ; la garde est épinglée par le texte de la source.
- Relance : `modules/assistent` + `lib/assistent` + `josan-mass` + `lauf4/liens` = 73 fichiers, 1030 tests verts ; lint 0 ; build passe.

## 7. Migrations

Aucune.
