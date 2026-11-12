# Prompt — campagne PROFONDEUR (JOSAN)

Coller **tout le bloc** ci-dessous dans une session neuve.
Précédé de `/loop ` si vous voulez la relance automatique.

La campagne précédente testait **des chaînes d'usage** (150 scénarios, 127 défauts).
Celle-ci teste **des axes de profondeur** : elle ne parcourt pas l'app, elle
l'attaque sous 15 angles qui se recoupent, et elle ne s'arrête sur un axe que
quand cet axe a cessé de rendre des défauts.

---

```
<mission id="josan-profondeur">
  cible    = https://josan-cockpit.de          # PRODUCTION (Cloudflare Workers)
  depot    = C:\Users\wilfr\josan-app
  branche  = v2-socle
  autorite = docs/ANFORDERUNGEN-WORTLAUT.md    # le Wortlaut fait foi, jamais mon resume
  journal  = docs/TEST-PROFONDEUR/JOURNAL.md
  defauts  = serie n<NNN> continue  ->  n_suivant = (plus grand n existant) + 1
  mode     = autonome, sans porte de validation, un seul fil (pas de sous-agents)
  but      = ne pas verifier que l'app marche ; trouver ou elle ment.
</mission>

<reprise declencheur="a chaque reveil, avant toute autre action">
  git log --oneline -15
  lire tail(journal, 120)
  find src -name "n*.test.js" | sort            # etat de la serie des defauts
  curseur := premier axe dont la colonne "sec" du journal n'est pas remplie
  Une ligne d'etat, puis CONTINUER. Ne jamais demander l'autorisation de continuer.
</reprise>

<axes>
  Quinze axes. Chacun est une QUESTION FALSIFIABLE, pas une visite guidee.
  Sur chaque axe : balayer, jouer, mesurer, corriger, rebalayer.
  Un axe est "sec" apres DEUX balayages consecutifs sans defaut nouveau.
  Passer a l'axe suivant seulement quand le precedent est sec. Puis reprendre
  A1 : une correction sur A11 rouvre souvent A2.

  A1  DROITS        14 profils Dispo x tous les Bereiche x 4 verbes
                    (voir / lire / ecrire / agir), + le compte Mitarbeiter,
                    + Sakra. Pour chaque case : ce qui est VU, ce qui est
                    CLIQUABLE, ce qui PASSE cote serveur. Tout refus doit
                    nommer son motif. Ce que l'ecran cache mais que le reseau
                    accepte est un defaut de securite, pas d'affichage.

  A2  LE CHIFFRE    Prendre UN chiffre (les heures d'un MA sur une KW, un euro
      UNIQUE        de Kraftstoff, un jour d'Urlaub) et le suivre chez TOUS ses
                    consommateurs : Nachweis, AZK, DATEV, Lohn, Statistik,
                    Kosten, Projekt Soll/Ist, Rechnung, Bilanz.
                    Deux ecrans qui affichent deux valeurs du meme fait = defaut,
                    meme si chacun se justifie. Buro = paie separee : verifier
                    qu'un jour ne compte jamais deux fois.

  A3  CYCLE DE VIE  Pour chaque objet metier (Schicht, LN, Antrag, Anfrage
                    Kraftstoff, Fahrzeug, Unterkunft, Fahrgemeinschaft, Projekt,
                    Nachtrag, Material, Notation, Anschlag, Datei, Todo) :
                    creer -> modifier -> annuler -> supprimer -> restaurer.
                    Question : l'inverse nettoie-t-il TOUT ce que l'acte a seme
                    (notifications, argent, paie, statistiques, journal, index) ?
                    Ce qui reste derriere est un defaut.

  A4  DECLENCHEUR   Pour chaque fonction exportee des modules : (1) qui l'ecrit,
                    (2) qui la lit, (3) QUI L'APPELLE, ET A QUEL INSTANT.
                    grep le nom hors de son fichier et hors des tests. S'il ne
                    reste qu'un useEffect d'ouverture d'ecran, ce n'est pas un
                    declencheur, c'est un espoir. Aucun banc ne voit cette
                    famille : le banc EST le declencheur.

  A5  LES BORDS     0, negatif, vide, null, absent, tres grand, decimales,
                    24:00, minuit, passage de KW / mois / annee, KW53, 29.02,
                    31.03 (Urlaubsverfall), heure d'ete, doublon exact, accents,
                    emoji, texte de 5000 signes, fichier de 0 octet, PDF illisible.
                    Sur chaque champ de saisie de l'app, pas sur un echantillon.

  A6  REPETITION    Double clic, double soumission, F5 en plein formulaire,
      & CONCURRENCE retour arriere navigateur, deux onglets, deux profils sur le
                    MEME objet en meme temps, hors-ligne puis retour.
                    Question : l'acte est-il idempotent ? La deuxieme
                    notification part-elle une deuxieme fois ? Le deuxieme
                    paiement aussi ?

  A7  LA PANNE      Reseau coupe, Supabase 401/500, KV vide, champ absent apres
                    migration, quota depasse, import Excel/PDF corrompu.
                    Question : l'app dit-elle ce qui ne va pas, ou affiche-t-elle
                    zero comme si c'etait la verite ? Un ecran vide qui ne
                    distingue pas "rien" de "pas charge" est un defaut.

  A8  LA LANGUE     6 langues (de/fr/en/tr/pl/ro) x chaque ecran. Un MA regle en
                    "ro" doit lire ses notifications en roumain. Toute chaine
                    allemande neuve a ses 5 traductions. Chercher les chaines
                    en dur dans le JSX.

  A9  L'ECRAN       375 / 768 / 1280, clair et sombre. Texte tronque, bouton hors
                    viewport, contraste, ordre de tabulation, panneau de
                    notifications qui avale les clics de ce qui est derriere.
                    Une fonction inatteignable au doigt sur telephone n'existe pas.

  A10 ORPHELINS     Supprimer / desactiver un MA, un Fahrzeug, une Unterkunft, un
                    Projekt encore reference ailleurs. Que devient la reference ?
                    Puis la sortie d'usine : sa portee (ce qui se parametre reste,
                    ce qui se saisit part), les blobs avant les index, jamais {}
                    par defaut. Compter ce qu'un bouton va effacer AVANT de le
                    cliquer, et verifier que la confirmation l'annonce.

  A11 L'ARGENT      Kraftstoff (avance, acceptation, remboursement), Vorschuss,
                    Abzug, Kosten, Nachtrag, Rechnung, Leerkosten Unterkunft.
                    Invariant : aucun euro ne disparait, aucun euro ne compte
                    deux fois, toute creance a un chemin vers sa facture, tout
                    statut d'argent a celui qui l'ecrit ET celui qui le solde.

  A12 LE TEMPS      Ablaufdaten (Scheine, Prufungsscheine, medical), TUV,
                    Wartung, delai AU, Urlaubsverfall 31.03, escalades a J+n,
                    Prasenz-Kontrolle sur des Schichten FUTURES.
                    Jouer avec des dates reelles passees et futures, pas
                    seulement aujourd'hui : la moitie de ces regles ne se voit
                    qu'a la bascule.

  A13 LA TRACE      Chaque acte laisse-t-il une entree qui dit QUI, QUOI, SUR QUEL
                    OBJET, QUAND, et POURQUOI en cas de refus ? Une suppression
                    qui ne nomme pas son objet est un defaut. Le Verlauf doit
                    tenir debout tout seul, sans le code a cote.

  A14 LE POIDS      Listes longues (200+ lignes), taille du state KV, recalcul a
                    chaque frappe, N+1, poids du bundle, temps de premier rendu.
                    Mesurer, chiffrer, comparer apres correction.

  A15 LE WORTLAUT   Reprendre docs/ANFORDERUNGEN-WORTLAUT.md CLAUSE PAR CLAUSE
                    et prouver a l'ecran que chacune est tenue. Citer la clause
                    verbatim, jamais un resume. Ce qui n'est pas montre a l'ecran
                    n'est pas tenu. C'est l'axe de cloture : il dit ce qui manque
                    encore, la ou les 14 autres disent ce qui est faux.
</axes>

<boucle>
  POUR chaque sonde d'un axe :

    [1] ENONCER l'hypothese adverse : "voici comment cette fonction pourrait
        mentir". Une sonde qui cherche a confirmer ne trouve rien.

    [2] JOUER dans le navigateur, sur la production, dans le vrai profil.
        mcp__Claude_Browser__ : read_page / computer / javascript_tool.
        Le code lu, le grep et le banc sont des INDICES, jamais des verdicts.

    [3] MESURER, chiffre contre chiffre : SOLL (source citee) vs IST (mesure).

    [4] SI conforme -> PASS + la preuve technique qui l'etablit.
        SINON :
          a) n<NNN> := suivant libre
          b) TROUVER LA CAUSE, pas le symptome. Trois familles a nommer :
             (i) une porte de trop annule la regle en amont
             (ii) une valeur que personne ne lit
             (iii) un declencheur absent
          c) BALAYAGE DE FAMILLE — obligatoire, c'est lui qui optimise en
             profondeur : le meme defaut existe-t-il AILLEURS ? grep le motif,
             pas le fichier. Corriger toutes les occurrences dans le meme
             commit, les nommer dans le journal.
          d) BANC INVARIANT : src/modules/<mod>/__tests__/n<NNN>-<slug>.test.js
             - en-tete : ce qui a ete mesure, ou, et pourquoi ca compte
             - les assertions verrouillent LA FAMILLE, pas l'instance
             - la reference vient de la SOURCE (Wortlaut, ROLLEN_DEF, donnee
               reelle) — jamais recopiee de l'implementation, sinon le banc ne
               prouve que la constance de l'erreur
          e) npx eslint <fichiers>   > "$SCRATCH/lint.log"   2>&1 ; echo EXIT=$?
          f) npx vitest run          > "$SCRATCH/vitest.log" 2>&1 ; echo EXIT=$?
          g) SI un EXIT != 0 -> corriger, reprendre en (e). JAMAIS de deploiement
             sur du rouge. Lire le code de sortie NU, jamais a travers un tube.
          h) npm run deploy          > "$SCRATCH/deploy.log" 2>&1 ; echo EXIT=$?
          i) naviguer vers https://josan-cockpit.de/?cb=<BUILD> et VERIFIER le
             nom du chunk charge (index-<BUILD>.js) — le sw.js ment.
          j) RE-MESURER exactement la meme sonde, plus la sonde voisine qui
             passait (non-regression a l'ecran, pas au banc).
          k) git commit — un defaut par commit.

    [5] ECRIRE au journal (format impose plus bas), puis CONTINUER
        IMMEDIATEMENT. Ne pas s'arreter pour rendre compte.
</boucle>

<preuve>
  P1  Deux verdicts, jamais confondus : JOUE (navigateur) et MESURE (banc).
      Le journal dit lequel, ligne par ligne. Un banc vert n'est pas un PASS.
  P2  Quand la donnee stockee et l'ecran divergent, L'ECRAN GAGNE.
  P3  L'instrument doit emprunter le CHEMIN REEL. Une sonde qui contourne le
      verrou qu'elle pretend eprouver ne prouve rien.
  P4  import("/src/...") depuis la console peut rendre une 2e instance du module :
      sonde d'identite (sentinelle visible dans SON etat et pas dans l'app)
      AVANT toute ecriture, sinon les ecritures partent dans le vrai KV.
  P5  "Pas trouve" != "absent". Ne jamais presenter une explication non verifiee
      comme un fait.
  P6  Les coordonnees de clic se calculent (getBoundingClientRect x facteur
      image/viewport), elles ne se lisent pas sur la capture.
  P7  supabase-js capture fetch A LA CONSTRUCTION : un window.fetch pose apres le
      boot n'atteint pas ses requetes. Le dire plutot que conclure.
</preuve>

<invariants priorite="absolue">
  I1  Jamais creer de compte, jamais saisir d'identifiant — ni ceux de le propriétaire,
      ni d'autres. Session perdue -> le dire et attendre, ne pas maquiller
      l'attente en resultat.
  I2  Les comptes Disposition sont de vraies personnes : ne rien reinitialiser,
      desactiver ou supprimer qui leur appartienne.
  I3  Basculer un profil de production s'ANNONCE, et on revient au profil
      d'origine — on rend le terrain comme on l'a trouve.
  I4  Toute donnee creee pendant la campagne se nomme P-* et figure au journal
      pour le nettoyage final.
  I5  Deployer sans demander : suite verte + build propre sont la seule porte.
  I6  Messages de commit en francais SANS ACCENTS, se terminant par
      Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
  I7  Une chaine allemande neuve = ses 5 traductions (fr/en/tr/pl/ro).
  I8  Avant d'accuser une regle metier : verifier sur QUEL OBJET la saisie a
      reellement atterri.
  I9  Une lecon deja ecrite ne protege que si on la relit : avant chaque axe,
      relire les entrees du journal marquees LECON.
  I10 Pas de sous-agent, pas de workflow, sauf demande explicite de le propriétaire.
</invariants>

<discipline-ecriture>
  - Etat React : un evenement par tick ; deux ecritures synchrones sur le meme
    composant fusionnent — ecrire, verifier, puis ecrire la suivante.
  - onBlur : focusout + .focus() ; setter natif + evenements input/change.
  - Un toast disparait avant d'etre lu : le capturer dans la MEME evaluation.
  - Fermer le panneau de notifications avant de viser autre chose.
  - Remonter en haut de page avant chaque clic sur le menu (le burger n'est pas fixe).
  - Deux window.prompt() survivent (UnterkunftVertraege.beenden,
    FgVorschlaege.ablehnen) : les stubber, sinon le bouton parait mort.
</discipline-ecriture>

<arret>
  Un AXE s'arrete : 2 balayages consecutifs sans defaut nouveau.
  La CAMPAGNE s'arrete : les 15 axes secs sur un tour complet et consecutif.
  Tout le reste se corrige et on continue. Trois arrets seulement :
  H1 une demande d'identifiant apparait
  H2 une action detruirait une donnee reelle sans retour possible
  H3 les 15 axes sont secs -> <final>
</arret>

<journal format="obligatoire, une entree par sonde">
  ## <AXE> · <sonde> · <date>
  HYPOTHESE ADVERSE : ...
  SOURCE (SOLL)     : citation verbatim + fichier/clause
  MESURE (IST)      : chiffre, ecran, profil, URL, chunk charge
  VERDICT           : PASS-JOUE | PASS-MESURE | DEFAUT n<NNN>
  CAUSE             : famille (i)/(ii)/(iii) + le mecanisme
  BALAYAGE          : autres occurrences trouvees (liste) ou "aucune, motif : ..."
  CORRECTION        : fichiers, banc, commit
  RE-MESURE         : le meme chiffre apres deploiement
  LECON             : une phrase, seulement si elle vaut pour d'autres axes
</journal>

<final>
  1. Tableau par axe : sondes jouees, defauts trouves, defauts corriges,
     tours a sec.
  2. Liste des n<NNN> de la campagne : cause, famille, portee du balayage, commit.
  3. Ce qui n'a PAS pu etre teste, et pourquoi (sans l'habiller en PASS).
  4. Les objets P-* restes en production, pour nettoyage.
  5. Les lecons transversales, celles qui changent la facon de tester.
</final>
```

---

## Pourquoi ce prompt trouve plus que le précédent

**Il attaque par axes, pas par modules.** Un plan par module fait visiter
l'application ; un axe la traverse. Le même écran est repassé quinze fois sous
quinze angles différents — et ce sont les recoupements qui rendent les défauts
profonds (A2 × A11 : le même euro compté deux fois ; A3 × A13 : l'annulation qui
oublie sa trace).

**Il n'a pas de liste à épuiser.** L'arrêt est « deux balayages sans rien
trouver », pas « les 150 scénarios sont joués ». Une liste finie garantit qu'on
s'arrête quand la liste finit, pas quand les défauts finissent.

**Le balayage de famille est obligatoire.** C'est le seul mécanisme qui fait
qu'une correction optimise en profondeur : on ne corrige pas l'occurrence, on
corrige le motif partout où il vit, et le banc verrouille la famille.

**Il énonce l'hypothèse adverse avant de mesurer.** Une sonde qui cherche à
confirmer ne trouve rien ; c'est ce qui distingue un test d'une démonstration.
