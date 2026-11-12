# SIM5 · les recettes des vingt controles transversaux

Prepare pour les lignes de mesure, pas joue ici. Ce fichier ne contient aucun
`PASS`, aucun echec, aucun ecart : il dit COMMENT mesurer, jamais CE QUI a ete
mesure. Les six points demandes pour chacun des vingt transversaux du contrat
(`RUN/paket/02-SOLL-144-ETAPES.json`, section `crosscuts`) suivent dans l'ordre
du tableau de `RUN.md`.

## A lire avant d'utiliser une seule de ces recettes

**La preuve d'ecran prime.** Niveau `BROWSER_STAGING` uniquement : un controle
transversal ferme par lecture de code (`STATIC`), par moteur (`ENGINE`,
`PGLITE`) ou en local (`BROWSER_LOCAL`) reste un candidat, jamais un vert. Les
six niveaux de preuve du contrat sont `STATIC`, `ENGINE`, `PGLITE`,
`BROWSER_LOCAL`, `BROWSER_STAGING`, `HOSTED_INTEGRATION`.

**Le gabarit d'un transversal** (`RUN/paket/05-IST-NON-EXECUTE.json`,
section `crosscuts`) attend, par id :
```
{ "id": "X0?-...", "status": "NOT_RUN|PASS|FAILED|BLOCKED_ENV|BLOCKED_CALENDAR|SOLL_TO_DECIDE",
  "ist": { "actual": true|false, "scope": "<les portes/comptes reellement testes>",
           "proof_level": "BROWSER_STAGING", ... }, "evidence": ["evidence/<id>/..."] }
```
Le verificateur (`RUN/paket/08-VERIFIER-RESULTATS.mjs`, fonction `evaluate`
pour `kind === "crosscut"`, lignes 103 a 108) refuse tout PASS dont
`ist.actual !== true` ou dont `ist.scope` est absent : **`scope` n'est pas une
formalite, c'est la liste exacte des portes et des comptes ou le transversal a
ete rejoue**, assez precise pour qu'une contre-verification la rejoue sans
rien deviner. La meme fonction `evaluate` (lignes 66 a 84) exige aussi, pour
tout PASS : un `application_sha` valide, un `environment` et un `executed_by`
non vides, et au moins une preuve fichier reelle et non vide sous `evidence/`
(fonction `proofOf`, lignes 23 a 49).

**Sans objet, seulement justifie.** Le champ `application` de chaque
transversal dans le contrat porte deja la clause : « chaque porte ou parcours
concerne ; sans objet seulement avec justification enregistree, jamais pour
masquer un controle applicable ». Une ligne qui conclut qu'un transversal ne
s'applique pas a une porte donnee ecrit pourquoi (le geste n'ecrit rien, le
geste n'a qu'un seul acteur possible, etc.), elle ne saute pas la case.

**Une recette, pas un verdict.** Ce document decrit le geste. Si une porte
semble douteuse a la lecture du code (une garde qui manque, un chemin qui
parait contourner une regle), elle est notee ici en « a confirmer a l'ecran »,
jamais en defaut : seul un ecran prouve un ecart (`CONSIGNES-SIM5.md`, §0).

**Les pieges nommes dans le brief** reviennent dans plusieurs recettes : un
rejeu qui ecrase une saisie posterieure, une cloche a identifiant aleatoire
(donc jamais remplacee, toujours empilee), un motif exige a la porte mais que
la ligne de journal n'a pas garde, un acteur enregistre sous un libelle de
role au lieu du nom de la personne, une garde qui se compare a elle-meme (qui
relit la meme valeur des deux cotes de la comparaison au lieu de l'etat
reellement ecrit).

---

## X01-GOOD-ACTOR · GOOD ACTOR

**1. Ce que le contrat attend** (`expected`, verbatim) : « Le bon acteur
realise l'acte prevu et son identite est conservee. »

**2. Portes concretes.** Le mecanisme est central, pas reparti porte par
porte : `torWache(bereich, { ohneWache, je })` (`src/lib/torwache.js:60`)
rend une fonction `wache(porte)` qui lit `verlaufAkteur()` (acteur de session,
pose a chaque login par `setVerlaufAkteur`, `src/lib/verlauf.js:116`) et
demande `darfSchreiben(bereich, drole, schreibRechteAktuell())`
(`src/lib/roles.js:1847`). `mitWache(repo, wache, { nurLesen })`
(`src/lib/torwache.js:93`) enveloppe chaque methode d'ecriture d'un
repository avec cette garde. Vu que la garde est posee UNE FOIS par
repository, la bonne methode pour verifier « le bon acteur agit et le reste »
est de prendre, pour chaque ligne, une porte reellement traversee dans son
propre perimetre (S1 : `src/modules/abschluss/repository.js` `schliessen`/
`oeffnen`, lignes 197 et 302 ; S3 : les portes de `kraftstoff/repository.js`,
`einreichen` ligne 548 ; S4 : `fuhrpark`/`material` ; S5 :
`unterkunft/repository.js` `belegen` ligne 281).

**3. Le geste, pas a pas.** Etat avant : noter le profil connecte (son
`drole`, visible dans le Verlauf ou dans l'ecran Konto) et l'etat de l'objet
vise (dossier, Schicht, demande). Geste : jouer l'acte depuis l'ecran, sous le
PROFIL AUTORISE par le contrat pour cette instance (jamais l'Administrator a
la place d'un autre metier, `CONSIGNES-SIM5.md` §5). Relecture apres
rechargement complet de la page (F5 ou nouvelle navigation, pas un simple
retour en arriere) : l'objet porte le nouvel etat, ET la ligne de Verlauf
(`src/lib/verlauf.js:310`, `logEreignis`) nomme la VRAIE personne dans
`akteur` (pas son role), avec `rolle` a cote.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : l'etat
relu APRES rechargement correspond au geste, ET l'entree de Verlauf associee
porte `akteur` = le nom de la personne (fonction `akteurPerson`,
`src/lib/verlauf.js:161`, qui refuse explicitement un role, un objet
converti en texte, ou un identifiant brut comme personne). Ne prouve PAS : un
toast de succes a l'ecran sans relecture ; une capture prise avant
rechargement (l'etat local peut mentir, mesure a de nombreuses reprises dans
cette maison) ; une ligne de Verlauf dont `akteur` est un mot de la matrice
des roles (`ROLLEN_WORTE`, `src/lib/verlauf.js:156`) au lieu d'un nom.

**5. Ligne et comptes.** Porte par **S3** (droits), qui consolide
`RUN/ist/profils-80.json` ; chaque autre ligne (S1, S4, S5) le mesure aussi
sur SES propres portes, avec SES propres comptes (`PERIMETRES-SIM5.md`,
tableau des cinq lignes), jamais un compte hors de sa liste.

**6. Pieges connus.** Le n°159 de cette maison, exactement le piege nomme
dans le brief : un acteur enregistre sous un libelle de role au lieu de la
personne (`src/lib/verlauf.js:127-158`, 310 entrees vives auditees, 64
seulement nommaient quelqu'un). Verifier que la ligne de Verlauf nomme la
PERSONNE, pas seulement que l'ecran affiche un succes. Deuxieme piege : un
clic sur l'emballage ou hors de l'element actif passe sans rien faire
(`CONSIGNES-SIM5.md` §5) ; relire toujours l'EFFET, jamais seulement
l'apparence du bouton.

---

## X02-WRONG-ACTOR · WRONG ACTOR

**1. Ce que le contrat attend** : « Un acteur non autorise est refuse avant
ecriture ; aucun effet metier ni fuite. »

**2. Portes concretes.** Meme mecanisme que X01 : `torWache`
(`src/lib/torwache.js:60-85`) rend un texte de refus (jamais `null`) quand
`darfSchreiben` repond non, et appelle `zugriffVerweigert`
(`src/lib/verlauf.js:616`) pour le tracer. `mitWache`
(`src/lib/torwache.js:93-142`) rejette une promesse pour une porte `async`,
leve synchroneement sinon, SANS jamais executer le corps de la methode
(ligne 139 : `wert.apply` n'est atteint que si `wache(name)` rend `null`) :
c'est la garantie « avant ecriture » du contrat. Portes a choisir dans son
propre perimetre, comme X01. Pour le cote serveur (pas seulement le client) :
les politiques RLS de `supabase/migrations/` sur les tables touchees par la
porte choisie.

**3. Le geste, pas a pas.** Etat avant : capturer l'etat EXACT de l'objet
vise (valeur, version, liste) avant la tentative, par une lecture
independante (pas par l'ecran qui va tenter l'acte interdit : un onglet
different, ou un releve direct si le profil en a le droit de lecture). Geste :
se connecter sous un profil QUI N'A PAS le droit sur cette porte (le contrat
nomme ces cas ; sinon choisir un profil hors de la liste `schreibRollen`,
`src/lib/roles.js`), et tenter l'acte depuis l'ecran (jamais en contournant
l'UI par un outil qui ne passe pas par le repository, sauf pour la
contre-epreuve du point 4). Relecture apres rechargement, sous le MEME profil
qu'avant la tentative si possible, ou par une lecture independante.

**4. Ce qui prouve le vert, et surtout ce qui ne le prouve pas.** Un refus
VISIBLE a l'ecran (toast, message d'erreur) ne suffit PAS : il faut verifier
QU'AUCUNE MUTATION N'A EU LIEU, pas seulement que l'ecran a dit non. Le geste
exact : relire l'objet vise apres la tentative (nouvelle requete ou
rechargement) et comparer BIT A BIT a l'etat d'avant ; verifier aussi qu'AUCUN
effet de bord n'est parti (aucune ligne de Verlauf d'ACTION reussie sur cet
objet, aucune notification de succes envoyee a un tiers, aucun second objet
cree). Une ligne `zugriff_verweigert` DOIT exister dans le Verlauf
(`src/lib/verlauf.js:634`, domaine, porte, role, motif) : son absence, meme
si l'ecran a affiche un refus, est un blanc a nommer (une trace manquante
n'est pas la meme chose qu'un refus reussi). Prouve le vert : etat identique
avant/apres, ET une ligne `zugriff_verweigert` correspondante.

**5. Ligne et comptes.** Porte par **S3** (`p-rolle-projektmanager`,
`statistiker`, `kraftstoff`), qui le mesure sur ses propres portes et
consolide les relectures des quatre autres lignes.

**6. Pieges connus.** Exactement le piege nomme dans le brief pour X02 :
verifier qu'AUCUNE MUTATION n'a eu lieu, pas seulement que l'ecran a dit non.
Un deuxieme piege symetrique : un refus qui N'ECRIT RIEN au journal parce que
la cle de dedoublonnage (`zugriffSchluessel`, `src/lib/verlauf.js:603`,
dedoublonne a la MINUTE) a deja ete vue cette minute pour la meme porte et le
meme role (`ZUGRIFF_GESEHEN`, ligne 611) : un deuxieme essai dans la meme
minute est un refus reel mais SANS nouvelle ligne de journal. Ne pas lire
« pas de nouvelle ligne » comme « la porte n'a pas refuse ». Troisieme piege,
cite dans le brief lui-meme : une garde qui se compare a elle-meme (par
exemple relire `schreibRechteAktuell()` juste apres l'avoir pose soi-meme dans
le meme geste de test, au lieu de l'etat que l'ecran a vraiment charge).

---

## X03-LIVE-RIGHT · LIVE RIGHT REMOVED

**1. Ce que le contrat attend** : « Droit retire apres ouverture : un nouvel
appel est refuse sans recharger pour contourner. »

**2. Portes concretes.** La surcharge des Stammdaten est LUE a chaque fois
que l'ecran recoit de nouvelles donnees, pas une seule fois au login :
`src/legacy/App.jsx:1407`, `useEffect(() => setSchreibRechteAktuell(
(data && data.stammdaten && data.stammdaten.schreibrechte) || null), [data])`.
`schreibRechteAktuell()` (`src/lib/roles.js:1861`) est relue par `torWache` A
CHAQUE appel de porte (`src/lib/torwache.js:70`), jamais figee a l'ouverture
de session. L'ecran qui EDITE cette surcharge est reserve a
`DARF_RECHTE_AENDERN = ["master", "chefin", "teamleiter"]`
(`src/lib/roles.js:1754`), visible autour de `src/legacy/App.jsx:18363`
(`darfRegelnAendern`).

**3. Le geste, pas a pas.** Deux onglets ou deux sessions necessaires. Etat
avant : le profil B (sous test) ouvre une session et reussit un acte autorise
dans un domaine donne, sans recharger apres. Geste : pendant que la session
de B reste ouverte (pas de F5, pas de nouvelle connexion), le profil A
(habilite, `DARF_RECHTE_AENDERN`) retire le droit de B dans ce domaine depuis
l'ecran des roles/droits. Puis, SANS QUE B NE RECHARGE LA PAGE, B retente le
MEME acte depuis l'ecran qu'il avait deja ouvert. Relecture : l'acte est
refuse (torWache rend le texte de refus), et une tentative ulterieure apres
rechargement de B montre le meme refus (le droit retire n'est pas revenu par
accident).

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : le second
acte de B, tente dans la MEME session sans recharger, est refuse, ET l'etat de
l'objet vise n'a pas change (meme controle qu'X02, aucune mutation). Ne prouve
PAS : un refus obtenu APRES que B a rafraichi sa page (cela prouverait
seulement qu'un nouveau chargement relit les droits, pas qu'un droit retire
en cours de session l'est IMMEDIATEMENT) ; c'est tout le sens du mot « sans
recharger pour contourner » dans l'expected. Un essai qui recharge par erreur
doit etre rejoue, pas garde comme preuve.

**5. Ligne et comptes.** Porte par **S3** avec ses comptes
(`p-rolle-projektmanager`, `statistiker`, `kraftstoff`) : un des trois joue le
profil B, teste sur son propre domaine ; retirer le droit depuis le profil A
demande un compte `DARF_RECHTE_AENDERN` (master, chefin, teamleiter) hors de
la liste de S3, donc une demande croisee (meme mecanisme que
`RUN/DEMANDES-MA.jsonl`, a adapter en demande inter-lignes si necessaire, ou
jouer le retrait depuis le compte de S1 qui possede `teamleiter` et
`einsatzleiter`, avec coordination prealable pour eviter toute collision de
jeton sur un compte qui n'appartient pas a S3).

**6. Pieges connus.** Le piege central est justement celui que la question
pose : une mesure qui RECHARGE avant de retenter se trompe de controle (elle
mesure « les droits se relisent au chargement », pas « les droits se relisent
en direct »). Deuxieme piege : la garde `torWache` se tait HORS SESSION
(`src/lib/torwache.js:67`, `if (!drole) return null`) et devant tout mot qui
n'est pas un profil de la matrice (`istProfil`, memes lignes 71-77) : un essai
avec un acteur mal pose (session expiree entre-temps) rendrait un `null`
silencieux qui ressemble a un acces autorise, alors que c'est l'absence de
jugement. Verifier que l'acteur de session est toujours valide pendant
l'essai.

---

## X04-CLOSED-MONTH · CLOSED MONTH

**1. Ce que le contrat attend** : « Acte interdit sur mois ferme refuse ;
Nachtrag/reouverture uniquement par voie autorisee, motif et version. »

**2. Portes concretes.** `src/modules/abschluss/repository.js`, `schliessen`
(ligne 197) et `oeffnen` (ligne 302) : `oeffnen` refuse sans `grund`
(« Grund ist Pflicht », ligne 308) et sans role habilite (`rolleFehler`,
ligne 303). La garde du mois clos elle-meme, factoreee pour ne pas dupliquer
27 000 citations de lignes dans `App.jsx`, vit dans
`src/lib/bugs947/monatsgarde.js` : `ersterGesperrterMonat` (ligne 54) et
`gesperrterWochenMonat` (ligne 65), qui lisent `abschlussRepository.
istGeschlossen` (`src/modules/abschluss/repository.js:395`). Toute porte qui
touche une semaine entiere doit demander les DEUX mois d'une semaine a
cheval (`wochenMonate`, ligne 23) ; une porte qui ne demande qu'un jour
nomme utilise `tageMonate` (ligne 37).

**3. Le geste, pas a pas.** Etat avant : noter un mois deja ferme (la
fixture ou l'historique de la campagne en porte un), et l'etat de l'objet que
l'acte va toucher (heures, Schicht, taux). Geste : tenter, sous un profil
habilite au domaine mais SANS passer par la reouverture, un acte qui ecrit
dans ce mois ferme (modifier une heure, ajouter un supplement). Puis, sur un
deuxieme cas, suivre la voie autorisee : ouvrir l'ecran de cloture,
reouvrir le mois AVEC un motif, verifier la photo de sauvegarde posee AVANT
la reouverture (`monatOeffnenSicherung`, importe ligne 29 du meme fichier,
mecanisme decrit lignes 309-330 : « LE FILET AVANT LA PORTE »). Relecture
apres rechargement : le mois refuse l'acte direct, ET la reouverture porte le
motif et la trace dans `verlauf` (tableau interne, ligne 233, et
`logEreignis` domaine `lohn`, ligne 246).

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : l'acte
direct sur le mois ferme est refuse (message exact, pas un refus generique
qui pourrait venir d'une autre garde) ; la reouverture SANS motif est
egalement refusee (« Grund ist Pflicht ») ; la reouverture AVEC motif reussit
et porte une photo de sauvegarde datee (ou, a defaut, un `sicherungFehler`
ECRIT en clair, jamais un filet qu'on croit la et qui n'y est pas, lignes
321-330). Ne prouve pas : un refus observe seulement sur l'ECRAN qui masque
le bouton (le bouton cache n'est pas une garde, la garde est celle du
repository, `CONSIGNES-SIM5.md` note le precedent « AUDIT G17 » en tete du
fichier, lignes 42-51, ou le repository acceptait n'importe quel acteur
pendant que l'ecran cachait seulement le bouton).

**5. Ligne et comptes.** Porte par **S4** (`p-rolle-fuhrpark`, `material`).
Note : la cloture elle-meme (mois de paie) est un geste de Geschaeftsfuehrung/
Lohnbuchhaltung/Administrator ; si aucun de ces comptes n'est dans la liste de
S4, le mois ferme necessaire au test est celui DEJA pose par S1 au fil des
chapitres (clotures de la semaine FIN, chapitre 28), et S4 teste le REFUS
depuis ses propres portes de Fuhrpark/Material qui touchent ce mois (couts,
reservations datees).

**6. Pieges connus.** Une semaine a cheval sur deux mois (le lundi dans un
mois, le dimanche dans l'autre) n'est fermee qu'a moitie si la porte ne
demande qu'UN mois : verifier que la ligne ou la semaine touchee traverse
bien les deux mois distincts avant de conclure a un vert
(`wochenMonate`, `src/lib/bugs947/monatsgarde.js:19-32`). Deuxieme piege,
nomme dans l'en-tete du fichier `abschluss/repository.js` (lignes 216-227) :
une cloture qui efface la photo du mois precedent au lieu de la garder (motif
« referer un enregistrement sans ecraser ce qu'on n'apporte pas ») ; verifier
que la photo d'une cloture anterieure survit a une reouverture puis une
nouvelle cloture.

---

## X05-MISSING-REASON · MISSING REASON

**1. Ce que le contrat attend** : « Motif obligatoire absent : refus avant
mutation ; motif present conserve. »

**2. Portes concretes.** Deux exemples directs et deja lus : `oeffnen`
(`src/modules/abschluss/repository.js:308`, « Grund ist Pflicht ») et
`einsatzFreigabeZurueckziehen`
(`src/modules/verwaltung/repository.js:2356`, « Grund ist Pflicht — warum
wird die Entscheidung zurückgenommen? »). Plus generalement, chaque porte qui
prend un `grund`/`notiz` au contrat (motif de refus de demande, motif
d'annulation d'un conge, motif de retrait d'un Mitarbeiter d'un objet)
verifie le champ AVANT la section qui ecrit, jamais apres.

**3. Le geste, pas a pas.** Etat avant : objet dans l'etat qui permettrait
normalement l'acte (mois ouvert, demande en attente, objet existant). Geste
A : tenter l'acte avec le champ motif VIDE ou blanc (une chaine d'espaces
seulement, pour verifier que le `trim()` cote serveur est reel et pas
seulement cote ecran). Geste B : le MEME acte avec un motif reel. Relecture
apres rechargement pour les deux cas : le geste A n'a rien change a l'objet ;
le geste B a reussi ET le motif se relit EXACTEMENT (meme texte, pas tronque,
pas remplace) dans l'objet ou dans la ligne de Verlauf qui l'accompagne.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : le refus
du geste A est verifie par relecture de l'objet (aucune mutation, meme
discipline qu'X02), PAS seulement par le message d'erreur a l'ecran ; le motif
du geste B se retrouve tel quel apres rechargement, dans l'objet ET dans le
Verlauf. Ne prouve pas : un champ marque obligatoire par l'ecran (etoile,
`required` HTML) sans verification du refus reel au repository, car
l'ecran peut etre contourne (reseau direct, ancien build en cache) ; c'est le
repository qui doit refuser, pas seulement le formulaire.

**5. Ligne et comptes.** Porte par **S1** (`p-rolle-master`, `chefin`,
`teamleiter`, `einsatzleiter`, `verwaltung`, les cinq `p-sim5-m01..m05`), sur
les portes qu'elle traverse au fil des 29 chapitres.

**6. Pieges connus.** Exactement le piege nomme dans le brief : un motif
EXIGE a la porte (le repository refuse sans lui) mais ABSENT de la ligne de
journal qui en resulte (si le `grund` n'est pas transmis a `logEreignis`,
voir `src/lib/verlauf.js:323`, `...(grund ? { grund } : {})` : un motif vide
ne s'ecrit simplement pas dans la ligne, ce qui est correct ; mais un motif
REEL qui disparait au passage merite d'etre signale). Verifier que le motif
saisi au geste B n'est pas seulement visible dans l'objet metier, mais AUSSI
dans l'entree de journal qui doit en rendre compte (X09 recoupe ce
controle).

---

## X06-CAS · STALE VERSION/CAS

**1. Ce que le contrat attend** : « Deux auteurs sur la meme version :
conflit explicite ; aucune mise a jour perdue. »

**2. Portes concretes.** Le planning ecrit par compare-and-swap au GRAIN DU
KASTEN : `supabase/migrations/20261010100000_w532_plan_woche_schreiben.sql`,
fonction `plan_woche_schreiben`, commentaire du fichier ligne 20 (« le
GRAIN DE LA CONCURRENCE EST LE KASTEN », point ②, et la colonne
`plan_bloecke.inhalt_hash`, commentee ligne 68 : « le client envoie celle
qu'il a lue ; plan_woche_schreiben refuse si elle a change pour un Kasten
que le geste modifie »). Cote client :
`src/data/repositories/planung.js:526-545` (appel RPC avec `_gelesen`,
empreinte lue), et `kvKopie` (ligne 484) qui relit la version en cas de refus
avant de reecrire. D'autres domaines portent le meme principe sous un autre
nom : `version` dans `src/data/repositories/stammdatenTabellen.js` et
`src/data/repositories/auditMappe.js`.

**3. Le geste, pas a pas.** Deux sessions necessaires (ou deux onglets du
MEME compte si le contrat le permet, sinon deux comptes distincts avec un
droit d'ecriture sur le meme objet). Etat avant : les deux sessions ouvrent
le MEME Kasten/objet et en lisent la meme empreinte. Geste : la session A
ecrit un changement et le confirme (reussi). SANS RECHARGER, la session B
tente d'ecrire un changement DIFFERENT sur le meme Kasten, avec l'empreinte
PERIMEE qu'elle avait lue avant le geste de A. Relecture apres rechargement
des deux sessions : la version de A est bien celle qui tient ; B recoit un
refus nomme (pas un ecrasement silencieux), puis, apres avoir relu la
version fraiche, peut rejouer son geste sur la bonne base.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : B recoit
un refus EXPLICITE (pas une reussite silencieuse qui aurait ecrase A), et
l'objet final contient le changement de A (rien perdu), avec une trace
distincte si B a ensuite rejoue sur la base fraiche. Ne prouve pas : un essai
ou B a RECHARGE AVANT de tenter son ecriture (il aurait alors lu la version
fraiche et le conflit ne se serait jamais produit : ce n'est plus un test de
CAS, c'est un test de lecture normale). Le test exige de delibere-ment garder
B sur une empreinte perimee.

**5. Ligne et comptes.** Porte par **S1** (le Kasten du planning est sa
porte de chapitre 3-6), avec ses comptes `teamleiter`/`einsatzleiter`/
`verwaltung` qui ecrivent le planning.

**6. Pieges connus.** Un rejeu qui ECRASE au lieu de fusionner ou de refuser
est exactement le risque que ce transversal cherche : verifier que le refus
de B est un VRAI refus (code d'erreur nomme, rien ecrit), pas un succes qui se
contente d'ecraser la derniere ecriture gagnante sans le dire. Deuxieme
piege, nomme dans le commentaire de `kvKopie`
(`src/data/repositories/planung.js:547-561`) : un second echec de copie KV
(apres relecture) NE DEFAIT PAS la saisie deja enregistree au serveur, il est
seulement note au journal de reconciliation ; ne pas confondre un echec de
MIROIR (la copie KV secondaire) avec un echec de l'ECRITURE PRINCIPALE
(la table, qui a reussi).

---

## X07-DOUBLE-CLICK · DOUBLE CLICK

**1. Ce que le contrat attend** : « Deux clics simultanes ne creent pas deux
paiements, couts, stocks ou evenements de decision. »

**2. Portes concretes.** `src/modules/kraftstoff/repository.js:548-560`,
`einreichen` : l'idempotence par `clientRequestId` est verifiee AVANT toute
autre garde (ligne 557 : « Idempotence (rejeu outbox/offline) : meme
clientRequestId → rien de re-applique », puis ligne 560, retourne
l'enregistrement EXISTANT au lieu d'en creer un second). Meme principe dans
`src/lib/entscheidungen.js:1397-1401` (la file des decisions, testee par
`src/lib/__tests__/d1-die-eine-warteschlange-der-entscheidungen.test.js:602`,
« deux clics feraient deux taches ») et dans
`src/lib/audit/nichtkonformitaeten.js:605-622` (mesures/explications d'une
non-conformite).

**3. Le geste, pas a pas.** Etat avant : noter l'etat de la liste visee
(nombre de demandes, de taches, de mouvements). Geste : depuis l'ecran,
declencher DEUX FOIS, le plus rapidement possible (double-clic reel, ou deux
onglets qui soumettent au meme instant), le MEME acte de creation (une
demande de carburant, un paiement, une mise en stock). Relecture apres
rechargement : la liste ne porte qu'UNE SEULE entree nouvelle, pas deux.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : un seul
objet nouveau existe apres les deux clics, verifie par une relecture complete
de la liste (pas seulement « le bouton ne reagit plus », qui pourrait cacher
deux ecritures parties quand meme en arriere-plan). Ne prouve pas : un bouton
desactive a l'ecran apres le premier clic (desactivation cote UI uniquement,
contournable par le reseau direct ou un second onglet) ; le controle reel est
la porte du repository, jamais le seul etat du bouton.

**5. Ligne et comptes.** Porte par **S1**, sur les portes qu'elle traverse
(carburant, decisions, non-conformites de son propre parcours) ; pour une
porte hors de son perimetre de comptes, noter le besoin dans
`RUN/DEMANDES-MA.jsonl` ou `RUN/ROUTAGE.jsonl` selon le cas.

**6. Pieges connus.** Un double-clic qui echoue silencieusement sur la
PREMIERE tentative et reussit sur la seconde (perte de la premiere ecriture)
est un defaut aussi grave qu'un doublon : verifier que l'objet final
correspond EXACTEMENT au contenu de l'un des deux clics, pas a un melange
illisible. Le piege symetrique de X06 : si la porte traitee ne porte pas de
`clientRequestId` cote ecran (un bouton qui n'en genere pas un par clic), le
double-clic peut tomber hors du filet d'idempotence meme si le repository le
sait faire : verifier que l'ECRAN envoie bien la cle, pas seulement que le
repository sait la lire.

---

## X08-IDEMPOTENCE · IDEMPOTENCE

**1. Ce que le contrat attend** : « Meme commande/cle rejouee : meme resultat
metier, aucun effet cumule. »

**2. Portes concretes.** Meme famille que X07, avec un test dedie et explicite
dans le code de la maison : `src/data/__tests__/n245-die-regel-lebte-nur-am-
bildschirm.test.js:294-300`, cas « ⑥ NO-REENTRY — un rejeu d'outbox rend
l'existant, il ne se fait pas juger deux fois » : deux appels a `einreichen`
avec le MEME `clientRequestId` (`src/modules/kraftstoff/repository.js:556-
560`) rendent le MEME `id`. D'autres portes a `clientRequestId` :
`src/lib/backup.js:1045` (`dashboardsZuruecksetzen`) et `:1325`
(`adminProtokolleLoeschen`), `src/modules/unterkunft/repository.js:281`
(`belegen`) et `:587` (`zahlungErfassen`).

**3. Le geste, pas a pas.** Distinct de X07 par l'INTENTION du test : ici on
simule un REJEU (l'outbox hors ligne qui renvoie une commande deja partie,
ou un reseau qui retransmet), pas une frappe humaine rapide. Etat avant : un
acte deja reussi, avec son `clientRequestId` connu (visible dans la reponse
du premier appel, ou dans une trace reseau si l'ecran l'expose). Geste :
rejouer EXACTEMENT la meme commande (meme cle, memes parametres) un temps
apres, par exemple apres une coupure reseau simulee ou un simple second appel
depuis l'ecran apres un rechargement partiel. Relecture : le resultat metier
(montant, stock, decision) est IDENTIQUE a celui du premier passage, et le
nombre d'objets crees n'a pas augmente.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : la
seconde commande rend le MEME objet (meme id) que la premiere, et aucun
second objet n'existe dans la liste. Ne prouve pas : un succes de la seconde
commande SANS verification de l'id rendu (deux objets differents peuvent
porter un montant identique par coincidence, ce qui masquerait un doublon
reel).

**5. Ligne et comptes.** Porte par **S1**, sur les portes qu'elle traverse.

**6. Pieges connus.** Si la cle (`clientRequestId`) n'est PAS fournie par le
rejeu (un outil, un script, un vieux client qui ne la genere pas), la porte
ne peut pas distinguer un rejeu d'une commande neuve : verifier, pour chaque
porte testee, QUI genere la cle (l'ecran ? l'outbox locale ?) et si un chemin
existe qui l'omet. Un rejeu qui ECRASE (au lieu de rendre l'existant) est le
meme piege que celui nomme dans le brief.

---

## X09-AUDIT · AUDIT

**1. Ce que le contrat attend** : « Trace correlee a l'acte : auteur, date,
objet, ancien/nouvel etat et motif applicable. »

**2. Portes concretes.** `logEreignis` (`src/lib/verlauf.js:310-326`) est le
point d'ecriture unique : chaque entree porte `id`, `ts`, `domaene`,
`aktion`, `akteur` (la personne, via `akteurPerson`, ligne 161, jamais un
role brut), `rolle`, `vorher`/`nachher` si fournis, `grund` si fourni,
`ref`, `details`. L'ecran de lecture est `VerlaufView`
(`src/modules/verlauf/components/VerlaufView.jsx`), avec ses ancres maison
`data-anker="verlauf"` (ligne 408), `verlauf.liste` (409),
`verlauf.filter-person` (447), `verlauf-zeile` (531, une ligne).

**3. Le geste, pas a pas.** Etat avant : noter l'etat de l'objet vise.
Geste : jouer un acte qui change un etat (n'importe quelle porte d'ecriture
deja testee pour un autre transversal convient, l'audit se recoupe partout).
Relecture apres rechargement : ouvrir l'ecran Verlauf, filtrer par la
periode ou la personne (`verlauf.filter-person`), et retrouver la ligne
correspondante ; verifier CHACUN des cinq champs attendus par l'expected :
l'auteur (une personne, pas un role), la date, l'objet reference (`ref`), le
couple avant/apres si l'acte en porte un, et le motif si la porte en
exigeait un.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : la ligne
de Verlauf existe, correle exactement a l'acte joue (meme `ref`, memes
horaires proches), et porte les cinq champs lisibles a l'ecran. Ne prouve
pas : l'existence d'UNE ligne de Verlauf quelconque autour du bon horaire (il
faut verifier qu'elle correspond PRECISEMENT a CET acte, par son `ref` et son
`domaene`, pas par coincidence temporelle) ; un journal qui montre l'acte
mais sans le motif alors que la porte en exigeait un (recouper avec X05).

**5. Ligne et comptes.** Porte par **S1**, sur les portes qu'elle traverse.

**6. Pieges connus.** Exactement le piege n°159 deja cite pour X01 : un
acteur enregistre sous un libelle de role au lieu du nom de la personne
(`src/lib/verlauf.js:127-158`). Deuxieme piege, propre a l'audit : le n°160
de cette maison (meme fichier, lignes 646-664) : une RECTIFICATION d'une
entree anterieure (« richtiggestellt ») qui pointe son origine par `ref.
korrigiert` mais que l'ecran d'origine ne va pas relire : verifier que la
rectification est VISIBLE depuis l'endroit ou l'etat faux avait ete affiche,
pas seulement dans le journal lui-meme. Troisieme piege : un motif exige a la
porte mais absent de la ligne de journal (le brief le nomme explicitement) :
verifier le champ `grund` de la ligne, pas seulement sa presence a l'ecran
metier.

---

## X10-NOTIFICATION · NOTIFICATION

**1. Ce que le contrat attend** : « Bon destinataire et objet ; aucun envoi
a un autre MA, ni notification de succes sur echec. »

**2. Portes concretes.** `src/modules/notifications/repository.js`, methode
`sende` (deux implementations paralleles, demo ligne 270 et backend KV ligne
830) : SANS `id` fourni par l'appelant, l'id est tire au hasard (ligne 272 et
833, `"nx-" + Date.now() + "-" + Math.random()...`) ; AVEC un `id`
deterministe fourni par l'appelant, une reemission a l'identique garde
l'entree d'origine (`meldungUnveraendert`, lignes 280 et 845) et son statut
lu. Exemple de porte complete, avec destinataires explicites :
`src/modules/abschluss/repository.js:272-282` (`lohn_monat_geschlossen`,
destinataires `dispo:chefin` et `dispo:lohn`, id deterministe
`lohn-monat-geschlossen:<monat>:<an>`).

**3. Le geste, pas a pas.** Etat avant : noter la liste de notifications du
destinataire ATTENDU et celle d'un ou plusieurs destinataires qui NE
DEVRAIENT PAS recevoir l'avis (un autre MA, un autre role). Geste : jouer
l'acte qui doit declencher la notification. Relecture, sous CHAQUE compte
concerne (en respectant la regle des comptes, §4 de `CONSIGNES-SIM5.md` : si
un des comptes a verifier n'appartient pas a sa ligne, passer par
`RUN/DEMANDES-MA.jsonl`) : le bon destinataire voit un nouvel avis, au bon
objet ; AUCUN autre compte n'en recoit un nouveau.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : le
destinataire attendu recoit UNE notification nouvelle, avec le bon objet
(titre, lien `ziel`) ; les autres comptes verifies n'en recoivent aucune. Ne
prouve pas : l'existence d'une notification chez le bon destinataire SANS
verifier l'ABSENCE chez les autres (le controle « bon destinataire » est
aussi un controle « pas les autres », et c'est la moitie souvent oubliee) ;
une notification de succes affichee alors que l'acte sous-jacent a echoue
(verifier le lien entre le statut REEL de l'acte et le texte de la
notification, pas seulement sa presence).

**5. Ligne et comptes.** Porte par **S1**, sur les portes qu'elle traverse.

**6. Pieges connus.** Exactement le piege nomme dans le brief : une cloche a
identifiant ALEATOIRE (pas de `id` deterministe fourni) ne se remplace
jamais, elle s'empile a chaque rejeu ou chaque re-ouverture d'ecran qui
redeclenche l'envoi : verifier, porte par porte, si l'id est deterministe
(bonne forme, une seule entree meme rejouee) ou aleatoire (chaque appel cree
une entree neuve, ce qui peut multiplier les avis pour un seul fait).
Deuxieme piege, mesure dans cette maison (commentaire
`src/modules/notifications/repository.js:850-869`, test final S-085) : un
message REMPLACE (meme id, contenu different) herite a tort du statut
« deja lu » de l'ancien message si le contenu n'est pas compare ; verifier
qu'une notification dont le CONTENU a change redevient non lue, pas qu'elle
reste marquee lue parce que son id n'a pas change.

---

## X11-RETURN · RÜCKWEG

**1. Ce que le contrat attend** : « Reprise/annulation autorisee compense
l'effet propre a cette porte selon son contrat et garde l'historique ;
revoquer un conge ne restaure pas automatiquement une affectation
planning. »

**2. Portes concretes.** Exemple complet, cinq conditions explicites dans le
code : `src/modules/verwaltung/repository.js:2350-2356`,
`einsatzFreigabeZurueckziehen`, avec role habilite (`darfEinsatzFreigabe`), motif
obligatoire (« Grund ist Pflicht »), ligne de Verlauf avant/apres, cloche au
demandeur et a la Verwaltung, et verrou du mois clos qui refuse la reprise
d'une decision deja payee. Deuxieme exemple, sur la Schicht : la cascade
decrite dans `src/modules/antraege/logic.js:546-579` (defaut n°244), qui
montre que l'annulation d'une Schicht doit se propager a TOUS ses
consommateurs (Plan, Kraftstoff, Check-in, Schicht-Tausch) et pas seulement a
l'ecran ou elle a ete mesuree la premiere fois. Troisieme exemple,
l'ouverture d'un mois ferme : `oeffnen`
(`src/modules/abschluss/repository.js:302-394`), avec sa photo de
sauvegarde posee AVANT le geste (`monatOeffnenSicherung`, lignes 309-330).

**3. Le geste, pas a pas.** Etat avant : un acte deja pose (conge accorde,
Schicht confirmee, mois clos) avec son effet propre bien identifie (un
Mitarbeiter liberee d'une affectation, un acces ouvert, un montant fige).
Geste : jouer la reprise/annulation depuis l'ecran prevu, AVEC son motif.
Relecture apres rechargement, et DANS CHAQUE ECRAN QUE L'ACTE D'ORIGINE
TOUCHAIT (pas seulement celui ou la reprise a ete jouee) : l'effet PROPRE a
la porte est bien compense (le droit referme, la Schicht retiree de partout
ou elle apparaissait), MAIS aucun effet qu'elle ne nomme pas n'est restaure a
tort (un conge revoque ne redonne pas automatiquement une affectation
planning si le contrat ne le dit pas).

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : une
relecture, apres la reprise, de TOUS les ecrans consommateurs nommes par le
contrat de cette porte (pas seulement celui du clic), montrant chacun l'effet
attendu, ni plus ni moins. Ne prouve pas : une relecture d'un seul ecran
(celui ou le clic a ete fait) alors que d'autres ecrans consomment le meme
fait (exactement la lecon du defaut n°244 : quatre consommateurs, un seul
corrige au premier passage) ; une restauration devinee « logique » (par
exemple redonner une affectation planning) qui n'est pas explicitement dans
le contrat de cette porte.

**5. Ligne et comptes.** Porte par **S1**, sur les portes qu'elle traverse.

**6. Pieges connus.** La cascade incomplete (n°244, voir point 2) est LE
piege central de ce transversal : verifier systematiquement la liste des
CONSOMMATEURS du fait annule, pas seulement l'ecran d'origine. Deuxieme
piege : une reprise qui n'ECRIT PAS d'historique (l'en-tete de
`abschluss/repository.js` le dit en toutes lettres, lignes 1-7 : « Rouvrir
n'efface pas la photo : elle devient la trace de ce qu'on avait arrete »).
Verifier que l'historique de l'acte d'origine SURVIT a sa reprise, il ne
disparait pas.

---

## X12-PERSIST · Persistance

**1. Ce que le contrat attend** : « Relire apres rechargement/nouvelle
session et via le consommateur concerne ; aucune valeur seulement locale. »

**2. Portes concretes.** Le partage d'etat entre navigateurs repose sur
`window.storage` (mode « team ») plutot que sur le `localStorage` seul
(mode « lokal ») : `src/lib/storage.js:40-42` (`istTeamModus`, `modus`), avec
l'historique du defaut n°98 commente lignes 21-39 (l'app entiere retombee en
« Modus: Lokal » par un probleme d'ORDRE DE CHARGEMENT entre deux chunks, 2
Mitarbeiter affiches au lieu de 71). `MEM` (ligne 43) est le miroir en
memoire, pose AVANT le reseau mais toujours REMIS A L'ETAT SERVEUR apres un
refus (`memZurueck`, ligne 50).

**3. Le geste, pas a pas.** Etat avant : noter la valeur saisie (texte,
montant, affectation). Geste : la saisir depuis l'ecran et attendre la
confirmation de sauvegarde. Relecture : 1) rechargement complet de la MEME
page (F5), 2) ouverture d'une NOUVELLE session (autre onglet ou autre
navigateur, meme compte), 3) lecture par le CONSOMMATEUR concerne si le
contrat en nomme un different de l'ecran de saisie (par exemple une valeur
saisie au Kasten relue depuis la Schicht du Mitarbeiter). Les trois lectures
rendent la MEME valeur.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : les trois
relectures (rechargement, nouvelle session, consommateur distinct) rendent
toutes la valeur saisie. Ne prouve pas : une valeur relue SEULEMENT dans le
meme onglet sans rechargement (l'etat React local peut survivre alors que
rien n'a atteint le serveur, « Wird geladen n'est pas un ecran vide » mais un
etat local non ecrit non plus n'est pas une persistance prouvee) ; une
relecture depuis le mode « Lokal » alors que l'app doit tourner en mode
« Team » (verifier `modus()` si l'ecran l'expose, ou l'absence de
`window.storage` est elle-meme un BLOCKED_ENV a nommer, pas un vert).

**5. Ligne et comptes.** Porte par **S5** (`p-rolle-unterkunft`,
`fahrgemeinschaft`), sur ses propres portes (occupation d'une chambre,
inscription a un trajet partage).

**6. Pieges connus.** Le n°98 de cette maison (voir point 2) : un ordre de
chargement de modules peut faire croire l'app en mode local alors que le
magasin d'equipe existe ; `istTeamModus()` DOIT etre appele a chaque fois,
jamais capture dans une constante (le commentaire du fichier le dit en toutes
lettres). Deuxieme piege general des sondes d'ecran : un `matchMedia` ne
suit pas un redimensionnement en direct, et un defilement anime trompe une
mesure prise trop tot ; mesurer apres que l'ecran s'est stabilise.

---

## X13-OFFLINE · Offline/reconnexion

**1. Ce que le contrat attend** : « Ecriture interrompue visible en
attente/echec ; reprise sans perte ni doublon ; aucune preuve realtime sur
mock. »

**2. Portes concretes.** La file d'attente locale des ecritures :
`src/lib/storage.js`, `AUSSTAND_KEY = "ausstand:schreiben"` (ligne 822),
`ausstandBestaetigen` (ligne 1020, le geste humain qui confirme un envoi
retenu), et les motifs qui ne repartent JAMAIS seuls sans ce geste
(`HALTEGRUENDE = new Set(["kollision", "verweigert"])`, ligne 19). Le
distinguo entre une vraie panne reseau (tunnel, qui reessaie seul) et un
refus du serveur que le temps ne reparera pas est fait par `istVerweigert`
(ligne 13, RLS/403/contrainte = non, 408/429 = tunnel qui reessaie).

**3. Le geste, pas a pas.** Etat avant : un ecran ou une ecriture est en
cours de preparation (formulaire rempli, pas encore confirme). Geste : couper
la connexion reseau (ou passer l'onglet hors ligne via les outils du
navigateur) au moment de l'envoi, puis confirmer l'ecriture. Relecture
PENDANT la coupure : l'ecran montre un etat « en attente » ou « echec »
explicite, jamais un succes silencieux. Puis retablir le reseau et jouer le
geste de reprise prevu par l'ecran (bouton de renvoi, ou reconnexion
automatique) : relire apres rechargement que l'ecriture a abouti UNE SEULE
FOIS (pas de doublon cree par un double envoi pendant la reprise).

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : un etat
« en attente »/« echec » visible pendant la coupure, suivi d'une reprise qui
aboutit a EXACTEMENT un objet (ni perte, ni doublon), verifiee par
rechargement complet apres retour du reseau. Ne prouve pas : une mesure
faite entierement en DEMO ou sur un canal simule (le contrat exclut
explicitement « aucune preuve realtime sur mock ») : une preuve qui s'appuie
sur une reconnexion temps reel doit venir du staging reel, pas d'un
environnement de demonstration qui simule la connexion.

**5. Ligne et comptes.** Porte par **S1**, sur les portes qu'elle traverse.

**6. Pieges connus.** Un motif de file qui REPART TOUT SEUL alors qu'il
aurait du attendre un geste humain (`HALTEGRUENDE`, `src/lib/storage.js:19`)
masquerait une collision ou un refus reel derriere un succes apparent au
prochain passage reseau : verifier que « kollision » et « verweigert » ne se
rejouent JAMAIS sans `ausstandBestaetigen`. Piege symetrique nomme dans le
contrat lui-meme : une preuve prise sur un mock de temps reel (DEMO) ne vaut
rien pour ce transversal, meme si elle « a l'air » de prouver la
reconnexion.

---

## X14-ACCOUNT · Changement de compte

**1. Ce que le contrat attend** : « Deconnexion/reconnexion M01→M02 : caches,
pieces et commandes restent au bon proprietaire. »

**2. Portes concretes.** L'acteur de session est un singleton de module,
pose par `setVerlaufAkteur` (`src/lib/verlauf.js:116-119`) a chaque login ET
a chaque changement de profil ; `schreibRechteAktuell()`
(`src/lib/roles.js:1861`) de meme. La deconnexion passe par `signOut`
(`src/AuthGate.jsx:857`, deux variantes `scope: "local"` ligne 939 et
`scope: "global"` ligne 1024). L'ecran S142 (chapitre 29,
`PLAN-DE-JEU.md` ligne 1130) donne la porte precise : `konto` (Mein Konto,
`src/legacy/App.jsx:6154`) pour le bureau, `profil` (MaProfil,
`src/legacy/App.jsx:20107-21624`) pour un Mitarbeiter.

**3. Le geste, pas a pas.** Etat avant : sous M01, ouvrir et noter le
contenu propre a M01 dans plusieurs ecrans a la fois (ses pieces/documents,
ses commandes en cours, son solde). Geste : se deconnecter completement
(`signOut`), puis se connecter sous M02 (JAMAIS en gardant M01 ouvert dans un
autre onglet avec le MEME compte, §4 de `CONSIGNES-SIM5.md` : deux sessions
sur un compte se volent leur jeton). Relecture : chaque ecran precedemment
charge pour M01 montre maintenant les donnees de M02, ET aucune trace du
contenu de M01 ne subsiste (cache visuel, formulaire pre-rempli, liste non
rafraichie).

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : apres le
changement de compte, chaque ecran deja ouvert affiche les donnees de M02 des
le premier rendu (pas seulement apres un second rechargement manuel) ; aucun
champ ni liste ne garde une trace de M01. Ne prouve pas : une verification
faite seulement sur un ecran FRAIS (jamais ouvert sous M01) ; le risque est
justement dans les ecrans deja charges dont l'etat local n'aurait pas ete
reinitialise au changement d'acteur.

**5. Ligne et comptes.** Porte par **S5** (`p-rolle-unterkunft`,
`fahrgemeinschaft`), qui le joue sur ses propres ecrans de bureau (pas de
compte Mitarbeiter dans sa liste : le volet M01→M05 de ce transversal, s'il
exige un compte salarie, passe par `RUN/DEMANDES-MA.jsonl` vers S1).

**6. Pieges connus.** Un etat de module global (comme `AKTEUR`,
`src/lib/verlauf.js:109`, ou `SCHREIBRECHTE_AKTUELL`,
`src/lib/roles.js:1859`) qui ne serait pas reecrit au changement de profil
ferait hCriter M02 des droits ou du nom de M01 : verifier que CHAQUE
changement de profil (pas seulement le premier login) repasse par
`setVerlaufAkteur` et `setSchreibRechteAktuell`. Une memoire qui vivrait
seulement dans un module plutot que dans l'etat de session rechargeable est
exactement le risque a chercher ici.

---

## X15-EMPTY · Inconnu/vide/zero

**1. Ce que le contrat attend** : « Source non lue ou indisponible reste non
evaluee, distincte de collection vide et de montant nul. »

**2. Portes concretes.** La regle est centralisee : `src/lib/assistent/
zahlen.js`, fonction `zahl(x)` (ligne 36) rend `null` pour tout ce qui N'EST
PAS un nombre lisible (y compris `null`, `""`, un tableau, un booleen),
JAMAIS zero par defaut ; `zahlOder0(x)` (ligne 58) est la version qui choisit
explicitement le zero, « a n'employer QUE la ou le zero est la verite ».
L'en-tete du fichier (lignes 1-29) raconte le defaut exact que cette regle
corrige : trois copies locales de `(x) => Number.isFinite(+x) ? +x : null`
rendaient zero pour `null` (`+null === 0`), ce qui faisait entrer une mesure
non lue dans une mediane comme un vrai zero.

**3. Le geste, pas a pas.** Trois etats a distinguer, pas deux : 1) une
source JAMAIS LUE (ecran pas encore ouvert, droit manquant, objet pas encore
cree), 2) une COLLECTION VIDE (l'ecran a lu et il n'y a reellement rien), 3)
un MONTANT NUL (l'ecran a lu une vraie valeur, qui vaut zero). Geste : pour
chaque porte testee, produire delibere-ment les trois cas (par exemple : ne
pas ouvrir l'ecran source, ouvrir un ecran dont la liste est reellement vide,
puis saisir explicitement zero) et verifier que l'affichage les distingue
(un texte d'indisponibilite, une liste vide affichee comme telle, un « 0 »
affiche comme un vrai zero).

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : les trois
etats produisent trois AFFICHAGES DIFFERENTS, verifies a l'ecran apres
rechargement. Ne prouve pas : un affichage qui rend « 0 » ou vide dans les
trois cas (c'est exactement le defaut que `zahl()` corrige en profondeur,
mais un ecran peut encore le reproduire localement s'il n'utilise pas cette
fonction).

**5. Ligne et comptes.** Porte par **S5** (`p-rolle-unterkunft`,
`fahrgemeinschaft`), sur ses propres portes (montants de depot, compteurs de
places).

**6. Pieges connus.** Toute copie locale de la regle naive
`(x) => Number.isFinite(+x) ? +x : null` ailleurs dans le code reproduirait
le meme defaut : si une porte testee ne passe pas par `zahl()`/`zahlOder0()`
de `src/lib/assistent/zahlen.js`, verifier a la main qu'elle ne confond pas
`null`/`""`/`[]`/`false` avec zero. Piege voisin : une absence se perime plus
vite qu'une presence (une case vide peut devenir fausse des qu'un objet est
cree ailleurs) ; revalider que « non lu » reste « non lu » apres un
rechargement, pas seulement au premier instant de la mesure.

---

## X16-LANG · Langues et mobile

**1. Ce que le contrat attend** : « Les cinq langues MA et l'anglais du
bureau si configure ; action complete au bureau et 375 px, libelle/motif
lisible. »

**2. Portes concretes.** Les six langues de l'app : `src/i18n.js:10`,
`LANGS = [["de","Deutsch"],["fr","Français"],["en","English"],
["tr","Türkçe"],["pl","Polski"],["ro","Română"]]`, fonction `tt()` (ligne
3120) pour chaque libelle traduit. Les cinq langues des Mitarbeiter de la
fixture sont fixees et verifiables : M01 Alice Muster = `de`, M02 Benoit
Muster = `fr`, M03 Cem Muster = `tr`, M04 Daria Muster = `pl`, M05 Elena
Beispiel = `ro` (`RUN/paket/03-FIXTURE-5-MA.json`, champ `language` de
chaque employe). Chapitre 29, instance S141 (`PLAN-DE-JEU.md` ligne 1108) le
recoupe deja : « Tous les profils → menu, recherche, favoris et liens »,
note explicite ligne 1112, « Recoupe le crosscut X16 (langues/375px) que
joue S5 sur ses propres comptes ».

**3. Le geste, pas a pas.** Pour chaque porte testee : 1) jouer l'action
COMPLETE (pas seulement ouvrir l'ecran) sous CHACUNE des cinq langues MA
cote salarie, et en anglais cote bureau si la configuration l'active
(`src/i18n.js` langue `en` disponible au profil bureau). 2) Redimensionner
le navigateur a 375 px de large (mobile) et rejouer la MEME action
completement, en verifiant que chaque libelle, motif et message d'erreur
reste LISIBLE (pas tronque, pas superpose) dans chaque langue. Relecture
apres rechargement dans chaque combinaison langue × largeur.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : l'action
aboutit ET reste lisible dans les cinq langues MA, en anglais bureau si
configure, et a 375 px de large, verifie par relecture apres rechargement
dans chaque cas. Ne prouve pas : une seule mesure en allemand ou en francais
generalisee aux quatre autres langues sans les rejouer (un texte long en
polonais ou en turc peut deborder la ou l'allemand tenait) ; une mesure de
largeur prise une seule fois sans redimensionnement reel (un `matchMedia` ne
suit pas un redimensionnement en direct, voir X12) ; trois largeurs
intermediaires ne suffisent pas a garantir un intervalle continu, 375 px doit
etre mesure precisement, pas approche.

**5. Ligne et comptes.** Porte par **S5** (`p-rolle-unterkunft`,
`fahrgemeinschaft`), chapitre 29 compris ; pour les comptes Mitarbeiter
(M01-M05), passer par `RUN/DEMANDES-MA.jsonl` vers S1, seule ligne habilitee
a ouvrir ces cinq comptes.

**6. Pieges connus.** Viser les ANCRES de la maison (`data-anker`, ids)
plutot que les mots pour reperer un element, car les cinq Mitarbeiter jouent
dans cinq langues differentes (`CONSIGNES-SIM5.md` §5) : un selecteur par
texte casse des la deuxieme langue testee. Deuxieme piege : « Wird geladen »
n'est pas un ecran vide, un clic sur l'emballage ou hors de l'element actif
passe sans rien faire ; verifier l'EFFET du geste, pas seulement l'apparence
du bouton, dans chaque langue.

---

## X17-EXPORT · Export reel

**1. Ce que le contrat attend** : « Fichier telecharge ouvert/analyse ;
identite, periode, lignes, montants, version et perimetre controles. »

**2. Portes concretes.** `src/modules/dateien/lohnexport.js` :
`lohnExportAblegen` (ligne 424, depot d'un export avec acteur et droits
verifies), `exportMonat` (ligne 151, le mois cible), `pruefsumme` (ligne
112, somme de controle du contenu), `gehalteneExporte`/`glockenDateien`
(lignes 277 et 301, ce que le depot garde et ce que le journal a vu partir,
reunis sans double compte par la MEME cle). Porte d'ouverture du mois ferme
qui genere l'export : `abschluss/repository.js` (voir X04).

**3. Le geste, pas a pas.** Etat avant : noter les parametres attendus de
l'export (mois, perimetre, nombre de lignes attendu depuis les donnees
connues de la fixture). Geste : declencher le telechargement reel depuis
l'ecran. **OUVRIR ET ANALYSER LE FICHIER TELECHARGE** (pas seulement
constater que le navigateur a recu un fichier) : lire son contenu (CSV,
Excel, PDF selon le format), verifier l'identite (nom de l'entreprise, du
client, du salarie selon le cas), la periode exacte, le nombre de lignes, les
montants un par un compares a la fixture/au Soll recalcule
(`RUN/SOLL-RECALCUL.json`), et que le perimetre ne depasse pas ce qui etait
demande (pas de donnees d'un autre Mitarbeiter ou d'une autre Baustelle dans
un export cense etre filtre).

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : le
CONTENU du fichier, ouvert et lu ligne par ligne, correspond exactement a
l'attendu (identite, periode, lignes, montants, perimetre). Ne prouve pas,
et c'est explicitement nomme par le contrat : un telechargement reussi (code
HTTP 200, fichier present sur le disque) sans l'avoir OUVERT NI ANALYSE ; un
200 ne prouve pas une page, et ici un fichier present ne prouve pas un
contenu correct.

**5. Ligne et comptes.** Porte par **S4** (`p-rolle-fuhrpark`, `material`),
en lien avec les 56 oracles numeriques qu'elle recalcule et compare a
`RUN/SOLL-RECALCUL.json`.

**6. Pieges connus.** Une somme de controle (`pruefsumme`) qui ne serait
verifiee que cote depot sans relecture du fichier reel masquerait un fichier
corrompu entre le depot et le telechargement : toujours ouvrir le fichier
REELLEMENT telecharge par le navigateur, jamais seulement l'objet du depot
interne. Deuxieme piege : un export qui compte une piece a la fois dans le
depot ET dans le journal (la meme piece deux fois) si la cle de rapprochement
differe entre les deux ; `glockenDateien`
(`src/modules/dateien/lohnexport.js:301`) resout cela par une cle UNIQUE,
verifier que le fichier analyse n'additionne pas deux fois la meme ligne par
un rapprochement different.

---

## X18-DST · Periodes et DST

**1. Ce que le contrat attend** : « Dates de debut/fin, minuit, mois/annee,
DST : regle d'heures civiles/ecoulees explicite ; aucune tolerance
inventee. »

**2. Portes concretes.** `src/lib/dates.js` concentre toute l'arithmetique
calendaire pour eviter les ecarts de fuseau : `revDate` rend un INSTANT
stable (minuit UTC) commente lignes 11-34 et 171-203 ; `berlinTag` (ligne
380) et `berlinTageDiff` (ligne 464) calculent le jour LOCAL de Berlin,
distinct du jour UTC (commentaire lignes 226-290 : « QUEL JOUR SOMMES-NOUS ?
NE SE DEMANDE PAS A UTC », l'app ouverte entre 00h00 et 02h00 locale croit
etre la VEILLE si elle lit `toISOString().slice(0,10)` brut). La frontiere de
printemps/automne (29-30 mars pour 2026) est le cas explicitement traite
lignes 171-203.

**3. Le geste, pas a pas.** **Ne jamais falsifier l'horloge** (ni
`page.clock`, ni une `Date` modifiee : cela casse aussi `supabase-js`, qui
boucle sur son renouvellement de jeton jusqu'au 429, `CONSIGNES-SIM5.md` §6).
Etat avant : identifier, dans les dates REELLES de la campagne (semaine FIN
02-06.11.2026, clotures du 30.11), un cas qui traverse un bord (fin de mois,
minuit, ou tout changement d'heure si le calendrier reel de jeu en traverse
un). Geste : jouer l'acte dont le Soll depend de la frontiere exacte
(derniere minute du mois, premiere minute du mois suivant, calcul d'une duree
qui chevauche minuit). Relecture apres rechargement : la date/duree
affichee suit la regle EXPLICITE (civile ou ecoulee, celle que documente le
code) sans arrondi invente.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : le
resultat observe correspond au calcul fait a la main depuis la regle ECRITE
dans `src/lib/dates.js` (heures civiles ou ecoulees, nommement laquelle),
pour une date reelle qui traverse effectivement un bord. Ne prouve pas : un
test avec une horloge truquee (le contrat et les consignes l'excluent) ; un
cas qui ne traverse en realite aucun bord (le jour du jeu est a Berlin loin
de minuit, pas de mois a cheval) ne demontre rien sur ce transversal, il faut
chercher ou le calendrier REEL de la campagne offre un vrai bord a observer.

**5. Ligne et comptes.** Porte par **S5** (`p-rolle-unterkunft`,
`fahrgemeinschaft`), sur ses propres durees (periodes d'occupation, dates de
debut/fin de logement ou de trajet partage).

**6. Pieges connus.** Le conteneur d'execution tourne en UTC quand le depot
suppose Berlin (`CONSIGNES-SIM5.md` §1, et memoire de la maison) : toute
commande qui date quelque chose doit porter `TZ=Europe/Berlin`, mais la
MESURE A L'ECRAN, elle, lit l'heure que le NAVIGATEUR du staging affiche,
pas celle du terminal qui a lance la session. Deuxieme piege, nomme en toutes
lettres dans le fichier (lignes 97-109) : comparer un INSTANT UTC brut
(`new Date("2026-03-30")`) a un jour LOCAL sans distinguer les deux fait
tomber la date d'un jour a l'ouest de l'UTC.

---

## X19-ORIGIN · Origine economique

**1. Ce que le contrat attend** : « Meme facture/source comptee une seule
fois ; forfait, proposition, cout reel et allocation distingues. »

**2. Portes concretes.** `src/modules/statistik/wirtschaft.js` porte les
rapprochements de doublons economiques : lignes 85-103, un meme montant sur
la meme Baustelle le meme mois via des SOURCES differentes (« Tankbeleg dans
Kraftstoff ET dans une Rechnung ») est signale, pas compte deux fois ; lignes
1036-1050 (`beitragsRangliste`), une contribution DEJA couverte par un
« levier plus grand » rend `angerechnet: 0` avec son motif explicite,
« nicht zweimal gezählt ». `verwaltungsPauschale` (ligne 486) distingue un
forfait (Pauschale) d'un cout reel. `src/lib/geld.js:14`
(`FIN_DEF.kostenmodell`) porte la liste des regles d'allocation (Pauschale,
Ausgabe) par sigle de Baustelle, avec le piege nomme en commentaire
(clause 553, Wortlaut 21.10) : un ancien sigle peut viser le mauvais objet
apres une migration de nommage.

**3. Le geste, pas a pas.** Etat avant : identifier une depense ou un
revenu qui PEUT legitimement apparaitre sous deux formes dans l'app (un
ticket de carburant saisi a la fois comme mouvement de Kraftstoff et comme
piece jointe a une facture, par exemple). Geste : saisir ou constater les
deux apparitions de la meme piece source. Relecture dans l'ecran de
Rentabilite/Wirtschaft : le montant n'apparait qu'UNE FOIS dans le total
final, l'autre apparition reste visible mais marquee comme non comptee (avec
son motif), et le type (forfait vs reel vs allocation) est distingue a
l'affichage.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : le total
final ne bouge qu'une fois pour une meme source, ET l'ecran montre
explicitement laquelle des deux apparitions a ete retenue et pourquoi l'autre
ne l'est pas. Ne prouve pas : un total qui « parait juste » sans avoir
verifie qu'aucune des deux apparitions n'a ete comptee deux fois (l'ecran
peut sembler coherent alors que deux ecritures distinctes couvrent la meme
realite par coincidence de montant) ; si un montant de rentabilite change
entre deux lectures sans qu'aucun geste ne l'explique, regarder d'ABORD le
`build_servi` affiche (une bascule de deploiement, pas un defaut,
`CONSIGNES-SIM5.md` §0 ter) avant d'ecrire un ecart.

**5. Ligne et comptes.** Porte par **S4** (`p-rolle-fuhrpark`, `material`),
en lien avec les 56 oracles numeriques et le recalcul du Soll.

**6. Pieges connus.** Le lot « Lager et unites » (clause 555, pose le
21.10) a corrige un rattachement de nom d'article qui se faisait DANS LES
DEUX SENS : verifier, pour toute allocation par nom ou par sigle, qu'elle vise
le bon objet et pas un objet voisin au nom plus long ou plus court
(`CONSIGNES-SIM5.md` §0 ter, paragraphe sur la clause 555). Deuxieme piege,
le meme paragraphe le dit : le rattachement n'ecrit que la ligne du PLAN,
jamais un mouvement de stock ; un mauvais rattachement fausserait une
penurie affichee, pas le stock reel (`artikelStand`) : ne pas confondre les
deux lors de la verification.

---

## X20-MANUAL · Frontiere humaine/externe

**1. Ce que le contrat attend** : « Une preparation, piece signee fictive,
facture rapprochee, export ou versement consigne ne prouve pas un acte
externe reel. »

**2. Portes concretes.** Citation directe et explicite :
`src/modules/ln/postfachFile.js:260`, l'avis
`papier_zu_sichten: "Auf dem Papier zu prüfen — die App liest keine
Unterschrift vom Scan"` (commentaire juste au-dessus, lignes 265-269 : « Si
l'analyse du scan ne permet pas de conclure, afficher « à vérifier » » :
un papier recu dont les zones ne se lisent pas par machine reste « à
vérifier », JAMAIS « complet »). Deuxieme porte, la decision de le propriétaire du
21.10 sur le modele LNW (`CONSIGNES-SIM5.md` §0 bis) : le chantier B joue
« le refus du gabarit a l'envoi et le depot d'un scan signe », un GESTE
HUMAIN independant du champ `lnwTyp` (`src/lib/kunden.js:375`,
`lnwTypFuerKunde`).

**3. Le geste, pas a pas.** Etat avant : noter l'etat d'un acte qui a une
VERSANT EXTERNE reel (une signature papier, un versement bancaire, un envoi
postal) que l'app ne peut constater que par une PREPARATION ou une SAISIE
humaine. Geste : jouer la preparation complete depuis l'ecran (generer le
gabarit, deposer un scan, rapprocher une facture, preparer un export).
Relecture : verifier que l'ecran NOMME EXPLICITEMENT ce qui reste a verifier
humainement ou hors de l'app (« à vérifier », « papier à sighter », un statut
distinct de « complet » ou « confirme »), et qu'aucun champ ne BASCULE seul a
un etat qui affirmerait l'acte externe comme accompli (signe, verse, envoye)
sans un geste humain distinct qui le confirme.

**4. Ce qui prouve le vert, et ce qui ne le prouve pas.** Prouve : l'ecran
distingue clairement « prepare par l'app » de « confirme par un humain »,
avec un statut intermediaire explicite tant que la confirmation humaine
manque. Ne prouve PAS, et c'est le cœur du transversal : une preparation
reussie (gabarit genere, scan depose, export telecharge, facture rapprochee)
ne prouve JAMAIS a elle seule que l'acte externe a reellement eu lieu (la
signature existe, le versement est parti, le courrier est arrive) ; verifier
qu'aucun ecran n'affiche un libelle qui affirme l'acte externe comme un
FAIT, alors que l'app n'a fait qu'une preparation.

**5. Ligne et comptes.** Porte par **S1**, sur les portes qu'elle traverse
(LNW au chapitre 17 notamment, decision de le propriétaire du 21.10 a appliquer
telle quelle, §0 bis de `CONSIGNES-SIM5.md`).

**6. Pieges connus.** La decision du 0 bis le dit explicitement : la ligne
qui mesure le chapitre 17 ne compte PAS comme un ecart le fait que le type de
LNW ne diverge pas par chantier (c'est la decision de le propriétaire) ; en revanche,
si l'envoi n'offre AUCUN moyen de refuser le gabarit et de deposer un scan a
la place, c'est un vrai ecart. Deuxieme piege : un libelle d'ecran optimiste
(« Dokument versandt », « signiert ») pose des la preparation, avant tout
geste humain de confirmation, ferait passer une preparation pour un acte
accompli ; verifier le VOCABULAIRE exact de chaque statut affiche, pas
seulement sa couleur ou son icone.

---

## Recapitulatif ligne par transversal

| Ligne | Comptes | Transversaux portes |
|---|---|---|
| S1 | master, chefin, teamleiter, einsatzleiter, verwaltung, 5× p-sim5-m0x | X05, X06, X07, X08, X09, X10, X11, X13, X20 |
| S3 | projektmanager, statistiker, kraftstoff | X01, X02, X03 (consolidation des cinq lignes) |
| S4 | fuhrpark, material | X04, X17, X19 |
| S5 | unterkunft, fahrgemeinschaft | X12, X14, X15, X16, X18 |
