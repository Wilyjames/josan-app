# Les gabarits dont l'anmerkung ne nommait pas sa source — table, mesure, et ce qui est corrigé

**Attente routée par la coordination le 15.10.2026** (« 13 gabarits SANS-SOURCE, nommer la source » ;
la passation §10 la rangeait chez M4, qui a prouvé qu'elle n'est pas chez elle). **Je la PORTE** : le
catalogue est à moi, la règle « l'anmerkung dit OÙ chaque ancre a été lue (fichier:ligne) » est la mienne,
et ces fichiers-là ne sont réparables que par moi.

## Le dénominateur, avant la table — parce qu'un compte sans son test ne veut rien dire

Catalogue **158 gabarits** (tête `30626a9c5`). Deux tests possibles, et ils ne donnent pas le même nombre :

| test | ce qu'il mesure | avant | après |
|---|---|---|---|
| **T1** — l'anmerkung ne nomme **aucun fichier** (`*.jsx`/`*.js`/`*.mjs`) | le vrai défaut : la source est introuvable sans aller la chercher chez un voisin | **3** | **0** |
| **T2** — l'anmerkung ne porte aucun `fichier:ligne` **collés** | un défaut de FORME : le fichier est nommé une fois, puis les lignes suivent en `(:123)` | **9** | **6** |

**T2 n'est pas un défaut de source** : « `AuditMappe.jsx:138` … puis (:162-163) » est l'écriture de la
maison, et elle se vérifie. **Le défaut réel est T1, et il valait 3.** J'ai quand même nommé la source des
**neuf** de T2 : plus explicite ne coûte rien, et deux d'entre eux portaient des renvois de ligne NUS.

**JE NE RETROUVE PAS 13, ET JE NE VAIS PAS FABRIQUER UN CHIFFRE POUR Y ARRIVER.** Mes deux tests donnent
3 et 9. Le catalogue a grandi de 155 à 158 depuis la passation (les trois nouveaux portent tous leurs
citations), donc même mesuré à 155 l'écart ne se referme pas. Je ne peux pas lire la passation : la lecture
de l'arbre du socle m'est refusée par le classificateur de permissions de ma session (motif « Modify Shared
Resources »), et je ne contourne pas. **Que celui qui a écrit « 13 » nomme son test, et je refais le compte
avec lui** — c'est la seule manière de réconcilier deux nombres : la même fonction passée sur les deux arbres.

## Les trois vrais SANS-SOURCE (T1), et ce qu'ils disaient

| gabarit | ce que l'anmerkung disait | pourquoi c'était un défaut |
|---|---|---|
| `tor-woerterbuchRepository-ablehnen` | « Même écran/carte que `woerterbuchRepository.annehmen` » | **aucun fichier nommé** : la source vivait chez le voisin, invérifiable sur place |
| `tor-lnManagementRepository-entkoppeln` | « Même carte/scope. » puis `(:610-612)`, `(:638-653)`, `(:645-651)` | **des numéros de ligne NUS** — un numéro sans fichier n'appartient à aucun arbre, la faute même écrite dans l'en-tête de `_outils/demande-fausse.mjs` |
| `tor-lnManagementRepository-ablehnen` | « Même carte/scope » + lignes nues | idem |

## La table des neuf — chaque fait, sa page et sa ligne (relus sur cette tête, pas recopiés)

| gabarit | fait | source nommée |
|---|---|---|
| `tor-fuhrparkRepository-ereignisLoeschen` | clef de ligne · ancre · boîte de question | `FuhrparkBereich.jsx:1691` (`data-fuhrpark-key={e.id}`) · `:1701` (`data-anker="fuhrpark.fuhrpark.ereignis-loeschen"`, `onClick={() => loeschen(e)}`) · `src/components/Bestaetigen.jsx:111` (textarea) / `:115` (input), classe `.frage-voll` |
| `tor-fuhrparkRepository-kfzKostenLoeschen` | clef · ancre · question | `FuhrparkBereich.jsx:1996` · `:2002` · `Bestaetigen.jsx:111/:115` |
| `tor-koordinationRepository-berichtAlsGelesen` | **DEUX** occurrences de l'ancre, et il faut les nommer toutes deux | `TeamleiterBereich.jsx:320` (liste des ACTIFS, celle qui porte aussi `BerichtStatusAktionen` et `archivieren`) **et** `:353` (liste des ARCHIVÉS, « ↩ Wiederherstellen »). Pas d'ambiguïté, et c'est mesuré : les deux lignes portent la clef (`:307` avec `data-id`, `:345` sans), et un Bericht est dans l'UNE ou l'AUTRE liste, jamais les deux |
| `tor-lnManagementRepository-ablehnen` | onglet · carte · ouverture · panneau · envoi | `LnManagementView.jsx:1116` (« Nach Tag », `setSeg("offen")`) · `.ln-card-z` `:521, :530, :548` · `:567-569` (`button.btn-mini.red`, `disabled={mussOeffnen(e)}` → `ablehnenStart`) · `:658-659` (`.ln-panel` « ✕ Ablehnungsgrund wählen ») · `:666` (« Ablehnen & benachrichtigen » → `ablehnenSenden`) |
| `tor-lnManagementRepository-entkoppeln` | onglet · bouton · panneau · porte | `LnManagementView.jsx:1116` · `:608-612` (« ⛓ Baustelle entfallen — entkoppeln », visible seulement si `lnStatus` akzeptiert ET `rec.st==="geprueft"`) · `:639-640` (`.ln-panel` + son `input.inp` Grund, Pflicht) · `:647` (`await mgmt.entkoppeln(e, entkGrund, drole \|\| null, …)`) |
| `tor-rueckRepository-fallErledigt` | ancre et `data-id` sur le MÊME élément | `UnbestaetigtBoard.jsx:731-733` (`data-anker="bestaetigung.fall-erledigt" data-id={f.id} disabled={busy}`, rendu si `darf`) — aucune portée de ligne nécessaire |
| `tor-rueckRepository-zuruecknehmen` | semaine · ancre · question | `.wp` dans `src/legacy/App.jsx:3428` + le `.jw-knopf` visé dans `src/modules/gemeinsam/JosanWahl.jsx:232` · `UnbestaetigtBoard.jsx:687-688` (`data-anker="bestaetigung.rueck-zuruecknehmen" data-id={r.id}`, rendu si `darf && zuruecknehmbar(r)`) · `Bestaetigen.jsx:111/:115` |
| `tor-verwaltungRepository-psaArtikelLoeschen` | clef de ligne · ancre | `VerwaltungBereich.jsx:2612` (`<tr key={a.id} data-verwaltung-key={a.id}>`) · `:2617`, **second** bouton de la ligne (`onClick={() => artLoeschen(a.id)}`) — le premier, ✎, ouvre le formulaire et ne porte pas d'ancre |
| `tor-woerterbuchRepository-ablehnen` | carte · motif · bouton, et leur ORDRE | `WoerterbuchSchirm.jsx:56` (`<li className="wb-zeile" data-anker="woerterbuch-vorschlag" data-id={e.id}>`) · `:68` (`input.inp.wb-grund`, `data-anker="woerterbuch-grund"`) · `:73` (`data-anker="woerterbuch-ablehnen"`, **`disabled` tant que le motif est vide** — c'est lui qui ORDONNE les deux pas : remplir, puis cliquer). Le bloc `:14-17` du même fichier n'est pas du balisage : c'est la liste des ancres en commentaire |

## Ce qui restait une DÉCISION, et ce qui n'en était pas une

La coordination garde la décision et la prend sur cette table. **Pour ces neuf, il n'y avait rien à
décider** : chaque ancre existe à UN endroit, vérifié au grep puis lu à la ligne ; il n'y avait pas deux
sources candidates entre lesquelles choisir. J'ai donc écrit les sources dans les neuf `anmerkung`
immédiatement — laisser un défaut de citation en attente d'un arbitrage qui n'a pas d'objet aurait été
une attente pour rien. **Un seul fait méritait un arbitrage et je l'ai tranché par la mesure, pas par
préférence** : l'ancre `koordination.koordination.bericht-als-gelesen` est rendue DEUX fois ; les deux
sont nommées, et la raison pour laquelle le pas n'en trouve qu'une est écrite (la clef de ligne, et
l'exclusivité des deux listes). Si la coordination veut une autre écriture, elle a ici la page et la
ligne pour la demander.

Juge après la passe : **4 070 jouables, 0 faute de schéma**, catalogue **158**, `src/` **0 fichier modifié**.
