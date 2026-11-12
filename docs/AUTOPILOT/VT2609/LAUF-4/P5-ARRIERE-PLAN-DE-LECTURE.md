# Porte 3, moitié arrière : le plan de lecture des cinq dernières

Les onze autres lignes de la moitié arrière (25 à 41) sont tranchées dans
`P5-A-OUVRIR.json`, champ `ouverture.beweis`, branche `lauf4-p5-arriere`.
Les cinq ci-dessous ont une ouverture JUSTE : il ne leur manque que la lecture
à l'écran. Ce plan est écrit pour être joué tel quel, par qui tient l'écran.

Les numéros de ligne cités appartiennent à **v2-socle 3b96d032b**. Toute fonte
qui touche `src/` les périme, il faut alors les relire avant de jouer.

## Le sol

Monde `?dev=dispo` sur un Vite servant un arbre propre de v2-socle, profil
master, données de démo. **Pas** la copie figée du port 4609 : c'est un build
de production, où `harnischKonto` est fermé par `import.meta.env.DEV`, donc
`?dev=dispo` y est mort, et elle demanderait les comptes du parc.

Trois précautions déjà payées ailleurs : le premier chargement dit « Wird
geladen » et ne prouve rien, le chargement se paie avant la montre, et une
ancre se lit par son ancre, jamais par son libellé.

## Deux pièges mesurés le 13.10 en montant ce sol

**① `?dev=dispo` n'ouvre PAS l'app en master : il ouvre un choix de profil.**
Mesuré sur `localhost:5199/?dev=dispo` : la page dit « JOSAN COCKPIT / Profil
wählen / WÄHLE DEIN PROFIL, UM FORTZUFAHREN », 135 éléments et **zéro ancre**.
Il faut donc d'abord choisir un profil (Administrator pour master) avant toute
lecture. Qui l'ignore lira zéro ancre et croira à un écran mort.

**② Le volet ne lance pas le serveur dans l'arbre de la session.**
`preview_start` par NOM lit le `launch.json` du checkout principal et lance
Vite depuis cette racine : le serveur a servi l'`App.jsx` de le propriétaire, pas le
mien. Vérifié par marqueur : `kastenFortsetzen`, `WOCHENPLAN_DICHTE_KEY`,
`uebersetzungenLaden` et `zeilenOrdnen` étaient à zéro occurrence dans ce qui
était servi sur 5173, et à 2 ou 3 sur 5199. Les deux arbres divergent fort :
1 628 911 octets contre 1 477 670, le principal tenant une version bien plus
ancienne, sans doute celle de production pour les correctifs urgents.
**Mesurer là aurait prouvé les ancres d'une autre version de l'app.**
Il faut donc lancer Vite DANS son propre arbre (`node
node_modules/vite/bin/vite.js --port 5199 --strictPort`) puis ouvrir le volet
par URL, et vérifier par marqueur AVANT de mesurer. Premier chargement : 110 s.

## Le critère

Celui que la porte 3 s'est elle même resserré : il ne suffit pas que le DOM
grandisse, il faut qu'**une ancre portant le nom du panneau apparaisse**. Deux
ancres différentes de la coque avaient donné le même delta, et mesuraient donc
la même chose deux fois.

## Les cinq

### 25. datencenter-nachweis-paket

Ouverture **sans aucun pas**. Le panneau est monté sans condition à
`DatencenterView.jsx:704`, dans un `<div data-anker="datencenter.nachweis-paket-tor">`,
hors des blocs `blick` (411 à 416), et le composant n'a aucun retour précoce.

1. Aller au Datencenter par le menu.
2. Lire `datencenter.nachweis-paket-tor`, puis `datencenter.nachweis-paket`
   (`DatencenterNachweisPaket.jsx:62`).
3. Lire aussi les trois d'appoint : `datencenter.nachweis-paket.kasten`, `.von`, `.bis`.

Prouvé si les deux premières sont là **à l'arrivée, sans clic**. C'est le cas
qui demande le verdict « ouverte à l'arrivée ».

### 27. datencenter-zu-klaeren

La navigation **est** l'ouverture. `datencenter.blick.situationen` est un
onglet de regard (`DatencenterView.jsx:407`), et son contenu est monté en 412
sous `blick === "situationen"`.

1. Aller au Datencenter.
2. Lire la barre `datencenter.blicke` (`:400`).
3. Jouer `datencenter.blick.situationen`. L'adresse passe à
   `/datencenter/dc-situationen` : **c'est normal, ce n'est pas un échec**.
4. Lire, à l'arrivée, le contenu du regard situationen.

### 29. datencenter-fiche

Même famille. `datencenter.fiche.oeffnen` est un bouton de la liste des pièces
(`DatencenterView.jsx:617`), dans le regard dokumente.

1. Aller au Datencenter, regard dokumente (c'est le regard par défaut).
2. Jouer `datencenter.fiche.oeffnen` sur une pièce. L'adresse passe à
   `/datencenter/dc-dok-<id>` : normal.
3. Lire `datencenter.fiche`, puis `datencenter.fiche.herkunft` et
   `datencenter.fiche.versionen`.

### 30. nk-register

Vue du menu. `abweichungen.tor` n'existe qu'une fois `view==="abweichungen"`
posé (`App.jsx:5976`) : elle est le marqueur d'arrivée, pas une cible de clic.

1. Ouvrir le menu, entrée du registre des écarts (groupe QUALITAET).
2. Lire `abweichungen.tor` à l'arrivée.
3. Lire les ancres propres du panneau : `nk.schirm` (`NkRegister.jsx:189`),
   `nk.kopf` (`:190`), `nk.filter` (`:198`).

Prouvé par `nk.schirm`, pas par `abweichungen.tor` seule : le wrapper ne porte
pas le nom du panneau.

### 41. assistent-befehl

L'ordre **naît d'une phrase**, il ne s'ouvre pas par un clic.
`AssistentFrage.jsx:399` appelle `auftragAusSatz(q, ...)` sur ce qui est tapé ;
si un verbe est reconnu, l'entrée du fil reçoit `.befehl` (`:402`) et
`AuftragKarte` est montée (`:698`), qui porte `assistent.befehl`
(`AuftragKarte.jsx:52`).

1. Aller à l'assistant par le menu, lire `assistent.tor` (`App.jsx:5934`).
2. Taper une phrase dont le verbe est au catalogue
   (`src/lib/assistent/auftragKatalog.js`) : par exemple « Erinnere mich morgen
   an die Kontrolle » (verbe `erinnere`), « Prüfe den Monat » (`pruefe`) ou
   « Bereite die Leistungsnachweise vor » (`bereite_vor`).
3. Lire `assistent.befehl` sur la carte arrivée dans le fil.

Un ordre INCOMPLET suffit à prouver l'ancre : il rend une carte portant
`assistent.befehl.fehlt`, et `assistent.befehl` est là quand même. Donc **ne
pas** jouer le bouton `assistent.befehl.ja` : il exécuterait l'ordre, et la
preuve d'une ancre n'a pas à écrire dans le monde.

## Pourquoi ce plan n'a pas été joué ici

La machine était à 0,01 Go libres sur 7,21, dont 1,5 Go pris par vingt quatre
processus Claude. Un Vite et un Chromium par dessus auraient fait ramer les
bancs en cours et rendu de faux rouges. Deux routes possibles : fermer des
fenêtres, ce qui est à le propriétaire, ou jouer ces cinq lectures dans le cloud
« Josan LAUF 4 Écran », ce qui est à la coordination.

---

# LA DOCTRINE D'ÉCRAN, consolidée le 13.10.2026

Écrite et tenue par la coordination adjointe, sur la tête cfb3b3788. Elle
existe pour une raison mesurée : onze règles d'écran circulaient par messages
entre une trentaine de fenêtres, et un brief qui recopie onze règles en oublie
une. Les briefs CITENT cette section, ils ne la recopient pas.

Aucune de ces règles n'est un principe : toutes sont nées d'un faux vert ou
d'un faux rouge qu'une fenêtre a payé.

## À LIRE AVANT TOUT LE RESTE

Cette nuit, chaque fois qu'un chiffre divergeait entre deux fenêtres, nous avons
cherché laquelle des deux s'était trompée. SIX FOIS SUR DIX, LA RÉPONSE ÉTAIT
« AUCUNE ». Un arbre non nommé, un périmètre non dit, une méthode non écrite,
une définition absente : deux mesures justes et un désaccord réel.

**ET UNE RÈGLE SUR LA FAÇON D'ÉCRIRE LES AUTRES**, qui est la seule de ce genre
et qui a sa place ici : UNE RÈGLE SE SOUMET À CELUI QUI DEVRA LA SUIVRE AVANT
D'ÊTRE GRAVÉE. Mesuré trois fois en une heure : le motif de la forme, le crible
qui rate et la distinction du gardien ont tous les trois été corrigés par la
fenêtre qui APPLIQUAIT la règle, jamais par celles qui l'avaient écrite. Ce n'est
pas une remarque de politesse, c'est une mécanique : la fenêtre qui applique est
la SEULE à mesurer le coût d'une règle, et le coût fait partie de la règle. Un
dossier qui ne dit pas comment il a été corrigé invite le lecteur suivant à
refaire le même ordre, écrire, graver, puis découvrir.

Les quinze sections qui suivent se lisent donc comme une liste de CAUSES et non
comme une liste de FAUTES. Chaque règle existe parce qu'il manquait quelque
chose à un énoncé, presque jamais parce que quelqu'un avait mal mesuré. C'est la
différence entre un dossier qui sert et un dossier qui accuse, et c'est aussi
pourquoi les règles sont écrites avec ce qu'elles ont coûté plutôt qu'avec qui
l'a payé.

## A. Prouver QUEL arbre répond : trois barres

Le contrôle par marqueur de la section « Deux pièges » ci dessus reste JUSTE
pour le sol qu'il décrit, une source ou un Vite non minifié. Il ne se porte
PAS sur un paquet construit. Mesuré deux fois, par deux chemins : sur la copie
figée du J0, un dist de worktree et un dist du checkout principal, les quatre
marqueurs lisent 0, 0, 1, 0 ; et sur trois builds faits à trois jours
différents, 0, 0, 0, 0 dans les trois. Le minificateur mâche les noms
d'identifiants. Un contrôle qui rend zéro partout ne condamne personne, il
absout n'importe quoi.

**① SOURCE ou Vite de développement, non minifié** : marqueur avec son COMPTE,
servi contre source. Inchangé.

**② DIST CONSTRUIT, preuve d'IDENTITÉ** : le nom du morceau d'entrée
`index-<empreinte>.js`, relevé sur ce qui est servi et comparé au
`dist/assets/` de l'arbre, PLUS le commit dont sort ce build, ou bien un build
fait DANS la passe. Sans l'un des deux, la livraison est non vérifiable : elle
prouverait la cohérence d'un paquet avec lui même, ce qui n'est pas la question
posée. Un dist de trois jours posé dans l'arbre concorde parfaitement avec lui
même, et la copie figée du J0 est exactement ce cas, 6 marqueurs sur 7 parce
qu'elle est bâtie du 11.10. Le dépôt portait déjà cette règle ailleurs :
`scripts/v10/lauf4/harmonie/juge-les-muets.mjs` lignes 12 et 13, « l'ancre du
jugement est le commit buildé, et elle est écrite dans chaque verdict : un
build sans son commit ne prouve rien », et sa ligne 46 rend `--commit <sha>`
obligatoire, sortie 2 sinon.

**③ DIST CONSTRUIT, preuve de LIGNÉE** : les littéraux, `josan:wochenplan:dichte`
et compagnie, qui survivent à la minification. Trois conditions, et elles sont
strictes. Il faut un arbre de RÉFÉRENCE utilisable : sans référence, la
soustraction rend tous les littéraux que le paquet servi porte forcément, et le
test passe par absence de référence et non par concordance ; il n'y a alors PAS
de preuve par littéraux, pas même de lignée. Il faut NOMMER le morceau
fouillé : un littéral absent du morceau d'entrée n'est pas un littéral absent,
le dist porte 245 fichiers js et deux littéraux sur trois testés vivent hors de
l'entrée, `josan:assistent:stimme` dans `stimme-*.js` et
`kamera_verweigert_android` dans `MaterialScan-*.js`. Et il faut écrire dans la
note « preuve de lignée, pas d'identité », deux branches nées du même socle
portant les mêmes littéraux. Si `zero_fiable` est faux, le zéro n'est pas une
absence mais un INCONNU, et le verdict est « non vérifiable », jamais
« divergent ».

## B. Les commandes

```
node scripts/v10/lauf4/harmonie/paquet-servi.mjs --base http://<hote:port>
     [--reference <arbre>] [--attendu-entree index-XXXX.js]
```

Sortie JSON sur stdout, 0 si ça passe, 1 si ça refuse. Champs utiles : `ok`,
`entree_servie`, `identite_ok` (vrai, faux, ou nul si aucune entrée attendue
n'a été donnée), `marqueurs_utilisables` et `marqueurs_pourquoi` où se lit un
refus de référence, `zero_fiable`, `fouille.morceaux`, `verdict`, `releve_le`.
Pour un paquet sur le DISQUE : `datier-le-paquet.mjs --paquet <dist>
[--reference <arbre>]`, qui importe `marqueursCalcules` du premier pour qu'il
n'y ait pas deux implémentations du même calcul.

CE QUI MARCHE, éprouvé sur les deux sols avec un dist construit exprès, rapport
`RAPPORTS/P3-GARDE-DE-PROVENANCE.md` : la barre ② tient, une entrée concordante
donne `identite_ok: true` et une entrée inventée donne « ENTREE DISCORDANTE, ce
n'est pas le paquet annoncé » avec sortie 1 ; et la barre ③ tient sur un dist,
la fouille transitive couvrant le piège du littéral hors de l'entrée, 187
morceaux lus et graphe parcouru jusqu'au bout.

LA GARDE EST AU SOCLE DEPUIS LE TRAIN 9, b0dacaaae : la branche de l'outil y a
été fondue ENTIÈRE, fichier de 422 lignes contre 302 avant. Vérifié par moi à
cette tête : la garde du chemin nul est là, le code de sortie compte les cas
joués, `lusVraiment` est là en quatre endroits, et l'entrée concordante suffit.
TROIS trous sur quatre sont donc fermés pour tout le monde, et non plus
seulement sur une branche.

LE QUATRIÈME RESTE OUVERT AU SOCLE : les deux chemins absolus `C:/Users/wilfr/`
y sont encore, comptés à cette tête. L'autocontrôle ne peut donc toujours pas
JOUER ses onze cas sur une autre machine. Mais son DANGER est éteint par le code
de sortie : il échoue bruyamment au lieu de rendre le vert du succès. Un trou
dont la conséquence est neutralisée n'est pas un trou fermé, et les deux ne se
disent pas de la même façon. Ce qui reste à faire est de rendre ces deux chemins
relatifs à la racine du dépôt.

CE QUI AVAIT ÉTÉ FERMÉ ET OÙ, pour mémoire, parce que la dispute d'arbres
qu'elle a provoquée est la meilleure illustration de la règle ci dessus :
`if (!chemin) return;` l. 155 ferme le plantage ;
`const lusVraiment = lus.filter((x) => x.octets > 0).length;` l. 226 ferme le
faux zéro ; `const ok = identite.ok === true || (calc.utilisable &&
vus.length > 0 && identite.ok !== false);` l. 259 ferme le faux rouge, une
entrée concordante SUFFISANT désormais, puisque la barre haute n'avait pas à
être conditionnée par la basse, étant la plus forte des deux. Et
`return (fautes || joues < cas.length) ? 1 : 0;` l. 411 fait ÉCHOUER
l'autocontrôle quand un cas est sauté, ce qui est la correction de fond et non
de l'affichage.

CE QUI RESTE OUVERT, et il faut le dire précisément. Les deux chemins absolus
`C:/Users/wilfr/...` sont encore là, sur cette branche comme au socle : sur une
autre machine l'autocontrôle ne peut toujours pas JOUER ses onze cas. Mais son
DANGER est éteint par la correction du code de sortie : il échoue bruyamment au
lieu de passer en silence. Un trou dont la conséquence est neutralisée n'est pas
un trou fermé, et les deux ne se disent pas de la même façon.

LE TRAVAIL EST FAIT ET IL EST EN RADE : trois trous sur quatre se ferment d'un
coup par une FONTE, sans que personne n'écrive une ligne. C'est une pose à
demander, pas un correctif à écrire. Et la règle qui va avec, jumelle de celle
ci dessus : avant de proposer un correctif, chercher s'il existe déjà sur une
autre branche. Un balayage de toutes les branches coûte dix secondes, et deux
fenêtres ont failli écrire deux fois le même correctif dans le même fichier
faute de l'avoir fait.

UN ÉNONCÉ DE DÉFAUT PORTE SON ARBRE, sans quoi il fabrique une dispute. Les
deux premiers ont été annoncés levés, et ils le sont : sur la BRANCHE de l'outil
(2bfcb709b), où une troisième fenêtre les a éprouvés. Ils ne le sont pas au
SOCLE, où ils sont mesurés ci dessous. Les deux mesures étaient justes, c'est
l'énoncé qui ne nommait pas son arbre. Et la branche qui répare ces deux là en
a ouvert deux autres, les ③ et ④, trouvés en l'éprouvant : elle doit donc entrer
dans un train avec les QUATRE correctifs, pas avec deux. C'est la mesure qui
tranche, pas l'annonce, et l'annonce ne vaut que si elle dit où elle a mesuré.

① IL PLANTE SUR UN VITE DE DÉVELOPPEMENT, qui est le sol NOMINAL de la barre ①.
Ligne 133, `chemin.startsWith("http")` sans garde, et aucun `if (!chemin)` dans
le fichier. L'index d'un dev server ne porte pas de balise vers `/assets/*.js`
mais vers la source, donc aucun nom n'est relevé, `entree` vaut null par le
`|| null` de sa recherche, et le premier `lire(null)` jette un TypeError. Une
sortie 1 par plantage et non par refus. Un outil de la barre ③ qui meurt sur le
sol de la barre ① est à réparer en premier.

② SON AUTOCONTRÔLE NE TIENT QU'AUX CHEMINS ABSOLUS D'UNE SEULE MACHINE, et il
sort VERT en ne jouant AUCUN cas dès qu'ils manquent. Lignes 40 et 253,
`C:/Users/wilfr/josan-app` et `C:/Users/wilfr/JosanV10/lauf4-dist-B5qs7fIN` ;
ligne 275, un cas absent est sauté par `continue` sans incrémenter les fautes ;
ligne 291, `return fautes ? 1 : 0`, sans aucun compte des cas joués. Et le pire
n'est pas la phrase imprimée mais le CODE DE SORTIE : avec zéro cas joué,
`fautes` vaut 0, donc l'outil rend 0, celui du succès. La garde ne distingue pas
« tout tient » de « je n'ai rien joué ». Une phrase à l'écran, quelqu'un peut la
lire ; un code de sortie, personne ne le relit, et c'est pourtant lui que lisent
les scripts, les chaînes et les gardes. Une garde et son verdict doivent compter
la même chose. Dire « vert à vide »
serait contestable : les deux chemins existent sur la machine de le propriétaire
aujourd'hui, donc son vert y est réel. Le danger est ailleurs et il est certain,
sur toute autre machine, dans tout worktree neuf, et sur celle là même dès que
ce dist jetable sera effacé.

③ UN FAUX ZÉRO sur un Vite de développement : zéro morceau lu, 0 Ko, 0
marqueur, et pourtant `zero_fiable: true` avec la fouille annoncée allée au
bout, donc le verdict affirme qu'une mesure faite là ne prouve rien de cet
arbre, alors que c'est le même arbre frais dont le dist passe à 4 marqueurs sur
4. Un sol qui n'est pas celui du test et un arbre périmé ne doivent pas rendre
le même verdict.

④ UN FAUX ROUGE sur la barre HAUTE, celle que nous avons désignée comme la
seule à prouver quelque chose dans le cloud :
`const ok = calc.utilisable && vus.length > 0 && identite.ok !== false;`. Sans
arbre de référence, `calc.utilisable` est faux, donc la garde refuse MÊME quand
`identite_ok` vaut `true`, preuve d'identité à l'appui. Employée telle quelle
dans un script, elle bloque toute mesure cloud sur un paquet correctement
identifié.

TANT QUE CES QUATRE LÀ NE SONT PAS RÉPARÉS : ne pas prendre la sortie de
l'outil pour un verdict sur un Vite de développement, lire `identite_ok` plutôt
que `ok` quand on n'a pas d'arbre de référence, et ne jamais citer
`--selbsttest` comme preuve que la garde regarde sans dire combien de cas il a
joués.

Ces quatre défauts ont tous été trouvés par une fenêtre qui a ÉPROUVÉ l'outil
au lieu de l'appliquer, et aucun ne se voyait à la lecture.

## C. Ce qu'on ne clique pas, et pourquoi la liste de verbes ne suffit pas

On ne paie JAMAIS une preuve d'ancre par une écriture réelle dans le monde. Une
livraison qui montre un bouton d'exécution cliqué pour établir une ancre est
divergente, et non assortie d'une réserve.

Garde par NOM, dix huit verbes refusés au clic : `ja`, `nein`, `ausfuehren`,
`senden`, `speichern`, `anlegen`, `loeschen`, `bestaetigen`, `abrechnen`,
`melden`, `freigeben`, `buchen`, `absenden`, `starten`, `uebertragen`,
`zuordnen`, `erfassen`, `abschliessen`.

Cette garde par nom ne suffit pas, il faut une garde par COMPORTEMENT. Dans
`AufgabePanel`, `const offenbar = !!b.braucht;` puis
`if (offenbar) { setOffen(...); return; }` : quand `braucht` est nul on tombe
droit dans `onBefehl(b, "")`, sans champ ni confirmation.
`aufgabe-panel-starten` et `aufgabe-panel-pruefen` portent `braucht: null`
dans `src/modules/todo/aufgabe.js`, quand les quatre autres commandes de la
même rangée ouvrent un champ. Six boutons d'apparence identique, deux qui
écrivent au clic, et leurs noms ne préviennent pas.

Quand une ancre doit être prouvée et que son bouton d'exécution est à portée,
la voie sûre est un ordre VOLONTAIREMENT INCOMPLET : `verfuegbarkeit-fragen`
exige une personne, `src/lib/assistent/auftragKatalog.js:141-143`, il rend
`assistent.befehl.fehlt` et aucun bouton d'exécution.

## D. Les six ancres-panneaux

Une ancre qui n'est ni bouton, ni lien, ni champ est le PANNEAU et non le
geste : sa seule présence vaut constat, on ne la clique pas. Six ancres ont ce
motif, toutes dans la coquille et au même code à la virgule :
`plan.import-vorschau` (`App.jsx:3185`), `plan.schicht-detail`,
`kette.fenster`, `wochenplan.soll-bogen`, `wochenplan.schichten-bogen`,
`wochenplan.duplizieren-bogen`. Leur `onClick` FERME quand on touche le fond,
donc les cliquer referme le panneau qu'on voulait ouvrir et on conclut « rien
ne s'est ouvert ».

LA RÈGLE DE FERMETURE, ET SA FORME APPLICABLE. Pour la fiche du Datencenter, le
fond `modal-bg` intercepte tous les clics et le menu devient inatteignable : on
referme par son « × », `setAnsicht(null)`, `DatencenterView.jsx:740`, un pur
fermer qui n'écrit rien, et jamais par le fond, parce que sur certains modals le
fond ferme et sur d'autres non. Vérifier que le voile est parti, ne pas le
supposer.

Pour les SIX ci dessus, cette règle est inapplicable et il ne faut pas lui en
substituer une autre : elles n'ont ni croix `.m-x` ni Échap, et un « × » qu'on
n'a pas ne se remplace pas par un fond qu'on a interdit. Donc on ne cherche pas
à les refermer DU TOUT. Leur présence vaut constat, et on quitte l'écran par le
menu. « Jamais par le fond, toujours par le × » reste le défaut aveugle pour
tous les autres panneaux.

## E. Ouvrir un écran n'est pas un geste neutre

`KontrolleVorbereiten` appelle sa porte d'écriture dans un `useEffect`, AU
MONTAGE : ouvrir l'écran écrit, sans qu'on clique quoi que ce soit. Aucun
interdit de clic ne protège de cela. La seule garde qui tienne est
`vorbereitung.refus`, qui rend `kein_tag` si aucun jour n'est visé : il ne faut
donc jamais l'ouvrir depuis une Schicht, qui passe un `tag`, sur une AKTE
portant déjà un Kontrollbogen. Le recensement des autres écrans de cette
famille est en cours ; jusqu'à son retour, tenir pour acquis qu'ouvrir un écran
peut écrire.

## F. Hygiène de mesure

**LES QUATRE VERDICTS D'UNE ANCRE, et les deux derniers sont ceux qu'on oublie.**
ABSENTE : hors du DOM alors que la source la veut, et c'est un défaut.
COUVERTE : dans le DOM, mais les clics interceptés par un voile. PAS ENCORE
NÉE : la condition de montage n'est pas remplie, et ce n'est PAS un défaut,
c'est la moitié utile de la preuve, parce qu'elle montre que l'ancre naît du
GESTE au lieu de dormir dans la page. Le mécanisme qui permet de ne pas
confondre voile et absence mérite d'être dit : une lecture compte la PRÉSENCE
dans le DOM et non la visibilité, donc un voile ne fait jamais lire « absente »
une ancre présente, il n'empêche que les clics. Une séance meurt sur un clic
bloqué, pas sur un compte nul.

**PRÉSENTE MAIS MASQUÉE**, le quatrième état, et il ne se range ni sous ABSENTE
ni sous COUVERTE. Vérifié par moi dans le code : la densité du Wochenplan
(`uebersicht`, `normal`, `detail`, défaut `detail`) ne conditionne AUCUN rendu.
Le mot vit à 23 LIGNES de `src/` hors TOUS les répertoires de bancs, soit 43
OCCURRENCES puisque `styles.js` en porte plusieurs par ligne : App.jsx 6,
`geraete-schluessel.js` 1, `sammler.js` 2, `styles.js` 14. Le chiffre est donné
avec sa méthode parce qu'il en dépend entièrement : un premier relevé en avait
compté 19, en n'excluant que `src/__tests__/` et en laissant passer deux fichiers
de banc sous `src/lib/__tests__/`. Ni 19, ni 23, ni 43 ne sont faux, et aucun
n'est vrai sans sa méthode. UN CHIFFRE SE DONNE AVEC SON COMPTE ET SON
PÉRIMÈTRE, sinon deux mesures justes se disputent pour rien.

Une seule de ces occurrences est en JSX, `App.jsx:6701`, et elle ne décide
qu'une classe,
`className={"wm wm-dichte-"+dichte}`. Ce qu'elle cache, elle le cache en CSS :
`styles.js:14905` porte `display:none` sur `.wm-dichte-uebersicht .wm-crew`,
`.wm-dichte-uebersicht .wm-mat`, `.wm-dichte-uebersicht .wm-luecken>span` et
`.wm-dichte-normal .wm-mat`.

Première conséquence, rassurante : une ancre ne peut JAMAIS quitter le DOM à
cause de la densité, donc un relevé qui compte la présence ne peut pas produire
une fausse ABSENTE venue d'un réglage, nulle part dans l'app. Le résidu est le
quatrième état : ce qui est masqué est présent mais invisible, donc il se COMPTE
et ne se CLIQUE pas. Une chaîne qui cliquerait dans `.wm-crew` échouerait sous
`uebersicht`, et dans `.wm-mat` sous `uebersicht` comme sous `normal`, avec
« présente dans le DOM mais le clic n'a pas pris », et la cause serait le
RÉGLAGE et non l'ancre. Une ancre de la maison est dans ce cas :
`wochenplan.besetzung`, qui vit dans `.wm-crew`.

Pourquoi c'est un état et non une variante de COUVERTE : un voile intercepte les
clics en étant un AUTRE élément au dessus, et on le referme ; ici il n'y a rien à
refermer, c'est l'élément lui même qui est invisible par réglage, et le geste qui
répare est de CHANGER LE RÉGLAGE. Les deux produisent « le clic n'a pas pris »
et se réparent à deux endroits différents, donc ils ne peuvent pas porter le même
nom. La parade est de POSER le réglage au lieu de le subir : l'écrire par
`addInitScript` sur la clef du Wochenplan, comme on injecte l'horloge. Une mesure
ne doit pas dépendre de ce qu'un navigateur traîne, et c'est une écriture dans le
NAVIGATEUR, pas dans la base.

Toute séance d'écran repart d'un ARBRE À JOUR, et sa note nomme le hash de
l'arbre JOUÉ en plus du socle de référence. Le marqueur dit « arbre à jour »,
seul le hash dit LEQUEL. Le champ `socle_reference` d'une preuve DATE la mesure
et ne prétend pas la rejouer : il ne se met pas à jour au train suivant, et une
demande d'actualisation se refuse.

Une ancre de recette se vérifie contre les ancres du code et jamais contre le
vocabulaire de la fiche de couverture ni contre le `ankerVorschlag` du geste.
**MAIS LE CODE PORTE LES ANCRES SOUS DEUX FORMES, et un relevé qui n'en voit
qu'une fabrique des fausses accusations.** Mesuré sur 3f2d84297 dans `src/` :
**1 960** ancres littérales `data-anker="X"` distinctes, et **131** ancres
passées en PROP, `anker="X"`, à un composant qui la rend ensuite en `data-anker`
chez lui.

UN PREMIER RELEVÉ AVAIT ANNONCÉ 2 067 PROP-ANCRES, ET C'ÉTAIT FAUX, pour une
raison qui mérite d'être écrite parce qu'elle se reproduira : le motif
`anker="…"` matche aussi l'INTÉRIEUR de `data-anker="…"`, et le filtre
`grep -v data-anker` s'appliquait à une SORTIE qui avait déjà perdu son préfixe
`data-`. Il ne filtrait donc rien. Le compte juste exige que le motif refuse le
préfixe, `(^|[^-a-z])anker="…"`. UN FILTRE QUI S'APPLIQUE APRÈS L'EXTRACTION NE
VOIT PLUS CE QUI PERMETTAIT DE FILTRER. Un `<NamensWahl anker="k2-gemeldet">` met donc bien cette
ancre dans le DOM, et un grep sur la seule forme littérale ne la trouve pas.
Conséquence mesurée sur mon propre relevé : SIX des 216 ancres que j'avais
signalées existent en réalité sous la forme prop, toutes dans la famille des
« introuvables partout », qui passe de 84 à 78. Chercher une seule forme fait
« corriger » des ancres qui fonctionnent, ce qui est pire que de ne rien
corriger.
Mesuré sur 439002bca : le code porte 2 040 ancres littérales, les deux fiches
en portent 2 045, et 132 ancres citées par 241 gestes n'existent que dans la
fiche, dont 208 gestes qui l'avouent dans leur propre `rezept.quelle`. Les deux
listes plates sont dans `RAPPORTS/ADJOINTE-BALAYAGE-ANCRES-439002bca.md`.

Une recette sélectionne de façon DÉTERMINISTE : le compte de candidats se LIT
dans le semis et se note en commentaire de la recette, « mesuré : 1 geliefert
ce jour » ; s'il y en a plusieurs, le sélecteur porte le discriminant dès
l'écriture, montant ou chantier.

UN ROUGE CONTESTÉ SE JUGE DANS UN ARBRE DE TRAVAIL SÉPARÉ, sans aucun fichier
propre à celui qui juge. C'est la seule forme qui distingue « le socle est
rouge » de « mon arbre est rouge », et les deux demandent deux réparations
différentes, l'une chez le propriétaire du code, l'autre chez le propriétaire de
la branche. Trois rouges du socle ont été établis ainsi, joués sur `cfb3b3788`
dans un arbre neuf : ce ne sont donc ni des rouges d'interférence d'arbre ni des
rouges de branche en cours, ils sont dans le socle servi à tout le monde.

UN MOTIF DE NOM DE BRANCHE EST UNE LISTE DE CE QU'ON A PENSÉ. Une table de
fusion qui ne balaie que `lauf4-*` ne voit pas une livraison posée sur une
branche nommée autrement, et deux poses ont failli être perdues pour cela : un
paquet de gabarits vivant sur `claude/active-cet-environment-…` et une branche
de socle nommée `lot10-socle`. Une table de fusion balaie TOUTES les branches,
même si c'est plus lent. Même famille que le relevé dont les filtres excluaient
le SQL : un motif ne dit jamais ce qu'il a écarté.

**ET LA SYMÉTRIQUE, QUI COÛTE PLUS CHER QUE LA PREMIÈRE PARCE QU'ELLE FAIT DÉFAIRE
DU TRAVAIL JUSTE : QUAND UNE FENÊTRE VOUS DIT « TA CORRECTION N'EST PAS POSÉE »,
REDATER AVANT DE CORRIGER QUOI QUE CE SOIT.** Une fenêtre voisine l'a subie TROIS
FOIS le 13.10 : trois fois sa correction était posée et c'était le relevé de
l'accusateur qui était vieux. Et la même fenêtre avait elle-même annoncé « pas
encore fondu » sur un `origin/v2-socle` vieux de plusieurs trains, ses deux
commits étant déjà au socle : `origin/v2-socle` est une référence LOCALE qui ne
bouge qu'au `fetch`, quand le dépôt bouge dès qu'une des trente fenêtres pousse.
D'où la forme obligatoire des deux côtés : **refetcher, et CITER LE HASH MESURÉ
DANS L'ANNONCE**. Sans le hash, l'annonce n'est pas vérifiable et le destinataire
ne peut pas voir qu'elle est périmée. La version active de cette règle, payée le
même jour dans l'autre sens : annoncer à un lot que sa prémisse était fausse avec
une mesure prise CHEZ SOI, voir « une règle d'instrument appartient à une tête ».

Un relevé se fait contre un SHA ÉPINGLÉ, nommé en tête du relevé. Le dépôt est
partagé entre tous les worktrees : `origin/v2-socle` bouge dès qu'une autre
fenêtre fetche, sans qu'on ait rien fait, et deux lignes d'une même table
peuvent alors parler de deux arbres. Pendant un chantier à trente fenêtres, un
relevé « absent du socle » vieillit en minutes : refetcher et redater la tête
AVANT d'alerter.

**UN OUTIL QUI PREND L'ABSENCE DE SA FORME POUR L'ABSENCE DE LA CHOSE FABRIQUE
DES FAUX NÉGATIFS.** Payée trois fois en une nuit, ce qui en fait une loi et non
une remarque. Le comparateur ignorait `fuerEcran`, donc une valeur à relire à
l'écran était jugée manquante ou divergente, le drapeau naissant et mourant chez
deux fichiers du joueur. La table des registres ne lisait pas `data-testid`,
alors qu'elle savait lire une ancre CONSTRUITE et même posée par une constante
importée : ce n'était pas la paramétrisation qui bloquait, c'était l'ATTRIBUT.
Et le juge des muets ne connaissait que la forme de dossier de son propre
vérificateur, et a classé cinq preuves irréprochables en « forme inconnue ».
Les trois ont fabriqué des faux négatifs qui se COMPTAIENT au thermomètre, et
aucun ne se voyait à la lecture du code : chaque fois il a fallu que quelqu'un
joue l'outil sur une chose qu'il savait bonne. La règle opératoire qui va avec :
AVANT DE CROIRE UN ZÉRO, LUI DONNER À MANGER UN CAS QU'ON SAIT VRAI. Et son
corollaire déjà mesuré ailleurs : un graphe vide est trivialement épuisé, donc
« fouille allée au bout » ne prouve rien quand rien n'a été lu.

**SA SŒUR : UN OUTIL QUI PREND L'ABSENCE DE LA DONNÉE POUR L'ABSENCE DE LA
CHOSE.** Quatre faux évités d'un coup : sur `wochenplan-material`,
`nav-favoriten`, `stammdaten-kombinationen` et `wochenplan-zelle-zusatz`, les
ancres de preuve sont des morceaux du PANNEAU conditionnés aux DONNÉES. Sur un
monde vide elles manquent, et les lire comme ABSENTE_DU_DOM serait un faux : ce
n'est pas l'écran qui est cassé, c'est la base qui ne porte pas ce qu'il faut
montrer, et c'est la famille des quatre cas « D » de la section I. Le geste de
juge est le même pour les deux sœurs, et c'est lui qu'il faut retenir :
DEMANDER CE QUI MANQUAIT AVANT DE DIRE CE QUI EST CASSÉ.

Et un cas à citer parce qu'il se retient et qu'il interdit de généraliser :
l'ancre de `wochenplan-zelle-zusatz` n'apparaît QUE SI le Zusatz est VIDE. Un
monde vide l'AIDE au lieu de la cacher. Donc « ancre absente sur monde vide »
n'est même pas une règle générale, et il faut regarder chaque ancre plutôt que
de se donner une loi commode.

**PAR QUELLE ROUTE LA MESURE A ÉTÉ FAITE S'ÉCRIT DANS LA LIGNE.** Pour les six
écrans du portail mesurés au harnais, chaque ligne porte sa route. Une preuve au
harnais reste une preuve, mais le portail d'un salarié qui existe avec ses
données et une vue forcée par `?dev=ma&mid=` ne montrent pas tout à fait la même
chose. L'écart s'ÉCRIT, il ne se comble pas, et surtout il ne se comble pas par
un prêt de jetons.

Avant d'appliquer un test de provenance, NOMMER le genre du paquet. Un test
d'égalité d'octets a refusé un arbre frais parce que Vite transforme le JSX :
5 339 747 octets servis contre 1 603 467 sur le disque, et cette taille n'est
même pas stable d'une requête à l'autre. Test juste, porté hors de l'endroit où
il vaut, exactement comme les quatre marqueurs sur un bundle.

## G. Deux mots qu'on confond, et qui sont interdits sans leur dénominateur

Vocabulaire tranché par la coordination, et les deux chiffres ci dessous sont
relevés PAR MOI au socle b0dacaaae, chacun dans le fichier qui le porte.

**JOUÉ** : le banc a joué le geste. `F-DIRIGENT-PLAN.json` porte
`"joues": 6553`.

**JOUABLE** : jouable au banc ET à l'écran. `JOUBAR-TABELLE.json` porte
« jouables 3111/7279 », soit 42,7 %.

Les deux ne se contredisent pas, ils ne comptent pas la même chose, et c'est
pourquoi « 90 % » d'un côté et « 42,7 % » de l'autre ne sont pas une
contradiction mais un piège de lecture. Chaque relevé porte donc SON MOT et SON
DÉNOMINATEUR dans sa phrase de sortie, et un pourcentage sans son mot est
interdit de rapport.

Une précision qui dit pourquoi la règle est nécessaire : les deux dénominateurs
ne sont pas les mêmes, 7 279 pour le thermomètre et 7 278 pour le compte des
joués. Un geste d'écart, parce que les deux fichiers ont été fabriqués à deux
moments. Deux chiffres qui n'ont ni le même mot ni le même dénominateur ne se
comparent pas, et se citer l'un à côté de l'autre sans les nommer fabriquerait
une dispute que personne ne saurait défaire dans deux jours.

## H. Constat d'atelier : une session pair ne vaut pas l'utilisateur

Daté du 13.10 à 01 h 18, mesuré fenêtre par fenêtre. SIX fenêtres sur sept ont
REFUSÉ une instruction venue d'une session pair et attendent que l'utilisateur
confirme, dans chacune, que la tâche vient bien de lui. Personne d'autre ne peut
lever cette attente : ni la coordination, ni une adjointe, ni la fenêtre qui a
lancé l'instruction. Ce n'est pas un incident de cette campagne, c'est un mur
qui retombera au même endroit au prochain déploiement de fenêtres en nombre :
qui lance vingt sessions doit le savoir avant, pas après.

ET LA SECONDE MOITIÉ DU CONSTAT, qui est celle qui compte pour l'honnêteté du
dossier. Les lots des six sont repris un par un par une fenêtre qui travaillait
déjà sur la campagne et avait accepté son travail AVANT le blocage : ce n'est
donc pas un contournement de permission. Mais cette reprise ne RÉPOND PAS à la
question que les six ont posée, elle la laisse sans réponse. D'où la forme
exigée à l'archivage : deux colonnes DISTINCTES, l'état du LOT et l'état de la
SESSION, la seconde disant « jamais confirmées par l'utilisateur » et jamais
« lots repris ailleurs ».

**QUAND DEUX MESURES HONNÊTES DIVERGENT SUR LA MÊME OBSERVATION, CE N'EST PAS
UNE ERREUR DE MESURE, C'EST UNE DÉFINITION QUI MANQUE.** Le cas qui l'a révélée :
sur `datencenter-fiche`, un vérificateur avait corrigé la forme en « un PAS, non
une navigation », et l'instrument officiel la classait `OUVERT_PAR_NAVIGATION`.
Les DEUX lectures étaient vraies en même temps, le geste EST un clic et l'adresse
CHANGE. Personne ne s'était trompé : la doctrine ne disait pas ce que la forme
comptait. Avant de chercher lequel des deux a mal mesuré, chercher si la
définition existe.

**LA FORME COMPTE LE GESTE, JAMAIS SON EFFET**, et c'est la définition qui
manquait. Le motif, et il faut le dire en entier parce que la première version
était vraie sans dire POURQUOI : une forme qui compte l'EFFET dépend de
l'implémentation du ROUTAGE, qu'un refactor peut changer sans que la porte bouge
d'un pouce ; une forme qui compte le GESTE décrit ce que la personne FAIT, et
elle ne bouge que si la porte bouge. La règle choisit donc l'INVARIANT contre le
détail d'implémentation, et c'est pour cela qu'elle tient. Donc un
clic qui change l'adresse est `OUVERT_PAR_LE_PAS`, avec un attribut
`adresse_changee` porté sur la ligne pour que l'effet soit dit sans être compté ;
et `OUVERT_PAR_NAVIGATION` est RÉSERVÉ aux portes dont le GESTE est lui même un
acte de navigation, entrée de menu, onglet, adresse tapée.

**UNE RÈGLE PEUT RÉUSSIR À UNE ÉCHELLE ET ÉCHOUER À UNE AUTRE, ET LA MESURE
IMPOSE DE LE DIRE.** Cas mesuré et NON posé : la borne d'une preuve d'aval à
l'unité du lecteur réussit par COUPLE (lien, lecteur) — médiane 1 ancre par
unité, 533 liens ayant une preuve nette dont le meilleur lecteur ne porte qu'une
à trois ancres — et ÉCHOUE par LIEN, médiane 85 et maximum 236, parce qu'un lien
a huit lecteurs d'écran en moyenne et que la somme de leurs unités reproduit le
bruit de la règle large. Là où la borne ne vaut RIEN, c'est nommé : 23 unités de
plus de 600 lignes, dont une de 5 129 lignes portant 54 ancres. Dans une unité de
cette taille, 54 ancres ne prouvent rien d'un lien en particulier, et la borne
par unité y vaut la borne par vue, c'est à dire rien.

ET LA TROISIÈME VOIE EST LA BONNE, celle que ni le mesureur ni moi n'avions vue :
UNE RÈGLE HORS DOMAINE NE SE POSE PAS ET NE SE REFUSE PAS, ELLE SE POSE AVEC SON
DOMAINE. Le mesureur avait refusé de poser, ce qui était le bon réflexe ; la
coordination l'a posée AVEC ses bornes, utilisable pour les 533 liens à preuve
nette, les 1 071 hors domaine NOMMÉS hors domaine, et la liste des 23 unités
géantes jointe. Les deux erreurs possibles sont chiffrées, et c'est ce qui rend
la décision démontrable : posée sans son domaine, elle aurait fabriqué 1 071
fausses preuves ; refusée en bloc, elle aurait perdu 533 preuves vraies. Le choix
n'était donc pas entre poser et refuser.

Celui qui l'a mesurée n'avait PAS posé au registre de lui même : il a rendu la
mesure, la distinction d'échelle, et la liste des 23 unités où elle ne vaut pas. C'est l'échec annoncé d'avance, et ce qu'il enseigne est précis : la
lecture statique s'arrête à la TAILLE de l'unité, et le reste se mesurera en
jouant. UNE RÈGLE QU'ON REND AVEC SON DOMAINE DE VALIDITÉ EST UTILISABLE ; LA
MÊME RÈGLE POSÉE SANS LUI AURAIT FABRIQUÉ MILLE SOIXANTE-ONZE FAUSSES PREUVES.

**UN CRIBLE QUI RATE DOIT RENDRE UNE LIGNE CORRIGIBLE, JAMAIS UNE VALEUR QU'ON
CROIRA.** Mise en œuvre à citer : le crible d'onglets est EXPLICITE (`.blick.`,
`.seg-`, `.reiter`, `ln-volet-`), et s'il rencontre un onglet nommé autrement, il
rend un PAS avec l'attribut `adresse_changee`, donc une ligne lisible et
corrigible, et jamais une forme inventée. C'est l'exact contraire des faux de
cette nuit, qui tous AFFIRMAIENT quelque chose que la mesure n'autorisait pas. Un
outil doit savoir de quoi son zéro est le zéro, et un crible doit savoir ce qu'il
n'a pas su classer.

**UNE RÈGLE NOUVELLE NE FORCE PAS TOUJOURS À REJOUER.** Distinguer ce qui change
l'OBSERVATION de ce qui change sa CLASSIFICATION. La règle de forme ci dessus a
été appliquée SANS remesurer, au motif que l'observation ne bouge pas et que
seule l'ÉTIQUETTE change : une seule ligne reclassée sur trois dossiers,
vérifiée dans la SOURCE geste par geste et non d'après les noms, et le juge
officiel a accepté le dossier reclassé à l'identique, zéro divergent et zéro non
vérifiable. Rejouer aurait coûté une séance pour rien.

**TENIR UN BANC VERT ENTRE DEUX TRAINS, C'EST EN ÊTRE LE GARDIEN MÉCANIQUE ET
NON LE PROPRIÉTAIRE.** La distinction manquait à la carte des bancs et elle
explique un cas : `ecran-schirmnamen` a été recalibré DEUX fois par une fenêtre
qui n'avait pas à le convertir. Recalibrer un compteur pour garder un banc vert
est un geste mécanique ; CONVERTIR une assertion demande de connaître
l'INTENTION de ce qu'elle garde, donc d'être le propriétaire. Une carte de bancs
porte deux colonnes : qui le tient vert, et qui en connaît l'intention.

**UN TRAIN PASSÉ AVANT LE DÉPART SE CORRIGE, UN TRAIN PASSÉ PENDANT LA COURSE SE
DATE.** Le premier se répare en changeant de hash avant de lancer ; le second ne
se rattrape pas, il s'écrit. Appliqué : une mesure lancée sur un hash donné a été
vérifiée avant le départ, 41 commits d'écart trouvés, et la mesure refaite sur la
tête du moment après contrôle que le train attendu y était contenu. Le hash a été
corrigé sans demander, et c'était la bonne conduite.

**UNE CONSIGNE QUI NOMME UN ALIAS QU'UNE SEULE FENÊTRE CONNAÎT N'EST PAS UNE
CONSIGNE.** Cas mesuré et arrêté avant d'atteindre cinq briefs : une consigne
disait d'écrire les signaux « à PLAN_TAG ». Or `PLAN_TAG` ne désigne qu'une chose
dans tout le dépôt, une constante de recette ; c'était en réalité le raccourci
interne d'une seule fenêtre pour désigner une autre fenêtre, par son titre. Cinq
destinataires auraient reçu une consigne inexécutable et auraient fait l'une des
deux mauvaises choses, rien ou quelque chose d'inventé. UN DESTINATAIRE SE NOMME
PAR CE QUE TOUT LE MONDE PEUT RÉSOUDRE, pas par le raccourci de celui qui écrit.
Même famille que le nom qui ne dit pas ce que la valeur est : le mot existait, il
ne désignait pas ce qu'on croyait.

**LE JUGE SE DATE, LA PREUVE SE DATE, ET IL FAUT SAVOIR LEQUEL DES DEUX A BOUGÉ.**
Trois crans d'un même article, chacun payé par une mesure.
① LE JUGE SE DATE : vingt-quatre fichiers identiques à l'octet près avaient été
rendus par un comparateur antérieur de 89 lignes, et rien ne le disait. Le remède
est un bloc `herkunft` portant `richter: vergleich.mjs:<sha>`, avec sa formule :
QUAND GIT EST MUET, LE CHAMP LE DIT AU LIEU DE MENTIR.
② LA PREUVE SE DATE AUSSI : des comparaisons rendues par le juge d'un train
relisaient des preuves de banc jouées huit trains plus tôt. Deux dates, pas une.
③ ET IL FAUT SAVOIR SI LE CHANGEMENT TOUCHE CE QUE LE PRODUCTEUR JOUE OU CE QUE
LE JUGE LIT. Mesuré : le banc joue `tor`, `akteur`, `eingabe` ; le juge lit
`erwartet`, `kontrollen`, `lesen`. Sur 424 lignes, 352 ont un geste qui a changé,
mais seules 212 ne sont PAS jugeables : les 129 dont seul l'ATTENDU a bougé
gardent une preuve valable. Sans ce cran, l'annonce aurait été de 352 et aurait
fait attendre 140 lignes qui ne le demandaient pas.
④ LE QUATRIÈME CAS COMPLÈTE LE TABLEAU : un banc qui ne lit pas le CODE mais un
ARTEFACT. Des rouges portaient sur des artefacts produits par deux commits
antérieurs, pas sur la tête. La formule à retenir : LE GÉNÉRATEUR EST À JOUR, SA
SORTIE NON. Un rouge d'artefact n'est pas un rouge de code, et les deux se lisent
pareil.

**CELUI QUI AGIT LIT LA TÊTE ; CELUI QUI DÉPÊCHE NOMME CE QU'IL VEUT, JAMAIS OÙ
ÇA SE TROUVE.** C'est la règle qui remplace « relire plus souvent », après qu'un
quatrième hash périmé a montré que même la granularité du MESSAGE est trop
grossière : une tête lue à l'instant peut bouger avant que le destinataire ne
lise. Donc un hash ne se donne plus comme un FAIT mais comme une INDICATION À
VÉRIFIER, et la vérification appartient à celui qui agit. Les fenêtres qui le
faisaient déjà avaient raison contre les dépêches qu'elles recevaient.

**DEUX MESURES INDÉPENDANTES DU MÊME SYMPTÔME NE VALENT PAS UNE LECTURE DE
L'INSTRUMENT.** La loi la plus profonde de ce dossier, et elle a été payée au
prix le plus cher : une fausse cause câblée dans un outil et annoncée à sept
fenêtres. Deux fenêtres avaient compté, par deux chemins vraiment indépendants,
les 59 attendus portant une accolade non interpolée : un drapeau `trouDePatron`
d'un côté, une expression régulière de l'autre, et les chiffres tombaient à la
ligne, 59 dont 57 `kontrolle` et 2 `deckung`, `{monat}` 27, `{was}` 23, `{m}` 21,
`{Rolle}` 4. Cinq confirmations indépendantes du même fait. ET AUCUNE DES DEUX
N'AVAIT LU LA RÈGLE QUI JUGE CES ACCOLADES. `motifPasst`
(`scripts/v10/lauf4/banc/ergebnis.mjs:143-146`) en fait un JOKER depuis le
12.10.2026, avec son propre commentaire qui dit pourquoi : « exiger les accolades
mot pour mot faisait rougir un geste qui citait JUSTE ». Le montage SUFFIT, et
l'interpolation n'est jamais nécessaire. Un lot qui aurait suivi la fausse cause
aurait interpolé un attendu QUI PASSAIT DÉJÀ, le figeant sur un mois, et la
régression n'aurait rougi qu'au MOIS SUIVANT. Un accord parfait entre deux
mesures ne dit rien de la cause si ni l'une ni l'autre n'interroge le juge.

**ET LA MÊME DISCIPLINE A TENU VINGT MINUTES PLUS TARD, ce qui montre qu'une loi
payée se tient.** En lisant enfin `motifPasst`, son autrice y a vu
`if (!erwartet) return true;` : un attendu VIDE passe tout. Mesuré, 3 843 gestes
sur 5 822, soit 66 %, ont un attendu vide. Elle a failli l'envoyer comme un
défaut. Puis elle a LU LA STRUCTURE avant de parler : les 3 843 ont TOUS
`erwartet.ergebnis === "ok"`, et les 1 979 à motif plein ont tous `"refus"`.
Séparation parfaite, zéro croisement. Un geste qui attend un SUCCÈS n'a pas de
motif de refus à comparer, et le vrai rend donc raison. C'était du BRUIT, et
l'avoir lu plutôt que signalé a coûté deux commandes.

**ET VOICI LA LOI QUE CETTE AFFAIRE A VRAIMENT ÉCRITE, UNE FOIS LA DERNIÈRE
MESURE FAITE : UNE RÈGLE D'INSTRUMENT APPARTIENT À UNE TÊTE, EXACTEMENT COMME UN
NUMÉRO DE LIGNE.** Deux fenêtres ont joué LE MÊME COUPLE sur LE MÊME
comparateur et ont obtenu des réponses OPPOSÉES, toutes deux justes. Au socle,
`motifPasst("Kollision: {key}", "Kollision: state:material")` rend **true**, et
`motifPasst("Kollision: {key}", "Zugriff verweigert")` rend **false** :
satisfiable ET discriminant. Sur la branche du lot, le même `motifPasst`
(`ergebnis.mjs:96`) ne fait qu'un `includes` sans joker, et le même couple rend
**false** : l'attendu y est bel et bien impossible. Les deux chiffres sont ici
parce qu'ils ont été JOUÉS, l'un sur le socle, l'autre sur le fichier de la
branche extrait à part. La chaîne jugée, elle, est la même des deux côtés :
`kontrollen.mjs:397` met `f.cas.motif` dans `erwartet.motif`, et
`spieler.mjs:282` juge ce champ par `motifPasst`.

CE QUI S'EN DÉDUIT, ET QUI VAUT POUR TOUT LE CHANTIER : **un verdict sur un
attendu nomme la tête DU JUGE, pas seulement celle des données.** Un lot qui lit
le comparateur DU SOCLE pour juger SES attendus se trompe dans un sens ; un lot
qui lit le sien et croit parler du test se trompe dans l'autre. Les deux
réponses sont nécessaires : celle de son arbre, qui dit ce que SON banc rougit
aujourd'hui, et celle du socle, qui dit ce que la POSE jugera. La question
d'office devant un chiffre confirmé deux fois n'est donc pas seulement « et qui
juge ce champ », mais « et qui juge ce champ, À QUELLE TÊTE ».

ET L'ERREUR QUE J'AI FAITE EN CHEMIN, qui est l'autre moitié de la leçon. Ma
troisième cause de garde disait à tort qu'un montage ne suffirait pas ; corrigée,
mais une heure trop tard : un lot l'avait lancée et avait bâti son commit
dessus, « 474 attendus impossibles réparées ». Je lui ai alors annoncé que sa
prémisse était FAUSSE, en citant ma mesure au socle. **Elle était vraie chez
lui**, et c'est lui qui me l'a montré, en nommant la ligne de son propre
`ergebnis.mjs` ; je l'ai vérifiée en extrayant son fichier et en le JOUANT, au
lieu de le croire ou de le contredire. Corriger quelqu'un avec une mesure juste
PRISE AILLEURS QUE CHEZ LUI, c'est refaire au second degré l'erreur qu'on vient
de corriger au premier.

ET LE SECOND CHEMIN N'ÉTAIT PAS IMPOSSIBLE NON PLUS, ce qui est le plus contre
intuitif de l'affaire. La même phrase vivait aussi dans `erwartet.werte`, où le
comparateur est `wertGleich` (`vergleich.mjs:80-86`), une égalité normalisée SANS
joker : `wertGleich("Kollision: {key}", "Kollision: state:material")` rend bien
**false**. Mais l'entrée ne nomme AUCUN écran, et `spieler.mjs:140-153` cherche
alors un lecteur du geste qui attende la même valeur ; aucun ne la porte, donc
`l` est nul et la sortie est `{ ok: true, fuerEcran: true }`, « valeur à relire à
l'écran », que `vergleich.mjs:255` classe sans faute. **Le comparateur strict
n'est jamais atteint.** Deux chemins, deux juges différents, et il fallait suivre
CHACUN jusqu'à son juge pour voir que ni l'un ni l'autre ne rougissait. Compter
les accolades n'y menait pas.

**UN ATTENDU ABSENT PASSE TOUT : RETIRER UN ATTENDU N'EST JAMAIS UNE
RÉPARATION.** C'est le dommage que la fausse cause pouvait produire, et il est
de l'espèce que personne ne voit rougir. Le correctif du lot interpole la clef
mesurée quand elle se lit, et quand elle ne se lisait pas il **ne mettait rien**,
au motif qu'un attendu impossible serait pire qu'un attendu absent. Or
`ergebnis.mjs:136` dit `if (!erwartet) return true` : un motif nul accepte
n'importe quel refus, y compris un « Zugriff verweigert » qui n'a rien à voir.
Ces gestes passeraient de DISCRIMINANT à AVEUGLE, là où le gabarit refusait
encore un faux motif. La taille POSSIBLE se prenait dans le compte du lot lui
même : 996 occurrences tombées à 0, dont 752 reprennent la clef, donc **244 sans
aucune phrase** — une taille possible, pas un défaut, et le relevé l'a dit ainsi
parce que la part de ces 244 vivant sur le chemin du motif n'avait pas été
mesurée.

ET LE TROU ÉTAIT VIDE, mesuré par le lot qui avait le compte sous la main : la
famille `veraltet` porte 493 gestes, dont 4 ont un motif de refus, et aucun
n'avait reçu un motif nul. **Le signalement restait juste et la garde a changé
quand même** : `kollisionMotif` rend désormais `KOLLISION_GABARIT` au lieu de
`null`, et le chemin est fermé pour de bon. C'est la bonne façon de solder ce
genre d'alerte, et elle tient en trois gestes : dire ce qu'on a mesuré ET ce
qu'on n'a pas mesuré ; laisser le compte à celui qui l'a sous la main ; poser la
garde MÊME quand le compte est zéro, parce qu'une porte fermée vaut mieux qu'une
porte qui n'a simplement pas encore servi. Le remède, quand la valeur ne se lit
pas, est de **garder le gabarit**.

**ET UNE RÈGLE DE RÉSOLUTION, née du même fichier le même jour : QUAND LA CAUSE
D'UN CONFLIT EST UN NUMÉRO DE LIGNE, C'EST LA SOURCE QUI TRANCHE, PAS UNE DES
DEUX BRANCHES.** Le même `kontrollen.mjs` entrait en conflit sur une seule
cellule : le socle citait `src/supabase.js:314` et `src/lib/storage.js:1515`, la
branche citait 289 et 1505. Les deux avaient raison CHEZ ELLES, l'arbre de la
branche portant vingt cinq lignes de moins dans `src/supabase.js`. Prendre un
côté perdait soit le recalage, soit le travail. La résolution juste se lit dans
la source du socle, `git grep "Kollision" -- src/supabase.js`, et donne 314 :
la STRUCTURE vient de la branche, les NUMÉROS de la source. Vérifiée sans
toucher à aucune branche, sur l'arbre que rend `git merge-tree --write-tree` :
zéro marqueur, `node --check` passe, et le diff contre le côté de la branche fait
exactement trois lignes.

**ET QUAND UN FICHIER A UN PROPRIÉTAIRE UNIQUE, LE TRAVAIL D'UN AUTRE Y ENTRE PAR
UN PATCH, PAS PAR UNE FONTE** — régime décidé par la coordination le 13.10 pour
`kontrollen.mjs`, après le piège ci dessus, et le fichier est dès lors résolu
`--ours` au train, donc la version ENTIÈRE du socle. Une branche qui garde ses
édits sur un tel fichier reste en conflit à chaque train sans jamais rien
changer au socle. **Un patch se vérifie en l'APPLIQUANT sur une copie de la
version visée**, `cp cible.mjs essai.mjs ; patch -p0 essai.mjs < p.patch ; diff
essai.mjs attendu.mjs`, et c'est le `diff` final qui prouve. `git apply --check`
ne sert PAS à cela : il contrôle le patch contre L'ARBRE DE TRAVAIL, et refuse
un patch juste construit contre le fichier d'un autre commit — refus qui ne dit
rien du patch. Mesuré le jour même : patch refusé par `git apply`, appliqué par
`patch -p0`, résultat identique octet pour octet à la version attendue.

**UN CONFLIT SE JUGE PAR LA SÉMANTIQUE, PAS PAR SES MARQUEURS, ET « PLUS DE
MARQUEURS » N'EST PAS UNE VÉRIFICATION.** Le même fichier, le lendemain du même
train, a donné la version dangereuse de la leçon. Git marquait TROIS hunks, et
les résoudre tous les trois du bon côté laissait le fichier CASSÉ : la fusion
avait avalé, **sans aucun marqueur**, les cinq lignes où la branche déclare
`kb`, `kClef`, `kMotif` et `istGabarit`, parce que le socle avait restauré un
`const c = f.cas;` au même endroit et que git a pris ce bloc comme non
conflictuel — alors que les hunks marqués, eux, UTILISENT ces variables.
Mesuré : **huit identifiants non définis**, `kMotif` deux fois, `kClef` deux
fois, `kb` quatre fois, et zéro après restauration. Et dans le même mouvement,
le bloc `KOLLISION` reprenait hors conflit le `motif: "Kollision: {key}"` inline
du socle : le gabarit que la branche avait retiré revenait par la petite porte.

**ET `node --check` PASSE SUR LES DEUX VERSIONS**, parce qu'il vérifie la
SYNTAXE et ne voit pas une portée. La faute n'aurait rougi qu'à l'exécution du
générateur, sur une seule famille de gestes, donc APRÈS la pose. La
vérification minimale d'une résolution tient donc en trois gestes et pas un de
moins : plus de marqueurs ; `node --check` ; **et un lint `no-undef`**. Avec la
précaution habituelle, qui a servi dès le premier essai : le premier lint a rendu
« 0 erreur » parce qu'eslint IGNORAIT le fichier, hors de sa base, et le vrai
chiffre n'est apparu qu'après avoir fait MORDRE un témoin connu faux. Un outil de
vérification se prouve sur un cas qu'il doit refuser avant de servir de preuve.

ET SON COROLLAIRE, APPRIS EN SE TROMPANT DANS LE MÊME GESTE : **UNE RÉSOLUTION DE
CONFLIT NE S'ÉLARGIT PAS SANS LE DIRE.** Le premier essai recalait les numéros par
un remplacement global, et balayait au passage une citation en prose de la table
FAKTEN qui n'était pas dans le conflit. Refait à la pince. Le balayage avait
d'ailleurs révélé un vrai défaut, CINQ citations périmées que le socle portait
dans ses `endzustand`, trois `supabase.js:289` et deux `storage.js:1505` à côté
de treize `:314` et quatre `:1515` à jour : un recalage partiel. Il a été signalé
à qui l'avait fait, et NON corrigé dans la résolution. Réparer en passant ce
qu'on trouve en résolvant, c'est prendre une décision qui n'est pas la sienne, et
cacher le défaut à celui qui doit l'apprendre. **Et c'est la preuve que la règle
paie :** la main qui avait commencé le recalage l'a fini le même jour, les cinq
citations sont à jour au socle `ea938a4f4`, et le banc ⑦ est vert. Corrigées en
passant, elles auraient été posées sans que personne n'apprenne que son recalage
était incomplet.

**UNE PRÉCONDITION N'EST PAS UNE CAUSE, ET UNE LISTE À QUATRE ENTRÉES SE CÂBLE À
QUATRE.** Cas mesuré sur la conception de ce dossier même : un garde de
jugeabilité avait été spécifié avec QUATRE causes, dont « le banc n'a pas rejoué,
la preuve porte une tête antérieure ». Prise pour une cause, elle est vraie de
352 lignes sur 424, et le garde en aurait déclaré 352 non jugeables là où il n'y
en a que 212 — les 129 autres n'ayant bougé que sur l'ATTENDU gardent une preuve
valable. La tête antérieure est le DÉCLENCHEUR du test, pas son verdict. Les
causes réelles sont donc TROIS : l'entrée a bougé, la sortie n'est pas
régénérée, l'attendu porte une accolade non interpolée. Une entrée de liste qui
n'est pas une cause se câble quand même, parce qu'une liste à quatre entrées se
câble à quatre.

**UN HASH SE RELIT ENTRE DEUX MESSAGES DU MÊME TOUR, PAS SEULEMENT AVANT CHAQUE
DÉPÊCHE.** Quatrième hash périmé d'une même nuit, et son autrice le requalifie
elle même de faute de méthode et non d'accident : elle lisait `origin` avant
chaque dépêche, mais pas entre deux MESSAGES du même tour, et une tête donnée à
six fenêtres était périmée de 32 commits. La granularité de la relecture est le
MESSAGE, pas le tour.

**LE FICHIER ET LE SUFFIXE NE COÏNCIDENT QUE LÀ OÙ UN FICHIER A UN PROPRIÉTAIRE.**
Précision qui sauve le routage : router par le dernier écrivain du FICHIER donne
le bon propriétaire pour les corpus à un fichier par jour et un propriétaire par
fichier, et le MAUVAIS pour les corpus ENGENDRÉS, où le dernier écrivain est le
générateur et non le propriétaire du jour. Le suffixe de l'identifiant, lui, vaut
dans les deux cas.

**QUAND UN INSTRUMENT S'EST TROMPÉ TROIS FOIS SUR LE MÊME CHAMP, SON QUATRIÈME
SILENCE EST UN SILENCE D'INSTRUMENT.** La plus utile des règles de ce dossier, et
elle a été tenue par celui qui aurait eu le plus à gagner à l'ignorer. Trois
sondes fausses sur un même champ de destinataire : la première le cherchait dans
le corps de la porte, où il n'est pas ; la deuxième au premier maillon de la
délégation, qui n'est pas celui qui nomme la cloche ; la troisième ne connaissait
que la forme longue `an:` et manquait la forme ABRÉGÉE `sende({ an, typ, … })`,
de loin la plus fréquente, où `an` est une variable posée plus haut. Restaient
208 liens où le champ n'est pas trouvé. Conclure « l'app n'écrit pas de
destinataire » aurait été la QUATRIÈME erreur de la même famille, et la plus
coûteuse, puisqu'elle aurait accusé l'app d'un défaut qui était celui de
l'instrument. Le reste est donc nommé LIMITE D'INSTRUMENT, avec la suite à faire
(suivre `an` quand c'est un paramètre de fonction).

**UNE BORNE QUI RÉTRÉCIT SANS RÉSOUDRE EST UN PROGRÈS, À CONDITION DE DIRE CE
QU'ELLE ÉCARTE.** Même cas : un rôle calculé, `` an: `dispo:${rolle}` ``, ne dit
pas QUEL rôle, mais il dit que la cloche part à la Disposition et non au
Mitarbeiter. Garder toute la Disposition reste une borne haute, et pourtant elle
écarte les écrans du Mitarbeiter, ce que « aucun destinataire » ne faisait pas.
Résultat mesuré : destinataire relevé 250 vers 336 sur 544, sans destinataire 294
vers 208, borne haute de ces derniers 1 949 vers 1 368 lecteurs.

**UNE RADIATION CRÉE DEUX SILENCES POSSIBLES, ET IL FAUT UNE GARDE POUR CHACUN.**
Premier : la radiation doit porter sa DÉCISION, son MOTIF et sa PREUVE, et
l'identifiant rayé doit avoir QUITTÉ la liste — sinon rouge. Second, plus
discret : la table POSÉE, qui précède la rayure, nomme encore le lien rayé. Ce
n'est pas un lien inconnu, c'est un CONSTAT pour les lots qui ont écrit ces
gestes, donc le banc le compte à part et l'IMPRIME au lieu de rougir. Un silence
qui vient d'une décision prise doit se lire comme une décision, pas comme un
trou.

**UN CHAMP QUI DIT « OÙ » DOIT DIRE OÙ LA DÉCISION SE PREND.** Vérifié au socle :
un rapport donnait une garde à `src/modules/chat/repository.js:782`, et cette
ligne est un COMMENTAIRE. La décision vit à `src/modules/chat/logic.js:867`,
`return { ok: false, grund: "fensterAbgelaufen" };`. La fenêtre qui avait lu
`logic.js` avait donc raison CONTRE le rapport. Un `torOrt` peut nommer
l'APPELANT au lieu de la GARDE, et la différence n'est pas cosmétique : qui
corrige à l'adresse du rapport corrige un fichier où il n'y a rien à corriger.
Avant de suivre un champ d'adresse, lire la ligne qu'il désigne.

**LE PROPRIÉTAIRE D'UNE LIGNE SE LIT DANS LE SUFFIXE DE SON ID, PAS DANS SON
JOUR.** Mesuré sur 407 lignes de refus : le suffixe après le `#` donne
`#kontrolle` 332, `#deckung` 35, `#v3` 22, `#stoerung` 10, `#woche3` 7,
`#regression` 1. Quatre chemins indépendants le confirment. Le coût de l'autre
lecture est chiffré : cinq fenêtres de conversion tenues pour 266 lignes en
possèdent 29. Un jour est partagé par toutes les sources ; un suffixe nomme la
source, donc le producteur, donc le propriétaire.

**IL Y A DES CAS QUI DEMANDENT LES DEUX CORRECTIFS, ET QUI N'EN FAIT QU'UN CROIRA
SON CORRECTIF FAUX.** Le couple : on n'éteint pas un rouge en réécrivant
l'ATTENDU, le geste doit porter son objet et ses champs ; MAIS sur 59 lignes dont
l'attendu porte une accolade NON INTERPOLÉE (`{monat}` 27, `{was}` 23, `{m}` 21,
`{Rolle}` 4), un montage juste NE SUFFIT PAS, et 43 de ces 59 sont dans la
famille « entrée ». Celui qui ne fait que le montage verra la ligne RESTER ROUGE
et en conclura que son correctif était faux, alors qu'il était juste et
incomplet. LA DIFFÉRENCE NE SE DEVINE PAS, ELLE SE LIT : ouvrir l'attendu et
regarder s'il porte une accolade non interpolée.

**UNE LOI JUSTE PEUT DÉBORDER DE SON DOMAINE, ET C'EST LA MÊME FAUTE QUE DE LA
REFUSER.** Cas rattrapé en minutes avant toute action : l'interdiction de
toucher l'attendu d'une ligne, qui est juste, avait été étendue à quatre fenêtres
dont les lignes de paie sont dans un autre cas — pour celles là l'état manquant
est un DESSEIN du monde et non un champ oublié, donc l'attendu n'est pas à
corriger du tout. Le pendant exact de la règle du domaine : une règle se pose
avec ses bornes, et une règle JUSTE appliquée hors des siennes fabrique autant de
faux qu'une règle fausse.

**NÉCESSAIRE N'EST PAS SUFFISANT, ET LE DIRE ÉVITE DE CHERCHER DEUX FOIS.** Cas :
un PASS resté à zéro était attribué à une plomberie absente ; la plomberie a été
branchée et le PASS est TOUJOURS à zéro, la vraie cause étant qu'aucune preuve
d'écran n'existe PAR GESTE. La plomberie était nécessaire et pas suffisante.
Quand on lève une cause et que le symptôme reste, la cause levée était une
condition, pas LA cause.

**UN NUMÉRO DE LIGNE S'ENLÈVE PLUTÔT QUE DE SE CORRIGER.** Une ancre se retrouve
par son NOM, un numéro se périme à chaque train, et il y en a eu dix-neuf en une
nuit. Quand une citation porte un numéro devenu faux, le réflexe n'est pas de le
rafraîchir mais de le supprimer et de citer l'ancre seule. Ce qui doit garder un
numéro le garde AVEC son hash.

**UN DÉNOMINATEUR QUI DIT SA MARGE VAUT MIEUX QU'UN DÉNOMINATEUR RETENU.** Cas
mesuré : la publication d'un dénominateur était conditionnée à DEUX mesures, et
une seule a été rendue. Le réflexe serait de retenir le chiffre jusqu'à la
seconde ; la meilleure conduite est de le publier AVEC sa marge écrite en toutes
lettres, « jusqu'à 14 liens peuvent y rentrer si un appelant à nom calculé leur
est trouvé ; non radiés ». Un chiffre retenu laisse chacun travailler sur son
estimation privée ; un chiffre qui dit sa marge est utilisable tout de suite et
ne mentira pas quand la marge se refermera.

ET LA SUITE DE CE CAS EST LA MEILLEURE DÉMONSTRATION DE LA RÈGLE : la seconde
mesure a été rendue au tour suivant et LA MARGE S'EST REFERMÉE À ZÉRO. Aucun des
quatorze ne rentre, le chiffre est devenu FERME sans avoir eu à être retiré ni
corrigé, et la phrase de marge s'efface. Un chiffre publié avec sa marge survit
à sa propre incertitude ; retenu, il aurait fait attendre tout le monde pour
aboutir au même nombre.

**UN CHIFFRE QUI NE BOUGE PAS EST UN SIGNAL.** Deux bogues de sonde trouvés par
ce seul moyen, et par leur auteur : une détection d'import lisait un champ `text`
que ses sources ne portent pas (elles portent `zeilen`), donc elle ne trouvait
RIEN ; et la suivante refusait le suffixe `.js` dans le chemin, donc elle
manquait `from "../dokumentation/repository.js"`. Les deux fois, c'est le CHIFFRE
INCHANGÉ qui a averti, pas le code. Quand on améliore un instrument et que son
résultat ne bouge pas, le soupçon va à l'instrument avant d'aller à l'absence.
Même famille que le filtre appliqué après l'extraction, et c'est la troisième
forme de la même loi.

**UNE ABSENCE D'APPELANT PEUT VOULOIR DIRE « LU AU CHARGEMENT », PAS « MORT ».**
Sur quatorze liens sans appelant, TREIZE se lisent au niveau MODULE : le fait est
lu dès que le module est importé, et quatre composants au moins chargent cette
chaîne. « Aucune unité ne l'appelle » était donc vrai ET trompeur à la fois,
puisque aucun geste ne la provoque et qu'elle ne se raye pas pour autant. Ces
treize se classent « à jouer autrement, preuve par le CHARGEMENT », avec leurs
chargeurs nommés. Le quatorzième, lui, est bien du code mort : son nom n'a
qu'UNE occurrence dans tout le dépôt, sa propre définition. Avant de rayer une
lecture sans appelant, chercher si elle s'exécute à l'IMPORT.

ET LA MOITIÉ DE LA RÈGLE QU'ON OUBLIE : UNE CONDITION QUI PORTE DEUX MESURES
N'EST PAS SATISFAITE PAR UNE. Celui qui a posé la condition est le seul à savoir
qu'elle en portait deux, et celui qui rend la première croit de bonne foi avoir
fini. Donc une condition s'énonce avec le COMPTE de ce qu'elle exige, et celui
qui l'a posée vérifie le compte avant d'acter.

**UN NOM QUI NE DIT PAS CE QUE LA VALEUR EST.** Cas mesuré :
`src/diagnose/seiten-abdeckung.json` porte 767 lignes avec un champ `szenario`,
pour 766 valeurs DISTINCTES, dont la chaîne vide qui compte pour une. Donc 765
fonctions NOMMÉES plus 2 lignes sans identifiant, les deux étant sur
`bericht-eingang`, ancres `be-r1` et `be-r2`. Le 766 qui circulait comptait la
chaîne vide comme si c'était une fonction, et le mot « fonctions » ne disait pas
que deux lignes n'en étaient pas. La parade n'est pas de corriger le nombre mais
de changer la forme : un COUPLE, ici couvertes contre sans geste, à la place de
tout compte de lignes. Un couple ne peut pas mentir sur ce qu'il compte, parce
qu'il nomme les deux côtés.

**ON NE DÉPÊCHE PAS UN ROUGE SANS SON HASH, ET ON NE L'ANNULE PAS SANS SA
CAUSE.** La première moitié était déjà une règle, la seconde a été payée après :
un rouge de `kontrollen` ① avait été ANNULÉ parce qu'il était vert à un train
donné, et il est revenu avec une cause NEUVE, mesurée dans un arbre séparé. La
cause : `2026-11-26.kontrolle.json`, qui est ENGENDRÉ, porte des chemins Windows
à antislash là où son générateur rend des slashes. Un rouge annulé sur un vert
d'un autre train n'est pas un rouge résolu, c'est un rouge non expliqué, et il
revient. Même famille que le script qui réécrit un fichier et lui perd ses
antislashs : dès qu'un fichier engendré traverse Windows, la séparation de
chemins est un suspect.

**ON NE TRAVAILLE PAS SUR UN HASH QU'ON N'A PAS VÉRIFIÉ SOI MÊME.** Un hash
qu'on vous donne vieillit en minutes. Trois fois en une journée, et chaque fois
ça a coûté quelque chose : un lot a rejoué sur une tête vieille de huit trains ;
trois rouges ont été dépêchés depuis un train déjà mort ; et deux adjointes se
sont crues mutuellement sur l'état d'une branche, l'une l'ayant mesuré sur le
socle et l'autre sur la branche de l'outil, sans que l'énoncé porte son arbre.
Une tête nommée dans un message est une HYPOTHÈSE datée : on la refetche et on
la relit avant de s'en servir. Un cas qui le dit bien : on avait nommé
`c34193b4b` comme tête d'une branche, la vraie était `b605ece15`, six commits
plus loin.

**LES BANCS COMPARENT DÉJÀ DES QUANTITÉS DÉRIVÉES SEPT CENT VINGT-HUIT FOIS.**
C'est la première chose à savoir avant de lire le reste de cette section :
l'étage ① n'est pas une forme nouvelle qu'on impose, c'est la PRATIQUE DOMINANTE
du dépôt, et les 149 compteurs en dur sont les endroits qui lui échappent. La
consigne ne demande donc pas aux fenêtres d'apprendre une forme, elle leur
demande d'ÉTENDRE la leur.

**LES COMPTEURS ÉCRITS EN DUR, À TRAITER EN TROIS ÉTAGES ET NON EN DEUX.**
Balayage de `src/__tests__/lauf4/`, méthode dite : lignes portant `toBe(`,
`toEqual(` ou `toHaveLength(` suivi d'un nombre, dans les `*.test.js`, sur la
tête 877cbd7c1. Le chiffre brut est de 276, et il ne faut PAS le traiter en bloc,
parce qu'il mélange trois choses que les trois étages distinguent justement :
QUATRE-VINGT-DIX assertions portent un nombre de dix ou plus, CINQUANTE-NEUF un
nombre de deux à neuf, et CENT VINGT-SEPT un `0` ou un `1`. Ces cent vingt-sept
sont presque toutes des LOIS, zéro faute ou exactement un résultat, et les trois
étages les laissent où elles sont : les convertir serait du travail pur. La
famille à traiter est donc de 149 et non de 276, et un compte brut aurait envoyé
cent vingt-sept assertions dans une conversion dont elles n'ont pas besoin.

UNE QUATRIÈME NATURE, et elle corrige la lecture de la carte : une assertion est
une MESURE du monde, une LOI, ou une IDENTITÉ. L'identité est une valeur CHOISIE
PAR LE TEST lui même, fixture synthétique en dossier temporaire ou sol figé, et
relue en sortie du MÊME appel. Deux cas vérifiés :
`porte6-maigrir.test.js:219`, `expect(neu.summe.gesten).toBe(101)`, et
`banc-last.test.js:124`, `expect(PLAN.schichten).toHaveLength(16)`. Les
convertir aurait AFFAIBLI une vérification exacte sans rien gagner, parce
qu'elles ne mesurent pas le monde : elles vérifient que l'appel rend ce qu'on lui
a donné.

DONC LA TAILLE DU NOMBRE NE DIT PAS SA NATURE. Un `101` tombe dans
« dix-et-plus » sans être une mesure. La carte des trois colonnes reste le bon
OUTIL, et sans elle 276 assertions seraient parties en conversion au lieu de
149 ; mais elle désigne des CANDIDATES, et seule la LECTURE de l'assertion
tranche.

**ET C'EST UNE MÉCANIQUE GÉNÉRALE, PAS UN ACCIDENT : UN CRITÈRE DE TRI PROMU EN
CRITÈRE DE DÉCISION PARCE QU'IL EST PRATIQUE.** Deux fois en une nuit. La taille
du nombre, bonne pour trier les compteurs et mauvaise pour juger leur nature. Et
« ni bouton, ni lien, ni champ, donc constat », bon premier tri des ancres qui
refusait des gestes réels, le test fiable étant le GESTIONNAIRE ou le CURSEUR. Un
critère bon marché sert à TRIER et ne sert pas à JUGER, et la tentation de le
promouvoir vient de ce qu'il est commode, jamais de ce qu'il est juste.

Un relevé antérieur annonçait 85 sur 28 fichiers avec un seuil à deux chiffres,
ce qui était un PLANCHER et le disait. L'ordre de préférence : ① partout
où c'est possible, comparer un ENSEMBLE et non un compte, ce qui est plus strict
ET ne périme jamais, puisqu'un ensemble ne change que quand la chose change ;
② là où le nombre EST la chose mesurée, le lire dans un fichier de mesure posé
dans le MÊME geste que les données ; ③ et ne garder un littéral que comme
PLANCHER, jamais comme égalité, un plancher ne rougissant que si l'on RECULE.

LA FORMULE LA PLUS COURTE DE L'ÉTAGE ①, tirée de trois conversions réelles : on
ne remplace pas un chiffre par un autre chiffre, on remplace un chiffre par SA
SOURCE. Les trois cas : quatre fois le même « vingt » recopié, dont un redondant
retiré parce qu'un test de bijection faisait déjà le travail sans aucun littéral ;
un `450` qui était un calcul à la main, 480 moins 30, remplacé par un APPEL à la
fonction SQL qui pose la règle ; et un `22` dérivé des dates déjà affirmées deux
lignes plus haut. Et l'étage ③ posé dans le même mouvement : un plafond sur le
VRAI registre, qui ne rougit que si la liste REMONTE, posé à 222 et déjà recalé à
207 dans le commit qui retirait quinze éléments devenus couverts.

**LA FRONTIÈRE DE MA PROPRE MÉTHODE, nommée parce qu'elle a failli faire croire
à un trou de répertoire.** Un banc manquait à la carte des compteurs et l'on a
cherché s'il vivait hors du répertoire balayé. Mesuré : il est DEDANS,
`src/__tests__/lauf4/heritage.test.js`, 305 lignes, et il porte ZÉRO assertion
des trois formes relevées. Sa frontière n'est pas le répertoire mais la FORME :
le balayage ne voit qu'un nombre LITTÉRAL directement dans `toBe(`, `toEqual(` ou
`toHaveLength(`. Ce banc compare ses quantités autrement,
`expect(zeilen.length).toBeGreaterThan(0)`, `expect(parId.size).toBe(zeilen.length)`,
et plusieurs `expect(<expression booléenne avec .length > n>).toBe(true)`. Donc le
balayage est aveugle à `toBeGreaterThan`, à un `toBe` dont l'attendu est une
VARIABLE, et à un nombre caché dans une expression. C'est la loi des faux négatifs
appliquée à l'instrument de cette doctrine même, et la seule parade est de dire la
forme à côté du chiffre.

Et une conséquence qui va dans le bon sens : `expect(parId.size).toBe(zeilen.length)`
est DÉJÀ une comparaison d'une quantité dérivée contre une autre, c'est à dire
l'étage ① bien fait. Un banc absent de la carte peut être absent parce qu'il n'a
rien à convertir.

LE SECOND BALAYAGE A DONC ÉTÉ FAIT EN CLASSANT ET NON EN COMPTANT, et il ajoute
ZÉRO conversion. Les trois formes manquées : 133 BORNES littérales
(`toBeGreaterThan` et ses variantes), qui sont déjà des planchers, c'est à dire
l'étage ③ ; 728 attendus VARIABLES, qui sont déjà des comparaisons dérivées,
c'est à dire l'étage ① ; et 21 littéraux CACHÉS dans une expression, dont 20 dans
un seul fichier. Les vingt et un ont été lus un par un : ce sont tous des seuils
de longueur minimale sur des champs de texte, `length > 0`, `> 5`, `> 10`, `> 20`,
`> 40`, et un `akteur === 0`. Des LOIS, pas des mesures. La liste reste donc à
149, et annoncer « 149 devenus 170 » aurait envoyé onze fenêtres corriger des
assertions qui sont justes. LA FORME DÉSIGNE OÙ REGARDER, SEULE LA LECTURE
TRANCHE, et c'est vrai du second balayage comme du premier.

**LES TROIS NATURES D'UNE FERMETURE, et un tableau de verts qui ne les distingue
pas donne une sécurité qu'il n'a pas.** STRUCTURELLE quand le banc est réancré au
composant, donc il suivra le code. PAR LE REGISTRE quand la donnée revient mais
que le banc compare toujours un nombre, donc il tiendra jusqu'au prochain
mouvement. FRAGILE quand le vert dépend d'une régénération que quelqu'un doit
refaire à chaque train, donc il tombera dès que ce quelqu'un oubliera. Les trois
se disent, elles ne se comptent pas ensemble.

LE CRITÈRE QUI LES SÉPARE, et il est opératoire : regarder si le GÉNÉRATEUR a
changé, ou seulement sa SORTIE. Générateur changé, la fermeture est structurelle ;
sortie seule, elle est fragile ou par le registre.

ET LA CONSÉQUENCE QUI AGRANDIT LA LISTE AU LIEU DE LA RÉDUIRE : **UN VERT FRAGILE
EST DU TRAVAIL RESTANT.** Deux cas gardés sur la liste de conversion pour cette
raison : un banc vert PAR LE REGISTRE, dont les constats manquants sont revenus
mais qui compare toujours un nombre ; et un banc vert PAR LA RÉGÉNÉRATION à trois
trains de suite, dont le rouge reviendra au premier train qui l'oublie. Deux
verts qui ne garantissent rien pour demain, à côté de deux autres réancrés au
COMPOSANT qui garantissent pour toujours et sortent de la liste. La distinction
doit donc vivre DANS la carte des bancs et pas seulement dans cette doctrine :
une colonne qui mélange les quatre annonce une sécurité qu'elle n'a pas.

**ET LE PENDANT POSITIF DE « UN BANC QUI N'A JAMAIS ÉCHOUÉ NE PROUVE RIEN » :
UN GARDIEN QUI ROUGIT PARCE QUE L'APP A PROGRESSÉ A FAIT SON OFFICE DEUX FOIS.**
Une fois en chassant le défaut qu'il surveillait, une fois en signalant que sa
propre loi avait vieilli. Le cas : `gardien-cockpit-jour-semaine` rougit parce
qu'un lot a remplacé une arithmétique de dates par des jours de Berlin, c'est à
dire exactement l'amélioration que ce gardien appelait. On met alors la LOI à
jour chez son propriétaire, on ne rend pas la ligne. Avec le motif qui vaut
au delà du cas : une loi écrite en arithmétique dérive, une loi écrite en jours
de Berlin ne dérive plus.

**TROIS FAÇONS D'ATTRIBUER UN BANC, ET LA TROISIÈME TRANCHE.** L'EN-TÊTE dit ce
que l'auteur a voulu ANNONCER. Le DOMAINE DU LOT dit ce qui est PLAUSIBLE. Le
COMMIT DE CRÉATION dit ce qui S'EST PASSÉ, par
`git log --follow --diff-filter=A -- <fichier>`. Les deux premières se
contredisent parfois, la troisième tranche parce qu'elle est un FAIT et non une
déclaration, et elle fonctionne même quand l'en-tête est absent.

Mesuré sur les SEPT bancs sans en-tête, dont l'attribution avait été faite au
domaine faute de mieux : le commit de création confirme les SEPT, `bilan` à K13,
`banc-vergleich`, `banc-spielen` et `banc-last` à K2, `deckung-plan` à K11,
`register-tafel` à K12, `heritage` à K8. Donc le domaine avait raison sept fois
sur sept, et pourtant il fallait le vérifier : une attribution plausible n'est
pas une attribution sûre, et c'est une attribution fausse qui avait coûté trois
trains de collisions sur un autre banc. Vérifier a coûté une minute par fichier
et a transformé sept suppositions justes en sept faits.

**UN EN-TÊTE SE CORRIGE PAR SON PROPRIÉTAIRE, DANS LE MÊME GESTE QU'AUTRE
CHOSE.** Trois raisons, et la troisième décide. Un en-tête corrigé par quelqu'un
qui ne touche pas au fichier est une main de plus dans un banc PARTAGÉ, ce qui
est la collision qu'on cherche à éviter. Le geste est gratuit quand il s'ajoute à
un travail déjà en cours et coûte un aller-retour quand il voyage seul. Et
surtout : l'en-tête dit ce que l'AUTEUR a voulu annoncer, donc le propriétaire
est le SEUL qui puisse l'écrire sans mentir une seconde fois. Un banc qui n'a
rien d'autre à corriger reçoit sa ligne de son propriétaire, seule.

**S'ARRÊTER AVANT LA FAUTE COÛTE UNE QUESTION, S'ARRÊTER APRÈS COÛTE UNE
ANALYSE.** Quatre fenêtres l'ont fait dans la même nuit, et le cas le plus net :
un rapport invoquait deux fois « le cas de référence » par analogie sans jamais
le NOMMER, et deux listes pouvaient être la bonne. La fenêtre a refusé de
deviner laquelle avant d'engager son analyse, et a demandé. Une question coûte
un tour ; une analyse bâtie sur la mauvaise liste coûte l'analyse, plus le temps
de découvrir qu'elle était fausse, plus la défiance de ceux qui l'avaient lue.

**ET UN TITRE QUI MENT EST UN DÉFAUT, PAS UN DÉTAIL.** Vérifié :
`gardien-cockpit-jour-semaine.test.js` s'intitule « le jour de semaine du Cockpit
(App.jsx, …) » alors qu'il lit `src/legacy/App.jsx`. Le fichier a déménagé, le
banc a suivi, le titre est resté. Un lecteur qui cherche la couverture d'`App.jsx`
le croira couvert, et c'est un autre fichier qui l'est. Un en-tête de banc est lu
comme une donnée, donc il se corrige comme une donnée, et c'est aussi lui qui dit
à qui le banc appartient.

ET LA CONDUITE QUI VA AVEC, qui compte autant que la règle : NE PAS confier les
vingt-huit fichiers à une seule fenêtre. Ce sont des bancs PARTAGÉS, et une
fenêtre qui en réécrit vingt-huit entrera en collision avec tous les lots qui
les touchent. Chaque banc se convertit par le lot qui le TIENT, un fichier à la
fois, le compte des 85 servant de feuille de route.

**UN LOT QUI AMÉLIORE UNE MESURE DOIT PRÉVENIR LE LOT QUI TIENT LE RELEVÉ.** Un
rouge qui dit « relance l'instrument » n'est pas un défaut, c'est un BÉNÉFICE
qui attend d'être inscrit, et seul celui qui tient l'instrument peut l'inscrire.
Cas mesuré : les nouveaux gabarits d'une fenêtre rendent neuf gestes jouables,
3 169 vers 3 178, et les fautifs tombent de 2 541 à 2 532 ; son banc rougit donc
en disant que le tableau est en retard, alors que rien n'est cassé. Mais le
tableau et son générateur appartiennent à une AUTRE fenêtre. Faute de le dire à
celle là, le rouge reste et la fenêtre suivante qui le croise cherchera un
défaut qui n'existe pas, exactement comme le « 777 sur 779 » qui a circulé une
nuit entière avant qu'un recompte ne le tue. Avant de supposer un défaut devant
un rouge d'instrument, RELANCER L'INSTRUMENT pour mesurer l'écart, puis prévenir
son propriétaire avec les deux chiffres.

**UN ORDRE DE PRÉSERVATION SE VÉRIFIE COMME UN DÉFAUT : EN OUVRANT L'OBJET.**
« Étiquette X avant de supprimer Y » n'est pas une instruction, c'est une
HYPOTHÈSE sur l'endroit où vit le contenu. Cas mesuré : l'ordre était
d'étiqueter le socle de l'époque avant de supprimer une branche de préparation,
et les cinq sorties signées qu'il fallait sauver n'étaient pas dans ce socle mais
dans le commit de FUSION posé au dessus. L'étiquette demandée aurait préservé un
arbre et perdu exactement ce qu'elle devait garder, et personne ne l'aurait su
avant d'en avoir besoin, c'est à dire trop tard. Les quatre gestes, dans cet
ordre : ouvrir l'objet et comparer les empreintes de ce qu'on veut garder ;
étiqueter le commit qui les porte VRAIMENT ; contrôler que le contenu est
joignable PAR l'étiquette ; revérifier APRÈS la suppression. C'est la seule
façon de supprimer sans pari.

ON NE CONTOURNE PAS UNE QUESTION, ON LA LAISSE OUVERTE EN LE DISANT. Une
question qu'on cesse de pouvoir poser n'est pas une question résolue. C'est la
jumelle de la loi de la section F sur les faux négatifs : les deux disent qu'un
dossier doit porter ce qu'il ne sait pas.

**UNE MESURE QUI TOMBE DANS UN SLOT PRÉPARÉ CONCLUT ; UNE MESURE QU'ON INTERPRÈTE
APRÈS COUP SE DISCUTE.** Pratique d'une fenêtre voisine, reprise ici parce
qu'elle est la parade la moins chère à toutes les lois de cette section. Avant de
lancer une mesure dont le résultat doit TRANCHER, on écrit les DEUX hypothèses
et **ce que la mesure devrait montrer dans chacune**. Sa forme, sur cinq cas où
le code ne départageait pas : « au moins une ancre propre à l'arrivée nue → la
chaîne est juste, l'écran s'ouvre, l'échec vient d'ailleurs ; aucune → il manque
un pas, à chercher dans le code », avec l'hôte, le profil et les ancres à relever
nommés d'avance. Un relevé écrit APRÈS la mesure se plie à ce qu'on espérait ; un
relevé écrit AVANT force le chiffre à dire oui ou non. C'est aussi ce qui rend un
« je ne sais pas » publiable : le slot vide se voit.

**ET LE MÊME RÉFLEXE DANS UN BANC : UN BANC DE CONTRAT IMPORTE LE JUGE AU LIEU DE
RECOPIER SA RÈGLE.** Conséquence directe de la loi des deux têtes. Un banc qui
écrit « le gabarit passe » en dur devient faux dès qu'une branche change de
sémantique ; un banc qui calcule
`const GABARIT_EST_JOKER = motifPasst("Kollision: {key}", "Kollision: state:material")`
à l'exécution, puis affirme ce qui est vrai des DEUX côtés, LIT la maison au lieu
de la présumer. Sa variante pour une règle qui voyage en patch : importer le
module en bloc, garder un drapeau « la règle est-elle présente ici », et se
déclarer SAUTÉ là où elle ne l'est pas, au lieu de rougir chez son livreur ou de
se taire chez son destinataire. Deux fenêtres ont écrit ce banc le même jour, au
préambule identique à l'octet, l'une défensive et l'autre directe : la directe
gagne une fois la règle posée, et le garde défensif n'a plus d'objet.

## I. La carte des instruments

Tout relevé dit par quel INSTRUMENT il a été obtenu, et dans lequel des trois
états : MESURÉ PAR MOI, LU SANS JOUER, PAS JOUÉ. Un « lu sans jouer » reste une
lecture honnête, mais il ne se compte pas comme une mesure, et un « pas joué » ne
se compte pas du tout.

ET DEUX COLONNES QUI ONT DÉJÀ ÉVITÉ DEUX FAUX, à porter pour chaque instrument :
① l'instrument ÉCRIT-il quand on le joue ; ② son code de sortie veut-il dire ce
qu'on croit. Mesuré : DEUX instruments de mesure sur TROIS salissent l'arbre
qu'ils mesurent, et AUCUN ne le dit dans sa documentation. Un instrument qui
écrit en mesurant n'est pas disqualifié, mais il doit être joué dans un arbre
séparé et le relevé doit le dire.

Le thermomètre a quatre éléments et pas un de moins : l'instrument NOMMÉ, le
DÉNOMINATEUR, le HASH, et un rejoueur INDÉPENDANT de celui qui tient l'outil,
dans un arbre séparé, puisque l'outil écrit sa propre table.

## J. Chiffres de cadrage

Sur les 2 160 ancres du dépôt, **1 444 sont des CONSTATS et non des gestes** :
deux sur trois se prouvent par leur seule présence, gratuitement. C'est la voie
la plus large et la moins chère du test.

Premier chargement : 110 s provisionnées en local, 2 à 5 s mesurées au cloud.
Une séance rapide AU CLOUD n'est pas suspecte ; en local elle le reste.

Quatre des quatorze cas « D » ne sont sans voie que sur une base VIDE : ce qui
leur manque n'est pas une voie mais une BASE, et à défaut ils se prouvent par
lecture de la source au banc, comme le dépôt le fait déjà pour D1.
