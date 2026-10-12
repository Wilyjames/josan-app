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
Vite depuis cette racine : le serveur a servi l'`App.jsx` de Wilfrid, pas le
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
fenêtres, ce qui est à Wilfrid, ou jouer ces cinq lectures dans le cloud
« Josan LAUF 4 Écran », ce qui est à la coordination.
