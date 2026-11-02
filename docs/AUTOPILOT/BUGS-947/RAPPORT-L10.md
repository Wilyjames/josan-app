# RAPPORT L10 — einsatzsteuerung / durchfuehrung / abwesenheit / abschluss / phasec

Commits : `bc564928a` (C-SUR + HIGH) · `6864fff11` · `2ca328f93` · `51389d85a` · `d138435e3` (LOW + S130-1).

Branche : `bugs947/l10-einsatz` — base `origin/bugs947/base` (contient `76b259d1c`, verifie
ancetre : les numeros de ligne du rapport d audit sont donc valides sur cette base).

## Bilan

| | |
|---|---|
| Defauts du lot | 57 (C-SUR 2 · HIGH 1 · MEDIUM 22 · LOW 32) |
| CORRIGE | 56 |
| REJETE (avec preuve) | 1 (S119-6) |
| NON FAIT | 0 |
| Tests neufs | 51 fichiers / 264 cas dans `src/__tests__/bugs947/l10/` |
| Bancs existants corriges | 2 (ils gardaient le defaut — voir plus bas) |
| Lint sur mes cinq dossiers + `src/__tests__/bugs947` | 0 probleme |

Aucun deploiement, aucun `wrangler`, aucun `npm run test:db`, aucun script d ecriture ou de
remise a zero, aucun plafond ni seuil de banc monte, aucune fusion dans `v2-socle`, aucun
`push --force`, aucune PR.

## Hors perimetre — a router par la coordination

Ces corrections de fond demandent des fichiers qui ne sont pas a moi. La correction posee dans
mon perimetre tient seule et ne depend pas d elles ; chacune est citee dans le code et dans le
test correspondant.

| Fichier | Ce qu il faudrait | Pour quel defaut | Lot probable |
|---|---|---|---|
| `src/legacy/App.jsx` l.2000 (`setQualis`), l.2066 (`setIst`) | Accepter une fonction de mise a jour, ou rendre un verdict. Aujourd hui `setQualis` refuse ce qui n est pas un tableau et `setIst` ecrirait la fonction dans le miroir : la seule forme possible dans mon perimetre est la relecture de la derniere valeur rendue. | S125-7 | L01 |
| `src/legacy/App.jsx` (`setP`) | Rendre `false` sur refus et `true` sur succes ; elle rend `undefined` dans les deux cas. Mon panneau lit deja le verdict (`=== false`), donc `undefined` vaut OUI et l ecran se comporte comme avant. | S125-5 | L01 |
| `src/lib/geo.js` | Nommer ses propres echecs : un 429 n est pas une adresse introuvable, et une panne reseau n est pas une adresse inconnue. J ai ferme le cote appelant (`strecke-holen.js` distingue `navigator.onLine === false`), mais la cause exacte vit la-bas. | S128-6 | L03/L04 |
| `src/lib/nachweis.js` l.551-563 (`gemeldetSetzen`) | Une cle de LIGNE, pas seulement l article, pour qu un meme article planifie deux fois puisse etre declare deux fois. En attendant, mon panneau regroupe par article : un article, un champ — l ecran ne promet plus une precision que le rangement n a pas. | S124-7 | L04 |
| `src/modules/einsatzsteuerung/repository.js` (`faelleRepository`) — une porte de retrait pour UNE reponse | Le Gate Sweep passe cette porte de « ohne / R2 » a ROUGE sur RÜCKWEG depuis S130-4 : tant que le fil de l appelant REMPLACAIT le fil range, le balayage y lisait un ecrasement ; maintenant qu une ligne S AJOUTE, il demande un chemin de retour, et il n y en a pas pour une seule reponse (seul `entfernenWo` retire le fil entier). C est la verite, pas un faux rouge : ecrire une porte de retrait est une FONCTION (libelle i18n, geste a l ecran, regle de droit), pas la correction d un defaut — je ne l ai donc pas inventee. Le volet IDEMPOTENCE du meme constat, lui, etait un vrai trou ouvert par la correction : il est ferme (le garde du doublon regarde desormais tout le fil) et le balayage le voit vert. | S130-4 (consequence) | decision produit |
| `src/diagnose/gate-sweep.json` | Hors de mon perimetre et REGENERE par `src/__tests__/gate-sweep.test.js` : je l ai donc rendu a son etat d origine. Le prochain lancement complet l ecrira avec `rot: 12` au lieu de `11` (la ligne RÜCKWEG ci-dessus) et `gruen: 4087` au lieu de `4086`. Le banc reste VERT : sa garde ne compte que ce qui etait vert et ne l est plus. | S130-4 (consequence) | coordination |
| `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` | Document CALCULE, hors de mon perimetre — mais il n est pas optionnel : le banc `src/__tests__/v10.loi.test.js` ③c compare le document COMMITTE a une compilation fraiche des que l arbre est propre, et mes commentaires neufs citent les Wortlaut 222, 236, 257 et 546, dont le compte de references monte donc d une unite chacun. Sans regeneration, ce banc est ROUGE sur mon arbre propre — verifie, pas suppose. Je l ai donc regenere par SON OUTIL (`node scripts/v10/loi/wortlaut-abdeckung.mjs`, qui n ecrit que ce fichier, sans reseau ni base), jamais a la main, et commite : quatre lignes de compte plus l horodatage. CHAQUE LOT qui ajoute un commentaire citant un Wortlaut produira le meme ecart ; au merge, le conflit sur ce fichier se resout en relancant cette seule commande, pas en choisissant un cote. | tous les lots | coordination |
| `src/lib/baustelleCascade.js` | La cascade de suppression d une Baustelle ignore `steuerfaelle` et `distanzmatrix`. Signale ici parce que c est l un des deux defauts qui font disparaitre du travail sans erreur ; le fichier appartient au lot L04. | (hors liste L10) | L04 |

## Textes allemands neufs — cinq traductions dues (lot i18n L02)

Je n ai ajoute aucune cle dans `src/i18n.js`. Trois textes neufs sont neanmoins indispensables :
sans eux, l ecran continuerait a dire une chose fausse. `tt` rend l allemand tant qu ils ne sont
pas traduits, ce que fait tout texte neuf de ce depot.

| Texte | Ou | Pourquoi |
|---|---|---|
| `Eine Fremdfirma passt nicht zu einer Josan-Maßnahme` | `einsatzsteuerung/zusatz.js` | S130-8 : le refus que la doc promettait et que le code ne faisait pas. |
| `Kein Bedarf für diesen Zeitraum gefunden.` | `components/AssistentPanel.jsx` | S121-7 : l etat vide du BESOIN parlait des propositions. |
| `plant gerade` et `Weitere Sitzungen planen gerade` | `components/PlanPraesenz.jsx` | S125-4 : sans filtre sur un Kasten, la pastille ne peut pas dire « diesen Kasten ». |

<!-- BUGS-947-L10-I18N-DEBUT — bloc lisible par programme : une phrase allemande
     par entree, puis ses cinq traductions. Ne rien ajouter d autre dans ce bloc. -->

### Bloc i18n L10 — quatre phrases, cinq traductions chacune

Chaque phrase est la chaine EXACTE passee a `tt(...)` dans le code pousse ici.
Les rendus suivent les voisines deja posees dans `src/i18n.auto.js` : « Wer plant
gerade » / « Andere Sitzung » / « Weitere Sitzungen bearbeiten diesen Kasten »
pour les deux phrases de la pastille de presence, « Bestätigter Bedarf » et
« Nichts in diesem Zeitraum. » pour celle de l Assistent, et « Fremdfirma » /
« Maßnahme » pour celle du Kasten.

| de | fr | en | tr | pl | ro |
|---|---|---|---|---|---|
| `Eine Fremdfirma passt nicht zu einer Josan-Maßnahme` | Une entreprise extérieure ne convient pas à une mesure Josan | An external company does not fit a Josan measure | Yabancı bir firma bir Josan önlemine uymaz | Firma zewnętrzna nie pasuje do działania Josan | O firmă externă nu se potrivește cu o măsură Josan |
| `Kein Bedarf für diesen Zeitraum gefunden.` | Aucun besoin trouvé sur cette période. | No demand found for this period. | Bu dönem için ihtiyaç bulunamadı. | Nie znaleziono potrzeby w tym okresie. | Niciun necesar găsit în această perioadă. |
| `plant gerade` | planifie en ce moment | is planning right now | şu anda planlıyor | teraz planuje | planifică acum |
| `Weitere Sitzungen planen gerade` | D'autres sessions planifient en ce moment | More sessions are planning right now | Başka oturumlar da şu anda planlıyor | Kolejne sesje teraz planują | Alte sesiuni planifică acum |

Ou chacune est posee :

| Phrase | Fichier | Defaut |
|---|---|---|
| `Eine Fremdfirma passt nicht zu einer Josan-Maßnahme` | `src/modules/einsatzsteuerung/zusatz.js` (`eigentumSetzen`) | S130-8 |
| `Kein Bedarf für diesen Zeitraum gefunden.` | `src/modules/einsatzsteuerung/components/AssistentPanel.jsx` (`vorschau.bedarf.leer`) | S121-7 |
| `plant gerade` | `src/modules/einsatzsteuerung/components/PlanPraesenz.jsx` (bulle d une pastille, sans filtre sur un Kasten) | S125-4 |
| `Weitere Sitzungen planen gerade` | `src/modules/einsatzsteuerung/components/PlanPraesenz.jsx` (bulle du compteur « +n ») | S125-4 |

<!-- BUGS-947-L10-I18N-FIN -->

## Bancs existants qui gardaient le defaut

Aucun banc n a ete desarme ni verdi : dans les deux cas la mesure est conservee, seule la forme
mesuree change, et le comportement garde est assure ailleurs (cite dans le banc).

| Banc | Ce qu il exigeait | Ce qu il exige maintenant |
|---|---|---|
| `phasec/__tests__/f1-die-unterschrift-hat-ihre-draehte.test.js` (⑥) | Rien de faux dans ses ASSERTIONS : c est son DECOR qui etait mince. Le titre du Kasten ne vivait qu au jour 0, alors que le banc planifie une Schicht les jours 0 ET 1 et prepare sa Kontrolle sur le jour 1 : le nom de la Baustelle ne tombait juste que par le repli « n importe quel jour du Kasten » de `kontrolleVorbereiten`. Vert sur ma branche seule, ROUGE a la fusion avec L03. | Le decor porte le nom sur chacun des jours planifies, comme un Baustellenkasten reel. Aucune assertion retiree ; une AJOUTEE, qui nomme le champ lu, sa valeur et sa provenance (`kon.felder.baustelle`) — la liste vide disait « rien ne manque » sans dire ce qui avait ete trouve. |
| `einsatzsteuerung/__tests__/w2-plan-konflikte-und-praesenz-schirm.test.js` | Que la PRESENCE nomme l auteur d une valeur en conflit (« l auteur est NOMME quand la presence le donne ») — c est exactement le defaut S125-3 : une presence dit « cette session tient ce Kasten maintenant », jamais « cette session a ecrit CETTE valeur ». | Que le CONFLIT porte son auteur, et un cas neuf : une presence sur le meme Kasten ne devient PAS une signature. |
| `einsatzsteuerung/__tests__/u7-4-barem-nie-still.test.js` F1 | Que le texte du cockpit contienne `2026-08-10` — la forme ISO, contre la promesse du commentaire de `baremAnzeige` (« seit 10.08.2026 »). | Que le texte contienne `10.08.2026`. Le fait mesure (« le cockpit dit DEPUIS QUAND ») est garde, et la forme ISO reste exigee la ou elle est une donnee (`a.seit`, deja dans le meme cas). |

## Le rouge de la fusion sur `f1-die-unterschrift-hat-ihre-draehte` — ce que j ai conclu, et pourquoi

Signale par la coordination : ce banc de mon perimetre tombe a la fusion (« la
Kontrolle du banc n a aucune case obligatoire ouverte » : une case `baustelle`
ouverte au lieu d aucune), alors qu il est vert sur ma branche seule. L hypothese
transmise etait ma correction S183-4. CE N EST PAS ELLE, et je ne l ai pas cru :
je l ai mesure deux fois.

1. PAR LE CHEMIN DE CODE. `kontrollZeitraum` ne sert qu a remplacer les bornes de
   `zeitraum` avant `dokumentAblage.nachfuehren` (PhaseCSchirme l.492-495). Il ne
   touche ni `felder` ni `zuErgaenzen`, qui naissent dans
   `kontrolleVorbereiten`. Et le decor du banc n appelle meme pas mon ecran pour
   fabriquer sa Kontrolle : `kontrolleRangen()` appelle `K.kontrolleVorbereiten`
   directement, sans aucun `zeitraum`.
2. PAR L EXPERIENCE. J ai remis la version de BASE de `PhaseCSchirme.jsx` et
   relance le banc : 7 cas verts, exactement comme avec ma version. Le banc est
   insensible a ma correction.

LA VRAIE CAUSE, reproduite ici. Le lot L03 retire a dessein le repli `...titel`
de `kontrolleVorbereiten` (defauts S069-1/2/3 : « le nom de la Baustelle vient
des jours choisis, et d aucun autre », pour que le MANQUE se signale au lieu
d etre comble par le titre d un autre jour). J ai applique sa seule ligne chez
moi, en local et sans la commiter : le banc rend alors MOT POUR MOT l erreur
signalee. Son decor posait le titre au seul jour 0 (`b.titles[0]`) et preparait
la Kontrolle sur le jour 1 — le nom ne tombait juste que par le repli que L03
supprime.

LA CORRECTION DE L03 EST JUSTE, ET JE NE L AI PAS TOUCHEE (`src/lib/kontrolle.js`
n est pas a moi ; le fichier est rendu a son etat d origine). C est le decor de
mon banc qui etait mince : un Baustellenkasten reel porte le nom de la Baustelle
sur chacun de ses jours planifies. Le decor le porte donc aussi, et le banc
reste vert dans les deux mondes — avec la ligne de L03 comme sans elle, verifie.
Aucune assertion n a ete retiree ; une a ete AJOUTEE, parce qu une liste vide
disait « rien ne manque » sans dire ce qui avait ete trouve : il faut nommer le
champ, sa valeur et sa provenance, pour que la prochaine fois le banc dise de
quoi il parle.

## Les deux relectures adverses demandees par la coordination (lecons de L02 et L08)

Rejoue, pas repondu de memoire — c etait la consigne, et elle a paye.

OUBLIS D ETAT AJOUTES (lecon de L02 : « la symetrie apparente est un mauvais
guide »). Balayage de toutes mes lignes ajoutees sous `src/modules` pour
`setX(null|""|[]|false|0)`, `ref.current = …`, `splice`, `= null` : cinq
occurrences, dont DEUX ne sont pas de moi (`setBearb(null)` du bouton
« Abbrechen » de `DistanzKorrektur` existe sur la base aux deux endroits ;
elle n apparait dans mon diff que parce que j ai ajoute `disabled={laeuft}` sur
la meme ligne — verifie sur `origin/bugs947/base`). Les trois miennes :

| Ligne | Jugement | Mesure |
|---|---|---|
| `finally { setLaeuft(false); }` (S122-8) | Juste, et NECESSAIRE : un refus ne doit pas laisser la porte close. | Mesuree : « la porte se rouvre apres un refus — on peut reessayer » (`S122-8.test.js`). |
| `geschriebene.splice(0, paket.length)` (S123-6) | Juste. Le piege de cette famille serait un compteur qui lirait `geschriebene.length` apres le vidage : verifie, le bilan lit quatre compteurs independants (`geschrieben`, `geschaetzt`, `nichtGefunden`, `aufgegeben`), jamais la longueur de la liste. | Mesuree (`S123-6`, `S123-3`). |
| `setEigenerStatus("")` sur le bascule du selecteur (S124-4) | Juste, et c est le scenario MEME du defaut : la cle de ligne empeche le selecteur de se deplacer, elle n empeche pas le MOT, puisque `eigenerStatus` est un seul etat partage. | N ETAIT PAS MESUREE : en retirant la ligne, les 1035 cas du module restaient verts. Mesure ajoutee (`S124-4.test.js`, « le mot a demi ecrit ne voyage pas vers l autre article ») ; sans la ligne, le banc rougit — verifie. |

Et le cas ou j etais exactement dans la situation de L02, en sens inverse :
S125-8. Trois formulaires voisins de `SchichtDetail` se vidaient
INCONDITIONNELLEMENT ; je n ai pas copie cette symetrie, je l ai rendue
conditionnelle au verdict aux trois endroits. La symetrie etait la, et c etait
elle qui avait tort.

IDENTIFIANTS NON ASCII (lecon de L08). Balayage de toutes mes lignes ajoutees,
commentaires, chaines, litteraux de gabarit et textes JSX retires : AUCUN
identifiant accentue. Les trois seules occurrences non ASCII hors chaine sont un
commentaire JSDoc (`PlanKonflikte.jsx` l.80), un commentaire JSX
(`AssistentPanel.jsx` l.538) et un MOTIF d expression reguliere dans un de mes
bancs. Ce motif-la m a fait relire l assertion qui le portait, et elle mesurait
trop peu : `/vorzuschlagen|Vorschläge/` passait si l un OU l autre mot se lisait
n importe ou dans le fichier — donc aussi apres la disparition du texte des
propositions. Elle nomme desormais le texte exact et verifie qu il vit AILLEURS
que dans l etat vide du besoin (`S121-7.test.js`).

## Mesure sur l arbre d integration (`origin/bugs947/integration`, tete `1c0908036`)

Verifie en lecture git, puis JOUE dans un worktree detache de cet arbre (aucune
fusion, aucun push, rien de commite la-bas) :

· Ma tete `fc1b77fad` y est bien (ancetre), mes 51 fichiers de banc y sont, et
  les deux contenus dont depend le banc `phasec/f1` y sont ENSEMBLE : mon decor
  corrige ET la ligne resserree de L03. `eb0ee210a` n y est PAS encore — il ne
  porte que deux bancs et une section de rapport, aucun code de produit.
· `phasec/f1-die-unterschrift-hat-ihre-draehte` : 7 cas VERTS sur cet arbre.
  Ma verification « dans les deux mondes » est donc confirmee sur le vrai monde
  fusionne, et non plus seulement par la ligne de L03 appliquee chez moi.
· `src/__tests__/bugs947/l10` sur cet arbre : 51 fichiers / 264 cas verts APRES
  la correction ci-dessous. Avant elle, un de mes bancs tombait.

### Mon banc S125-7 citait le fichier d un AUTRE lot, et il est tombe

`S125-7.test.js` exigeait le texte de `src/legacy/App.jsx` pour prouver que la
relecture par ref etait la seule forme possible : « setQualis refuse ce qui n est
pas un tableau », « setIst ecrit `v` tel quel ». C etait vrai sur ma base — et
c etait le defaut meme que j avais ROUTE a L01. Il l a corrige : ses portes
acceptent desormais une fonction de mise a jour
(`typeof v==="function"?v(frisch.current.qualis||qualis):v`). Ma justification a
donc disparu, et un banc a moi ne doit pas rougir parce qu un autre lot a REPARE
son fichier.

L assertion mesure maintenant MON fichier et la propriete vraie dans les deux
mondes : ce panneau tend toujours une VALEUR aux portes de l hote, jamais une
fonction. Vert sur ma branche (265 cas) et sur l arbre d integration (264).
A FAIRE APRES LA FUSION, pas avant : la forme
`setIst((cur) => ({ ...(cur || {}), ...saatIst(…) }))` devient disponible et se
passe des deux refs ; sur ma branche seule elle serait refusee par `setQualis` et
ecrite dans le miroir par `setIst`. C est un allegement, pas une correction.

### `phasec/c5` et L01 se CONTREDISENT a la fusion — a lander avec le train

Ce banc n est pas de moi, il vit dans mon perimetre et il n est pas rouge chez
moi : il est FAUSSEMENT VERT. Il exige `dokBadgeQ.data===undefined?0` alors que
son propre commentaire decrit la propriete inverse (« un `|| []` ici aurait peint
un menu calme sur une lecture qui n a pas eu lieu »). Or un `?0` PEINT justement
un menu calme : le banc epinglait l ancienne ecriture au lieu de la propriete
qu il raconte.

L01 a corrige le fond (`?undefined`, plus `f.postfach=null` pour que le canal
« pas mesure » existe) et le MESURE chez lui (`bugs947/l01/lot5-bas-du-fichier`,
S027-6, trois cas) — dont `expect(APP).not.toContain("…undefined?0")`, qui est la
NEGATION EXACTE de la ligne de `c5`. Sur l arbre d integration les deux bancs ne
peuvent donc pas etre verts ensemble ; c est `c5` qui doit ceder.

Remplacement prescrit, a appliquer LA OU LES DEUX MOITIES EXISTENT (l arbre
d integration), `c5-die-kette-der-integration.test.js` l.190-193 :

```js
  it("le compteur de menu ne compte pas ZÉRO sur une lecture non faite", () => {
    // Un `|| []` ici aurait peint un menu calme sur une lecture qui n'a pas
    // eu lieu — et personne n'aurait su qu'il manquait quelque chose.
    // BUGS-947 S027-6 (L01) : la propriete, et plus le litteral `?0` qui la
    // contredisait. Le canal « pas mesure » de `menueZaehler` est la clef a
    // `null` ; rendre `undefined` seul ne suffisait pas.
    expect(APP).toMatch(/const dokOffen=dokBadgeQ\.data===undefined\?undefined/);
    expect(APP).toContain('if(dokBadgeQ.data===undefined&&!("postfach" in f))f.postfach=null;');
  });
```

POURQUOI JE NE L AI PAS APPLIQUE ICI, et ce n est pas du silence : sur ma branche
seule `App.jsx` porte encore `?0`, donc cette version serait ROUGE chez moi pour
un defaut d un fichier qui n est pas le mien. La mesure qu elle garde est assuree
ailleurs — par le banc S027-6 de L01, strictement plus fort — et la correction
voyage avec la sienne. Je la nomme, je donne le texte, et je laisse le train la
poser.

## Fiches `kontrollen` — les deux blocs `monat` de mes portes (fournis, pas poses)

`scripts/v10/lauf4/kontrollen.mjs` est hors de tout perimetre : je FOURNIS, la
coordination POSE. Tout ce qui suit est lu et JOUE sur `origin/bugs947/integration`
(tete `1c0908036`), jamais sur ma branche seule — c est la que le banc ⑦ lira les
motifs a leur ligne.

CE QU IL FAUT SAVOIR AVANT DE LIRE LES BLOCS, et qui change la forme de l essai :
pour mes deux portes, **un mois clos ne refuse RIEN a lui seul**. Elles appellent
`korrekturKontext` (repository.js:257 · kontrolle.js:178), qui rend `null` tant que
le mois est ouvert et, le mois clos, delegue a `korrekturPruefen`
(`src/modules/durchfuehrung/abschluss.js:112`). Celui-ci ne pose QUE deux refus, et
les deux tombent uniquement PARCE QUE le mois est clos :

| cause | motif exact | ligne |
|---|---|---|
| role hors `erlaubteRollen` (`einsatzleiter`, `master`, `chefin`, `teamleiter`) | `dieses Profil darf eine abgeschlossene Schicht nicht ändern` | `abschluss.js:135` |
| motif absent | `Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar` | `abschluss.js:137` |

Avec un role AUTORISE **et** un motif, la correction PASSE apres la cloture : joue
sur l arbre d integration, `erlaubt=true`, `art=nachtrag`,
`hinweis="Der Monat ist abgeschlossen und es geht um Geld — als Nachtrag einreichen, nicht still korrigieren."`
(`betrifftGeld` est force a `true` par `korrekturKontext` : « un constat de
Durchführung commande toujours la paie »). Un essai qui attendrait un refus pour
TOUT geste de novembre serait donc faux.

J ai choisi la variante **motif absent avec un role autorise** (`teamleiter`, celui
que les deux fiches portent deja) : c est la seule qui isole le MOIS, puisqu elle
mord meme sur quelqu un qui a le droit de corriger. La variante du role est celle
que vos entrees `ohne` citent deja.

PIEGE A NOMMER, deux phrases presque jumelles : avec
`status: "nicht_durchgefuehrt"` et un `grundId` vide, une garde ANTERIEURE
(`ausfallGrundFehler`, `src/modules/durchfuehrung/logic.js:79`) leve d abord
`Grund ist Pflicht — die Schicht wird nicht vergütet und der Mitarbeiter wird informiert`
— meme debut, autre garde, autre ligne. D ou `status: "durchgefuehrt"` dans mon
essai : il laisse le mois seul en cause.

<<<BUGS947-MONAT-L10-DEBUT>>>
{ "durchfuehrungRepository.setzen": { "monat": { "eingabe": {"tag":"23.11-29.11.26","name":"Camille Perrin","maId":"p-vt2609-m03","schichtKey":"b0:t3:p0","status":"durchgefuehrt","grundId":"","notiz":"","akteur":"Marco Lenz","rolle":"teamleiter","baustelle":"VT2609-B01 Frankfurt","datumLabel":"26.11.","schichtDatum":"2026-11-26"}, "motif": "Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar", "quelle": "src/modules/durchfuehrung/abschluss.js:137" } }, "kontrolleRepository.setzen": { "monat": { "eingabe": {"tag":"23.11-29.11.26","bi":0,"d":3,"status":"bestaetigt","wer":"Marco Lenz","bemerkung":"","baustelle":"VT2609-B01 Frankfurt","schichtDatum":"2026-11-26","rolle":"teamleiter"}, "motif": "Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar", "quelle": "src/modules/durchfuehrung/abschluss.js:137" } } }
<<<BUGS947-MONAT-L10-FIN>>>

Les identifiants viennent des `eingabe` que vos deux fiches portent deja (Camille
Perrin / `p-vt2609-m03`, `b0:t3:p0`, Marco Lenz `teamleiter`, VT2609-B01
Frankfurt, semaine `23.11-29.11.26`, Schicht du 26.11, que la cloture du 03.12
rend close) : rien d invente, et aucun chevron, puisque aucun identifiant ne
manque.

## Fuseau horaire

Le conteneur tourne en UTC, le depot suppose Europe/Berlin. Tous les lancements de banc ont
utilise `TZ=Europe/Berlin`. Aucune correction ne tient parce que le fuseau ambiant vaut Berlin :
quatre bancs (`S121-1`, `S126-2`, `S128-7`, et `JOSAN-V2-R19` cote Berlin) pilotent
`process.env.TZ` et verifient le resultat a Los Angeles, Londres, Sao Paulo et Auckland. Les
corrections nomment Europe/Berlin explicitement (`berlinTag`, `berlinTageDiff` de
`src/lib/dates.js`) ou se passent de fuseau (construction d une date depuis ses morceaux, midi
local pour un jour civil).

## Ce qui n a pas pu etre verifie

- Le depot n a ni jsdom ni testing-library : aucun banc ne peut monter un composant et cliquer.
  Les bancs de composants mesurent donc (a) le comportement reel au joint pur le plus proche,
  (b) un harnais qui reproduit la forme EXACTE du fragment corrige, et (c) des citations du
  source — la forme que la maison emploie deja. Chaque banc de ce genre le dit dans son en-tete.
- `PlanPraesenz` est rendu pour de vrai (`renderToStaticMarkup`), donc S125-4 est mesure a l ecran.
- Rien n a ete mesure contre la base de donnees de production : interdit, et inutile ici.

## Defauts, un par ligne

### C-SUR

| Id | Etat | Commit ou motif | Test |
|---|---|---|---|
| JOSAN-V2-R02 | CORRIGE | `bc564928a` — `kontaktePaare()` garde l indice BRUT a cote du contact trie ; `SchichtDetail` supprime par cet indice. L indice de la liste triee ne designait pas la meme personne. | `JOSAN-V2-R02.test.js` |
| JOSAN-V2-R19 | CORRIGE | `bc564928a` — `heute` devient un jour de BERLIN (`berlinTag`) dans `abwesenheit/logic.js`, pour tous les appelants ; la vue passe l instant, plus une chaine UTC. Entre minuit et 2h, hier etait traite comme aujourd hui. | `JOSAN-V2-R19.test.js` |

### HIGH

| Id | Etat | Commit ou motif | Test |
|---|---|---|---|
| S183-4 | CORRIGE | `bc564928a` — `kontrollZeitraum` formate ses dates avec `berlinTag` : `einsaetze.datum` est toujours un `Date`, que `clean()` rendait « Mon Sep 07 2026 », donc le test YYYY-MM-DD echouait TOUJOURS et chaque Kontrolle partait sans son Einsatzzeitraum, sans erreur. | `S183-4.test.js` |

### MEDIUM

| Id | Etat | Commit ou motif | Test |
|---|---|---|---|
| S089-2 | CORRIGE | `6864fff11` — `stundenText` (abschluss/logic.js) : `-30` min donnait `-1:30`. | `S089-2.test.js` |
| S089-6 | CORRIGE | `6864fff11` — la liste des demandes est relue apres l envoi du fichier (ref + effet), plus celle capturee au rendu. | `S089-6.test.js` |
| S089-8 | CORRIGE | `6864fff11` — `abwesenheitDatumFehler` refuse `bis < von` ; un intervalle inverse ne chevauchait rien, donc ne genait rien. | `S089-8.test.js` |
| S119-1 | CORRIGE | `6864fff11` — le board lit `D.uhrzeit` avec `splitUhrzeit` (il acceptait `-` mais pas `–` ni `.`), donc plus de fausse difference « zeit ». | `S119-1.test.js` |
| S119-2 | CORRIGE | `6864fff11` — `istJeSchicht(liste, zeiten)` : les heures REELLES entrent dans la comparaison au lieu des heures planifiees. | `S119-2.test.js` |
| S119-3 | CORRIGE | `6864fff11` — `widersprueche` recoit les personnes PLANIFIEES (`blk.pers` via `effektiveZelle`), plus la liste de l ecran. | `S119-3.test.js` |
| S119-4 | CORRIGE | `6864fff11` — `normierteIstZeit` : `7:5`, `07.00`, `25:00` ne deviennent plus des heures silencieusement fausses. | `S119-4.test.js` |
| S119-5 | CORRIGE | `6864fff11` — l ecriture de la presence est attendue et son refus s affiche (`schreibFehlerText`) ; le `.catch(()=>{})` avalait le mois clos. | `S119-5.test.js` |
| S119-6 | REJETE | Le defaut n existe pas : `kontrolleRepository = seriellesRepository(KONTROLLE_KEY, _roh, { nurLesen: ["liste"] })` serialise la paire `sGet`+`sSet` par cle, et `sGet` enregistre la version du serveur que `sSet` rejoue — une ecriture concurrente d un AUTRE client est refusee par collision (defaut n°428), pas perdue en silence. Preuve : citations + deux `setzen` concurrents qui persistent tous les deux. | `S119-6.test.js` (banc de preuve) |
| S123-6 | CORRIGE | `2ca328f93` — `GeoLauf` ecrit le paquet mesure avant de s arreter et son bilan dit l arret (`Stopp`) ; un lot entier pouvait disparaitre. | `S123-6.test.js` |
| S125-3 | CORRIGE | `2ca328f93` — `urheber()` ne lit plus que `konflikt.urheber` : une presence n est pas une signature. Banc existant corrige (ci-dessus). | `S125-3.test.js` |
| S125-5 | CORRIGE | `2ca328f93` — `uebernehmen` / `zuruecknehmen` / `ersetzen` ATTENDENT le verdict de l hote (`await … === false`) avant de marquer la ligne. | `S125-5.test.js` |
| S126-3 | CORRIGE | `51389d85a` — `meineAngaben` n attribue plus les Scheine d un homonyme (`!nameGeteilt && …`). | `S126-3.test.js` |
| S126-6 | CORRIGE | `51389d85a` — `belegt` est pre-rempli de tous les noms partages : un homonyme ne prend plus la place de l autre. | `S126-6.test.js` |
| S127-8 | CORRIGE | `51389d85a` — `zahlOderNull` refuse le vide et le booleen : `0` decide et « rien dit » ne s ecrivent plus pareil. | `S127-8.test.js` |
| S128-6 | CORRIGE | `51389d85a` — `geoTakt` ne prend plus une reponse non-objet pour un succes, et `strecke-holen.js` distingue la panne reseau de l adresse introuvable. Cote `src/lib/geo.js` : a router. | `S128-6.test.js` |
| S129-1 | CORRIGE | `51389d85a` — `expiredCerts(..., { nurId: true })` quand la cellule porte un identifiant : plus de titre perime impute a un homonyme. | `S129-1.test.js` |
| S129-2 | CORRIGE | `51389d85a` — le besoin de lit vient de l AUTORITE (`maBedarfStufe`) avec l adresse du Kasten, plus d un drapeau devine. | `S129-2.test.js` |
| S129-3 | CORRIGE | `51389d85a` — `schichtLage()` rend trois reponses (`weg` / `da` / `unbekannt`) : un fait HINFAELLIG ne se reouvre que si la Schicht est VRAIMENT revenue, et survit a l ignorance. | `S129-3.test.js` |
| S129-4 | CORRIGE | `51389d85a` — `distanzEintrag` n accepte qu un nombre ou une chaine numerique non vide. | `S129-4.test.js` |
| S130-1 | CORRIGE | `d138435e3` — `systematischeFehler` pose `achse` sur ses QUATRE constats ; sans elle, le lecteur ne savait pas sur quel axe porter la correction. | `S130-1.test.js` |
| S130-4 | CORRIGE | `51389d85a` — le fil de reponse ecrit ET rend `[...bisher, neue]` : la reponse enregistree etait absente de ce qui etait rendu. | `S130-4.test.js` |
| S130-6 | CORRIGE | `51389d85a` — le semis ne remplace plus un taux horaire existant (il ne comble qu un trou) et sa purge ne retire `fahrzeugKostenTag` que si c est elle qui l a pose. | `S130-6.test.js` |

### LOW

| Id | Etat | Commit ou motif | Test |
|---|---|---|---|
| S089-5 | CORRIGE | `6864fff11` — le cache de session ne retient que ce qui est PARTI : un envoi rate laissait la relance d AU marquee « deja envoyee » pour toute la session. | `S089-5.test.js` |
| S089-7 | CORRIGE | `6864fff11` — `krankOhneAU` compte en jours civils de Berlin (`berlinTageDiff`), plus en millisecondes divisees ; un changement d heure decalait l etage de relance. | `S089-7.test.js` |
| S120-1 | CORRIGE | `d138435e3` — `korrekturKontext` lit son jour avec `tagIso` (deja present dix lignes plus haut) : sur un objet `Date`, `String(d).slice(0,10)` donnait « Mon Aug 0 », la fonction rendait `null` et la garde du mois clos SAUTAIT. | `S120-1.test.js` |
| S121-1 | CORRIGE | `d138435e3` — le lundi de la semaine se construit depuis ses morceaux : le croisement conge / plan glissait d un jour hors de Berlin, donc un homme en conge restait planifie sans que rien ne le dise. | `S121-1.test.js` |
| S121-2 | CORRIGE | `d138435e3` — le collage « Nom<TAB>Adresse » coupe au PREMIER separateur : un point-virgule dans l adresse ressortait en virgule, et l adresse enregistree n etait plus celle collee. | `S121-2.test.js` |
| S121-4 | CORRIGE | `d138435e3` — un nom porte par deux personnes, ou colle deux fois, part dans « non reconnu » au lieu d etre pose sur la premiere fiche trouvee. | `S121-2.test.js` |
| S121-7 | CORRIGE | `d138435e3` — l etat vide du BESOIN parle du besoin, plus des propositions de l assistant. Texte neuf signale ci-dessus. | `S121-7.test.js` |
| S122-4 | CORRIGE | `d138435e3` — un seul lecteur `zahlVon` : un champ vide n entre plus dans la ponderation comme un zero. | `S122-4.test.js` |
| S122-6 | CORRIGE | `d138435e3` — le meme `zahlVon` decide aussi `ungueltig` : plus deux verdicts pour une saisie. | `S122-4.test.js` |
| S122-8 | CORRIGE | `d138435e3` — porte `laeuft` fermee avant la premiere attente, rouverte dans le `finally` ; deux clics ne font plus deux ecritures (et deux lignes de Verlauf). | `S122-8.test.js` |
| S123-1 | CORRIGE | `d138435e3` — `kmVon` lit « 1.234 » comme mille deux cent trente-quatre et refuse l ambigu ; `parseFloat` en faisait 1,234 km. | `S123-1.test.js` |
| S123-3 | CORRIGE | `2ca328f93` — le sauvetage d ecriture du `catch` de `GeoLauf` est garde : son echec n efface plus le motif d origine. | `S123-3.test.js` |
| S124-1 | CORRIGE | `d138435e3` — « Sonstiges » ouvre le champ sans ecrire : il effacait le nom du client, et avec lui la Vorlage deduite. | `S124-1.test.js` |
| S124-2 | CORRIGE | `d138435e3` — la bulle d un bouton bloque nomme le mois clos quand c est lui ; aucun texte neuf. | `S124-1.test.js` |
| S124-4 | CORRIGE | `d138435e3` — le selecteur de statut se souvient de la CLE de la ligne (celle de son ecriture), plus de son rang ; une cle qui a quitte la liste vaut « ferme ». Deduit au rendu, sans effet. | `S124-4.test.js` |
| S124-6 | CORRIGE | `d138435e3` — le refus de l hote sur la lettre du Nachweis arrive dans le champ d erreur, plus dans la console. | `S124-4.test.js` |
| S124-7 | CORRIGE | `d138435e3` — un article, un champ de Meldung (regroupement, quantites planifiees additionnees) : deux lignes du meme article montraient deux champs pour une seule valeur. Rangement par ligne : a router (`src/lib/nachweis.js`). | `S124-7.test.js` |
| S125-4 | CORRIGE | `d138435e3` — sans filtre sur un Kasten, la pastille NOMME le Kasten de l entree au lieu d affirmer « diesen Kasten ». Textes neufs signales ci-dessus. | `S125-4.test.js` |
| S125-7 | CORRIGE | `d138435e3` — le semis ecrit sur la derniere valeur RENDUE (ref + effet), plus sur les props capturees au clic, dix `await` plus tot. Porte fonctionnelle : a router (`App.jsx`). | `S125-7.test.js` |
| S125-8 | CORRIGE | `d138435e3` — `aendern` rend son verdict et les trois formulaires ne se vident que sur un succes : un refus prenait la saisie qu il refusait. | `S125-8.test.js` |
| S126-2 | CORRIGE | `d138435e3` — `dayDateVon` construit un lundi ISO depuis ses morceaux : `new Date("2026-08-17")` est minuit UTC alors que `setDate` travaille en local, et toute la semaine glissait d un cran hors de Berlin. | `S126-2.test.js` |
| S126-4 | CORRIGE | `d138435e3` — `!!iso && tag >= iso` : un `heute` illisible faisait de tout le passe des « jours a venir » (`tag >= ""` est toujours vrai). | `S126-4.test.js` |
| S127-6 | CORRIGE | `d138435e3` — le texte du cockpit ecrit `10.08.2026` comme son commentaire le promet ; le champ `seit` reste ISO. Banc existant corrige (ci-dessus). | `S127-6.test.js` |
| S128-7 | CORRIGE | `d138435e3` — `sperrText` lit un jour seul a midi local : minuit UTC faisait nommer la veille au motif de refus hors de Berlin. | `S128-7.test.js` |
| S128-8 | CORRIGE | `d138435e3` — meme ligne, meme cause que S128-7 : la correction ferme les deux, et le banc mesure les deux. | `S128-7.test.js` |
| S129-7 | CORRIGE | `d138435e3` — `aktion()` n accepte qu un entier (ou son ecriture) : `+null`, `+""` et `+true` visaient la cellule 0/0 — ou 0/0/1 — bien reelle. | `S129-7.test.js` |
| S130-3 | CORRIGE | `51389d85a` — `ENTZUG_GRUND.gemeldet` dit la colonne qui a change, et un motif neutre sert de repli ; « Abgerechnet als geändert » s affichait pour un `wegen` vide. | `S130-3.test.js` |
| S130-5 | CORRIGE | `51389d85a` — le journal compte les paires VRAIMENT changees (`filter`), plus la taille de la liste. | `S130-5.test.js` |
| S130-7 | CORRIGE | `51389d85a` — la purge du semis compare des SEGMENTS de cle entiers, plus un prefixe de 24 caracteres : un vrai salarie a la meme adresse perdait ses distances. | `S130-7.test.js` |
| S130-8 | CORRIGE | `51389d85a` — la branche `firma` refuse une Fremdfirma sur une mesure `josan`, comme sa doc le promettait. Texte neuf signale ci-dessus. | `S130-8.test.js` |
| S182-4 | CORRIGE | `bc564928a` — meme correction que S183-4 : `PhaseCSchirme` formate ses jours avec `berlinTag` (Europe/Berlin nomme explicitement), plus `getFullYear/getDate` dans le fuseau de l appareil. | `S183-4.test.js` |

## Commandes de verification

```
TZ=Europe/Berlin npx vitest run src/__tests__/bugs947/l10 --maxWorkers=1
TZ=Europe/Berlin npx vitest run src/modules/einsatzsteuerung src/modules/durchfuehrung --maxWorkers=1
TZ=Europe/Berlin npx vitest run src/modules/abwesenheit src/modules/abschluss src/modules/phasec src/__tests__ --maxWorkers=1
npx eslint src/modules/einsatzsteuerung src/modules/durchfuehrung src/modules/abwesenheit src/modules/abschluss src/modules/phasec src/__tests__/bugs947
```

Le lint global du depot n est PAS a zero avant toute modification (23 problemes preexistants,
hors de mes dossiers) : il appartient a la coordination.

## Train 2 — le banc `agenten-widerlegt-r08` (16.10.2026)

**Verdict : TEMOIN A RETOURNER, pas regression.** Sept rouges a la fusion
(`0531d6c8f`), diagnostiques a l arrivee comme « sa refonte a renomme/retire
`kopierRef` ». **Mesure : aucun des trois noms en cause n est a moi, et mon lot
n en a renomme ni retire aucun.** `kopierRef` et `setHinweise` sont des membres
de la fermeture de `PlanEdit` (`src/legacy/App.jsx:1379` et `:6937`), et la
garde `kopierRef` est exigee mot pour mot par le banc d un autre lot
(`src/__tests__/bugs947/l01/lot10-les-cinq-derniers.test.js:22`). Ce banc-ci
n importe pas `copyWeek` ni `dupB` : il EXTRAIT leur source et l EXECUTE avec
les vraies dependances, et son entete porte deja cinq precedents dates du meme
geste (28.09, 08.10, 03.09, 04.09 x2).

| banc joue | arbre | resultat |
|---|---|---|
| AVANT | ma branche `328a86975` (App.jsx sans les trois noms) | 15 verts |
| AVANT | `0531d6c8f`, banc identique | **7 rouges / 8 verts** |
| APRES | `0531d6c8f` + ce correctif | **16 verts** |
| APRES | ma branche | 15 verts + 1 saute |

Les sept rouges ne venaient pas d une seule cause, contrairement au diagnostic :
**6** levaient `ReferenceError: kopierRef is not defined` dans `copyWeek` ; **le
septieme** tombait sur une AssertionError a propos du LN du Kasten voisin (F1),
dont la cause reelle etait `ReferenceError: wi is not defined` levee **dans l
IIFE du reindex que `dupB` n attend pas** et avalee par son `catch` : le banc ne
voyait pas une erreur mais un resultat faux, trois etages plus loin que la cause.

**Un troisieme nom ne criait nulle part.** `setHinweise` est appele sur la MEME
ligne que `setLnState` (`App.jsx:8600`), apres les ecritures que F1 mesure : sa
reference levait, le `catch` l avalait, et le banc restait **vert** alors que
les deux derniers syncs du reindex ne se faisaient pas. Mesure a la sonde :
**7 appels** une fois le nom injecte, donc la ligne est bien atteinte. D ou la
garde ajoutee au cas F1 — le reindex ne doit avoir pose **aucun** toast d
erreur ; sans `setHinweise` injecte, cette seule ligne passe le cas au rouge.

**Ce que la forme neuve garde**, mesure et non suppose : `kopierRef` est une
garde, et elle tient ce que le cas A6 ne tient pas. A6 compte des semaines
apres deux CLICS ; la garde repond a l updateur **rejoue**, que React appelle
deux fois avec le meme etat alors que les effets de bord de `copyWeek`
(`persistAll`, `setWi`, `toast`) vivent DANS l updateur. Le cas ajoute imite
cette invocation double et exige UNE seule ecriture persistee et UNE seule
annonce. Il ne se joue que la ou la garde est ecrite (`it.skipIf`) : l exiger
sur un arbre qui ne la porte pas serait mesurer le code d un autre lot et
rougir pour un manque qui n est pas un defaut (la lecon `S125-7`, appliquee a
l avance). **Aucune assertion retiree ni affaiblie ; le banc en gagne deux.**

### Hors perimetre, route a L01 et a la coordination

Le `catch` de l IIFE du reindex (`App.jsx:8602`) transforme n importe quel nom
libre manquant en `console.warn` + `toast`, **jamais en echec**. En production
les deux noms sont de vrais props de `PlanEdit`, donc rien ne manque ; mais la
forme fait qu une panne de renumerotation se tairait. Je n ai pas touche
`App.jsx`. `wi` reste injecte a `0` : ce banc n a qu une semaine, et
`nachDuplikationReindexieren` ne lit que `weekTag`, `speicher` et `bi`
(`baustelleCascade.js:354-359`) — il ignore ce champ, mais la reference doit
exister pour que la source s evalue.

## Train 2 — le banc `messung-k1730` (16.10.2026) · correctif de L12, pose par L10

**Verdict : TEMOIN A RETOURNER. Le banc gardait la mauvaise fonction, et il est
devenu rouge en disant la verite.** Le diagnostic et le remplacement sont de
**L12**, credites a lui dans le banc ; `src/modules/durchfuehrung/__tests__/`
est mon perimetre, et il a refuse d y toucher sans le lot — « modifier le banc
d un autre lot sans son lot, c est exactement ce que la regle de perimetre
empeche ».

**Je ne me suis pas fie a son 3/3 : j ai verifie chaque premisse.**

| premisse de L12 | ma mesure |
|---|---|
| `ttFor` faisait une recherche EXACTE sur la base | **confirme** : `i18n.js:2831-2832`, `return (d&&d[String(str)]!=null)?d[String(str)]:str;` |
| unifie sur `ausWoerterbuch` a l integration | **confirme** : `i18n.js:3046-3047`, et c est **S010-6**, le correctif delibere d un autre lot pour un vrai defaut (`ttFor` est ce qui ecrit dans la langue de QUELQU UN D AUTRE) |
| `« Grund (Meldung) »` absente du catalogue des deux cotes | **confirme** : zero dans `i18n.js` et `i18n.auto.js`, sur ma branche comme a l integration |
| **`tt` rendait DEJA `Base (Meldung)` sur la base** | **confirme par execution** : `tt("Grund (Meldung)")` = `"Base (Meldung)"` tandis que `ttFor("fr", …)` rendait la clef intacte |
| le catalogue porte bien la clef desambiguisee | **confirme** : `fr` a `Grund` (la collision que K-1730 nomme) et `Grund:` (sa traduction), et **pas** `Grund (Meldung)` |

**Donc la clause etait verte sur une fausse assurance** : elle mesurait `ttFor`
la ou l ecran passe par `tt`. `ttFor` n est **pas** reverti — ce serait
restaurer cette fausse assurance (consigne de L12, suivie).

| banc joue | arbre | resultat |
|---|---|---|
| AVANT | ma branche | 3 verts |
| AVANT | `0531d6c8f` | **1 rouge / 2 verts** — `expected 'Base (Meldung)' to be 'Grund (Meldung)'` |
| APRES | `0531d6c8f` | **3 verts** |
| APRES | ma branche | 3 verts |

**Et la nouvelle assertion porte quelque chose** : verifiee en la cassant, comme
L12 l avait fait — en posant `"Grund (Meldung)"` au catalogue `fr`, la clause
rougit (`expected true to be false`) ; catalogue rendu intact ensuite, `git
status` propre. Les deux autres clauses ne bougent pas : `« Grund » → Base` (la
collision que ce banc existe pour nommer) et `« Grund: »` qui porte sa
traduction. **Le vrai sujet du banc est intact.**
