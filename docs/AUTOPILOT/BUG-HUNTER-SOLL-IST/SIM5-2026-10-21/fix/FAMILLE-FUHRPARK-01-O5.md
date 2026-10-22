# FAMILLE ABW-FUHRPARK-01 · ligne O5 — la liste déjà ouverte, après une écriture réussie

Ligne **O5** (LN, projets et chiffres), branche `sim5/korrektur-o5`.
Périmètre : `src/modules/ln`, `projekte`, `statistik`, `audit`, `notation` ;
`auditMappe.js`.

## Ce que je cherchais, et ce que je n'ai pas refait

L'écart d'origine **ABW-FUHRPARK-01** a été prouvé à l'écran par le train
Fuhrpark (`BROWSER_STAGING`, `p-rolle-fuhrpark`, build `index-DDW1eYaE.js`,
trois fois sur trois écrans) et corrigé par O6 (`536eb7bf8`,
`src/modules/fuhrpark/hooks.js:24-33`). **Je ne le re-prouve pas** : je cherche
sa FAMILLE dans mes modules.

Le motif, en deux moitiés qui doivent être réunies pour mordre :

1. un geste d'écriture qui **rend la main avant que la relecture de la liste
   affichée soit faite** — `invalidateQueries` part et ne s'attend pas ;
2. un écran qui **enchaîne sur ce retour** (`setForm(null)`, `setEdit(null)`,
   `setBusy(false)`) et se repeint donc sur le magasin tel qu'il est à cet
   instant, c'est à dire sur l'état d'AVANT l'écriture.

Une écriture réussie qui ne se voit pas, et que l'utilisateur retente.

## Les candidats, et leur verdict

| | candidat | les deux moitiés | verdict |
|---|---|---|---|
| ① | `notation/hooks.js:27-32` (`useNotation`) | emballage `aktion`, `refresh` non attendu + `StellungnahmeBereich.jsx:678` `setForm(false)` | **ÉCART** — rouge, corrigé |
| ② | `statistik/hooks.js:220-229` (`useStatistik`) | emballage `aktion`, `refresh` non attendu + `StatistikBereich.jsx:1431` `setForm(leer)` | **ÉCART** — rouge, corrigé |
| ③ | `projekte/repository.js:191` (`invalidiere`) | appelée juste avant le `return` de 9 portes + `ProjekteBereich.jsx:269-271` `setNeuOffen(false)` / `setOffenId(neu.id)` | **ÉCART** — rouge, corrigé |
| ④ | `ln/hooks.js:61,86,94` (`useSakraLn`) | `refresh` non attendu + `SakraLnBereich.jsx:73-80` `setBusy("")` / `setZiel(null)` | **ÉCART** — rouge, corrigé |
| ⑤ | `ln/dossierRepository.js:71-76` (`invalidiere`) | appelée avant le `return` de 2 portes + `LnDossier.jsx:185-186` `setGrund("")` | **ÉCART** — rouge, corrigé |
| ⑥ | `audit/hooks.js` (`useAbweichungenWelt`) | **la première moitié manque** : le crochet ne porte AUCUN geste d'écriture, il est en lecture seule (37 lignes, un `useQuery` et un verdict `null`) | **PAS UN ÉCART** |
| ⑦ | `auditMappe.js` (`src/lib/audit/` et `src/data/repositories/`) | **la première moitié manque** : aucun `invalidateQueries` ni `refetch` dans les deux fichiers — ce magasin ne demande aucune relecture, donc il n'en oublie aucune | **PAS UN ÉCART** |
| ⑧ | `ln/anfrageRepository.js:44-47` (`invalidate`) | **la seconde moitié manque** : le seul appelant d'écran lu est `App.jsx:21547`, `lnAnfrageRepository.fuerMitarbeiter(...)`, une **lecture**. Aucun écran ne chaîne sur le retour d'une de ses écritures | **PAS UN ÉCART** (en l'état lu) |
| ⑨ | `ln/hooks.js` — les 40 `verlaufQ.refetch()` de `useLnManagement` | geste différent : `refetch()` relit vraiment, et l'écran reçoit déjà l'état écrit par `sync(r.ln)` — c'est la **fusion** que O6 nomme comme l'alternative plus grosse. Aucun banc ne l'a fait rougir, je ne l'ai pas touché | **PAS UN ÉCART ici** — nommé, non corrigé |

### Pourquoi `useSakraLn` rougit alors qu'il attend déjà `onSync`

C'est le point qui demandait une mesure et pas un raisonnement. L'écran passe
`onSync={lnSync}` (`App.jsx:21563`), et `lnSync` (`App.jsx:21554`) est une
relecture **fraîche et attendue** : `setLnState(await sGet("state:ln", {}))`.
Le hook l'attend bien, avant `refresh()`.

Le banc fournit donc un `onSync` fidèle à celui-là et pose la question. La
réponse (clause ③ du banc LN) : **la relecture de `onSync` a bien lieu et elle
est à jour — mais elle nourrit l'état de l'HÔTE, pas la file dont CET écran est
fait.** `eintraege` se calcule sur `q.data` de `["ln","state"]`
(`hooks.js:54-58`), et cette file-là n'avait été qu'invalidée. Si `onSync` avait
suffi, ce banc aurait verdi sur le code actuel et le verdict aurait été « pas un
écart ».

## Le correctif

Le même que celui d'O6, appliqué cinq fois : **la relecture est attendue**, et
**un refus de relecture ne fait jamais dire « échec » à une écriture passée** —
il se dit à la console, il ne devient pas un toast rouge. Un vrai refus
d'écriture traverse comme avant, et l'action rend toujours ce que le magasin a
écrit, pas ce que la relecture ramène.

| fichier | geste | lignes |
|---|---|---|
| `src/modules/notation/hooks.js` | `refresh` rend sa promesse, `aktion` l'attend | 110 → **110** |
| `src/modules/statistik/hooks.js` | idem, les trois clefs attendues ensemble | 261 → **261** |
| `src/modules/projekte/repository.js` | `invalidiere` rend sa promesse ; **9** appels passent à `await` | 606 → **606** |
| `src/modules/ln/hooks.js` | `refresh` rend sa promesse ; `einreichen` et `entfernen` l'attendent | 1326 → **1326** |
| `src/modules/ln/dossierRepository.js` | `invalidiere` rend sa promesse ; **2** appels passent à `await` | 226 → **226** |

`git diff --stat` : **34 insertions, 34 suppressions** — aucune ligne ajoutée
nulle part.

**LAUF 4, REMPLACER JAMAIS INSÉRER.** Les cinq fichiers gardent exactement leur
nombre de lignes. Sur les **210** citations de ligne que les artefacts du LAUF 4
portent vers ces cinq fichiers, **une seule** tombe sur une ligne que j'ai
réécrite : `src/modules/projekte/repository.js:265`. L'acte qu'elle nomme a été
lu, pas supposé depuis la position — `DECKUNG-PLAN-LAUF-4.json` y nomme la
**porte `projekteRepository.loeschen`**, qui vit l.330 et que ce correctif ne
touche pas ; la ligne 265 elle-même porte le même énoncé qu'avant, seulement
attendu. Rien n'a glissé.

**BEFUNDE-M4.jsonl relu avant de corriger** : ses six constats tenus ouverts
parlent du mois clos d'un séjour (`unterkunft`), du rattachement d'une facture
stornée et du verrou de mois qui ne juge que le début de la période
(`ln/rechnungRepository.js`, deux fois), d'un Vorschuss sans acte (`antraege`),
d'un état de trajet pris pour une présence (`zeitbefund`) et des deux chemins de
`rechnung_zeitraum_zuordnen`. **Aucun ne touche cette famille**, et aucun ne vit
dans un des cinq fichiers corrigés.

## Les bancs

Quatre fichiers, **24 clauses**, bâtis sur le modèle exact du banc d'O6
(`src/modules/fuhrpark/__tests__/sim5-abw-fuhrpark-01-die-offene-liste-nach-der-schreibung.test.jsx`),
dont ses **deux pièges**, repris mot pour mot :

- **le magasin double répond en un aller-retour** (`ANTWORT_MS = 15`), pas dans
  le tour de boucle de l'appel. Sans ce fait, le banc mesure une course de
  micro-tâches et **verdit sur le code fautif** — c'est ainsi que le banc d'O6 a
  verdi deux fois avant de rougir ;
- **la question se pose à l'instant précis où l'écran se repeint** : au retour
  de l'action, avant toute autre attente.

Chaque clause rouge prouve **d'abord**, par une relecture à froid du magasin,
que l'écriture a bien eu lieu : **le rouge porte sur la vue, jamais sur la
donnée.**

| banc | fichier |
|---|---|
| notation | `src/modules/notation/__tests__/sim5-famille-fuhrpark-01-notation-die-offene-liste.test.jsx` |
| statistik | `src/modules/statistik/__tests__/sim5-famille-fuhrpark-01-statistik-die-offene-liste.test.jsx` |
| projekte | `src/modules/projekte/__tests__/sim5-famille-fuhrpark-01-projekte-die-offene-liste.test.jsx` |
| ln | `src/modules/ln/__tests__/sim5-famille-fuhrpark-01-ln-die-offene-liste.test.jsx` |

**Rouge : 13 échecs sur 24**, et les 13 pour la bonne raison — chaque message
dit la vue, pas la donnée :

- « la liste deja ouverte montre la nouvelle affaire: expected false to be true »
- « la liste deja ouverte montre « erledigt », pas « offen »: expected 'offen' to be 'erledigt' »
- « le tableau deja ouvert montre 55, pas 45: expected 45 to be 55 »
- « la liste deja ouverte contient le projet que l ecran vient d ouvrir: expected undefined to be truthy »
- « la liste deja ouverte montre le nouveau client: expected 'DB Netz AG' to be 'DB InfraGO AG' »
- « le dossier deja ouvert montre la phase posee: expected undefined to be 'entwurf' »
- « la liste deja ouverte ne le montre plus: expected { st: 'hochgeladen', … } to be falsy »

Les **11 clauses vertes dès le rouge** sont les gardes : une relecture qui
échoue ne change pas une écriture réussie en échec (④), une écriture refusée se
dit toujours refusée (⑤), l'action rend ce que le magasin a écrit (⑥). Elles
étaient vertes avant et le restent après — c'est leur rôle.

- rouge : `evidence/FAMILLE-FUHRPARK-01-O5/fix/rouge.txt` (13 échecs sur 24)
- vert : `evidence/FAMILLE-FUHRPARK-01-O5/fix/vert.txt` (**24 sur 24**)

## Aucun vert perdu

| ce qui a été rejoué | résultat | fichier de preuve |
|---|---|---|
| voisins `notation` + `statistik` + `projekte` + `ln` | **162 fichiers, 2317 verts** | `fix/voisins.txt` |
| Gate Sweep, moteur | **4206 gruen, 0 rot**, 3197 ohne, 69 ohneTor | `fix/gate-sweep-moteur.txt` |
| Gate Sweep, banc | 3 fichiers, 55 verts | `fix/gate-sweep-banc.txt` |
| lint (5 sources + 4 bancs) | **0** | `fix/lint.txt` |

**Les portes sont rejouées, et ce n'était pas facultatif.** À la différence du
geste d'O6, qui vivait dans un hook appelant, deux des cinq fichiers corrigés
**sont des repositories** : `projekte/repository.js` (9 portes touchées dans
leur corps : `anlegen`, `aendern`, `loeschen`, `varianteSpeichern`,
`varianteAnnehmen`, `varianteVerwerfen`, `katalogSetzen`, `nachtragErfassen`,
`nachtragStatus`) et `ln/dossierRepository.js` (2 portes : `phaseSetzen`,
`phaseZuruecknehmen`). Le compte du moteur est **identique au niveau de départ**
(celui qu'O6 a relevé : 4206 gruen, 0 rot, 3197 ohne, 69 ohneTor), et
`src/diagnose/*.json` n'a pas été touché.

## Ce qui reste nommé

- **L'ÉCRAN N'A PAS ÉTÉ RELU, et ce geste ne le prétend pas.** Aucun compte
  staging, aucun navigateur, aucun déploiement ici. La relecture d'écran qui
  FERME ces écarts revient aux lignes de mesure après intégration, sur les
  chemins que les bancs nomment : la Stellungnahme enregistrée puis relue sans
  recharger, « EIGENE KOSTEN » après une correction de montant et après une
  suppression, le projet neuf ouvert par `setOffenId`, le Nachweis retiré, la
  phase posée dans le dossier LN.
- **Le bouton attend désormais la relecture**, comme au Fuhrpark. C'est voulu :
  le geste n'est annoncé fini que lorsque l'écran dit vrai. En pratique, un
  aller-retour de plus sur la même clef.
- **Le candidat ⑧ (`ln/anfrageRepository.js`) est un verdict sur ce que j'ai
  lu**, pas sur tous les écrans possibles : je n'y ai trouvé qu'un appelant, et
  c'est une lecture. Si une mesure d'écran montrait un jour une de ses écritures
  suivie d'un enchaînement, elle retomberait dans cette famille et le correctif
  serait le même.
- **Aucune migration écrite**, aucune dépendance ajoutée, aucun
  `src/diagnose/*.json` touché.
