# TEST ULTIME ET COMPLET DE L'APPLICATION JOSAN GMBH
# 100 SCÉNARIOS + 15 AXES DE PROFONDEUR — UNE SEULE CAMPAGNE

Coller **tout ce document** dans une session neuve. Précédé de `/loop ` si
vous voulez la relance automatique.

Cette campagne fusionne les deux précédentes, sans rien perdre :

* **Phase 1 — les 100 scénarios** : le parcours complet de l'application,
  écran par écran, profil par profil, notification par notification. Une
  liste finie, jouée dans l'ordre strict, TEST 1 → TEST 100.
* **Phase 2 — les 15 axes de profondeur** : la même application attaquée
  sous quinze angles qui se recoupent. Pas de liste à épuiser : un axe ne se
  ferme qu'après deux balayages consécutifs sans défaut nouveau.

La phase 1 prouve que tout ce qui a été demandé est tenu. La phase 2 cherche
où l'application ment encore. Le verdict final ne tombe qu'après les deux.

```
<mission id="josan-test-ultime">
  cible    = https://josan-cockpit.de          # PRODUCTION (Cloudflare Workers)
  depot    = C:\Users\wilfr\josan-app
  branche  = v2-socle
  autorite = docs/ANFORDERUNGEN-WORTLAUT.md    # le Wortlaut fait foi, jamais mon resume
  ledgerA  = docs/TEST-ULTIME/SZENARIEN.md     # phase 1 : verdicts des TESTS 1..100
  ledgerB  = docs/TEST-ULTIME/JOURNAL.md       # phase 2 : sondes des axes A1..A15
  defauts  = serie n<NNN> continue  ->  n_suivant = (plus grand n existant) + 1
  mode     = autonome, sans porte de validation, un seul fil (pas de sous-agents)
  but      = phase 1 : prouver A L'ECRAN que tout ce qui a ete demande est tenu ;
             phase 2 : ne pas verifier que l'app marche — trouver ou elle ment.
  phases   = TESTS 1..100 (ordre strict) -> HANDOFF automatique -> AXES A1..A15
             (jusqu'a sec). La fin de la phase 1 n'est PAS une pause.
</mission>

<reprise declencheur="a chaque reveil, avant toute autre action">
  git log --oneline -15
  lire tail(ledgerA, 80) ; lire tail(ledgerB, 120)
  find src -name "n*.test.js" | sort            # etat de la serie des defauts
  phase   := TESTS tant qu'un TEST 1..100 est sans verdict au ledgerA, sinon AXES
  curseur := (phase TESTS) premier TEST sans verdict clos
             (phase AXES)  premier axe dont la colonne "sec" du ledgerB n'est pas remplie
  Une ligne d'etat, puis CONTINUER. Ne jamais demander l'autorisation de continuer.
</reprise>
```

---

# RÈGLE ABSOLUE DE TRAVAIL

Tu testes **un bloc après l'autre**. Jamais dix modules à la fois.

Pour chaque test :

1. Lis uniquement le test actuel, mot pour mot.
2. Écris ce que tu attends AVANT de regarder — le SOLL, avec sa source.
3. Prépare les données nécessaires.
4. **Joue le scénario dans l'application réelle, à l'écran** — jamais
   seulement au banc, jamais seulement dans le code.
5. Mesure l'IST **à l'écran**, en chiffres. Le verdict cite ce que l'écran
   montre, jamais ce que la base stocke ni ce que le code promet.
6. Vérifie le backend et la base.
7. Vérifie les permissions par profil.
8. Vérifie le Verlauf.
9. Vérifie les effets dans les AUTRES modules.
10. Lance les tests automatisés correspondants.
11. Si le test échoue : trouve la cause, corrige, redéploie, **re-mesure**.
12. Ne passe au suivant que lorsque le test actuel est réussi.

Une fonctionnalité déjà programmée doit quand même être testée.

---

# CE QUE LA DERNIÈRE CAMPAGNE A APPRIS — À LIRE AVANT DE COMMENCER

Ces règles ont été payées par des défauts réels (n°133 à n°151). Elles
t'éviteront de les refaire.

## Les trois familles de défauts

Quand quelque chose ne marche pas, la cause est presque toujours l'une de ces
trois-là. Nomme-la explicitement :

* **(i) une porte de trop** — la règle est juste, et une condition en amont
  l'annule avant qu'elle serve.
* **(ii) une valeur que personne ne lit** — la donnée est calculée, correcte,
  écrite… et l'écran ne la montre pas, ou en montre une autre.
* **(iii) un déclencheur manquant** — la règle est juste, testée, et **rien ne
  l'appelle** au moment où le fait se produit.

La troisième est la plus fréquente et la plus invisible. **Avant de corriger
une règle, demande toujours : qui peut la déclencher, et depuis quel écran ?**

## Une règle juste ne dit rien de ce que l'écran appelle

Trouver une fonction correcte dans le code ne prouve rien. Cherche son site
d'appel. Une fonction sans déclencheur humain est un défaut, même parfaite et
testée. Un geste que le Wortlaut confie à un rôle doit être **atteignable par
ce rôle** — une fonction enfermée dans le mauvais profil est un défaut.

## Vérifie QUEL OBJET ton geste a touché

Avant d'accuser une règle métier, prouve que ton entrée a frappé l'objet que
tu crois. Les listes agrègent, les cartes se replient, les panneaux voisins se
ressemblent, les identifiants ne sont pas ceux qu'on croit. Cette vérification
vaut aussi **pour ton propre correctif**.

## La preuve est différentielle, jamais circonstancielle

Un compteur à zéro peut être juste. Un écran vide peut être normal. Ne conclus
pas sur un état : **change la condition, mesure, remets-la, mesure encore.**
C'est l'aller-retour qui prouve la règle.

## TOUT SE JOUE À L'ÉCRAN — le banc n'est jamais un verdict

Les pires défauts vivent **entre le calcul et l'écran**, là où aucun test
automatique ne regarde. Un banc vert, un grep, une lecture de code sont des
**indices**, jamais des preuves. Le seul verdict qui compte est
`PASS-JOUÉ` : le scénario a été joué dans l'application réelle, en
production, dans le vrai profil, et le résultat a été **lu à l'écran**.

Si un cas ne peut vraiment pas être joué (la donnée n'existe pas, le compte
manque), il ne devient pas un PASS : il devient une **réserve écrite** —
quoi, pourquoi, et ce qu'il faudrait pour le jouer. Jamais déguisé en
réussite.

## Un banc qui se fabrique sa donnée ne prouve rien

Si un test est vert et l'écran faux, **soupçonne la fixture avant le code**.
Un banc doit partir des vrais constructeurs et des vraies clés — jamais de
données inventées qui n'existent pas en production.

## Ton instrument a ses faux positifs

`innerText` ne montre **jamais** la valeur d'un champ de formulaire. Une carte
repliée n'affiche rien. Un `grep` trop large attrape des homonymes. Quand une
mesure surprend, **vérifie l'instrument avant d'accuser l'application**.

## Refuser n'est pas toujours la bonne réponse

Distingue ce que l'application **sait** de ce qu'elle **ignore** :

* un fait établi et illégitime → **refuse**, avec le motif ;
* une lacune de dossier → **dis-le**, indique où corriger, et laisse décider.

Une règle juste qui interdit tout n'est plus une règle : c'est une panne.

## Dis « je n'ai pas établi »

Ne présente jamais une explication non vérifiée comme un fait. Si deux causes
expliquent la même mesure, construis le cas qui les sépare.

---

# INVARIANTS ET DISCIPLINE — VALABLES POUR LES DEUX PHASES

```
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
```

---

# ═══════════════════════════════════════════════
# PHASE 1 — LES 100 SCÉNARIOS
# ═══════════════════════════════════════════════

L'application a beaucoup grandi depuis la dernière campagne. Des modules
entiers ont été ajoutés — Fuhrpark complet, Koordination, Notation,
Datencenter, Projekte, Statistik, Abschluss, Anschläge, l'assistant de
planification et sa matrice de distances — et des règles ont été corrigées
dans les modules anciens.

Ces 100 scénarios couvrent **toute** l'application. Aucun écran du menu n'est
laissé de côté, aucune notification, aucun profil.

Tu ne dois plus ajouter de fonctionnalités parce qu'elles te semblent
intéressantes. Ta mission est de vérifier que **tout ce qui a été demandé est
réellement programmé, atteignable, cohérent, visible et sûr**.

---

# I. SOCLE, ACCÈS ET TRAÇABILITÉ

---

# TEST 1 — DÉMARRAGE, BUILD ET MISE À JOUR

Lance l'application.

Vérifie :

* build sans erreur ni avertissement bloquant ;
* aucune erreur console au démarrage ;
* aucune requête en 4xx/5xx ;
* le service worker s'installe ;
* après un déploiement, l'application charge le **nouveau** fichier — pas
  l'ancien annoncé comme neuf ;
* l'installation PWA fonctionne (mobile et bureau).

---

# TEST 2 — AUTHENTIFICATION ET SESSION

Teste :

* connexion par e-mail et mot de passe ;
* mot de passe faux ;
* compte inexistant ;
* déconnexion ;
* session expirée ;
* retour après fermeture du navigateur.

Vérifie qu'aucun écran n'est accessible sans session.

---

# TEST 3 — PROFILS ET PERMISSIONS

Passe en revue **chaque profil de Disposition** :

Administrator · Geschäftsführung · Statistiker · Materialwirtschaft ·
LN-Management · Fuhrpark · Kraftstoff · Lohnbuchhaltung · Einsatzleitung ·
Koordination · Unterkunft · Verwaltung · et les autres présents.

Pour chacun :

* les menus visibles correspondent exactement au rôle ;
* les écrans interdits sont réellement inaccessibles, pas seulement cachés ;
* les actions réservées sont absentes ou refusées ;
* aucune donnée personnelle ne fuit vers un profil sans droit.

---

# TEST 4 — VUE MITARBEITER COMPLÈTE

Ouvre l'application dans la peau d'un Mitarbeiter.

Teste chaque onglet : Plan · Stunden · Chat · Material · Anträge · Profil.

Vérifie :

* il voit ses propres données et rien d'autre ;
* aucune adresse privée d'un collègue n'apparaît ;
* les gestes attendus de lui sont possibles depuis son téléphone ;
* l'onboarding du premier lancement se termine ou se reporte proprement ;
* le réveil (.ics) et les rappels.

---

# TEST 5 — VERLAUF GLOBAL

Fais une dizaine d'actions dans des modules différents.

Vérifie que chacune apparaît dans le Verlauf avec : domaine · action · date et
heure · auteur **et son rôle** · état avant → après · motif quand il est
obligatoire · référence de l'objet.

Aucune action manquante, aucune écrite deux fois.

---

# TEST 6 — RECTIFICATION D'UNE ENTRÉE DU VERLAUF

Rectifie une entrée.

Vérifie :

* motif obligatoire ;
* la ligne d'origine **reste** ;
* la rectification est datée et signée ;
* un Verlauf ne se corrige jamais, il se rectifie.

Vérifie ensuite si la rectification atteint **l'écran métier** qui affiche
encore la valeur démentie. Si elle n'y arrive pas, dis-le.

---

# TEST 7 — LES SIX LANGUES

Passe l'application en Deutsch, Français, English, Türkçe, Polski, Română.

Vérifie :

* aucune chaîne ne reste en allemand dans les cinq autres langues ;
* aucun libellé tronqué ni débordant ;
* dates, heures, montants et numéros de semaine suivent la langue ;
* les notifications sont traduites, pas seulement les écrans ;
* les traductions ont un **sens** — chasse les contresens automatiques
  (« Ausgabe » n'est pas « problème »).

---

# TEST 8 — HORS LIGNE ET RETOUR DU RÉSEAU

Coupe le réseau. Saisis plusieurs choses dans des modules différents.

Vérifie :

* l'application le dit clairement, sans mentir sur l'enregistrement ;
* la saisie est mise en file, pas perdue ;
* au retour du réseau, tout part dans le bon ordre ;
* rien n'est écrit deux fois ;
* deux onglets ouverts en même temps ne s'écrasent pas.

---

# II. STAMMDATEN, COMPTES ET SANTÉ DU SYSTÈME

---

# TEST 9 — STAMMDATEN

Teste la gestion des données de base :

* création, modification, retrait d'un Mitarbeiter ;
* adresses, téléphones, dates ;
* fonctions et leurs tarifs ;
* règles de Zuschläge ;
* paramètres de consommation et de prix carburant ;
* ce qu'un retrait emporte, et ce qu'il laisse.

---

# TEST 10 — ZUGÄNGE (COMPTES DE CONNEXION)

Teste :

* création d'un accès pour un Mitarbeiter ;
* rôle serveur attribué ;
* suppression d'un accès — la personne reste dans les Stammdaten mais ne peut
  plus se connecter ;
* suppression définitive d'un compte, avec le mot de confirmation ;
* le Verlauf de chaque changement d'accès.

---

# TEST 11 — SPEICHER

Ouvre l'écran Speicher.

Vérifie :

* ce qui est stocké, où, et en quel volume ;
* les caches et leur nettoyage ;
* « App-Cache leeren » ne touche pas les données de la base ;
* les fichiers déposés (photos, PDF) sont comptés et récupérables.

---

# TEST 12 — SYSTEM-HEALTH, BACKUP ET RESTAURATION

Ouvre System-Health.

Teste :

* les contrôles de cohérence et leurs verdicts ;
* le journal d'erreurs et son nettoyage ;
* la création d'un backup complet ;
* la **restauration** de ce backup — mot de confirmation, écrasement annoncé ;
* la restauration de l'état d'avant une remise à zéro ;
* le mode démo global : qui le voit, qui peut l'activer, et le fait que rien
  ne compte dans le vrai système tant qu'il est actif.

---

# III. PLANIFICATION

---

# TEST 13 — WOCHENPLAN : CRÉER, COPIER, EXPORTER

Crée une semaine complète.

Teste :

* ajout d'une Baustelle, d'une Schicht, de plusieurs Mitarbeiter ;
* horaires, fonction, gemeldet als, abgerechnet als ;
* jours de chantier (Baustellen-Tage) et Schicht durchgehend ;
* copie de la semaine vers +7 jours — et ce qu'elle ne recopie pas ;
* export Excel (Baukasten) et PDF du plan ;
* la Tages-Nachricht à l'équipe du jour.

---

# TEST 14 — PLANUNGS-ASSISTENT

L'assistant vient d'être optimisé. Teste-le à fond.

Pour une Schicht donnée, ouvre l'assistant et vérifie **chacun de ses
critères** :

* **proximité** — la distance domicile→Baustelle est juste, et l'Unterkunft
  active remplace le domicile quand elle existe ;
* **disponible** — les absents, malades, en congé, déjà planifiés ailleurs
  sont écartés avec la raison exacte ;
* **frais** — le repos depuis la dernière Schicht est calculé, ArbZG à
  l'appui ;
* **note** — la note du Mitarbeiter entre dans le score ;
* **taux** — à qualité égale, le moins cher est proposé d'abord.

Vérifie les **avertissements** : Sakra, ArbZG, certificats expirés — chacun
nommé, daté, avec l'action de sortie (« Nachweis erneuern », « Person
tauschen », « Schicht kürzen »).

Vérifie que l'assistant **propose et n'impose jamais** : la décision reste au
planificateur, et un candidat averti peut quand même être choisi — avec trace.

Change les **poids** (gewichte) si l'écran le permet, et vérifie que le
classement suit.

Vérifie enfin le score affiché sur la carte du jour (🧠 Assistent) : le
chiffre correspond au détail.

---

# TEST 15 — ADRESSES ET ENTFERNUNGS-MATRIX

Teste la géographie qui nourrit l'assistant et la Fahrgemeinschaft :

* saisie des adresses dans le Stammblatt ;
* « Adressen erfassen » pour celles qui manquent ;
* la matrice de distances : calcul, cache, rafraîchissement ;
* une adresse introuvable — « Startadresse nicht gefunden » : le cas est
  nommé, pas silencieux ;
* un Mitarbeiter **sans** adresse : ce que l'assistant et la FG en font ;
* le calcul de km d'une Unterkunft vers sa Baustelle.

---

# TEST 16 — AUSLASTUNG, ARBZG ET CONFLITS

Provoque volontairement :

* deux Schichten pour la même personne au même moment ;
* un repos insuffisant entre deux Schichten ;
* une personne planifiée pendant son congé ou sa maladie ;
* une personne planifiée avec un document invalide ;
* une surcharge d'heures sur la semaine.

Vérifie que chaque cas est **signalé au moment de la saisie** — pas seulement
dans un écran de contrôle qu'il faut penser à ouvrir.

---

# TEST 17 — SCHICHT STORNIERT

Storniere une Schicht.

Vérifie : motif · Verlauf · Lohn · Leistungsnachweis · matériel planifié ·
Kraftstoff · Fahrgemeinschaft · Unterkunft · notification au Mitarbeiter.

---

# TEST 18 — SCHICHT GELÖSCHT

Supprime une Schicht.

Vérifie la différence avec `Storniert` — ce qui disparaît, ce qui reste, ce
qui est protégé contre la suppression, et la trace de la suppression
elle-même.

---

# TEST 19 — AUSFALLSCHICHT BEZAHLT

Passe une Schicht en `Ausfallschicht bezahlt`.

Vérifie :

* le Lohn paie ;
* aucun matériel n'en sort ;
* aucun trajet ne s'y rattache ;
* le Nachweis reste dû — l'application doit être cohérente partout.

---

# TEST 20 — AUSFALLSCHICHT UNBEZAHLT

Même scénario, non payé.

Vérifie que la différence de traitement est visible dans **tous** les modules
concernés, pas seulement dans le Lohn.

---

# TEST 21 — CHANGEMENT DE STATUT EN CASCADE

Enchaîne sur une même Schicht :

`offen → Erfolgreich → Problem → Ausfallschicht → Storniert`

À chaque étape : Lohn · Nachweis · matériel · Kraftstoff · Verlauf — et
qu'aucun état intermédiaire ne laisse de trace fantôme.

---

# TEST 22 — PLANIFICATION LONGUE DURÉE

Planifie un chantier sur plusieurs semaines et un changement d'année.

Vérifie : numéros de semaine · passage d'année · semaines à cheval sur deux
mois · Wochen-Übersicht · tenue quand le plan devient gros.

---

# TEST 23 — TEAM VOM VORTAG

Utilise la reprise du team de la veille.

Vérifie : qui est repris, qui ne l'est pas ; malade, congé, storniert ;
rien n'est repris en silence.

---

# TEST 24 — WOCHEN-ÜBERSICHT ET WOCHENBILANZ

Ouvre les deux écrans.

Vérifie :

* les chiffres correspondent au plan réel — heures, coûts, effectifs ;
* les sections du rapport hebdomadaire sont complètes ;
* le matériel en service exclut les jours annulés ;
* les Schichten sans LN et sans RE sont listées ;
* les doubles Schichten sont signalées.

---

# IV. CONFIRMATION ET TERRAIN

---

# TEST 25 — CONFIRMATION D'UNE SCHICHT

Le Mitarbeiter confirme sa Schicht.

Vérifie : notification à l'attribution · confirmation depuis le téléphone ·
refus avec motif obligatoire · remontée au planificateur · un double clic ne
crée qu'une trace.

---

# TEST 26 — CONFIRMATION TARDIVE

Confirme une Schicht **après** son heure.

Vérifie ce que l'application permet, ce qu'elle refuse, et ce qu'elle dit.

---

# TEST 27 — CONFIRMATION DE TOUTE LA SEMAINE

Confirme la semaine entière d'un coup.

Chaque jour est traité individuellement dans le Verlauf ; les jours
inconfirmables sont nommés.

---

# TEST 28 — DURCHFÜHRUNG ET FEU D'ACHÈVEMENT

Ouvre la Durchführung.

Teste : durchgeführt / nicht durchgeführt · motif obligatoire · le feu
(vert / orange / rouge) avant et après · ce qui doit être prêt avant, complet
après · la relance automatique et son escalade.

---

# TEST 29 — PRÉSENCE RÉELLE

Saisis la présence réelle du terrain.

Vérifie : l'écart planifié/réel · qui l'a signalé et quand · l'effet sur le
Lohn et le Nachweis · une personne présente mais non planifiée.

---

# TEST 30 — SAKRA

Teste le canal SAKRA de bout en bout : annonce, réception, réponse, délai,
trace — et qui de l'équipe est SAKRA ce jour-là.

---

# V. NOTATION

---

# TEST 31 — NOTATION ET STELLUNGNAHME

Note un Mitarbeiter.

Teste :

* ce que coûte chaque manquement — ponctualité, absence, qualité ;
* la Stellungnahme demandée à l'intéressé, sa réponse, son délai ;
* la question de la responsabilité — **nommer n'est pas condamner** ;
* la décision manuelle et sa réversibilité ;
* l'effet de la note sur l'assistant de planification.

---

# TEST 32 — BARÈME RÉGLABLE

Modifie le barème (seuils « gut », « mittel », coût des manquements).

Vérifie :

* le changement vaut pour l'avenir ;
* il **ne réécrit pas le passé** — les notes déjà calculées ne bougent pas ;
* la trace du changement de barème.

---

# VI. LEISTUNGSNACHWEIS

---

# TEST 33 — LN : CYCLE COMPLET

Crée un Leistungsnachweis.

Vérifie : la période proposée et sa modification · l'application à toutes les
Schichten de la période · les stornierten qui n'en ont pas besoin · les
Ausfallschichten qui en ont besoin · le document produit.

---

# TEST 34 — CONTRÔLE, REFUS ET ESCALADE

Fais contrôler le Nachweis.

Teste : accepté · refusé avec motif · corrigé · re-soumis · escalade après
plusieurs refus. Chaque étape tracée et notifiée à la bonne personne.

---

# TEST 35 — VORLAGE-NACHWEIS

Teste le gabarit : création, réutilisation, modification — et le fait qu'il ne
se substitue jamais aux données réelles.

---

# VII. ABSENCES ET VERWALTUNG

---

# TEST 36 — KRANK

Déclare un arrêt maladie.

Teste : la saisie · l'AU fournie plus tard · le chevauchement avec un congé
posé · l'effet sur plan, Lohn, Nachweis · la notification.

---

# TEST 37 — URLAUB ET RESET

Pose un congé.

Teste : le solde · le refus avec motif · le congé à cheval sur deux mois · la
remise à zéro au 30.03 (tranché par le propriétaire 17.08) · un jour ne compte jamais deux fois.

---

# TEST 38 — DOKUMENTE & SCHEINE

Ajoute des documents à un Mitarbeiter.

Teste : les types · l'expiration et l'alerte avant échéance · un document
douteux ou invalide · le **blocage de la planification et de la paie** qui en
découle · le motif obligatoire.

---

# TEST 39 — SCHULUNGEN, PSA ET MÉDICAL

Teste les trois écrans :

* Schulungen : suivi, échéance, rappel ;
* PSA & Kleidung : attribution, commande, livraison, stock, coûts vers la
  statistique ;
* Medizinische Unterlagen : confidentialité stricte — qui voit quoi.

---

# TEST 40 — ANTRÄGE

Teste **chaque type** de demande qu'un Mitarbeiter peut déposer.

Vérifie : le cycle complet — déposée, en cours, acceptée, refusée avec motif,
stornée · la notification dans les deux sens · le passage par le bon rôle ·
l'absage à un collègue avec son libellé propre.

---

# TEST 41 — MITTEILUNGEN

Teste les communications : envoi, réception, lecture, suppression — et qui
peut écrire à qui.

---

# VIII. LOHN

---

# TEST 42 — RECHERCHE ET FICHE

Cherche un Mitarbeiter dans le Lohn.

Vérifie la recherche, la fiche complète, et qu'aucun identifiant technique
n'apparaît à la place d'un nom.

---

# TEST 43 — GRUNDLOHN ET FUNKTIONSZUSATZ

Teste le taux de base et les suppléments.

Vérifie le calcul, l'héritage d'un taux, et que **la provenance est visible**
— hérité ou saisi.

---

# TEST 44 — CODES DES FONCTIONS

Vérifie chaque code, son libellé, son tarif, son effet sur la paie.

---

# TEST 45 — UP, KRANK, URLAUB, FEIERTAG

Teste ces quatre natures de journée : calcul individuel et cumul du mois.

---

# TEST 46 — VERTRAGSART ET LOHNSTEUER

Teste : chaque type de contrat · le temps partiel et ses heures
contractuelles · la classe d'imposition · l'effet sur le net.

---

# TEST 47 — AZK

Teste le compte d'heures : alimentation, retrait, solde, report — cohérent
avec les heures réellement travaillées.

---

# TEST 48 — ZUSCHLÄGE

Teste les majorations : nuit, dimanche, férié, cumuls.

Vérifie qu'une règle modifiée **ne réécrit pas les mois clos**.

---

# TEST 49 — AUSFALLSCHICHT DANS LE LOHN

Vérifie le traitement des Ausfallschichten payées et non payées dans la paie
du mois.

---

# TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE

Un Mitarbeiter bureau **et** chantier.

Vérifie : deux Nachweise · deux exports · deux comptes d'heures · un jour de
congé ne compte jamais deux fois · rien ne se mélange.

---

# TEST 51 — KLÄRUNG

Ouvre une Klärung entre Lohnmanager et Einsatzleiter.

Vérifie : la question, la réponse, le délai, la résolution, la trace — et que
la paie du point contesté attend la réponse.

---

# TEST 52 — ABZÜGE

Teste les retenues sur salaire : motif obligatoire, montant, trace, effet sur
le mois.

---

# TEST 53 — LOHN-MONAT, MONATSABSCHLUSS ET DATEV

Clôture un mois.

Vérifie : le récapitulatif du mois · l'export DATEV (séparé bureau/chantier) ·
ce qui est verrouillé après clôture · ce qui reste modifiable · la réouverture
si elle existe, avec sa trace.

---

# IX. KRAFTSTOFF

---

# TEST 54 — DEMANDE DE CARBURANT : CYCLE COMPLET

Dépôt → contrôle → arbitrage → approbation / refus avec motif → paiement.

Vérifie chaque notification, chaque trace, et le compte du Mitarbeiter.

---

# TEST 55 — PLUSIEURS JUSTIFICATIFS ET OCR

Joins plusieurs PDF à une même demande.

Vérifie : tous conservés et consultables · la lecture automatique des
montants · plusieurs pleins sur un justificatif · l'échec de lecture, nommé.

---

# TEST 56 — DEMANDE SANS SCHICHT CONFIRMÉE

Dépose une demande liée à une Schicht **non confirmée**.

Vérifie que l'application bloque, dit pourquoi, ramène à l'étape manquante —
et quelles Schichten sont proposées ou volontairement exclues (Storniert,
Ausfall).

---

# TEST 57 — ADRESSES, KILOMÈTRES ET VÉHICULE

Vérifie : départ et arrivée · km et aller-retour · le véhicule choisi ·
consommation et coût · la modification manuelle et sa trace · une demande
approuvée écrase sa ligne d'estimation.

---

# TEST 58 — BELEGVERLUST ET REMBOURSEMENT

Teste la perte d'un justificatif : la limite par mois · l'avertissement ·
l'argent à rembourser · le compte du Mitarbeiter · la régularisation.

---

# X. MATÉRIEL

---

# TEST 59 — APERÇU EN TEMPS RÉEL

Vérifie l'écran d'ensemble : par article, par chantier, par Mitarbeiter, avec
le statut réel de chaque position — et que disponible, dehors et défectueux
sont exacts.

---

# TEST 60 — QR ET ÉTIQUETTES

Teste : impression des étiquettes · scan à la prise · scan au retour · un QR
périmé · les catégories à QR individuel · la remise déposée avec photo
obligatoire.

---

# TEST 61 — UMBUCHUNG A → B

Transfère du matériel.

Vérifie : motif obligatoire · destinataire planifié ou non (avec Grund) ·
stock des deux chantiers · compte du Mitarbeiter · **confirmation du
receveur** · sa notification · le journal.

---

# TEST 62 — REFUS DU MATÉRIEL

Le Mitarbeiter refuse une remise.

Vérifie : motif obligatoire · retour au stock · **ce que le Lager lit** — le
titre dit un refus, la quantité est celle qui revient, le motif voyage.

---

# TEST 63 — RÉCEPTION PARTIELLE

Dix pièces : six acceptées, quatre refusées.

Vérifie les deux quantités partout — écran du Mitarbeiter, stock, journal,
notification, statut de l'écriture d'origine. Teste les bornes : zéro et tout.

---

# TEST 64 — ANNULATION D'UNE SORTIE

Annule une Materialausgabe, **dans le profil Materialwirtschaft**.

Vérifie : motif obligatoire · retour au stock · l'Ausgabe reste **visible ET
marquée** · date, heure, motif, auteur · l'annulation frappe la sortie visée,
pas une autre.

---

# TEST 65 — SORTIE JAMAIS ARRIVÉE

Crée une remise déposée qui n'arrive jamais.

Vérifie : un humain peut la déclarer échouée sans attendre le délai
automatique · motif obligatoire · retour au stock · l'écriture reste visible
**et marquée** · le geste n'est pas réservé à l'admin · la veille automatique
des 14 jours existe toujours.

---

# TEST 66 — MATÉRIEL D'UNE SCHICHT ANNULÉE ET RADARS

Attribue du matériel, storniere la Schicht.

Vérifie : aucune consommation · rien compté comme utilisé · stock corrigé ·
historique conservé · l'alerte appelle à agir.

Teste aussi le radar de réapprovisionnement (sous le minimum) et le radar de
retour (dehors depuis plus de 7 jours).

---

# XI. UNTERKUNFT

---

# TEST 67 — CRÉER ET CONFIGURER

Crée un logement : adresse · Baustelle · capacité · Mitarbeiter · période ·
coût · paiement · échéance.

Vérifie la colonne maison dans l'Einsatzplanung — **le bon logement pour le
bon jour**, pas un logement d'ailleurs.

---

# TEST 68 — DÉPLACEMENT DU PLANNING

Déplace un Mitarbeiter vers une autre Baustelle.

L'application met à jour l'affectation **ou** signale que le logement ne
convient plus. Le silence n'est pas une réponse.

---

# TEST 69 — LOGEMENT INUTILE, VERTRÄGE ET ZAHLUNGEN

Teste la détection : vide · sous-utilisé · sans chantier · contrat bientôt
fini — chaque signal chiffré et exact.

Un logement dont le contrat **n'a pas commencé** ne coûte rien aujourd'hui.

Teste l'onglet Verträge & Zahlungen : loyer dû, payé, en retard, préavis —
et qu'un contrat ne se supprime pas, il se termine et reste lisible.

---

# XII. FUHRPARK ET FAHRGEMEINSCHAFT

---

# TEST 70 — FLOTTE, TÜV ET WARTUNG

Teste la Fahrzeugliste : création, modification, statut, suppression avec
cascade annoncée.

Puis TÜV & Wartung : échéances, alertes, entretien planifié et réalisé.

Un véhicule au contrôle expiré est signalé **partout où on peut le choisir**.

---

# TEST 71 — AUTO ↔ MITARBEITER ET FÜHRERSCHEINE

Attribue un véhicule.

Teste le permis dans ses quatre états : absent · valide · bientôt expiré ·
expiré.

Vérifie que **absent et expiré ne sont pas traités pareil** : l'expiré est un
fait établi (refus), l'absent est une lacune de dossier (dit, avec l'endroit
où compléter).

> GLOSE CADUQUE (28.08.2026) : la parenthese « absent = dit, pas refus »
> etait une glose de campagne, pas une phrase de le propriétaire. Sa decision du
> 26.08 (« Q16)a », Wortlaut 170) confirme celle du 07.08 : L ABSENT
> REFUSE COMME LE PERIME, au Fuhrpark ET a la Fahrgemeinschaft, la porte
> nommant la lacune et l endroit ou completer. Executee au n°347.

---

# TEST 72 — ÜBERGABE-PROTOKOLLE

Teste la remise et la reprise d'un véhicule : état, kilométrage, photos,
signature sur le téléphone, self-service par QR quand le responsable est
absent.

---

# TEST 73 — FAHRZEUGPOSTFACH, ADAC, VERSICHERUNG

Teste les trois écrans : documents du véhicule, assistance, contrat
d'assurance — échéances et alertes comprises.

---

# TEST 74 — EREIGNISSE, KFZ-KOSTEN, FAHRTEN JE FAHRZEUG

Teste : un événement (dommage, amende, panne) · les coûts par véhicule · les
trajets reconstruits — leur source est annoncée, vérifie qu'elle est exacte et
complète.

---

# TEST 75 — FAHRGEMEINSCHAFT

Crée une Schicht à plusieurs, puis un covoiturage.

Teste : conducteur · passagers · véhicule · places (décrément à
l'embarquement) · Baustelle · horaires.

Vérifie la synchronisation Einsatzplanung ↔ Fuhrpark **dans les deux sens** —
y compris le drapeau « Schicht findet nicht statt » quand plus personne n'est
planifié, et sa disparition quand le plan change.

---

# TEST 76 — VORSCHLÄGE ET NICHT OPTIMIERT

Teste l'analyse : regroupement par départ, horaire et **direction** (détour
calculé) · l'économie annoncée · Bestätigen / Ablehnen avec motif · l'onglet
Nicht optimiert — doublons, voitures vides, conflit Kraftstoff.

---

# TEST 77 — VÉHICULES EN TROP

Crée le scénario : plusieurs véhicules là où un suffirait.

Vérifie : le Grund obligatoire dès le deuxième véhicule vers la même
Baustelle · la détection chiffrée · le même conducteur sur deux trajets au
même moment.

---

# TEST 78 — CHANGEMENT DE VÉHICULE ET DE CONDUCTEUR

Sur un covoiturage existant, change le véhicule puis le conducteur.

Vérifie : le geste existe · il est tracé · notifié · les places suivent · le
nouveau conducteur passe le contrôle du permis.

---

# XIII. PILOTAGE, FINANCE ET PROJETS

---

# TEST 79 — KOORDINATION ET DÉLÉGATION

Teste : la situation du jour · l'attribution d'un travail à une **Abteilung** ·
la notification qu'elle reçoit · l'organisation qu'elle soumet · le délai ·
l'acceptation ou le refus du demandeur · l'escalade quand rien ne vient.

---

# TEST 80 — AUFGABEN

Crée une Aufgabe.

Teste : attribution · priorité · échéance · sous-tâches · pièces jointes ·
commentaires · changement de responsable · erledigt · geprüft · storniert.

Chaque changement dans le Verlauf.

---

# TEST 81 — ZIELE ET ÜBERWACHUNG

Teste les objectifs et l'écran de surveillance : ce qui est en retard, bloqué,
en alerte — et que chaque alarme désigne son objet.

---

# TEST 82 — KALENDER

Teste le calendrier des tâches : vue, échéances, navigation, cohérence avec
les Aufgaben et les délais réels.

---

# TEST 83 — ZAHLEN-COCKPIT ET BERICHTE

Ouvre le cockpit de direction.

Chaque chiffre est exact et **traçable jusqu'à sa source**.

Teste les rapports par Abteilung : contenu, période, export.

---

# TEST 84 — RENTABILITÉ, KOSTEN-ZUORDNUNG, KOSTENMODELL, DEFIZIT

Teste les quatre écrans du Statistiker.

Vérifie : aucun coût compté deux fois · aucun disparu · les propositions
d'affectation restent des propositions · le Gewinn-Cockpit cohérent avec le
détail.

---

# TEST 85 — KOSTEN & ERLÖSE ET KOSTEN (PERSONAL)

Teste les deux écrans de coûts : saisie, catégories, périodes, totaux — et la
cohérence entre eux et la statistique.

---

# TEST 86 — PROJEKTE ET NACHTRÄGE

Crée un projet et un avenant.

Teste le cycle complet : erfasst → Prüfung → eingereicht → genehmigt /
abgelehnt → abgerechnet. Les prix, les heures prévues, et ce qu'un projet
emporte quand on le supprime.

---

# XIV. DOCUMENTS ET COMMUNICATION

---

# TEST 87 — DATENCENTER

Teste : le classement automatique par origine · le tri et l'ordre des
catégories, mémorisés · mon espace / toute la maison · le retrait et la
corbeille · l'original jamais touché · le statut de traitement d'un document.

---

# TEST 88 — BAUSTELLEN-POSTFACH

Teste : dépôt d'un document sur un chantier · affectation · retrait avec
confirmation · les LN et les Tankbelege qui y transitent.

---

# TEST 89 — CHAT, WHATSAPP ET TAGES-NACHRICHT

Teste : le chat par Schicht — qui y est, qui n'y est pas · le message du jour
à l'équipe planifiée · le canal WhatsApp · l'historique.

---

# TEST 90 — SCHWARZES BRETT ET SHOWROOM

Teste : un anschlag publié, modifié, supprimé — qui le voit côté Mitarbeiter ·
le Showroom et le Team-Feed : publication, suppression avec confirmation.

---

# XV. NOTIFICATIONS — QUATRE TESTS DÉDIÉS

---

# TEST 91 — LE CONTENU DIT LE FAIT

Provoque une notification de chaque nature : attribution, changement, refus,
acceptation partielle, annulation, échec, rappel, escalade.

Vérifie pour chacune :

* le **titre dit le fait** — jamais son contraire (un refus ne s'annonce pas
  « bestätigt ») ;
* les quantités annoncées sont les bonnes — le zéro porteur de sens n'est pas
  avalé par un repli ;
* le motif obligatoire **voyage** avec la notification ;
* la priorité correspond à l'urgence réelle — un refus n'est pas une « info ».

---

# TEST 92 — ROUTAGE ET CIBLAGE

Vérifie pour chaque type de notification :

* elle part au bon **rôle** ou à la bonne **personne** — jamais aux deux par
  hasard ;
* un Mitarbeiter ne reçoit que ce qui le concerne ;
* une Abteilung reçoit ce qu'on lui délègue ;
* personne ne reçoit les notifications d'un objet supprimé ;
* le deep-link ouvre l'écran exact, pré-positionné — et un profil sans droit
  sur cette vue est replié sur un écran autorisé, pas sur une erreur.

---

# TEST 93 — ACTIONS DEPUIS LA CLOCHE

Teste les actions inline : bestätigen, ablehnen (motif), snooze, ouvrir.

Vérifie : l'action s'exécute **sans quitter la cloche** · la notification
passe « erledigt » · un double clic ne fait qu'une action · le refus exige son
motif.

---

# TEST 94 — REGROUPEMENT, RAPPELS, NETTOYAGE

Provoque plusieurs notifications du même type.

Vérifie :

* le groupe titre en **langage humain** — jamais une clé technique ;
* le nombre et l'étendue sont dits (« 10× … — 4 Baustellen ») ;
* le détail reste à un clic ;
* le tri : deadline la plus proche d'abord, puis priorité ;
* l'échéance affichée et le dépassement marqué ;
* « Alle als gelesen », le rappel (Erinnerung) et le nettoyage des traitées ;
* les périodes (Heute / Woche / Monat / Alle).

---

# XVI. TRANSVERSAL ET SORTIE

---

# TEST 95 — PROPOSITIONS, JAMAIS DÉCISIONS

Passe en revue tous les écrans qui **proposent** : assistant de
planification, matériel, logement, covoiturage, coûts, coordination.

Chaque proposition est chiffrée, expliquée, refusable avec motif — et refusée,
elle ne revient pas. Aucune ne décide à la place de l'utilisateur.

---

# TEST 96 — DEMO-MODUS

Teste le mode démo local et le mode démo global :

* les données d'exemple apparaissent ;
* **rien** ne compte dans le vrai système ;
* la sortie du mode restaure l'état réel ;
* qui a le droit de l'activer.

---

# TEST 97 — CONCURRENCE

Fais agir deux profils en même temps sur le même objet.

Vérifie : aucune écriture n'en écrase une autre · aucun enregistrement perdu ·
la collision est rejouée sur l'état frais · les compteurs restent justes ·
deux onglets du même utilisateur ne se battent pas.

---

# TEST 98 — INTÉGRITÉ, CASCADES ET MIGRATIONS

Supprime une Baustelle.

Vérifie : la cascade emporte **tout** ce qui doit partir, dans tous les
modules · le protocole de suppression reste (qui, quand, quoi, pourquoi) ·
aucune donnée orpheline · aucune référence cassée · les migrations passent
sans perte · un re-seed n'écrase pas les données réelles.

---

# TEST 99 — SÉCURITÉ, PERFORMANCE, MOBILE

Teste :

* l'accès direct à une URL interdite ;
* la modification d'un identifiant dans une requête ;
* l'accès aux données d'un autre Mitarbeiter ;
* les fichiers déposés — type, taille, contenu ;
* les écrans lourds avec beaucoup de données ;
* les temps de chargement ;
* la tenue complète sur un téléphone — les gestes du terrain d'abord.

---

# TEST 100 — WERKSRESET ET VALIDATION FINALE

Teste la sortie d'usine :

* ce qui se **paramètre** reste — Stammdaten, Fuhrpark, Lager, Unterkünfte,
  comptes ;
* ce qui se **saisit** part — plan, confirmations, LN, Belege, chats,
  protocoles ;
* le backup préalable et la réversibilité ;
* le mot de confirmation ;
* l'application redémarre propre et vide.

Puis écris :

`PHASE SCÉNARIOS TERMINÉE — 100/100`

et **ENTRE IMMÉDIATEMENT EN PHASE 2**. La fin des 100 scénarios n'est pas la
fin de la campagne : c'est son milieu. Le verdict final — validée ou non — ne
se prononce qu'à la clôture de la phase 2, quand les quinze axes sont secs.

---

# ═══════════════════════════════════════════════
# HANDOFF — LA CHARNIÈRE ENTRE LES DEUX PHASES
# ═══════════════════════════════════════════════

Quand le TEST 100 est clos :

1. Clore le ledgerA : tableau 100/100, liste des défauts corrigés, réserves
   ouvertes — aucune réserve n'est convertie en PASS pour clore plus vite.
2. Passer une revue de sécurité des changements de code de la phase 1.
3. Créer le ledgerB depuis le bloc `<axes>` ci-dessous, A1..A15 tous marqués
   OPEN.
4. `git commit` — « phase 1 close : 100 scenarios, ouverture campagne
   profondeur ».
5. **ENTRER EN PHASE 2 IMMÉDIATEMENT.** Ne pas rendre compte et s'arrêter.
   La frontière de phase n'est ni une pause ni une question.

---

# ═══════════════════════════════════════════════
# PHASE 2 — LES 15 AXES DE PROFONDEUR
# ═══════════════════════════════════════════════

La phase 1 a parcouru l'application ; celle-ci l'attaque. Chaque axe est une
question falsifiable. Sur chaque axe : balayer, jouer, mesurer, corriger,
rebalayer — jusqu'à deux balayages consécutifs sans défaut nouveau. La série
des défauts n<NNN> **continue** celle de la phase 1, sans repartir de zéro.

```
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
                    30.03 (Urlaubsverfall), heure d'ete, doublon exact, accents,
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
                    Wartung, delai AU, Urlaubsverfall 30.03, escalades a J+n,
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
  P1  Deux niveaux de preuve, jamais confondus : JOUE (navigateur) et MESURE
      (banc). LE SEUL VERDICT DE PASSAGE EST PASS-JOUE — un banc vert, un grep,
      une lecture de code sont des indices, jamais un PASS. Une mesure de banc
      seule s'ecrit en RESERVE, avec ce qui manque pour la jouer a l'ecran.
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
  VERDICT           : PASS-JOUE | DEFAUT n<NNN> | RESERVE (injouable — dire
                      pourquoi et ce qu'il manque ; jamais compte comme PASS)
  CAUSE             : famille (i)/(ii)/(iii) + le mecanisme
  BALAYAGE          : autres occurrences trouvees (liste) ou "aucune, motif : ..."
  CORRECTION        : fichiers, banc, commit
  RE-MESURE         : le meme chiffre apres deploiement
  LECON             : une phrase, seulement si elle vaut pour d'autres axes
</journal>
```

---

# CLÔTURE DE LA CAMPAGNE

```
<final>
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

Puis, si et seulement si tout est vert — chaque TEST de la phase 1 et chaque
axe de la phase 2 clos **PASS-JOUÉ à l'écran**, ou sa réserve honnêtement
écrite — conclus :

`APPLICATION VALIDÉE`

Sinon écris :

`APPLICATION NON ENCORE VALIDÉE`

et indique exactement ce qu'il reste à corriger, sans rien déguiser en
réussite.

---

# DERNIÈRE CONSIGNE

Commence maintenant uniquement par :

`TEST 1 — DÉMARRAGE, BUILD ET MISE À JOUR`

Termine-le complètement. S'il échoue, corrige-le et reteste-le. Une fois
PASS, passe au TEST 2. Continue strictement dans l'ordre jusqu'au TEST 100.
Ne saute aucun test.

Au TEST 100 clos : HANDOFF, puis les axes A1..A15 — chacun jusqu'à deux
balayages consécutifs sans défaut nouveau, puis reprise depuis A1 tant qu'une
correction rouvre un axe. C'est voulu, pas un échec.

**Chaque test et chaque sonde se jouent À L'ÉCRAN.** Le seul verdict qui
existe est `PASS-JOUÉ` : scénario joué dans l'application réelle, en
production, dans le vrai profil, résultat lu à l'écran et cité en chiffres.
Un banc vert, une lecture de code, un grep ne sont jamais un verdict —
seulement des indices pour chercher. Ce qui ne peut pas être joué n'est pas
un PASS : c'est une réserve écrite, avec sa raison et ce qu'il manque pour
le jouer.

---

## Pourquoi cette campagne trouve plus qu'une liste de scénarios

**Elle avance en deux phases qui ne se ressemblent pas.** La phase 1 parcourt —
100 chaînes d'usage, dans l'ordre strict, chacune jouée à l'écran. La phase 2
attaque — quinze axes qui traversent les mêmes écrans sous quinze angles
différents, et un axe ne se ferme que quand il a cessé de rendre des défauts.
Une liste finie garantit qu'on s'arrête quand la liste finit, pas quand les
défauts finissent ; les axes s'arrêtent quand les défauts finissent.

**Le même écran est repassé quinze fois.** Ce sont les recoupements qui rendent
les défauts profonds (A2 × A11 : le même euro compté deux fois ; A3 × A13 :
l'annulation qui oublie sa trace).

**Le balayage de famille est obligatoire.** C'est le seul mécanisme qui fait
qu'une correction optimise en profondeur : on ne corrige pas l'occurrence, on
corrige le motif partout où il vit, et le banc verrouille la famille.

**L'hypothèse adverse précède la mesure.** Une sonde qui cherche à confirmer ne
trouve rien ; c'est ce qui distingue un test d'une démonstration.

*Pour mémoire : la campagne des 150 scénarios avait rendu 127 défauts ; celle
des 60 en a rendu 19 de plus (n°133 à n°151). Les leçons en tête de ce document
viennent de là.*
