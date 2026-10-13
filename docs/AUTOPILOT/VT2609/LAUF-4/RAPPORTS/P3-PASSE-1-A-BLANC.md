# Passe 1, einsatzleiter — passe À BLANC, et ce qu'elle a trouvé

**Ce document ne livre pas 20 verdicts.** Il livre 4 verdicts tenables, 1
abstention, 2 défauts mesurés dans la table du brief, et 3 défauts dans mon
propre instrument. Les 16 « échecs » du journal brut sont, pour l'essentiel,
**les miens** — et les présenter comme des échecs de l'app serait refaire
exactement la faute que le brief raconte (« elle devinait l'hôte dans le titre
de l'inventaire et donnait 19 hôtes faux sur 42 »).

## Le sol, daté avant de mesurer

| | |
|---|---|
| arbre **JOUÉ** | `1b8915e7d` (ma fusion du socle `b0dacaaae`, train 9) |
| serveur | `node node_modules/vite/bin/vite.js --port 5199 --strictPort` depuis **mon** arbre, app ouverte **par URL** — jamais `preview_start` par nom |
| garde de provenance | `ok: true`, **sortie 0 lue sans redirection** · `serveur: "vite-dev"` · barre ① nommée par la garde · 194 morceaux balayés · `zero_fiable: true` |
| référence | `4fb68befc` — le checkout principal du piège — matérialisé par `git worktree add` |
| marqueurs barre ①, relevés AVANT | `kastenFortsetzen` **2** · `WOCHENPLAN_DICHTE_KEY` **3** · `uebersetzungenLaden` **3** · `zeilenOrdnen` **2** · `App.jsx` 1 631 786 octets |
| ancres de porte relues | **52 vivantes, 0 morte, 0 composée** |
| horloge | **aucune injection** — la date du conteneur (13.10.2026) tombe dans KW42, donc `--tag 2026-10-12` est déjà la semaine courante du sol. L'app a bien rendu `/plan/kw42-2026`. |
| instrument | le mien, par la **route du harnais** (`?dev=dispo` puis la tuile « Einsatzleitung ») — l'officiel ne démarre pas au cloud, voir `P3-GARDE-DE-PROVENANCE.md` et plus bas |
| fautes de page | **0** sur toute la passe |

Rien n'a été écrit dans le monde : aucun envoi, aucune suppression, aucune
confirmation, aucun des dix-huit verbes, aucune des six ancres-panneaux
cliquée, et l'abstention tenue.

## Les quatre verdicts tenables

| écran | forme | la preuve |
|---|---|---|
| `nk-register` | **OUVERTE_A_L_ARRIVEE** | `nk.schirm` et `nk.kopf` présentes à l'arrivée sur `abweichungen`, sans aucun pas |
| `unterkunft-entscheidung` | **OUVERTE_A_L_ARRIVEE** | `unterkunft-entscheidung` présente à l'arrivée sur `unterkunft` |
| `unterkunft-uebersicht` | **OUVERT_PAR_LE_PAS** | `unterkunft.uebersicht.alarm` **naît** du clic sur `unterkunft.seg-uebersicht` |
| `kontrolle-vorbereiten` | **ABSTENTION** | écrit au montage ; la seule garde sûre (`vorbereitung.refus = kein_tag`) n'est pas prouvée à l'écran |

Deux des quatre sont des `OUVERTE_A_L_ARRIVEE`, la forme que le cadrage
annonçait comme majoritaire — et que l'ancienne version du vérificateur
comptait en échec.

---

# A. DEUX DÉFAUTS MESURÉS DANS LA TABLE DU BRIEF

Mesurés à l'écran, pas déduits : j'ai relevé **toutes** les entrées de menu
réellement rendues par chaque profil.

## A.1 `ln` n'est pas au menu d'einsatzleiter

Le profil einsatzleiter rend **35 entrées de menu**, et `ln` n'en est pas.
Liste mesurée : `abweichungen · abwesenheiten · antr · assistent · bilanz ·
cockpit · datencenter · dokumentation · durchfuehrung · fahrgemeinschaft ·
fzadac · fzereignis · fzfahrten · fzfuehrerschein · fzliste · fzpostfach ·
fzprotokoll · fzwartung · fzzuord · konto · lage · lohnauto · material ·
matverfolgung · monat · msgs · notation · plan · postfach · quartal ·
showroom · todos · unbest · unterkunft · wa`.

Deux écrans du brief lui sont assignés avec l'hôte `ln` :

- **`ln-postfach`** — le brief dit « 2 portes, `dateien` en second » : c'est
  donc la seconde porte qu'il faut jouer sous ce profil, et la première est
  inatteignable ici. À trancher : la table doit nommer `dateien` en premier
  pour einsatzleiter, ou l'écran appartient à une autre passe.
- **`erfahrung-karte`** — le brief le tranche « **LN seul** », au motif que les
  montages sous `unterkunft` et `matverfolgung` portent la même ancre. Sous
  einsatzleiter, « LN seul » le rend **inatteignable**. Or `unterkunft` et
  `matverfolgung` sont tous deux au menu de ce profil. Soit l'écran se mesure
  sous master (qui a `ln`), soit la règle « LN seul » doit admettre une
  exception de profil.

Cause nommée pour les deux : `l'hôte n'est pas au menu de einsatzleiter` — ce
n'est **pas** un échec d'ancre.

## A.2 `kalender` n'est pas au menu de master

Master rend **68 entrées**, et `kalender` n'en est pas. L'écran
`buero-kalender` lui est assigné avec l'hôte `kalender`. D'après le relevé des
voies sûres, le Büro-Kalender se trouve par **VERWALTUNG → « Lohn-Monat » →
Büro-Kalender** ; les candidats au menu sont `lohnmonat` et `monat`. Le nom
`kalender` du registre n'est donc pas un id de vue.

À vérifier avant la passe 2, et à corriger côté registre ou côté brief — pas
par une supposition de ma part.

---

# B. TROIS DÉFAUTS DANS MON INSTRUMENT, ET LEURS CORRECTIFS

C'est la vraie récolte de cette passe à blanc.

## B.0 Et d'abord, une correction à la règle elle-même : la balise ne suffit pas

La règle « ce qui n'est ni bouton, ni lien, ni champ est le panneau » est une
bonne heuristique, et c'est celle que j'avais câblée. **Elle a une exception
mesurée, et elle m'a coûté cinq écrans.**

Sondé dans le raster du Wochenplan : la case est
`div.wm-card[data-anker="wochenplan.karte"]` — **un `<div>`**, donc un
« constat » selon la règle de la balise. Mais elle porte un **curseur
pointeur** et un gestionnaire de clic, et c'est **elle qui ouvre le détail du
Kasten** (`onKastenOeffnen={(bi)=>openKasten(bi)}`). Refuser de la cliquer
ferme toute la famille des cases.

**Le test fiable n'est donc pas la balise, c'est le geste** : un élément est un
geste s'il a un gestionnaire de clic **ou** un curseur pointeur, quelle que
soit sa balise. La balise reste le bon premier tri — elle attrape les six
ancres-panneaux, qui sont bien des `<div>` sans curseur pointeur — mais elle
doit être doublée du curseur, sinon elle refuse des gestes réels.

## B.1 Une ancre de porte est souvent un CONTENEUR, et le geste est son enfant

Mon instrument regarde ce qu'est une ancre avant de la cliquer — c'est juste,
et c'est la règle. Mais il s'arrêtait là et concluait à l'échec. Or **quand
l'ancre de porte est un conteneur, le geste réel est un de ses enfants**, et le
registre nomme le panneau, pas le bouton.

Mesuré, cinq fois dans cette seule passe : `assistent.reiter` est un `<nav>`,
`assistent.faden` un `<div>`, `josan-tiroir.tor` un `<div>`,
`schale-schirm-titel` un `<div>`, `wochenplan.raster` un `<div>`.

Et l'enfant existe, nommé, à côté : sous `assistent.reiter` vivent
`assistent.reiter-heute`, `-auftraege`, `-gespraech`, `-verlauf`,
`-favoriten` — tous des boutons. **La règle qui s'en déduit** : si l'ancre de
porte est un conteneur, chercher un descendant cliquable, et **préférer celui
dont le nom prolonge celui du conteneur**. C'est une règle de lecture du
registre, pas une astuce.

## B.2 La chaîne du registre omet le PRÉALABLE, et le préalable n'a pas d'ancre

Cinq écrans de la famille `plan` ont échoué chez moi parce que **aucun maillon
de leur chaîne n'existe à l'arrivée** : `phasec.anr-wahl`,
`plan.import-vorschau`, `plan.schicht-detail`, `sd-nachweis`,
`wochenplan.zelle.zusatz`. La cause n'est pas « ancre absente » : c'est que
leur chaîne **commence à l'intérieur d'une case ouverte**.

Vérifié dans la source : `wochenplan.zelle.zusatz` est rendue dans le détail
d'un Kasten (`<div className="k2-strip k2-zusatz">`, sous `D.z`). Le détail
s'ouvre par `openKasten(bi)`, atteint depuis le raster par
`onKastenOeffnen={(bi)=>openKasten(bi)}`.

**Et voici le point qui intéresse la campagne : ce geste préalable ne porte
AUCUN `data-anker`.** Une passe qui ne vise que des ancres ne peut donc pas
l'exécuter ; il faut le viser par sa classe. Le relevé de l'hôte `plan` le
confirme : à l'arrivée, 321 ancres dont 39 gestes hors menu, et **aucune
ancre `wochenplan.zelle*`** — les gestes offerts sont
`wochenplan.schichten`, `wochenplan.soll`, `wochenplan.duplizieren`,
`wochenplan.zeile-hoch/-runter/-loeschen`, `wochenplan.oben/unten`.

Deux conséquences utiles : la chaîne de ces cinq écrans devrait nommer son
préalable, et le raster gagnerait une ancre sur le geste qui ouvre une case.
En attendant, mon instrument l'ouvrira par classe et le **dira** dans la ligne.

Au passage, deux des six ancres-panneaux se révèlent atteignables ici :
`wochenplan.soll` et `wochenplan.schichten` sont les gestes qui ouvrent
`wochenplan.soll-bogen` et `wochenplan.schichten-bogen`. Elles restent
**non cliquées** : ces deux panneaux se constatent.

## B.3 Un voile a traversé une frontière d'écran

`nav-lupe` a rendu `ancre COUVERTE : 1 voile(s) à l'arrivée`. La cause est
chez moi : la fermeture de fin d'écran n'a pas été refaite **avant** la mesure
suivante. La règle du brief est explicite et je ne l'appliquais qu'à moitié :
refermer **avant d'arriver** ET **avant de repartir**, et **vérifier** que le
voile est parti. C'est corrigé dans la boucle, pas dans ma vigilance.

Et `nav-favoriten` a échoué sur un clic refusé : `menue-oeffnen` est le
burger, **invisible à 1600 px** puisque la barre latérale est déjà dépliée. Mon
code tolérait déjà ce cas ailleurs ; la chaîne du brief le nomme comme un pas,
alors qu'à cette largeur il n'y en a pas.

---

# B.4 LE RISQUE EST RENVERSÉ SUR QUATRE ÉCRANS : CE N'EST PAS UNE FAUSSE PREUVE, C'EST UNE FAUSSE ABSENTE

Consigne de la coordination, et elle change la lecture de mes échecs. Sur
`wochenplan-zelle-zusatz`, `wochenplan-material`,
`stammdaten-kombinationen` et `nav-favoriten`, **les ancres de preuve sont à
l'arrivée : aucune ne naît d'un geste.** Ce sont des morceaux **du panneau
lui-même**, conditionnés aux **données** — et non des conteneurs de la coque de
l'hôte, comme l'était `datencenter.blicke`. Donc `OUVERTE_A_L_ARRIVEE` y est un
verdict **vrai** : le panneau est monté sans geste, c'est sa nature.

**Le danger est donc l'inverse de celui que je surveillais** : sur un monde
vide l'ancre manque, et lire cela comme un défaut serait un faux. C'est
`PAS_ENCORE_NEE` — ou plus exactement « la base ne porte pas ce qu'il faut
montrer », la famille des cas « D » qui manquent d'une base et non d'une voie.

**Conséquence pour mes lignes** : sur ces quatre, la ligne porte désormais
**l'état de la base** à côté du verdict — combien de lignes, combien de
favoris, la case portait-elle un Zusatz. C'est câblé dans l'instrument v2.

**Et un cas qui se retourne** : l'ancre de `wochenplan-zelle-zusatz` est
`wochenplan.zelle.zusatz.leer`, et elle n'apparaît **que si le Zusatz est
VIDE**. Un monde vide l'**aide** au lieu de la cacher. Si je la trouve absente,
cela veut dire que **quelque chose est rempli** — pas que rien ne l'est. C'est
le contraire exact de l'intuition.

**Et cet écran n'a rien à prouver au sens de la porte 3** : il n'a aucune ancre
née d'un geste, son ancre de porte est la bande elle-même, présente à
l'arrivée, et sa seule ancre de preuve est le texte du cas vide. C'est une
ligne du lot de K16 — la grille du Kasten n'a pas d'ancre stable par champ — et
non un écart de ma passe. Si K16 pose le schéma jour + champ + ligne, l'écran
devient prouvable ; sans elle il ne l'est pas, et ce n'est pas mon échec.

# C. UN ÉCRAN QUI NE SE PROUVE PAS SANS ÉCRIRE : `nav-favoriten`

Vérifié dans la source : `{merk.favoriten.length>0 && <div … data-anker="menue-favoriten" …>}`.
**Sans favori, le groupe n'existe pas** — l'ancre est donc `PAS_ENCORE_NEE`, et
ce n'est pas un défaut.

Mais pour la faire naître, il faut **créer un favori**, c'est-à-dire jouer
`nav.favorit`, qui appelle `merkSetzen` : une écriture. Légère — elle reste sur
l'appareil et ne touche pas le métier — mais une écriture. C'est donc le même
arbitrage que la famille « écrit sur l'appareil, pas dans le métier » de
`P3-ECRITURES-SANS-GESTE.md`.

**Je ne tranche pas**, je nomme : soit la campagne accepte explicitement une
écriture de préférence d'appareil pour cet écran et l'écrit dans la preuve,
soit `nav-favoriten` rejoint les abstentions. C'est une décision de doctrine.

---

# D. Ce que la passe 2 doit emporter

1. La chaîne corrigée de `datencenter-blicke-suche`, transmise par la
   coordination : jouer `datencenter.suche.volltext` (pur bascule,
   `setVolltext((v) => !v)`), et prouver par **`datencenter.suche.stand`
   seule** — `datencenter.blicke` est le `role="tablist"` présent dès
   l'arrivée, et `datencenter.suche.volltext` est le bouton lui-même.
2. Pour les **cinq écrans où le panneau et l'hôte sont le même fichier**
   (`wochenplan-zelle-zusatz`, `wochenplan-material`,
   `stammdaten-kombinationen`, `nav-favoriten`, `datencenter-blicke-suche`),
   lire la condition de montage **dans le code** avant d'accepter la preuve.
   Deux sont déjà faits ici : `wochenplan.zelle.zusatz` exige une case ouverte,
   `menue-favoriten` exige un favori.
3. L'hôte de `buero-kalender` à trancher (A.2) avant de dépenser le navigateur.
4. **37 mesures, pas 42** : les cinq lectures du train 4 sont déjà mesurées et
   vérifiées une par une contre le registre.
