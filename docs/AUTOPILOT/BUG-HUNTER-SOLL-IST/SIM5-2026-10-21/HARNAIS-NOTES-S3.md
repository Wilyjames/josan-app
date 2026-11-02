# SIM5 · notes de harnais de la ligne S3 (droits)

Tenu par S3. Je n'écris pas dans `HARNAIS-NOTES.md` (fichier de S1) pour ne pas
entrer en collision avec elle : la coordination pliera ce qui mérite de l'être.
Jamais un secret, jamais une valeur de jeton.

## 21.10.2026 — le mot de passe de campagne est là

`JOSAN_V10_KAMPAGNE_PASSWORT` **est présent** dans cet environnement cloud
(longueur 29 ; la valeur n'est ni lue, ni écrite, ni journalisée).
`kampagneCoffreVorhanden()` rend `{ da: true, art: "umgebung" }`. Le blocage
qui avait arrêté ma jumelle ce matin est levé. Le `.env` minimal attendu par
`garde-reseau.mjs` (les deux hôtes Supabase, **aucune clé**) a été reposé : il
est gitignoré et ne part sur aucune branche.

Réseau du conteneur : le staging répond (`HTTP 200`, 6 032 octets) et
`sbiwnyrmfroabvnbjslj.supabase.co/auth/v1/health` répond `401` sans `apikey`,
ce qui est la bonne réponse. Chromium 141.0.7390.37 lance par
`resoudreCheminChromium()`, correctif K9 de S1 compris.

## 21.10.2026 — PIÈGE RÉEL : la porte conclut trop tôt, et accuse Josan à tort

**Symptôme.** `p-rolle-projektmanager` est refusé **de façon reproductible**
(deux fois sur deux) par `scripts/sim5/comptes.mjs#ouvrirCompte`, avec la
phrase « le formulaire de connexion TIENT : l'app n'a aucune session, quoi que
porte le jeton du disque ». C'est **faux**.

**Mesure.** `scripts/s3/porte-diag.mjs` (preuve
`evidence/S3-porte/projektmanager-diag-1.json`) :

- `POST /auth/v1/token` → **200** ; aucun autre appel `auth` en erreur ;
- bandeau `.jg-err` / `[role=alert]` : **aucun** ;
- quelques secondes plus tard, la maison est réellement posée :
  `{ chemin: "/lage", maison: true, formulaire: false }`.

**Cause, dans l'instrument.** `scripts/sim5/porte.mjs#connecter` juge l'après-
soumission avec `schirmUrteil()` **seul** : dès la PREMIÈRE lecture qui voit
`anmeldeformular`, le verdict est tenu pour définitif (ici à **12,4 s**).
`scripts/v10/gemeinsam.mjs#sitzungAmSchirm`, le lecteur patient de la maison,
exige au contraire que le formulaire **tienne** `haltenMs` (8 s) avant de
conclure — et c'est lui qui applique la règle écrite de la campagne
(CONSIGNES-SIM5 § 4 : « attends jusqu'à 45 s par demi-seconde avant de
conclure »).

**Remède posé, sans toucher aux fichiers de S1.**
`scripts/s3/porte-s3.mjs#ouvrirCompteS3` enveloppe `connecter` : quand le
verdict est « le formulaire tient », il redemande à `sitzungAmSchirm`
(45 s, `haltenMs` = 8 s) avant de conclure, puis réessaie une fois.
Résultat : `p-rolle-projektmanager` s'ouvre proprement, `état écrit`, menu
complet. Un VRAI refus reste un refus — le formulaire tient alors vraiment et
le juge patient le dit aussi.

**Sur `p-rolle-einsatzleiter` — correction après la mesure de S1.** J'avais
écrit que ce compte présentait « exactement la même signature ». **C'est trop
dire, et la mesure de S1 l'a précisé** (`evidence/diag-porte/`,
`BLANCS.jsonl#BLANC-S1bis-002`) : son état n'est pas `anmeldeformular` mais
`kein_netz` (« Keine Verbindung zum Server »), à 22-26 s, après un
`POST /auth/v1/token` à 200. Ce n'est donc pas le même écran.

**Ce qui est commun, et qui tient** : la porte conclut AVANT que l'app soit
posée, et l'état qu'elle attrape au passage diffère selon le compte. La preuve
que c'est bien la patience qui manque : **le même `einsatzleiter` s'ouvre à
56,8 s** sur l'un des quatre essais de S1. `scripts/s3/porte-s3.mjs` redemande
donc au juge patient **sur les deux états** (`anmeldeformular` ET `kein_netz`)
et lui laisse 75 s au lieu de 45. Un vrai refus reste un refus : le formulaire
tient alors vraiment, et le juge patient le dit aussi.

## 21.10.2026 — l'essai de fumée de la ligne S3 : 3 / 3

Conformément à la correction de la coordination (« chaque ligne joue son propre
essai de fumée, sur ses seuls comptes »), et à elle seule :

| compte | verdict | note |
|---|---|---|
| `p-rolle-kraftstoff` | **ouvert** | aucune trace de la collision de jeton annoncée pour 11 h 45 - 11 h 54 ; reconnexion par la porte de la maison, sans incident |
| `p-rolle-statistiker` | **ouvert** | — |
| `p-rolle-projektmanager` | **ouvert** | seulement après le juge patient ci-dessus ; refusé deux fois sur deux par la porte telle quelle |

Aucun compte d'une autre ligne n'a été ouvert, ni « vite fait », ni pour voir.

## Ce que l'app écrit d'elle-même au chargement (à connaître pour X02)

Mesuré identiquement sur les trois comptes : au seul chargement, sans aucun
clic, l'app émet des écritures de **ménage** vers `app_state` —
`state:sentinelle`, `state:notifv2`, `state:eventlog`, `state:eventlog_stand`,
`state:dokumente` — et les RPC `glocke_senden` / `glocke_zurueckziehen` /
`plan_woche_lesen`. **Ce ne sont pas des mutations métier** : tout contrôle
X02 qui conclut « aucune mutation » doit les écarter nommément, et tout ce qui
n'est PAS dans cette liste est, lui, à nommer. (`state:dokumente` écrit par un
profil `kraftstoff` est l'un des trous déjà inventoriés par
`docs/AUTOPILOT/BUGS-947/RAPPORT-L15.md` — `dokumentAblage` ×5, constats sans
garde —, pas une découverte de cette campagne.)

## 21.10.2026 — « Wird geladen » n'est pas un écran, et une barre d'adresse n'est pas un écran non plus

**Faux positif attrapé par la consigne elle-même, à ne pas refaire.** Ma
première passe des adresses interdites concluait « SERVI » pour `/berichte` et
`/speicher` sous `p-rolle-kraftstoff` : le `location.pathname` était resté sur
l'adresse demandée. Regardé de près (`scripts/s3/ecran-interdit.mjs`), l'écran
ne portait ni maison, ni menu, ni titre — rien que le voile de démarrage
`JOSAN COCKPIT · wird geladen`. L'app n'avait pas encore démarré : **16 s n'y
suffisaient pas**, là où les vingt-quatre autres adresses posaient la maison en
dix. Rejoué à 50 s, les trois adresses (y compris un `/zzzpasunecran` inventé)
sont **RABATTUES sur `/lage`**, maison posée : le refus fonctionne.
Preuves : `evidence/S3-interdits/kraftstoff-berichte-speicher.json` (le faux
positif) et `evidence/S3-interdits/kraftstoff-chargement-bloque.json` (le
démenti).

**Règle appliquée depuis, dans `scripts/s3/mesure-droits.mjs`** : tant que la
barre latérale n'est pas rendue, aucun verdict n'est posé — le statut est
`INDECIS_MAISON_NON_POSEE` et la mesure attend jusqu'à trois fois vingt
secondes de plus. Un verdict de droit lu sur un écran qui n'existe pas encore
est un faux, dans les deux sens.

## 21.10.2026 — la garde réseau ne coupe rien du jeu, vérifié point par point

Avant d'accuser un refus de Josan, il fallait écarter mon propre instrument.
`darfDurchJeu` jugé directement sur sept adresses : les RPC du staging
(`rpc/glocke_senden`), les lectures `app_state`, `auth/v1/token` et les assets
de l'origine du staging **passent** ; la base de PRODUCTION,
`josan-cockpit.de` et `fonts.googleapis.com` sont **bloqués**. Les
`TypeError: Failed to fetch` vus dans la console de l'app pendant certains
chargements ne viennent donc pas de la garde : ce sont de vraies coupures
passagères du réseau de ce conteneur, et l'app les traite comme un passage
hors ligne (« mis en attente »). `mesure-droits.mjs` enregistre désormais tout
abandon de la garde dans sa preuve (`abandons_de_la_garde_reseau`), pour que la
question ne se repose plus.

## Masque des personnes (CONSIGNES § 7)

Le staging porte des fiches réelles : un `innerText` d'écran en sort des noms.
`scripts/s3/masquer.mjs` masque toute suite de mots en Capitale sauf les cinq
du jeu, et il est branché **à l'écriture** des preuves de S3. Le masque est
volontairement large : il masque aussi des groupes nominaux allemands
(« Mein Bereich »), ce qui coûte un peu de lisibilité et ne coûte aucun nom.

## 21.10.2026 — l'instrument sert les quinze profils, et la règle des comptes est portée par l'outil

L'arbitrage de 13 h confie à S3 de **fournir l'instrument** aux quatre autres
lignes. `mesure-droits.mjs` ne connaissait que les trois profils de S3, avec
leurs listes d'écrans écrites à la main. Il les **calcule** désormais depuis
`DISPO_ALLOW`, par une règle écrite une seule fois (écrans de métier hors
socle commun aux quinze, au plus trois par famille, douze au maximum ;
adresses sensibles absentes du menu, vingt-quatre au maximum, les plus graves
d'abord). Recopier ces listes les ferait diverger du code au premier profil
modifié ; les calculer les garde vraies. `--plan-seulement` affiche le plan
d'un profil sans rien ouvrir, et les quinze ont été vérifiés ainsi.

**La règle de non-collision est maintenant portée par l'outil** :
`--ligne <Sx>` est une déclaration, l'outil refuse un compte que cette ligne
ne tient pas et nomme celle qui le tient. Le défaut est `S3`, donc une
invocation nue depuis cette session ne peut toucher que ses trois comptes.
`mitarbeiter` est refusé : pas de compte `p-rolle-*`, ses cinq contrôles sont
dans le monde Mitarbeiter (S1).

**À savoir pour relire mes trois relevés du 21.10** : ils ont été joués avec
les listes d'écrans écrites à la main, pas avec la règle calculée — chaque
fichier dit lesquels il a ouverts. Les deux se recoupent largement sans être
identiques (la règle ajoute à `kraftstoff` quatre écrans `fz*` qu'elle avait
laissés de côté, et en retire `fzkosten`). Quand le monde sera bâti et que je
rejouerai mes quinze contrôles, ce sera avec la règle.

Mode d'emploi pour les quatre autres lignes : `RUN/INSTRUMENT-DROITS.md`.

## 21.10.2026 — la couche 4 se mesure sans rien écrire, et le zéro s'y cache une troisième fois

**Comment interroger une table sans en sortir une donnée.** `HEAD` sur
PostgREST avec `Prefer: count=exact` rend **le compte dans `Content-Range` et
aucun corps** : on apprend combien de lignes la RLS laisse voir à ce compte
sans qu'une seule cellule traverse. Un `GET …?select=*&limit=1` complète, non
pour les données (seul le NOMBRE de lignes est retenu) mais pour le code
d'erreur : `42501 permission denied for table` dit « pas de `GRANT` », ce
qu'un `HEAD` sans corps ne dit pas. `Content-Range` passe le CORS de Supabase,
c'est vérifié. **Aucun `INSERT`** : la sonde d'écriture attend le feu vert,
parce qu'une ligne de rebut dans le monde que S1 va bâtir coûte plus cher que
la mesure ne vaut.

**Le jeton n'a pas à sortir de la page.** `page.addInitScript` enveloppe
`window.fetch` avant le démarrage de l'app et garde les en-têtes de la
première requête REST authentifiée **dans** la page ; les sondes tournent là,
et seuls `{ statut, compte, lignes }` reviennent à Node. Rien à masquer, rien
à oublier de ne pas journaliser : la valeur n'existe jamais de ce côté-ci.
(Même procédé pour la seule question « est-ce MA ligne ? » sur `profiles` :
le `sub` est décodé du jeton en page, comparé à l'`id` en page, et **un
booléen** revient.)

**Le zéro, pour la troisième fois.** À l'écran c'était `rateFor` qui rendait 0
au lieu de dire qu'il ne savait pas. Au réseau c'était `app_state_lesen` qui
rend `200` + zéro ligne au lieu d'une erreur. À la table, c'est pire : `200` +
zéro ligne veut dire « la RLS t'a tout masqué » **et** « la table est vide »,
sans rien pour les distinguer. Il n'y a pas de réglage d'instrument qui
réponde à ça — il faut **un témoin** : la même table lue par un profil qui,
lui, porte la permission. D'où `--juger`, et d'où les huit blancs que je ne
peux pas fermer seule (aucun de mes trois comptes ne porte `lohn.select`,
`lohnsatz.select`, `personal.select` ni `einsatzsteuerung.select`).

**Et une quatrième fois, dans ma propre question.** Le nom du rôle côté base
n'est pas celui du profil côté app : `master` est `administrator`, `chefin`
`geschaeftsfuehrung`, `material` `materialwirtschaft`, `lnb` `ln_manager`,
`qm` `qualitaetsmanagement`. En interrogeant `role_permissions` avec le nom de
l'app, j'obtenais **zéro permission** pour ces cinq profils — c'est-à-dire un
Soll « ce profil n'a aucun droit », c'est-à-dire **vingt fausses fuites par
compte de Direction**, servies aux quatre autres lignes avec l'instrument.
Attrapé parce que `master` et `chefin` apparaissaient avec 5 lectures
attendues sur 25, ce qui ne ressemblait à rien. La table de correspondance est
maintenant **lue** dans `rolle_aus_drole`
(`20261001120100_qm1_rolle_aus_drole_qualitaetsmanagement.sql:38-61`), pas
recopiée, et l'outil refuse de deviner si elle rend moins de quinze entrées.
**Un zéro de question mal posée se lit exactement comme un zéro de refus.**

**Deux tables qu'aucun client n'atteint.** `mitarbeiter` (`revoke select …
from authenticated`, `20260718400000…:661`) et `akten` (policy du 29.09, aucun
`grant`) rendent `42501` aux trois profils. Ce n'est pas un refus de droit :
la policy existe, elle cite une permission, et **personne** ne parvient
jusqu'à elle. Une règle de droits qu'aucun appel n'a jamais éprouvée. À ne
pas compter comme un refus réussi — c'est la « source non lue » du point 4.

## 21.10.2026 — une serrure de plus, et une affirmation de moi à corriger

**Ce que j'avais écrit, et qui était faux.** Le premier passage de la sonde de
couche 4 demandait `select=*`. `mitarbeiter` répondait
`42501 permission denied for table mitarbeiter`, et j'en ai conclu — et
**publié dans `DROITS-ATTENDUS.md § 6.7` et dans un message de commit** — que
la table était « une source qu'aucun client n'atteint, les 120 fiches réelles
derrière une porte close ». **Non.** Le `revoke select … from authenticated`
(`20260718400000…:661`) est suivi **immédiatement** d'un `grant select (id,
name, tel, …)` (lignes 662-666) qui rouvre dix-huit colonnes et n'en exclut
qu'une : `zuverlaessigkeit`. Mon `select=*` butait sur la colonne exclue.
Demandée sur des colonnes accordées, la table rend **193 lignes** aux trois
profils, qui portent tous `mitarbeiter.select`. Corrigé dans le Soll, en
nommant la correction plutôt qu'en la glissant.

**Le piège, et pourquoi il est méchant.** PostgreSQL répond à un refus de
COLONNE par un message qui nomme la TABLE. `permission denied for table X`
peut donc vouloir dire « cette table t'est fermée » **ou** « une des colonnes
que tu as demandées t'est fermée ». Un `select=*` ne permet pas de distinguer
les deux, et il suffit d'une seule colonne protégée pour que toute la table
paraisse close. **Une sonde de droits qui demande `*` mesure la colonne la
mieux gardée, pas la table.**

**Règle appliquée depuis.** Chaque sonde porte ses colonnes
(`colonnes:` dans `TABLES`), et une table dont une colonne est révoquée est
sondée **deux fois**, sous deux étiquettes distinctes : une fois sur une
colonne accordée, pour que la RLS réponde ; une fois sur la colonne révoquée,
pour mesurer la serrure de colonne à part. Deux colonnes sont dans ce cas sur
ce monde — `mitarbeiter.zuverlaessigkeit` (la note de fiabilité, exposée
seulement par la vue `mitarbeiter_bewertung` sous `bewertung.select`) et
`sicherungen.inhalt` (le blob, « il porte la paie, les papiers et le médical
de toute la maison »). Les deux refusent aux trois profils, et ce refus-là
vaut **aussi pour qui porte la permission** : il est antérieur à la RLS.

**Comment j'ai attrapé les deux.** Pas par relecture : par un chiffre qui ne
ressemblait à rien. `master` et `chefin` annoncés avec 5 lectures attendues
sur 25, pour la Direction — c'est ce qui a mené au nom de rôle côté base. Et
l'étalon `mitarbeiter` rendant zéro alors que le staging porte des fiches
réelles — c'est ce qui a mené à la colonne. **Les deux étalons ont servi à
ça, et à rien d'autre : ils ne mesurent pas Josan, ils mesurent l'instrument.**
Une sonde de droits sans étalon ne sait pas si elle voit, et elle écrit des
refus imaginaires avec aplomb.
