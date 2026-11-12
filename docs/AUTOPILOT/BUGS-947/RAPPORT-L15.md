# L15 — une garde qui ne vivait que dans le navigateur vit maintenant dans la base, et l instrument ne rend plus vert ce qu il n a pas mesure

Branche `bugs947/l15-gardes-droits`, base `origin/bugs947/base` (= `76b259d1c`).

## Le compte

| | |
|---|---|
| Constats du lot | 27 (5 de la partie D, 22 de l annexe B) |
| CORRIGE | 24 |
| REJETE | 0 |
| NON FAIT | 3 (JOSAN-V2-012 en partie, R3-54, R2-60 hors quart) |
| En plus du lot | 8 (JOSAN-V2-004, T2 lecture app_state, escalades admin-accounts, le trou de la garde de memoire du Gate Sweep, et les quatre de la derniere porte : fenetre de 40 lignes, carte qui jugeait au nom, citation par numero de ligne, fenetres qui comptaient les commentaires) |
| Migrations ecrites | 2 (`20261016090000`, 755 lignes ; `20261016091000`, 168 lignes). **Je n en ai applique aucune** ; elles ont ete posees le 16.10 par une autre fenetre — voir le chapitre suivant, qui dit par qui, dans quel etat, et ce que j ai verifie moi-meme. |
| Bancs neufs | 6 fichiers dans `src/__tests__/bugs947/l15/` |
| Mes bancs | verts, sur ma branche ET sur l arbre des seize lots (`gate-sweep.test.js` 30/30 des deux cotes) |
| Lint de mes fichiers | 0 probleme |
| Lint du depot | 22 problemes, contre **23 sur la base intouchee** (j en ai retire un, aucun n est dans mes fichiers) |
| Seuils ou plafonds deplaces | **AUCUN**, nulle part. Un seul aurait du bouger : il est nomme plus bas et laisse intact. |

## CE QUE LE PROPRIÉTAIRE DOIT JOUER LUI-MEME

> ### 16.10, EN FIN DE JOURNEE — CE CHAPITRE EST DEPASSE PAR LES FAITS, ET C EST UNE BONNE NOUVELLE
>
> **Les deux migrations sont posees.** L information vient de la coordination,
> qui relaie la fenetre qui les a jouees : « Les trois migrations SONT
> appliquees ET inscrites (`supabase_migrations.schema_migrations`) sur
> STAGING ET PROD — par moi, ce matin, une a une, staging d abord, chacune
> relue apres pose. T1 (`090000`) posee et **ARMEE** ; T2 (`091000`) posee et
> **DESARMEE A DESSEIN** (`update app_state_matrix_schalter set scharf =
> false`), l armement se fera clef par clef. » La troisieme, `20261016150000`,
> n est pas de mon lot et n est pas dans mon arbre.
>
> **Ce n est pas ma mesure, et je ne la maquille pas en mesure.** Ma borne de
> consigne n a pas bouge : je n ai interroge aucune base, donc je rapporte
> cela comme une DECLARATION, avec son auteur. Celui qui tient les
> identifiants peut la contre-mesurer en une requete : les quatre sont plus
> bas, au chapitre « SONT-ELLES APPLIQUEES ? », avec le tableau de decision
> des cinq reponses possibles. Elles gardent tout leur sens : un rapport qui
> dit quoi demander sert encore quand quelqu un a deja repondu — il dit si la
> reponse est complete.
>
> **CE QUE J AI VERIFIE MOI-MEME, DANS LA SOURCE, ET QUI FERME LE POINT
> SILENCIEUX.** J avais nomme un seul risque dont la panne ne leve rien et ne
> vide aucun ecran a l oeil : T2 desarmee pendant que le client croit les
> clefs gardees. Mesure faite dans **mon propre fichier**
> `20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql` :
>
> - `scharf` ne commande QU UNE chose : `app_state_lese_urteil`, a sa l.109,
>   `when not m.scharf then null`.
> - et dans `app_state_lesbar`, les branches sont, DANS CET ORDRE :
>   `state:lohnsaetze`, **`state:lohnkosten`**, `app_state_ist_lohn`,
>   `app_state_ist_personal`, **puis** `app_state_lese_urteil(p_key) is not
>   null`, puis `else true`.
>
> Donc T2 desarmee rend `null` a la **cinquieme** branche, qui echoue sur son
> `is not null` et tombe dans `else true` : **l etage est totalement inerte,
> et il ne peut pas toucher la branche `lohnkosten`, qui est la deuxieme.**
> Mes deux inquietudes ne peuvent pas se croiser — la matrice de lecture est
> sans effet, et la lecture legitime des couts est vivante. C est la mesure
> que je n avais pas faite, et la coordination l a faite de son cote sur
> `0b584f34e` : deux lectures, meme conclusion.
>
> **Ce qui reste, et il est mince** : que la definition VIVANTE dans chaque
> base egale celle du fichier. La source ne peut pas le dire ; seul le « chacune
> relue apres pose » de la fenetre le dit. La requete qui le trancherait est
> la troisieme du chapitre « SONT-ELLES APPLIQUEES ? ».
>
> **Les etapes ci-dessous restent ecrites telles quelles**, pour deux raisons :
> elles disent dans quel ORDRE on pose ces deux migrations si l on doit le
> refaire (un autre monde, un rejeu, un retour en arriere), et l etape 4 — le
> desarmement sans revert — est la manoeuvre de secours si une ecriture
> legitime se ferme. Ne pas re-jouer les etapes 2 et 5 sur un monde ou elles
> sont deja posees.

Je n ai applique aucune migration, lance aucun `npm run test:db`, aucun
`scripts/db-apply`, et touche aucune base. Les deux migrations sont ecrites et
prouvees **hors ligne, sur PGlite** (`@electric-sql/pglite`, le motif deja
employe dans le depot pour les bancs RLS) : un vrai Postgres en WASM, dans le
processus du banc, qui n est pas une base de la maison.

### Dans cet ordre

1. **Lire** `supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql`
   en entier, en commencant par son en-tete : il nomme les quinze cles laissees
   HORS matrice et pourquoi.
2. **Appliquer** cette migration seule. Elle arrive **ARMEE** : la matrice juge
   des le premier `commit`.
3. **Verifier** sur la base, avec une session Dispo de chaque profil, qu une
   ecriture legitime passe encore. Le point qui compte : un `mitarbeiter` qui
   signe un document ne doit RIEN voir changer (son `drole` n est pas un drole
   Dispo, et `app_state_matrix_urteil()` rend alors `NULL`, donc les quatre
   branches nommees du 07.10 decident seules, comme avant).
4. **Si quoi que ce soit se ferme a tort**, desarmer SANS reverter :
   `update public.app_state_matrix_schalter set scharf = false;`
   La matrice se tait, les quatre branches du 07.10 reprennent la main, et rien
   n est perdu. Re-armer par `set scharf = true`.
5. **Ne pas appliquer** `20261016091000_...lesen_sensible_schluessel.sql` dans le
   meme mouvement. Elle arrive **DESARMEE**, volontairement : une LECTURE
   refusee par la RLS ne rend pas une erreur, elle rend **zero ligne**, et le
   client retombe alors sur sa valeur par defaut. Une garde de lecture posee de
   travers vide donc un ecran **en silence**. Elle s arme quand vous l aurez
   voulu, ecran par ecran.

### LA VERIFICATION DEJA FAITE : `state:lohnkosten` N EST PAS PERDUE

Une question est arrivee de la coordination avant que les migrations ne soient
jouees : en redefinissant `app_state_lesbar`, ma T2 ne ferait-elle pas sauter la
garde que le 09.10 a posee sur `state:lohnkosten` ? La reponse est mesuree, par
`diff` des corps de `case`, et pas par relecture a l oeil :

**`20261016091000` recopie les QUATRE branches nommees de `20261009150000`
octet pour octet, et DANS LE MEME ORDRE.** En particulier
`grundschluessel(p_key) = 'state:lohnkosten' then authorize('lohn.select') or
authorize('personalkosten.select')` reste **avant** `app_state_ist_lohn(p_key)`,
ce qui est le point qui compte : `app_state_ist_lohn` reconnait aussi
`state:lohnkosten`, donc une branche `lohnkosten` placee APRES serait morte et
le `statistiker` perdrait la cle. Elle est devant. La seule chose que ma T2
ajoute est **un etage de plus**, entre la quatrieme branche et le repli :
`when public.app_state_lese_urteil(p_key) is not null`. Et cet etage ne se
prononce pour personne tant que rien n est arme — les deux lignes de
`app_state_lesematrix` partent avec `scharf = false`. Le repli final est
inchange : `else true`.

**Le sens du risque, si la garde avait saute, est l inverse de celui qu on m a
decrit.** On m a dit « une table de paie s ouvre a qui ne doit pas la lire ».
Non : perdre cette branche aurait **FERME une lecture legitime**. Le 09.10 a
RETIRE `lohn.select` au `statistiker` et au `projektmanager` (`delete from
role_permissions`) et leur a donne `personalkosten.select` a la place. Sans la
branche `lohnkosten`, ces deux profils ne passent plus aucune condition pour
`state:lohnkosten` — et comme une lecture refusee rend zero ligne au lieu de
lever, leur ecran de rentabilite se **vide en silence**. C est la panne muette
decrite plus haut, pas une fuite. Le sens d un risque fait partie du constat :
on ne corrige pas la meme chose selon qu une porte s ouvre ou se ferme.

**Les deux bancs `agenten-*` etaient rouges pour une autre raison.** Ils
n avaient rien mesure sur le fond : ils epinglaient le **nom du fichier** de la
derniere definition (`expect(datei).toBe("20261009150000_...")`). Toute migration
posterieure les rougit, meme une qui preserve tout. Ils nomment maintenant ce que
la derniere definition doit GARDER — les quatre serrures chacune sur sa
permission, leur ordre, la normalisation du nom, le `else true` — et un etage
ajoute apres les quatre doit se terminer par `is not null` pour ne pas retomber
sur le repli. Verifie dans les deux sens, avec deux temoins qui les font bien
echouer. 37/37 vert.

### LA QUESTION QUE PERSONNE N AVAIT POSEE EN ONZE HEURES : SONT-ELLES APPLIQUEES ?

**Mes bancs prouvent que les migrations sont JUSTES et COMPOSABLES. Ils ne
prouvent pas qu elles sont APPLIQUEES.** Ce sont deux choses, et la seconde ne
se mesure pas depuis le depot.

Les trois migrations de la campagne sont **dans l arbre deploye** — mesure faite
sur `f7d435573` : 132 migrations, les trois presentes. **Mais un deploiement de
FRONT n applique aucune migration SQL.** Le constat de la fenetre parle d un
`dist`, d un `index-….js` et d une version ; **pas un mot sur la base.**

**ET LE SILENCE TOMBE DES DEUX COTES** — c est pour ca que la question compte
plus que son apparence administrative :

 · **T2 non appliquee** : le resserrement n est pas la. `app:stammdaten` et
   `state:finanzen` restent lisibles par la porte REST a tout compte connecte,
   **pendant que plus rien dans le code ne le signale**. Rien ne casse, rien ne
   s affiche.
 · **T2 appliquee et armee sans mesure** : une lecture refusee **rend ZERO
   LIGNE**, jamais une erreur. Donc une lecture legitime **ne montre rien**, et
   ca ressemble a « pas de donnees ». C est la panne muette decrite plus haut.

**Aucun banc du depot ne peut voir ni l un ni l autre, parce que le fait n est
pas dans le depot.**

#### CE QUE JE N AI PAS FAIT, ET POURQUOI C EST UN FAIT ET PAS UNE LACUNE

**Je n ai pas mesure l etat de la base, et je ne le mesurerai pas** : la
consigne de ce lot est explicite — aucune commande qui touche une base, aucune
migration appliquee, `npm run test:db` et `scripts/db-apply` exclus. **Ce n est
pas un manque d outillage, c est une borne.** La mesure appartient a qui detient
les droits, et la voici, prete a jouer.

#### LES TROIS QUESTIONS, DANS L ORDRE, AVEC CE QU IL FAUT JOUER

**① LES TROIS MIGRATIONS SONT-ELLES APPLIQUEES ?** Supabase tient la liste
lui-meme :

```sql
select version, name
  from supabase_migrations.schema_migrations
 where version in ('20261016090000', '20261016091000', '20261016150000')
 order by version;
```

Trois lignes = appliquees. Moins de trois = la reponse est dans ce qui manque.
**A jouer sur PROD et sur STAGING separement** : les deux mondes ne se
deduisent pas l un de l autre.

**② ET LES OBJETS SONT-ILS REELLEMENT LA ?** Une entree de table de migrations
dit qu une migration a tourne, pas que son objet a survecu a une migration
posterieure :

```sql
select to_regclass('public.app_state_matrix_schalter')      as t1_schalter,
       to_regclass('public.app_state_lesematrix')            as t2_matrice,
       to_regprocedure('public.app_state_matrix_urteil(text)') as t1_urteil,
       to_regprocedure('public.app_state_lese_urteil(text)')   as t2_urteil;
```

Un `null` quelque part = l objet n est pas la, quoi que dise la table.

**③ ET LE PREDICAT REND-IL CE QUE MON BANC MESURE EN PGLITE ?** Mon banc joue
la chaine sur un moteur **neuf**. La vraie base a une **histoire** : une
definition posterieure peut avoir recouvert la mienne.

```sql
select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure);
```

**Le point a verifier dans ce texte, et c est le seul qui soit silencieux :**
la branche `state:lohnkosten` doit etre **AVANT** `app_state_ist_lohn`, sans
quoi elle est morte (`app_state_ist_lohn` reconnait aussi `state:lohnkosten`) et
**le statistiker et le projektmanager perdent une lecture legitime, en
silence** — voir la section sur `state:lohnkosten` plus haut.

**ET L ETAT DES DEUX INTERRUPTEURS, qui decide si quoi que ce soit mord :**

```sql
select * from public.app_state_matrix_schalter;          -- T1 : arme ou non
select grundschluessel, permission, scharf, notiz        -- T2 : cle par cle
  from public.app_state_lesematrix order by grundschluessel;
```

T2 doit montrer **`scharf = false` sur ses deux lignes** : c est ainsi qu elle
est ecrite, et c est ce qui la rend sans effet tant que personne ne l arme.

#### LA DECISION, SELON CE QUE LES QUATRE REQUETES RENDENT

| ce qu on lit | ce que ca veut dire | ce qu il faut faire |
|---|---|---|
| **la requete n a pas repondu** (timeout, « Keine Verbindung », erreur de connexion) | **RIEN DU TOUT.** Ce n est pas « la migration n est pas appliquee » : c est « je n ai pas mesure » | **ne rien conclure et ne rien appliquer** ; noter l heure, attendre, rejouer. Voir l encadre sous ce tableau |
| **une reponse VIDE sur `app_state_lesematrix` ou `..._schalter`** pendant une bascule | ambigu : la table est vide, ou la lecture n a pas abouti | **ne rien armer** ; rejouer hors fenetre d exploitation, puis comparer les deux lectures |
| les trois versions, objets presents, `scharf = false` | **l etat voulu** | rien ; armer T2 cle par cle quand les ecrans sont mesures |
| versions presentes, un objet `null` | une migration posterieure a recouvert | **ne rien armer** ; retrouver la definition qui recouvre |
| `20261016091000` absente | T2 jamais appliquee | l appliquer **seule**, verifier, et elle arrive DESARMEE |
| `app_state_lesbar` sans la branche `lohnkosten` avant `ist_lohn` | **une lecture legitime est deja fermee** | corriger la definition **avant** toute autre chose |
| `scharf = true` sur une cle | quelqu un l a armee | verifier l ecran qui lit cette cle, ou desarmer |

**Rien de tout ceci n est joue par moi. Les requetes sont en LECTURE SEULE** —
quatre `select`, aucun `update`, aucune migration — **et meme celles-la, je ne
les lance pas : la borne est la consigne, pas la prudence.**

> #### 16.10, EN SOIREE — UNE MESURE PORTE SON HEURE, COMME UNE ADRESSE PORTE SON ARBRE
>
> Mon tableau ci-dessus avait **cinq lignes et un trou** : les cinq supposent
> toutes que **la requete a repondu**. Le trou n a pas ete trouve par un
> instrument, il a ete trouve par le monde. Fait rapporte par la coordination :
>
> ```
> ~16h00 -> 17h22 (heure de Berlin) — la PROD a subi des vagues de latence
>   REST declare UNHEALTHY, timeouts de 15-20 s, « Keine Verbindung » chez les
>   utilisateurs. PostgREST relance ; puis l instance passee de MICRO a SMALL
>   sur le bestaetigung explicite de le propriétaire (une a deux minutes de coupure,
>   la coupure ATTENDUE de la bascule). PROD SEULE — le staging reste Micro.
>   FERMEE a 17h22 : cinq services sains, REST en 0,4-0,8 s.
> ```
>
> **Jouee dans cette fenetre, ma ligne 3 se lisait a l envers** : un `select`
> sur `schema_migrations` qui expire aurait ete lu « `20261016091000` absente »,
> et le tableau aurait alors dit **« l appliquer seule »** — c est-a-dire
> re-poser une migration deja posee, sur la base de rien. Et une reponse vide
> sur `app_state_lesematrix` pendant la bascule aurait ressemble **exactement**
> a la panne silencieuse que ma question ③ cherche.
>
> **UN TIMEOUT N EST PAS UN VERDICT.** La regle generale, et elle depasse ce
> chapitre : **une fenetre d exploitation est une POPULATION TEMPORELLE.** Une
> mesure prise pendant une bascule est juste sur une population qu elle n a pas
> nommee — c est la meme faute qu une adresse citee sans son arbre, avec
> **l heure au lieu de l arbre**. Donc : toute mesure sur la base **s ecrit avec
> son heure et son monde**, et une mesure dont on ne sait pas si elle est tombee
> dans une fenetre se rejoue au lieu de se croire.
>
> La declaration que ce rapport relaie plus haut (« posees ce matin, une a une,
> chacune relue apres pose ») est **anterieure** a cette fenetre, et n en porte
> donc pas le bruit.

### Pourquoi la premiere est armee et la seconde non

C est la seule asymetrie de ce lot, et elle est volontaire. Pour l ECRITURE, j ai
un invariant demontre : une cle n entre dans la matrice que si **tout** ecrivain
de production non exempte passe par une garde declaree — et une methode rangee
dans `nurLesen` ou `ohneWache` est un chemin SANS garde, donc sa cle sort. Le
serveur ne peut donc pas refuser plus que l ecran. Pour la LECTURE, je n ai pas
d invariant equivalent, parce que l echec est muet.

## Le defaut le plus grave : JOSAN-V2-001

| Id | Etat | Commit / motif | Test |
|---|---|---|---|
| 001 (P1) | CORRIGE | `b9888d905`, `8ae90d7f8`, `fad5626a2` | `src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js`, 12 clauses |

Les droits d ecriture de `app_state` n etaient appliques que par
`torwache.js:78`, c est-a-dire dans le navigateur ; la RLS du `20261007050000`
(lignes 55 a 63) ne restreignait que lohn et verwaltung. **Une garde qui ne vit
que dans le navigateur n est pas une garde** : un appel direct a l API, un onglet
reste ouvert apres un retrait de droit, un script, et tout passe.

La migration pose cinq tables (`app_state_dispo_profil`,
`app_state_bereich_standard`, `app_state_bereich_override`,
`app_state_schreibmatrix`, `app_state_matrix_schalter`), un declencheur qui
recopie `app:stammdaten → schreibrechte` dans une table de cote (lire `app_state`
depuis sa propre politique boucle), `app_state_bereich_droles()` qui reproduit
`schreibRollen` exactement — y compris la regle des overrides Stammdaten, qui
REMPLACENT la liste standard avec `master` toujours en tete —, et
`app_state_matrix_urteil()`, qui rend `NULL` (donc « je ne juge pas ») quand la
matrice est desarmee, quand la cle est inconnue, quand le `drole` est nul ou
quand il n est pas l un des quinze.

Les deux tableaux de semences sont **engendres depuis le code**, jamais tapes :
**100 lignes de matrice sur 65 cles** et **169 lignes standard sur 33 bereiche**.
Le banc les re-derive a chaque course (`_matrix-aus-dem-code.js`) et refuse tout
ecart : une matrice tapee a la main aurait cesse d etre la mesure du code des la
semaine suivante.

### MA PROPRE MIGRATION AURAIT CASSE LA PRODUCTION, ET VOICI COMMENT JE L AI VU

Premiere version : 132 paires, toutes les cles ecrites par une porte. Elle aurait
ferme `state:material` a l ecran de la Material. Cause :
`materialRepository.uebersicht` est declaree `nurLesen` et **ecrit quand meme**
(c est JOSAN-V2-015), et le profil `qm` ouvre `material` en lecture sans droit
d ecriture. La RLS aurait refuse une ecriture que l ecran fait tous les jours.

La lecon est generale : **une methode exclue de sa porte est un chemin sans
porte**. Les deux listes d exclusion de `seriellesRepository` (`nurLesen`, qui
sort de la file ET de la garde ; `ohneWache`, qui reste dans la file mais n est
pas jugee) sont des trous dans la garde, pas des details d implementation. Quinze
cles sortent donc de la matrice. Un premier remede grossier (« exclure toute cle
d un fichier qui a une porte sans garde ») en sortait trente : trop. La regle
retenue est etroite — on exclut les cles que **le corps assemble de la porte sans
garde** ecrit vraiment — et c est le balayage lui-meme qui repond, au lieu que le
banc refasse son travail (`fad5626a2`) : mon propre releve manquait
`chatRepository.abteilungPosteingang`, qui ecrit par un appel de fonction nu.

### LES QUINZE CLES HORS MATRICE, ET LE REMEDE DE CHACUNE

Ces cles ne sont PAS gardees par la base. C est le trou que ce lot laisse
ouvert, et il est ouvert sciemment : les fermer aurait casse la production.

| Cle | Chemin sans garde | Remede |
|---|---|---|
| `state:anschlaege`, `state:anschlag_lesungen` | `anschlaegeRepository.migriereVomLegacy` | donner une garde a la migration, ou la declarer `ohneWache` avec un appelant garde prouve |
| `state:chatindex` | `chatRepository.abteilungPosteingang` (`nurLesen`, ecrit par `chatIndexEintragen`) | sortir l ecriture d index de la methode de lecture |
| `state:dateien_archiv`, `state:dateien_status` | `dateienRepository.baustelleArchivieren`, `statusSetzen` | garde de domaine `dateien` sur les deux |
| `state:dokumente` | `dokumentAblage` ×5 (`unterschreiben`, `geoeffnet`, `heruntergeladen`, `korrekturAnfordern`, `anManagerZurueck`) | ces cinq sont des **constats** (`@feststellung`) : leur donner une garde de constat, ou une cle propre `state:dokument_spuren` |
| `state:fahrgemeinschaft`, `state:fahrgemeinschaften` | `mitarbeiterEntfernt` (deux repositories), `stornoKaskade` | cascade : prouver l appelant garde (`korpusVon` sait le verifier) |
| `state:fuhrpark` | `fuhrparkRepository.mitarbeiterEntfernt` | idem |
| `state:koordination` | `koordinationRepository.berichtGelesen` (par `kv.berichtAlsGelesen`) | un accuse de lecture merite sa propre cle, non gardee par le droit d ecriture du module |
| `state:material` | `materialRepository.uebersicht` (`nurLesen`), `mitarbeiterEntfernt` | **le plus urgent** : `uebersicht` ne doit pas ecrire |
| `state:notation` | `notationRepository` ×4 (bewertung, puenktlichkeit) | garde de domaine `notation` |
| `state:personalakte`, `state:verwaltung` | `verwaltungRepository` ×3 (`personalakteTrennen`, `dokumentTypenDublettenZusammenfuehren`, `standardTypenSicherstellen`) | les trois sont des travaux de maintenance : garde `master` explicite |
| `state:unterkunft` | `unterkunftRepository.mitarbeiterEntfernt` | cascade, comme ci-dessus |

Deux portes de plus ecrivent sans garde sans que leur cle ait jamais atteint la
matrice : `planungRepository.writeWeek` et `writeWeekZusammengefuehrt`
(`src/data/repositories/planung.js:811` et `:836`). **26 portes d ecriture sans
garde en tout**, toutes nommees dans `src/diagnose/gate-sweep.json` (champ
`ohneGarde`) et surveillees par `kontrollen.test.js` ② bis, dont la liste ne
grandit pas d elle-meme.

Sept cles de `src/legacy/App.jsx` restent elles aussi hors matrice : ce fichier
est le perimetre du lot **L01**, et je ne l ai pas touche.

## Partie D — les cinq bugs

| Id | Etat | Commit / motif | Test |
|---|---|---|---|
| S207-3 | CORRIGE | `838923c4a` — `listUsers` pagine jusqu a une page incomplete | `routage-l16-admin-accounts-gardes.test.js` |
| S207-4 | CORRIGE | `838923c4a` — `{ error }` de `profiles.delete` et `deleteUser` verifies, 400 rendu | idem |
| S207-5 | CORRIGE | `838923c4a` — le resultat de l `update` decide si `profileLinks` compte | idem |
| S207-6 | CORRIGE | `838923c4a` — erreur de `delete` verifiee, `throw` si l `insert` echoue apres un `delete` reussi | idem |
| S086-3 | CORRIGE | `838923c4a`, `78a6ebe3b` — le refus suit la FORME du retour de la methode : `Promise.reject` si le resultat est un thenable, `throw` sinon | `s086-3-wache-refus-forme.test.js` |

## Annexe B — les 22 constats

| Id | Etat | Commit / motif | Test |
|---|---|---|---|
| 001 | CORRIGE | voir ci-dessus | 12 clauses |
| 003 | CORRIGE | `b0e50dd73` — le balayage lit `.js` ET `.jsx` ; mesure faite AVANT d elargir : aucun `.jsx` n exporte de magasin, donc aucune porte neuve, mais tout ce que l outil DEDUIT de la source les lit maintenant (modules gouvernes par la cloture, predicats de droit, validateurs de motif) | `gate-sweep.test.js` |
| 005 | CORRIGE | `8ae90d7f8` — le registre DIT ce qu il mesure : `passOhneLauf4` 473, `passBancFail` 296, `passOhneZusicherung` 266, et trois quotes au lieu d une (`quote` 90,5 ; `quoteProfil` 64,4 ; `quoteLauf4` 28,8) | `seiten-abdeckung.test.js` |
| 007 | CORRIGE | `b0e50dd73` — un RUCKWEG ne s apparie plus sur le NOM seul : la soeur doit ecrire au moins un champ que cette porte ecrit (`geschwisterFelder`). Mesure : 2 rouges, inchange — la faille existait, aucun vert vivant ne s y appuyait | `gate-sweep.test.js` |
| 010 | CORRIGE | `8ae90d7f8` — `herkunftKampagne` : 110 fichiers, 1606 gestes, du 24.09 au 26.11, derniere ecriture `2026-10-08T22:55:31Z`, `ohneCommit` 1606. La peremption se MESURE au lieu de se deviner | clause « 010 » |
| 011 | CORRIGE | `8ae90d7f8` — `gestenOhneCommit` 1606 : aucune preuve de banc ne porte de commit, et le registre le dit au lieu de les compter comme des preuves datees | clause « 011 » |
| 012 | **NON FAIT en partie** | `8ae90d7f8` — l attribution de profil est corrigee et MESUREE (`profilBelegt` 494, `profilUnbelegt` 200, `fremdeProfilPaare` 8, `profilUnerreichbar` 10), et `profilVonGeste` remplace la devinette. Ce qui reste : `register-spalten.mjs:1448-1479` attribue encore par la vue et non par la porte dans les cas ou la geste ne nomme aucun profil ; les 200 non pourvus sont le reste exact | 6 clauses neuves |
| 013 | CORRIGE | `8ae90d7f8` — une ancre auto-declaree ne compte plus comme preuve : `selbstErklaert` est un champ, et `gesteOderNichts` exige un GESTE pour tout verdict MESURE (PASS/FAIL/BLOCKED), une clause ET un motif pour toute DECLARATION (497 `ausgelassen`, 500 `braucht Staging`) | clause « 013 » |
| 015 | CORRIGE | `b0e50dd73` — une facade declaree `nurLesen` dont le corps propre n est QU UNE delegation compte comme ecriture quand le delegue ecrit. Mesure : 513 → 514 portes d ecriture, 159 → 158 lectures (`materialRepository.uebersicht`) | `gate-sweep.test.js` |
| 016 | CORRIGE | `b0e50dd73` — les magasins au nommage different sont vus (`istMagasinKonstruiert`), plus seulement `*Repository` et `*Tor` | `gate-sweep.test.js` |
| 017 | CORRIGE | `ab068ab8d` — H7 pose un temoin, photographie `id\|gelesen_am` avant et apres, et prouve que la cloche n a pas bouge et qu aucune entree n a ete inventee | `szenario.27b-P15-grenzen.test.js`, 100 clauses |
| 018 | CORRIGE | `ab068ab8d` — H5 attend sans `.catch`, verifie l entree rendue, et prouve que l adresse inconnue n est livree a PERSONNE (quatre cloches Dispo plus une cloche Mitarbeiter) | idem |
| R1-1 | CORRIGE | `ab068ab8d` — la clause DATEV verifie le tableau, l unicite du mois, qu aucun nom n est hors `res.rows`, et que la somme des `betrag` fait `res.summe.brutto` au centime | `lauf500.familie18.test.js` |
| R1-2 | CORRIGE | `ab068ab8d` — la limite se mesure sur les seules lignes d IMPORT du fichier, avec un motif construit par morceaux pour qu il ne puisse pas se trouver lui-meme | `i2-das-kabel-in-app-jsx-e3-f1-w7.test.js` |
| R1-3 | CORRIGE | `ab068ab8d` — les quatre bancs qui se taisaient disent maintenant leur saut : une clause QUI TOURNE TOUJOURS nomme la variable ou la plateforme, donne la commande exacte pour le jouer, et verifie la coherence (sans PowerShell, aucun verdict de porte 4 n a ete rendu ; avec, un l a ete) | `n398`, `_orakel-ableiten`, `banc-jourjeu`, `banc-ankertabelle` |
| R2-60 | **NON FAIT** | hors quart par le decoupage du lot, donne pour contexte seulement. Le fond est corrige par R3-59 : les 33 lignes `gf` portent `rolle: "chefin"` | — |
| R3-55 | CORRIGE | `8ae90d7f8` — le repli par MOTS est retire : `durchWort` tombe de son compte a **0**, et l appariement exact d ancre est seul | `seiten-abdeckung.test.js` |
| R3-56 | CORRIGE | `8ae90d7f8` — « elle ne peut pas se faire » se verifie aussi dans le dossier que le lecteur de la campagne IGNORE (clause 541). Mesure : ZERO des 11 laissees et ZERO des 42 « braucht Staging » ne porte de PASS au LAUF 4 | garde 497/500 |
| R3-57 | CORRIGE | `8ae90d7f8` — `SPALTEN_SEITEN.erwartungen` declare les quatre colonnes de suite comme une ATTENTE DU DOCUMENT (« jamais une mesure du code »), et leur desaccord avec le code est COMPTE : `erwartungWidersprochen` 328, `erwartungOhneObjekt` 19 | clause R3-57 |
| R3-58 | CORRIGE | `8ae90d7f8` — `profilUnerreichbar` 10, chaque paire ecran × profil injoignable NOMMEE, et aucun PASS ne se tient sur une geste d un AUTRE profil (`fremdeProfilPaare` 8, les huit nommes) | clause R3-58 |
| R3-59 | CORRIGE | `8ae90d7f8` — `PROFIL_ZU_ROLLE` avec `gf: "chefin"`, qui est le nom que `src/lib/roles.js` emploie | clause 485 |
| R3-54 | **NON FAIT** | Le constat renvoie a `/tmp/hunt/v2/sa-mech/pass-vorbestehend.txt`, un artefact d audit qui **n existe pas** dans mon conteneur, et le registre ne porte aucune marque « etat deja present » : je ne peux pas reconstruire de quelles 68 lignes il parle, et je ne vais pas en inventer 68. Le remede demande (« exiger que l action d ecran de la recette pose elle-meme l etat ») est ecrit ici pour qui aura le fichier | — |

## EN PLUS DU LOT

### JOSAN-V2-004 — un vert qui se tenait sur une forme

Hors de mon tableau, mais c est la regle du lot (« il faut DERIVER le verdict du
comportement, pas mieux chiffrer la regex »). Deux changements de regle :

- **DOUBLE CLICK** : une garde d EXISTENCE (`if (!alt) throw`) ne compte plus
  comme garde de second clic ; la condition doit interroger ce que le premier
  clic a **change**. Mesure : 0 rouge → 228 a la premiere passe.
- **IDEMPOTENCE** : ne se lit plus dans la PRESENCE du mot `id:` mais dans une
  **adresse stable** ; une identite fabriquee a l ecriture sur une porte qui
  empile est rouge. Mesure : 1 rouge → 33.

### Le trou de la garde de memoire du Gate Sweep (`c54eca81b`)

Mesure rapportee par la coordination : quatre portes du lot L09 passent de
`gruen` a `ohne` sur CLOSED MONTH **alors que leur verrou est intact**, et plus
fort qu avant. L instrument avait cesse de regarder parce que L09 avait
factorise le calcul du mois dans une fonction d appui.

Deux reponses.

1. `monatsPrueferVon` dresse la carte des fonctions dont **le corps** consulte le
   verrou — sur les definitions, jamais sur les noms — et un appel a l une d elles
   vaut le verrou. Le vert cite la ligne de l APPEL, ce qui est la verite.
   Mesure : 14 noms, DEUX bascules, les deux `ohne` → `gruen`
   (`durchfuehrungRepository.setzen`, `kontrolleRepository.setzen`, qui
   atteignent `abschlussRepository.istGeschlossen` par `korrekturKontext`).
   Factoriser ne fait plus disparaitre une porte de la surveillance.
2. La garde de memoire du banc se taisait sur TOUT des qu un SEUL controle
   changeait de regle, et c est par ce trou que le cas L09 serait passe sans un
   bruit. Regle neuve : **un changement de regle ne peut faire perdre des verts
   QUE sur les controles dont la regle a change**, ces controles etant nommes
   dans le banc avec le mot que le moteur a inscrit dans son empreinte. La
   declaration ne s auto-autorise pas (son mot doit etre DANS l empreinte) et
   elle n autorise rien du tout quand l empreinte n a pas bouge — la, c est
   l ancienne garde qui parle, et elle n accepte aucune perte. Une declaration
   oubliee ne protege donc jamais rien. Et parce qu une clause muette ne prouve
   rien, un **temoin ecrit dans le banc** donne au detecteur une memoire
   fabriquee : une porte vivante dont le registre d hier disait CLOSED MONTH
   vert. Le cas L09 rougirait maintenant meme sous une empreinte neuve.

**« ohne » ET « vert » NE DOIVENT PAS SE RESSEMBLER** — la demande de la
coordination, et elle est juste : une porte que l instrument a CESSE de juger
devrait se distinguer d une porte qu il juge hors sujet depuis toujours, sans
quoi une surveillance qui tombe ne se voit pas. Le registre porte deux champs
neufs pour cela : `regelGeaendert` (quels controles ont change de regle, avec
leur mot et leur motif) et `verlusteDieserMessung` (ce qui a ete perdu en les
changeant). Une empreinte dit QUE la regle a bouge ; elle ne dit pas OU. Ce qui
reste a faire, hors de mon perimetre : que `GateSweepTafel.jsx` montre ces deux
champs, et qu un `ohne` tombe d un vert s affiche autrement qu un `ohne` de
naissance.

## LES QUATRE MOUVEMENTS DU REGISTRE — demande de la coordination

Contre la base `76b259d1c` : portes 672 → 672, **gruen 4086 → 4009**,
**rot 11 → 61**, **ohne 3295 → 3322**.

Le compte des verts bouge de −77, et ce chiffre cache deux mouvements de sens
contraire : **87 cellules ont perdu leur vert** (50 devenues rouges, 37 devenues
`ohne`) et **10 l ont gagne**. 4086 − 87 + 10 = 4009. Les quatre mouvements sont
separes ci-dessous, parce que sans cela un lecteur verra « 50 rouges de plus » et
croira a une catastrophe, ou « 4009 verts » et croira que tout va bien. Les deux
lectures seraient fausses.

### ① Les verts devenus ROUGES : 50 — un defaut que l instrument voit enfin

DOUBLE CLICK 28 (tous motif **D1** : entre la relecture et l ecriture, rien n est
refuse), IDEMPOTENCE 22 (**I2** douze fois : identite fabriquee a l ecriture sur
une porte qui empile ; **I1** dix fois : aucune adresse stable). Dix-neuf
modules, les plus charges etant `ln` 6, `zeitbefund` 6, `projekte` 5,
`fuhrpark` 4. **Un compte de rouges est un minorant, pas un score** : ces 50
existaient avant, invisibles. Onze autres rouges ne viennent pas d un vert : ce
sont les 11 rouges que la base portait deja, intacts.

### ② Les verts devenus « ohne » : 37 — et AUCUN n est une perte de couverture

Je les ai lus un par un. Trois motifs seulement, et **aucun** n a la forme des
quatre portes `ln` :

- **I0, vingt-quatre fois** — « le magasin est ecrit COMME UN TOUT (une regle, un
  enregistrement, une semaine, une carte entiere) : une repetition remplace, elle
  n accumule rien ». Le controle **ne s applique vraiment pas** : un rejeu est
  sans effet PAR CONSTRUCTION, pas par une garde. (`distanzRepository.setzen`,
  `fgRegelnRepository.setzen`, `lohnRepository.vmaRegelSetzen`,
  `verwaltungRepository.urlaubVorlageSetzen`, …)
- **D4, douze fois** — « la porte remplace un magasin ENTIER par la valeur
  recue : un second clic pose la meme valeur au meme endroit, rien ne double, et
  il n y a pas d etat d avant a comparer ». Meme nature.
  (`unterkunftRepository.belegen`, `klaerungRepository.antworten`,
  `entscheidungRepository.statusSetzen`, …)
- **D3, UNE fois** — `kraftstoffRepository.tuevAbweisen`. Verifie dans le code :
  sa seule ecriture EST la ligne de Verlauf (`tuevAbweisungSchreiben` →
  `logEreignis`, `kraftstoff/repository.js:467`). Un second clic est un second
  refus, qui doit aussi sa ligne. Verdict juste.

**Ce qui separe ces 37 des quatre portes `ln` :** la-bas la protection existe et
l instrument a cesse de la VOIR. Ici il n y a jamais eu de protection a voir — il
y avait une FORME (le mot `id:`, un `if (!x) throw`) dont l ancienne regle
concluait a un comportement. Le « ohne » neuf dit « rien a surveiller ici » et
c est vrai : la porte est idempotente de naissance. **Aucune de ces 37 cellules
n est une surveillance tombee.**

### ③ Reste vert pour une mauvaise raison : un, et il est NOMME au banc

`bueroRepository.eintragen` est VERTE sur DOUBLE CLICK en citant
`if (sperre) throw new Error(sperre)` (`src/modules/lohn/buero.js:222`) — le
verrou de la Freigabe de la paie, qui rend la MEME chose aux deux clics. Dans le
meme temps `banc-doublon` et `D-IDEM ⑬` mesurent que deux saisies de la matinee
posent DEUX lignes et huit heures payables. La vraie garde vit trente lignes plus
bas (`if (gleicherRuf) return gleicherRuf`, `:251`, posee par la maison le 14.10)
et ne protege que l appelant qui frappe sa clef ; les deux bancs appellent sans
clef. **Un vert dont la preuve est fausse ET se verifie ligne par ligne est la
pire sorte.**

J ai essaye TROIS regles pour l ecarter, et je les ai toutes rejetees **sur
mesure** :

- (a) « le refus doit interroger un nom venu de la relecture qui arrive a
  l ecriture » → perd 41 verts DOUBLE CLICK, dont des gardes bien reelles
  (`if (schonAbgelehnt) return`, `if (gleicherRuf) return`).
- (b) « la fenetre de recherche commence a cette relecture-la » → perd
  `notificationsRepository.markAlleGelesen`, dont le `if (!offen.length) return`
  (`:465`) est la garde que la maison a posee le 23.09 **pour ce controle**, son
  ecriture relisant `raw` plus bas, dans la file.
- (c) « une relecture d un AUTRE magasin ne commence pas la fenetre » → perd
  `dokumentationRepository.senden`, dont la garde (`if (schon) return`, `:1213`)
  interroge justement le magasin des cloches pour savoir si CET envoi est deja
  parti.

Ce qui separe `sperre` de `schon`, c est que l un demande un VERROU et l autre
« ce que je vais ecrire est-il deja la ». Mesurer cette difference demande de
savoir que la valeur comparee est la clef que la porte ecrit, et je ne sais pas
le faire sans refaire du neuf a chaque porte. **Une regle qui punit le bon geste
ne vaut pas mieux qu une regle qui le rate** : je n ai donc rien change. La
mesure est en tete du controle ⑦ dans `gate-sweep.mjs`, et le faux vert est
**assertion** dans les deux bancs (`expect(k["DOUBLE CLICK"].zeile).toBe(222)`),
pour qu il ne puisse pas bouger en silence. A trancher avec la coordination.

### ④ Les verts GAGNES : 10 — tous `ohne` → `gruen`, et tous expliques

Le quatrieme mouvement, que personne ne m a demande mais sans lequel le compte
ne se ferme pas :

- **2** par `monatSoeur` : `durchfuehrungRepository.setzen` et
  `kontrolleRepository.setzen` sur CLOSED MONTH. Verifie : les deux atteignent
  `abschlussRepository.istGeschlossen` par `korrekturKontext`
  (`durchfuehrung/repository.js:157`).
- **5** par `fassadeSchreibt` : `materialRepository.uebersicht` passe de lecture a
  ecriture, et une lecture portait `ohne` sur les onze controles. Cinq deviennent
  vrais (GOOD ACTOR, WRONG ACTOR, LIVE RIGHT REMOVED, STALE VERSION/CAS, DOUBLE
  CLICK).
- **3** par `kennungStabil` : `faelleRepository.antworten`,
  `materialRepository.vorschlagEntscheiden`,
  `todoRepository.aufgabeErinnerungenSenden` sur IDEMPOTENCE — une adresse stable
  est maintenant reconnue la ou l ancienne regle disait « sans objet ».

**Et ces trois-la sont exactement les trois fiches manquantes** nommees dans
`KONTROLL_FAKTEN_BEKANNT` : un controle qui devient vert reclame un essai, et
l essai n existe pas encore. La boucle se ferme — les cinq trous de fiches du
generateur sont les cinq verts gagnes sur un controle qu il doit essayer (ces
trois, plus les deux de `monatSoeur`). Rien d orphelin.

## LE SEUL SEUIL QUI AURAIT DU BOUGER, ET QUE JE N AI PAS BOUGE

`src/__tests__/lauf4/kontrollen.test.js` ③ exige :

```js
expect(PRUEF.filter((p) => p.stand === "gruen").length).toBeGreaterThanOrEqual(4086);
expect(PRUEF.filter((p) => p.stand === "ohne").length).toBeGreaterThanOrEqual(1546);
```

4086 et 1546 sont **exactement** les comptes du Drehbuch committe : ce sont des
egalites deguisees en planchers. Rejouer le generateur rend **4002 gruen, 1578
ohne, 61 rot** : le plancher de verts est enfonce de 84, celui des `ohne` tient.

**Je ne l ai pas touche, et je n ai donc pas regenere le Drehbuch.** C est la
consequence : les 16 fichiers de jour restent ceux d avant, et les bancs qui les
comparent au generateur sont rouges de ce seul fait.

L ordre, quand la maison tranchera :

1. ecrire le bloc `monat` des deux fiches que le generateur NOMME
   (`durchfuehrungRepository.setzen`, `kontrolleRepository.setzen` : l essai, le
   refus attendu, son motif, sa ligne de source) ;
2. `node scripts/v10/lauf4/kontrollen.mjs --pruefen` pour voir l ecart, puis
   `node scripts/v10/lauf4/kontrollen.mjs` pour l ecrire ;
3. mettre le plancher **a la mesure** d apres la fusion des 16 lots — jamais
   au-dessus ;
4. retirer les deux lignes CLOSED MONTH de `KONTROLL_FAKTEN_BEKANNT`.

Ecart de gestes : **3175 → 3173, deux seulement.** Ce n est pas la campagne qui
change de taille, ce sont les ETATS a l interieur.

## LES ROUGES QUI RESTENT, ET A QUI ILS SONT

Mesure faite deux fois : sur ma tete, et **en worktree sur la base intouchee
`76b259d1c`** pour savoir ce qui etait deja rouge. Base : **1 seul rouge** sur
cet ensemble (1587 clauses). Ma tete : 12 rouges sur 1633 clauses.

| Banc / clause | A qui | Pourquoi |
|---|---|---|
| `ecran-p5.test.js` ⑤ | **PAS A MOI** — rouge sur la base intouchee, verifie en worktree | cite `App.jsx:5536`, la cloche est a `:5542`. Le fichier est le perimetre de L01/L02 |
| `kontrollen.test.js` ① | a moi, **NON FAIT** | les fichiers de jour committes ne sont plus ce que le generateur rend. Un seul remede : le plancher ci-dessus |
| `kontrollen.test.js` ③ | a moi, **NON FAIT** | meme cause (`anschlaegeRepository.erstellen#IDEMPOTENCE` : le jour dit `gruen`, le registre corrige dit `ohne`) |
| `konversion-1-7.test.js` ⑦ | a moi, **NON FAIT** | 78 gestes des jours committes nomment un controle vert qui ne l est plus. Meme cause |
| `konversion-8-14.test.js` ② × 7 jours (03 au 09.12) | a moi, **NON FAIT** | meme cause |
| `banc-spielen.test.js` ② | a moi, **NON FAIT** | les preuves committees (`BEWEIS-BANC-*.jsonl`) portent un verdict mesure sous l ancienne regle. Elles ne se regenerent qu en **JOUANT** le banc, pas par un script |

Les onze derniers ont **une seule cause** et **un seul remede**, et ce remede
passe par un seuil que je n ai pas le droit de deplacer. Je m arrete donc et je
l ecris, comme la consigne le demande.

## CE QUE J AI CORRIGE DANS DES BANCS, ET QUI N EST PAS DANS MON PERIMETRE

Signale ici parce que la consigne l exige. Dans chaque cas, c est **ma**
correction qui avait rendu le banc faux, et le laisser rouge aurait ete pire.

- `src/__tests__/gate-sweep.q-b1.test.js` ⑦ — exigeait « aucun rouge » sur
  `dokumentAblage`, ce qui etait VRAI sous l ancienne regle. Nomme maintenant son
  seul rouge : `dokumentAblage.exportieren · DOUBLE CLICK`, verifie dans le code
  (`if (!dok) return` refuse l inconnu, le CONNU repasse, et un second export
  redessine le PDF, reecrit `ausgabe` et pose une seconde ligne au journal).
  **Nomme au lieu de relever le plancher.**
- `src/__tests__/lauf4/banc-doublon.test.js` ① et
  `didem-13-buerotag-4h-devient-8h.test.js` ① — exigeaient le vert qui etait leur
  propre NOEUD. IDEMPOTENCE est maintenant exigee ROUGE (l instrument rejoint la
  mesure), et le vert DOUBLE CLICK qui reste est **nomme comme faux**, avec sa
  ligne.
- `src/__tests__/lauf4/_didem-banc.js` — l en-tete de `registreDitVert` disait
  « les treize portes y sont declarees VERTES » : ce n est plus vrai, et un
  commentaire faux dans un banc est un piege.
- `src/__tests__/lauf4/kontrollen.test.js` ① — exigeait `p in FAKTEN` pour toute
  porte d ecriture la ou ② bis exige l inverse pour une porte sans garde : **deux
  clauses du meme banc se contredisaient**, et c est moi qui l avais introduit.
  Une porte sans garde n a pas de fiche, et c est juste : une fiche part du DROIT
  qu on va essayer de retirer, et sans garde il n y a aucun droit a essayer.
- `scripts/v10/lauf4/kontrollen.mjs` — trois fois le meme trou : un controle qui
  devient vert sans que sa fiche porte le bloc correspondant faisait **tomber**
  le generateur (`f.doppel`, `f.idempotenz`, puis `f.monat`). On ne fabrique pas
  l essai qu on n a pas : la porte est NOMMEE dans `bericht.kontrollFaktenFehlen`.
- `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` et `LIENS-PLAN.json` —
  regeneres **par leur outil** (`node scripts/v10/lauf4/liens.mjs`, puis
  `--plan`), `materialRepository.uebersicht` devenant une porte d ecriture. Le
  registre pose etait perime et `liens.test.js` ⑦ ⑧ rougissaient ; il est vert,
  11/11. Mesure : 513 → 514 portes, 1669 → 1670 liens, 19652 → 19184 lecteurs
  (une facade qui relayait des lectures devient un ecrivain, donc les chemins se
  re-attribuent). **Si un autre lot regenere aussi, la resolution du conflit est
  « rejouer l outil ».**

## LES PIEGES SIGNALES PAR LES AUTRES LOTS — ce que mon instrument n en voit pas

Trois angles morts, nommes parce qu ils sont **structurels** et qu aucun des
onze controles ne les atteindra jamais.

1. **LE NOM N EST PAS LA CHOSE.** Mon balayage identifie une porte par son NOM.
   `schichtLage` existe dans `src/data/schichtTor.js` et L10 en a cree une autre :
   deux portes homonymes se confondent au registre, et une regression sur l une
   peut se lire comme un etat de l autre. Aucun de mes controles ne le detecte.
   Le remede serait d identifier une porte par `fichier#nom`, et il touche tout
   le registre et tous ses lecteurs — hors de ce lot.
2. **UNE GARDE INSATISFIABLE EST DU CODE MORT QUI SE LIT COMME UNE GARDE.** L06
   mesure que `artikelStand` plafonne `imLager` a zero depuis le 02.09 : tout
   banc qui attend un `imLager` negatif en aval est mort, et il est VERT. Mes
   controles lisent la PRESENCE d une garde, jamais si sa condition peut etre
   vraie. C est la meme famille que les verts du second clic, par un troisieme
   bout.
3. **UNE FACADE QUI PERD UN ARGUMENT.** L06 signale une facade qui laisse tomber
   son quatrieme argument. `korpusVon` resout bien la facade vers son
   implementation — c est ce qui rend ses verts justes — mais il ne compare pas
   les SIGNATURES : un argument perdu en route est invisible pour lui, et le vert
   qu il rend sur l implementation couvre la facade a tort.

Et une precision sur un rouge qui n est pas une dette : L10 signale que son
correctif S130-4 rend `faelleRepository.antworten` ROUGE sur RUCKWEG. **C est un
rouge ne d une reparation** — il ne doit pas se lire comme une regression. Il est
d ailleurs aussi dans `KONTROLL_FAKTEN_BEKANNT` (fiche sans bloc `idempotenz`),
et c est la meme cause : la fiche a ete ecrite quand le controle etait muet.

## DETAILS QUI COUTENT DU TEMPS A QUI NE LES SAIT PAS

- **UN MESSAGE DE COMMIT NE SE PASSE PAS A UN SHELL AVEC DES ACCENTS GRAVES.**
  Mon commit `4a6a9c563` porte trois trous : `git commit -m "... `scharf` ..."`
  en guillemets doubles fait **executer** ce qui est entre accents graves, et
  trois noms de fonction ont disparu du message. Il ne se repare pas — un
  commit pousse ne se reecrit pas (`push --force` est interdit ici), donc la
  phrase exacte est **ici**, et pas dans le journal :
  « `scharf` ne commande QU UNE chose, `app_state_lese_urteil` (l.109, *when
  not m.scharf then null*), et dans `app_state_lesbar` les branches sont dans
  cet ordre... ». La parade, pour les lots suivants : **toujours
  `git commit -F -` avec un here-document QUOTE** (`<<'MSG'`), jamais `-m`
  entre guillemets doubles. Le fond du constat, lui, est intact au chapitre
  « CE QUE LE PROPRIÉTAIRE DOIT JOUER LUI-MEME », qui est le texte que le propriétaire lit.
- **`FAELLE_KEY` nomme DEUX cles differentes** dans deux modules. Toute
  derivation de la matrice doit resoudre les constantes **par fichier**, en
  suivant les imports. `_matrix-aus-dem-code.js` le fait ; une table globale
  nom → valeur se trompe.
- **`nacktAlle()` efface les chaines** pour que les regexes ne trebuchent pas sur
  du texte. Consequence : `z.code` rend `""` la ou une cle litterale est ecrite.
  Pour LIRE une cle il faut `z.txt`. Coute une heure a qui l ignore.
- **`hilfsFunktionen` mal-borne une flechette d une ligne** (`const gleich = (x) =>
  …`) : elle lui prete le corps de sa voisine. `monatsPrueferVon` exige donc un
  corps a accolades, et c est ce qui fait tomber son releve de 311 noms (dont
  `a`, `S`, `ws`) a 14.
- **`vitest.config.js` route le fuseau** : les bancs de dates se jouent en
  `TZ=Europe/Berlin`. Lance autrement, un banc de mois bascule d un jour.
- **LES REPONSES ENTRE SESSIONS PARTENT BIEN — J AVAIS ECRIT LE CONTRAIRE, ET
  C ETAIT FAUX.** Ce rapport a d abord porte : « les reponses entre sessions ne
  partent pas de mon conteneur (`auth: this cloud session cannot message other
  sessions yet`) ». Ce refus est celui de l outil **natif** `SendMessage`. Le
  `send_message` du serveur **MCP claude-code-remote**, lui, PASSE : la
  coordinatrice cloud l a mesure (22 envois, 22 « delivered ») et mes deux
  reponses lui sont arrivees par la, avec `session_id` = l identifiant de sa
  session.
  **J avais generalise d un seul outil a tout le conteneur, sans verifier le
  second** — exactement le defaut que ce lot passe deux jours a traquer dans
  l instrument : une conclusion tiree d une forme au lieu d une mesure. La
  phrase fausse est corrigee ici plutot que supprimee, parce qu un rapport qui
  efface ses erreurs n apprend rien a personne.
- **La reponse a la derniere question de la coordination**, qui etait dans ce
  rapport faute de pouvoir repondre et lui a aussi ete envoyee depuis :
  **ma garde de memoire NE ROUGIT PAS sur les 77 verts perdus**, et pas parce
  que je l ai fait taire — elle ne compare que sous empreinte identique, et mon
  empreinte a change (six mots neufs). A sa place j ai ecrit la garde PLUS
  STRICTE decrite plus haut, et les 77 pertes tiennent entierement dans les deux
  controles declares (DOUBLE CLICK, IDEMPOTENCE) : **zero perte ailleurs**,
  mesure faite.
- **Les deux questions que la coordination a posees a tous les lots**, mesurees
  sur ma branche et non recitees de memoire :
  · *un oubli d etat ajoute par symetrie avec un voisin* (la lecon de L02 sur
    `AuthGate.jsx`) — **un seul candidat dans tout mon diff**, et le rejeu
    l innocente : `beforeEach(() => setVerlaufAkteur(OHNE_RECHT))` /
    `afterEach(() => setVerlaufAkteur(null))` dans mon propre banc
    `s086-3-wache-refus-forme.test.js`. L oubli est apparie a MA PROPRE
    ecriture, dans un fichier que j ai cree ; rien n ecrit entre les deux, et ce
    n est pas une symetrie empruntee a un voisin. Mesure : 6/6 verts avec,
    18/18 verts sans (en jouant avec un banc voisin qui emploie le meme
    `setVerlaufAkteur`). Aucun comportement n en depend — et le retirer serait
    la faute inverse : mon acteur de banc fuirait dans les autres fichiers du
    meme worker. **Zero fichier `.jsx` touche par ce lot.**
  · *un identifiant a accent ou umlaut* (la lecon de L08 sur « prüfen ») —
    **ZERO**, mesure deux fois : sur toutes mes lignes ajoutees deshabillees de
    leurs commentaires et de leurs chaines, puis fichier par fichier sur mes
    huit fichiers neufs. Les seuls caracteres non-ASCII restants sont « » et —
    dans des commentaires SQL et ② ④ dans des en-tetes de clause : aucun
    identifiant, aucun nom de colonne, aucune clef. Le risque est reel chez moi
    plus qu ailleurs — mes quatre cartes derivees construisent des regex A
    PARTIR de noms trouves dans le code, et un identifiant a umlaut y entrerait
    tel quel dans une classe de caracteres.

## LA DERNIERE PORTE : LES TROIS CELLULES DE L ARBRE D INTEGRATION

Apres la fusion des seize lots, la coordination a mesure trois cellules passees
du vert au rouge sur l arbre final, et son banc refusait d ecrire le registre —
avec raison : sa clause d ecriture commence par `expect(RUECK).toEqual([])`, et
« une memoire qui s aligne sur la faute ne garde plus rien ».

**Elle m a demande de ne pas conclure sans separer les deux causes possibles** :
mon outil elargi, ou le code deplace par les autres lots. J ai donc rejoue
L OUTIL DE LA BASE (`76b259d1c`, depose a cote, a la bonne profondeur pour que
sa `RACINE` tombe juste) **sur l arbre final**, puis le mien. Verdict :

| Cellule | Outil ANCIEN sur l arbre final | Outil NEUF sur l arbre final |
|---|---|---|
| `chatRepository.nachrichtZuruecknehmen · MISSING REASON` | rot (G2) | rot (G2) |
| `dokumentAblage.unterschreiben · WRONG ACTOR` | rot (W1) | rot (W1) |
| `dokumentAblage.unterschreiben · LIVE RIGHT REMOVED` | ohne (V1) | ohne (V1) |

**Les deux outils rendent le MEME verdict. Aucune des trois ne vient de mes
nouveaux criteres.** C est le code qui a bouge — et, dans les trois cas, la
garde est intacte : c est la LECTURE qui l a perdue. Reproduction : arbre
reconstruit en fusionnant les seize branches de lot sur `bugs947/coordination`
(14 sans heurt, `gate-sweep.json` resolu en laissant le banc l ecrire, deux
fichiers de banc de L01 resolus), verifie contre les deux reperes que la
coordination citait — `zuruecknehmenEntscheid` a la ligne 146 et la preuve de
`unterschreiben` a la ligne 1893.

### Cause 1 — UNE FENETRE DE 40 LIGNES, ENFONCEE PAR UN COMMENTAIRE

`rechtePrueferVon` lisait le corps d un predicat de droit sur une fenetre de
**40 lignes brutes**. Mesure :

| | base | arbre final |
|---|---|---|
| `darfZoneUnterschreiben` (`src/lib/dokument/unterschrift.js:304`) | 60 lignes | 71 lignes |
| son marqueur de droit (`drole`/`rolle`/`schreibRechte`…) | **+39 lignes** | **+50 lignes** |
| dans la fenetre de 40 ? | OUI, a UNE ligne pres | NON |

Le lot L05 a corrige S057-5 en inserant **onze lignes de commentaire** et une
ligne de code au milieu de la fonction. Le marqueur est sorti de la fenetre, le
nom est sorti de la carte (`fremdRecht` : `torWache|unterschreibenAufObjekt` sur
la base, `torWache` seul sur l arbre), et les deux cellules de `unterschreiben`
sont tombees. **La fonction n a jamais ete tronquee par sa taille, seulement par
un chiffre.** Le corps de la porte, lui, est byte-pour-byte identique entre les
deux arbres : je l ai diffe.

Corrige : le corps se borne **aussi** par le compte de ses accolades
(`koerperVonDefinition`). **Union des deux lectures, et c est voulu** : la
fenetre d autrefois pouvait aussi DEBORDER sur la fonction voisine (son seul
arret est une accolade en colonne 0), et six predicats du depot n entrent QUE
par ce debordement — `darfSehen`, `darfEingeplant`, `darfSchicht`,
`darfUrteilen`, `darfAbrechnen`, `darfNachtrag`. Les retirer serait **une autre
reparation, a faire sur une mesure a elle** : je repare ici un faux ROUGE, et je
ne vais pas ouvrir un faux vert a la fin d une campagne. **Le debordement est
donc nomme ici, non corrige.** Mesure de l union : 65 noms -> 65 sur ma base
(rien perdu, rien gagne), +1 sur l arbre final.

### Cause 2 — UNE CARTE QUI JUGEAIT AU NOM

`gruendePrueferVon` n acceptait que les noms finissant par `Fehler`, `Wache` ou
`Pruefung`. Le lot L11 a sorti la decision du retrait d un message dans
`zuruecknehmenEntscheid` (`src/modules/chat/repository.js:146`), une fonction
**pure et exportee** dont le corps porte exactement le mot exige :
`if (!clean(grund)) return { verboten: "grund" };` (`:154`). Elle ne finit par
aucun des trois suffixes. Factoriser la decision etait **le bon geste**, et
l instrument l a punie.

Corrige par un **second chemin qui s ajoute au premier sans rien lui oter** : une
fonction **exportee**, de **premier niveau**, nommee en **minuscule**, dont le
manque de motif est refuse **sur-le-champ** par un objet de refus
(`{ verboten | refus | fehler | error | ok: false }`) ou une levee.

**TROIS VERSIONS REJETEES SUR MESURE AVANT CELLE-LA**, parce qu un corps nu ne
suffit pas :

| Regle essayee | Ce qu elle donnait |
|---|---|
| corps + `return`, sans autre exigence | 19 noms -> **58**, dont `_roh` et les 26 magasins `_…Roh`, `tables`, `todoRepository` |
| + en-tete de fonction | 19 -> **49**, dont `BoxCard`, `PapierkorbKarte`, `ZeiterfassungZeile`, `Zeile` — des **composants d ecran** dont le JSX contient un `!clean(grund)` |
| + minuscule initiale | 19 -> **30**, dont `zurueck`, `korrigieren`, `tuAblehnen` — des **gestionnaires d ecran** indentes dans un composant, qui POSENT un motif sans l exiger |
| + exportee, top-niveau, refus **de forme** | 19 -> **20** |

Un appel a `Zeile(...)` ou a `_roh(...)` aurait valu une garde de motif : **le
vert qui se tient sur une forme, le mal meme que ce lot repare.** J ai aussi
essaye de « reparer » le premier chemin en lisant les lignes deshabillees et en
bornant par les accolades : il perdait sept validateurs reels
(`notizMitPruefung`, `rechtFehler`, `zFehler`, `formFehler`, `rFehler`,
`aFehler`, `nFehler`) pour en gagner onze autres. **De la barate, pas une
reparation** : le premier chemin est donc recopie MOT POUR MOT, fenetre de 60
lignes brutes comprise.

Le vingtieme nom est `korrekturEintrag` (`src/lib/konsequenzen.js:64`) :
`if (!clean(grund)) return { fehler: "Grund ist Pflicht — eine Korrektur ohne
Grund erklaert nichts" };`. **Un validateur de motif parfait que l ancienne
regle cachait pour son nom seul** — le trouver est la preuve que la regle vise
juste.

### Cause 3 — UNE CITATION PAR NUMERO DE LIGNE, TROUVEE EN CHEMIN

En rejouant mon banc sur l arbre final, une **quatrieme** chose rougissait, que
la coordination n avait pas vue : `HORS_BANC` (`register-spalten.mjs:1355`) cite
ses deux preuves par leur NUMERO. Un autre lot a insere sept lignes dans
`src/lib/storage.js` : la ligne 682 citee est devenue vide, la garde de collision
vit a **:689**, et le banc a rougi alors que rien de ce que cette declaration
affirme n avait change.

C est la consigne de la campagne appliquee a l instrument lui-meme — **« Localise
toujours par le TEXTE, jamais par le numero »**. La declaration porte desormais
un champ `texte` (fichier + fragment exact) ; le banc exige que le texte soit la,
**une seule fois**, et que tout numero cite soit accompagne de son texte. Le
numero reste a cote, pour le lecteur et pour l ecran, et il ne fait plus rougir
personne quand il a seulement glisse. **La clause est plus forte qu avant** :
elle verifiait que la ligne 682 **n est pas vide** — presque rien, et pourtant
fragile.

### LA CLASSE ENTIERE : UNE FENETRE QUI COMPTE LES COMMENTAIRES

`nacktAlle` **blanchit** les commentaires : une ligne de commentaire devient `""`
et consomme pourtant une place dans une fenetre de N lignes. **Toutes** les
fenetres de l outil comptaient donc des lignes vides comme du code, et onze
lignes d explication suffisaient a pousser une preuve dehors. Trois fenetres de
jugement sont concernees, en plus de celle deja corrigee :

- `fremdRechtVon` : 3 lignes entre le predicat importe et son refus ;
- `rechtMitRefus` : 16 lignes entre l appel qui juge et son refus ;
- DOUBLE CLICK : 4 lignes entre un `if` et son `return`.

Les trois comptent desormais **les lignes qui disent quelque chose**
(`codeZeilen`). La fenetre ne s elargit pas, elle cesse d etre mangee, et
**expliquer son code redevient gratuit**. Mesure : **ZERO bascule**, sur ma
branche comme sur l arbre final. C est de la prophylaxie pure — aucun verdict ne
bouge aujourd hui, et la classe entiere est fermee pour demain.

### RESULTAT MESURE

| | ma branche | arbre des seize lots |
|---|---|---|
| Bascules dues a mes corrections | **0** | **3**, exactement les trois signalees |
| Registre | 672 portes, 4009 gruen, 61 rot, 3322 ohne | 672 portes, **4040 gruen, 59 rot, 3293 ohne** |
| `gate-sweep.test.js` | 30/30 | **30/30** |

**Et le banc ecrit le registre tout seul sur l arbre final** : verifie, le
fichier est reecrit avec 4040/59/3293 et l empreinte neuve. C est ce
registre-la qui est juste — il porte mon outil elargi ET les lignes deplacees
par les quinze autres lots. Ni ma version ni celle de L04 ne l etait.

Mon empreinte de criteres gagne deux mots, `appuiOhneFenster` et
`reinerEntscheid`, parce que **la regle de lecture a change** et qu une garde de
memoire qui compare deux metres differents n est pas une garde.

### CE QUI RESTE DE CETTE FAMILLE

Quatre fois en deux jours, le meme mal : un idiome qui quitte le corps de la
porte par une factorisation legitime (le verrou du mois signale par L09 — voir
plus bas, il a retire son exemple et garde la classe —, le predicat de droit
de L05, le validateur de motif de L11) ou une preuve qui glisse (la citation
de `HORS_BANC`). A chaque fois, **la garde etait intacte et seule la
surveillance etait tombee**, et a chaque fois le registre disait « ohne », qui se
lit « rien a surveiller ici ».

Quatre cartes derivees existent maintenant — validateurs de motif, predicats de
droit, verrous du mois, droits importes — et toutes se dressent **sur les
definitions, jamais sur les noms**. Ce qui reste a faire, et que je n ai pas
fait :

1. **Le debordement de fenetre de `rechtePrueferVon`** : six predicats n entrent
   que parce que l ancienne fenetre depassait la fin de leur fonction. A
   reprendre sur une mesure a soi — c est un faux vert, pas un faux rouge.
2. **`exportKoerper` s arrete a une accolade en colonne 0** et plafonne a 400
   lignes : un fichier indente autrement, ou une fonction plus longue, la
   tromperait.
3. **Les fenetres de 5 et 6 lignes** qui lisent les marques au-dessus d une porte
   (`@rueckweg`, `@grund-am-schirm`, …) comptent encore des lignes brutes. Elles
   ne jugent rien a elles seules, donc je les ai laissees.

## LE CONSTAT DU LOT L09 : UN RANG DE DECLARATION DECIDAIT D UN VERDICT

**L09 a RETIRE ses quatre portes comme demonstration, et il a raison de les
retirer. Le defaut, lui, tient — et le temoin qui le prouve est ecrit dans mon
banc, pas emprunte a son lot.** Les deux choses se disent dans cet ordre,
parce que c est dans cet ordre que je les ai mesurees.

### Ce que j ai mesure moi-meme, avant de corriger

`korpusVon` assemble le corps reel d une porte : ses propres lignes, les
methodes de l objet interne, puis **jusqu a six** fonctions d appui du meme
fichier. Ces six-la etaient prises dans l ordre ou `hilfsFunktionen` les
trouve, c est-a-dire **de haut en bas dans le fichier**. Le rang d admission
etait donc le rang de declaration.

Sur l arbre d integration (`1c0908036`), `lnManagementRepository.ablehnen`
appelle six aides de son fichier. `lnIdFuer`, declaree ligne 130, prenait la
sixieme place et `lnMonatVerriegelt` (ligne 202) tombait au septieme rang :
son CORPS sortait du corpus. **Aucune ligne de la porte n avait bouge.**

| | ma base | arbre des seize lots |
|---|---|---|
| aides admises | `tablesAktiv, schonSo, setRec, logEreignis, rpcPruefen, lnMonatVerriegelt` | `tablesAktiv, schonSo, setRec, logEreignis, lnIdFuer, rpcPruefen` |
| ④ CLOSED MONTH | `gruen`, cite `:173` — le verrou | `gruen`, cite `:491` — **l appel, pas le verrou** |

Le verdict ne tombait pas sur cette porte : la carte `monatsPrueferVon` que j
avais posee la veille reconnait `lnMonatVerriegelt` par son CORPS, et le vert
tenait. **Sur la porte voisine la carte ne suffisait pas** :
`lnManagementRepository.akzeptieren` lisait `ohne` M2 sur l arbre d
integration, **verrou intact, surveillance tombee**.

### Ce que L09 a retire, et ce que cela change pour moi

Sa parole, portee par la coordination : « ma mesure est perimee et il ne doit
rien faire pour mon cas ». Verifie : avec l instrument repare, ses quatre
portes sont vertes, et **leurs lignes de preuve nomment ses propres fonctions
d appui** — `:491`, `:115` (`rechnungKeyVerriegelt`), `:202`
(`abschlussWacheZeitraum`). J ai mesure exactement ces trois lignes avant mon
correctif : **sa mesure corrigee est juste.** Il ajoute que l ancien
instrument jugeait ces portes HORS SUJET pour une autre raison (« schreibt
weder Datum noch Monat noch Betrag »), et donc que le plafond n etait pas ce
qui les faisait tomber.

**Ce qui tombe avec son retrait** : ses quatre criteres d acceptation par
ligne exacte (`:205`, `:85`, `:152` ×2). Personne ne les demande plus, et je
ne les ai pas poursuivis — voir « le relais » plus bas.

**Ce qui tient, et qu il maintient lui-meme** : « le plafond vit toujours dans
l instrument repare, a `:522` : la CLASSE de risque — un rang de DECLARATION
qui decide d un verdict — tient, et le conseil que je lui ai donne (traiter la
cause, pas le chiffre 6) reste mon avis. »

**Et ce qui ne depend ni de son exemple ni de sa parole** : le temoin ecrit
dans mon banc. La meme porte, le meme verrou, pour seule difference une
fonction SANS RAPPORT declaree trois lignes plus haut — **l ancien instrument
ne voit plus le verrou** (`verrou vu: false`), le nouveau le voit dans les
deux positions. Un defaut reproduit sur un temoin a soi ne se retire pas avec
l exemple qui l a fait trouver.

### Ce que j ai corrige : la cause, pas le chiffre

L09 **deconseille** de monter 6 a 10 — « cela deplace la falaise sans l
enlever ». Je ne l ai pas monte.

Le perimetre n est plus un nombre, c est le code : **toutes** les fonctions du
meme fichier que la facade appelle vraiment. Mesure avant d elargir, sur les
672 portes et 1344 corpus : **onze au plus**, mediane **une**, et le plus gros
corpus reste a 562 lignes avec ou sans plafond. « On ne remonte pas la maison
entiere » reste vrai — parce que le CODE ferme l ensemble, pas parce qu un
chiffre le coupe.

Il reste une borne de securite, `PLAFOND_HELFER = 24`. **Elle ne doit jamais
trancher**, et c est verifie : le balayage publie son point le plus haut
(`helferGipfel`) et une clause du banc echoue si une porte en approche. Le
jour ou cela arrive, on le LIT au lieu de laisser une troncature decider — et
la clause dit quoi faire alors : **relire le perimetre, pas monter la borne.**

### Le relais : ECRIT, MESURE, RETIRE

La preuve peut encore s arreter sur un relais : `rechnungRepository.ablehnen`
cite `:115` (`rechnungKeyVerriegelt`, qui ne fait que transmettre) au lieu de
`:85`, la ligne du verrou. J ai ecrit la traversee du relais, et je l ai
**retiree apres mesure** :

- **version large** (tout le second niveau des fonctions) : 70 cellules
  bougeaient, dont **14 `ohne` → `rot`** sur des portes que l outil ne lisait
  pas du tout avant (`ohne@L`, corpus vide). Ecartee : 14 rouges non relus
  dans un registre, c est 14 accusations non instruites.
- **version etroite** (ne traverser que ce qui ne fait QUE transmettre) :
  elle rendait bien `:85` et `:205`, mais **elle ne retirait pas le faux vert
  decrit ci-dessous** — il vient du plafond, pas d elle — et ne gagnait plus
  qu une precision de citation que personne ne demande depuis le retrait de
  L09. Retiree aussi.

**Une preuve imprecise coute moins cher qu un faux vert.** Le relais est donc
nomme, chiffre, et pas pose.

### Le faux vert que mon correctif fabrique, et que je NOMME

C est le seul cout mesure du correctif, et il est au banc, epingle.

En retirant le rang, `korrekturKontext` entre dans le corpus de
`durchfuehrungRepository.setzen`. Elle LIT un etat
(`abschlussRepository.istGeschlossen`) et n ecrit rien : le controle ⑦ la prend
donc pour un **lecteur local**, commence sa fenetre a son appel, et trouve
juste dessous le refus du **MOIS CLOS** (`:248`) qu il compte pour une garde
de SECOND CLIC. **Le verdict d avant, `ohne` D2, etait LE BON** : cette porte
POSE une valeur et NOMME le second clic (`unveraendert`).

Ce n est pas une classe neuve. La base porte **deja** le meme faux vert, sans
rien de ce lot : `zeitbefundRepository.abrechnungSetzen` ⑦ cite `:686`, qui est
`throw new Error(ABRECHNUNG_NACH_ABSCHLUSS)` — le refus du mois, lui aussi.
C est exactement l avertissement que la maison avait laisse dans
`kontrollenVon` le 01.10 : « essaye d emblee, le lecteur local avancait la
fenetre dans seize portes deja vertes, qui citaient alors un verrou de mois ou
un refus de droit au lieu de leur vrai refus ».

**LE REMEDE EST ECRIT ET MESURE, ET JE NE L AI PAS POSE.** Ecarter du lecteur
local les noms de la carte `monatsPrueferVon` (dressee sur les definitions) :

- retire les **deux** faux verts ;
- fait passer `zeitbefundRepository.abrechnungSetzen` ⑦ a **`rot` D1** — et j
  ai relu la porte : le verdict est **JUSTE**. Elle empile
  (`z.korrekturen = [...z.korrekturen, eintrag]`) avec `id: rid()` frappe a l
  ecriture, et ne compare rien entre sa relecture (`sGet`, `:698`) et son
  ecriture (`:710`). Deux clics, deux lignes de paie.

Pourquoi je ne le pose pas : **il change la REGLE d un controle et publie un
rouge sur le module d un autre lot.** Une perte de vert sur ⑦ serait alors
excusee par le mot `zweiterKlickZustand` deja declare dans `REGEL_GEAENDERT`,
**qui decrit autre chose** — et le banc dit lui-meme que sans cela « n importe
qui s autoriserait n importe quelle perte en ecrivant une ligne de banc ». Ce
remede demande son propre mot declare, et une relecture de la porte accusee
par quelqu un d autre que moi. **C est un lot a soi.**

En attendant, les deux cellules sont **EPINGLEES** au banc — et l epinglage a
du etre refait, parce que **ma premiere version portait le defaut que j avais
moi-meme diagnostique** :

> `expect(c.zeile).toBe(248)`. Une citation qui epingle un NUMERO DE LIGNE ne
> mesure pas ce qu elle croit mesurer, elle mesure la stabilite du fichier.

Les deux portes vivent dans des fichiers que d autres lots touchent. **Mesure
sur la tete d integration `85a20f042` : les memes lignes se lisent `:258` et
`:770`.** Ma clause aurait donc rougi a la fusion **en accusant un code qui n
avait pas bouge** — exactement le mal que la maison vient d eliminer sur 1146
citations.

Et **le TEXTE seul ne suffisait pas ici** : `throw new
Error(ABRECHNUNG_NACH_ABSCHLUSS)` parait DEUX fois dans
`zeitbefund/repository.js` (deux portes soeurs portent la meme garde), donc l
unicite que j avais exigee pour `HORS_BANC` n est pas atteignable. **On epingle
donc ce qui ne derive pas : le controle est VERT, et la ligne qu il cite pour
preuve NOMME LA CLOTURE DU MOIS.** C est l enonce du faux vert lui-meme, et il
tient quel que soit le numero. **Verifie : 33/33 vert sur ma base ET sur la
tete d integration `85a20f042`, ou les deux lignes ont deja derive.**

Meme geste que pour `bueroRepository.eintragen` : **on nomme, on ne tait pas.**

### Mouvement des verdicts, les deux arbres

| | ma base | arbre des seize lots |
|---|---|---|
| `gruen` → `rot` | 0 | 0 |
| `gruen` → `ohne` | 0 | 0 |
| `rot` → quoi que ce soit | 0 | 0 |
| `ohne` → `gruen` | **2** | **3** |
| preuve qui redescend sur le verrou | 1 | 2 |

Les gardes retrouvees : `lehrenRepository.lehreSchreiben` ⑩ (`ohne` N0 →
`gruen`), `durchfuehrungRepository.setzen` ⑦ (le faux vert ci-dessus, nomme),
et sur l arbre des seize lots `lnManagementRepository.akzeptieren` ④ (`ohne`
M2 → `gruen` 232) — **verrou intact, surveillance tombee**. Les preuves qui
redescendent : `durchfuehrungRepository.setzen` ④ 247 → 157 et
`lnManagementRepository.ablehnen` ④ 491 → 205, dans les deux cas de l APPEL
vers le VERROU.

**Aucun vert perdu, aucun rouge neuf, sur aucun des deux arbres.** Registre :
672 portes inchangees, 4009 → **4011** verts, **61 → 61** rouges.

### Le banc, et le fait que ses clauses puissent echouer

`src/__tests__/gate-sweep.test.js` passe de **30 a 33** clauses, toutes
vertes. Les trois neuves, verifiees dans les deux sens :

1. **la borne n est jamais approchee** — echoue sur l ancien instrument, qui
   ne publiait pas son point le plus haut ;
2. **le corpus ne depend pas du rang** — le temoin decrit plus haut ;
3. **les deux faux verts de ⑦ sont epingles** — par la NATURE de leur preuve
   (le controle est vert et la ligne citee nomme la cloture du mois), jamais
   par un numero de ligne : verifie vert sur les deux arbres, dont celui ou
   ces lignes ont deja derive.

Ma premiere version du temoin ② **passait sur l ancien instrument** : j avais
ecrit les aides de remplissage sur une ligne (`function a1() { return 1; }`),
forme que `hilfsFunktionen` ne voit pas, et la porte ne les appelait pas —
rien ne poussait donc rien. **Un temoin qui ne peut pas echouer ne prouve
rien** ; il est refait et verifie contre l ancien instrument.

### Les bancs, avant et apres, sur le meme arbre

Mesure sur un worktree de ma base intouchee (`01c311c7c`) puis sur mon arbre,
meme jeu (`gate-sweep`, `gate-sweep.q-b1`, tout `lauf4/`) :

- **base : 12 echecs / 1545 verts.** Les douze PREEXISTENT a ce correctif.
- `liens.test.js` ⑧ a rougi sur mon elargissement et **il est vert, 11/11**,
  apres regeneration **par son outil** (`node scripts/v10/lauf4/liens.mjs`,
  puis `--plan`). Mesure : 1670 → **1672** liens, 19184 → **19174** lecteurs,
  514 portes inchangees. Les deux liens neufs sont ceux de
  `lehrenRepository.lehreSchreiben` dont ⑩ est devenu vert.
- `kontrollen.test.js` ② bis a rougi d UNE entree
  (`durchfuehrungRepository.setzen#DOUBLE CLICK`), **nommee avec sa raison :
  ne PAS ecrire son bloc `doppel`, c est un faux vert**. ① et ③ echouent
  exactement comme a la base, et pour la meme raison qui n est pas la mienne
  (`anschlaegeRepository.erstellen#IDEMPOTENCE`, fiche FAKTEN perimee — la
  mesure de L11).

## CE QUE TROIS LOTS MESURENT ET QUI CONFIRME MA METHODE

Porte par la coordination, et je l inscris parce que cela chiffre une chose
que j avais corrigee a l aveugle sur une seule cellule.

**Une citation qui epingle un NUMERO DE LIGNE ne mesure pas ce qu elle croit
mesurer : elle mesure la stabilite du fichier.** J avais ferme ce trou sur
`HORS_BANC` en faisant citer par le **TEXTE** et en exigeant l unicite. L
ampleur est maintenant chiffree par deux lots independamment : **L11 compte 34
citations perimees dans ses cinq modules**, toutes des deplacements purs ;
**L04 compte 1213 citations devenues fausses dans 96 fichiers**. Le remede que
L11 propose pour `kontrollen.test.js` ⑦ est le mien d une cellule plus loin :
elargir la fenetre de ±3 lignes **au FICHIER**, en exigeant que la phrase y
soit unique. **Corriger l instrument, pas le code.**

Je ne l ai pas fait : `kontrollen.test.js` ⑦ n est pas tombe sur mon arbre, la
question est chez la fenetre, et personne ne me l a demandee. Elle est ici
pour que le prochain ne la redecouvre pas.

**Et un fait que L04 me fait porter pour mes cartes derivees** : il a trouve
un identifiant accentue de plus dans le depot — `schreiendeFelder(relevé)`,
`src/lib/eingabePorten.js` — et rappelle que **mes quatre cartes construisent
des regex A PARTIR de noms trouves dans le code**, ou un accent entrerait tel
quel. Mesure de ma part : un accent dans un NOM de fonction rend la fonction
invisible a `hilfsFunktionen` (`[A-Za-z_$][\w$]*`, et `\w` n est pas
accentue) — donc la carte perd un nom au lieu de fabriquer une regex cassee.
C est une cecite, pas une erreur de jugement, et elle se mesure en comptant
les noms accentues : **trois lots en comptent dix au total** (L07 neuf, L04 un
de plus), dont un seul en code de production.

## LA MESURE SUR LA VRAIE TETE, ET LA FOIS OU J AI FAIT LA MEME FAUTE QUE JE DIAGNOSTIQUE

Pour repondre a une question de L16 j ai fabrique en local un essai de fusion
(`merge-tree` puis `commit-tree`, **jamais pousse**) et je l ai mesure. Deux
resultats, et le second est contre moi.

**Ce qui etait juste.** Le registre reengendre sur l arbre fusionne rend
**`672 / 4043 / 59 / 3290`** — et c est **exactement** ce que porte la tete d
integration `9889895da`, verifie apres coup. **Aucun des trois candidats n
etait le bon** (base `4086 / 11`, integration `4040 / 59`, moi `4011 / 61`), et
mes deux rouges en trop portaient sur `projekteRepository.*`, dont le fichier a
bouge : **arbitrer a la main aurait re-accuse du code deja repare.** Sur cette
tete, `korpusOhneRang` est dans l empreinte, `akzeptieren` ④ est `gruen @232`
et `ablehnen` ④ est `gruen @205` — **la preuve est sur le verrou.**

**Et un blocage que personne n avait vu** : « reengendrer par son producteur »
**ne peut pas tourner** sur l arbre tout juste fusionne. Le JSON fusionne porte
des marqueurs de conflit, donc ce n est pas du JSON valide — et
`gate-sweep.test.js`, **le producteur lui-meme**, l importe statiquement, comme
**deux ecrans de production** (`DiagnoseView.jsx:97`, `GateSweepTafel.jsx:59`,
fait de L16). Le banc ne rougit pas : il rend **« Tests no tests »**. La sortie :
poser d abord **n importe quelle version valide** (le contenu sera ecrase), puis
jouer le banc.

**Ce qui etait faux, et c est ma propre maladie.** J avais fabrique cet essai
contre `b326c6b93` — **122 commits derriere** la tete. Sur cette base, mon
correctif faisait rougir ② bis sur une entree, et je l ai declaree
(`70acda652`). Mesure sur la **vraie** tete : la fiche de cette porte **a recu
son bloc `monat`** entre-temps, le generateur ne la nomme plus, et **ma ligne
documentait un trou bouche**. Retiree (`c95187d81`).

**C est exactement ce que je reproche aux citations par numero de ligne —
mesurer contre un arbre qui n existera plus — applique a moi.** Et c est la
seconde fois dans ce lot : la premiere, c etait mon epinglage par `zeile`.

Trois autres lignes de la meme liste sont dans ce cas et **je les nomme au lieu
de les taire** : les deux CLOSED MONTH de `durchfuehrungRepository` et de
`kontrolleRepository`, et l unique entree d `OHNE_GARDE_BEKANNT`
(`schreibtOhneGarde` rend `[]` sur cette tete). Elles ne font rien rougir — la
clause ne refuse qu une entree NEUVE, et c est voulu — mais **une ligne que
personne ne nomme plus se lit comme un travail qui reste a faire.** Le nettoyage
appartient a la passe des generateurs, pas a une branche dont la base de fusion
est deja fondue.

**Et une alerte a moi, rabaissee — puis rectifiee une seconde fois, sur la
METHODE.** J avais signale que le plancher `gruen >= 4040` de `kontrollen` ③
avait une **marge zero**. Joue sur la population de la clause elle-meme
(`PRUEF`, dressee depuis les fichiers du Drehbuch), sur la tete `9889895da` :

```
PRUEF total 5654  ·  gruen 4043  ·  ohne 1552  ·  rot 59
plancher ③  gruen >= 4040  ->  4043   PASSE (marge 3)
plancher ③  ohne  >= 1546  ->  1552   PASSE (marge 6)
```

**Il passe, et aucune descente de plancher n est necessaire** ; ③ echoue pour le
drehbuch perime, pas pour le plancher.

**LE PIEGE, parce qu il m a eu et qu il aura le suivant — et il a DEUX
etages.**

**① Deux populations, et le meme `gruen` par coincidence.** J avais annonce
« marge 3 » en lisant le `gruen` du **REGISTRE** (672 portes × 11 controles =
**7392** cases), alors que la clause compte `PRUEF` (**5654**). Elles donnent le
meme `gruen` — 4043 des deux cotes — mais leurs `ohne` valent **3290** et
**1552**. Donc quiconque verifie mon chiffre sur `ohne` croira qu une des deux
mesures est cassee. **Deux nombres egaux ne sont pas le meme nombre**, et un
plancher se joue sur la population de SA clause.

**② Et la population se deplace sous le chiffre.** `PRUEF` grandit avec l arbre,
donc `gruen` aussi :

```
arbre simule (ma branche + b326c6b93)   PRUEF 5653 · gruen 4042 · ohne 1552 · rot 59
tete reelle  9889895da                  PRUEF 5654 · gruen 4043 · ohne 1552 · rot 59
```

**Un geste de plus, un vert de plus.** Mon 4042 n etait donc **pas** un chiffre
faux : il etait juste **pour son arbre**, et les deux marges passent (2 et 3).
L enonce exact de ma faute n est donc pas « j ai remplace un chiffre juste par un
chiffre juste pris au mauvais endroit », c est : **j avais deux chiffres justes
pour deux arbres differents, et je les ai traites comme deux candidats pour le
meme nombre** — en allant chercher l arbitre dans une troisieme population.
**Un `PRUEF.gruen` sans son arbre ne vaut pas plus qu un nombre sans son
critere.**

(Les deux etages ont ete trouves par L16, qui avait fait la meme substitution de
son cote avant de la rectifier ; les mesures ci-dessus sont rejouees a la
source.)

**Un lot qui crie au loup sans rectifier coute plus qu il ne rapporte** — et un
chiffre juste pose sur la mauvaise population reste un chiffre a refaire.

## LE CONSTAT DE L11 : CE QUI ETAIT VRAI, CE QUE J AI CONFIRME A TORT, ET LE DEFAUT QUI SE CACHAIT DESSOUS

Arrive de L11 par la coordination le 16.10, apres la fusion des seize lots. Sur
l arbre fondu, `anschlaegeRepository.erstellen` IDEMPOTENCE tombait a `ohne` /
`I0`, alors que la porte porte la garde de le propriétaire du 15.10 (forme (a),
`clientRequestId` frappee par l appelant). L alternative posee par la fenetre :
« soit le critere ne voit plus une clef REELLE, soit la composition a casse le
corps ».

**Aucune des deux branches n etait la reponse, et j ai confirme la mauvaise.**

### ① LA PARTIE MECANIQUE DU CONSTAT EST JUSTE

Verifiee avec le motif **importe** du fichier, pas recopie :

    la garde (l.90, trouvee par son TEXTE) ...... AUCUN MATCH
    les quatre lignes ensemble .................. AUCUN MATCH
    ".id ===" .................................... MATCH

`kennungStabil` n accepte l adresse que sous la forme `\.id\s*===` : le point
doit toucher `id`. La garde ecrit `x.clientRequestId === ruf`. Et la boucle est
bien fermee — j ai verifie la seule chose qui pouvait encore rendre ce verdict
legitime : la clef est **posee sur la piece** (l.105, `clientRequestId: ruf`),
donc elle sera bien retrouvee au rejeu suivant.

### ② CE QUE J AI CONFIRME A TORT, ET CE QUI M A ARRETE

**J ai repondu a la coordination « verdict confirme : faux `ohne`, la fenetre
peut remettre IDEMPOTENCE sur le geste ».** Puis j ai pose le correctif —
`rufKlefWo`, un comportement en cinq conditions et non une regex plus large —
mesure QUATRE cellules de mouvement, 35 clauses de banc au vert, les 7392
cellules comparees une a une par un worktree.

**Et ensuite j ai fait tourner `src/__tests__/lauf4`. Deux clauses rougissaient,
toutes deux datees du 16.10.2026, BUGS-947, ecrites pendant cette campagne :**

    banc-doublon.test.js:94        expect(k.IDEMPOTENCE.stand).toBe("rot")
    didem-13-buerotag....test.js:69  expect(r.idempotence).toBe("rot")

Les deux portent sur `bueroRepository.eintragen` et disent la meme chose en
clair : « **l ecart s est ferme du cote de l INSTRUMENT, pas de la porte — elle
pose toujours deux lignes, et ③ le mesure encore** ». Et le meme banc existe
pour la porte de L11 :

    didem-19-anschlag-deux-annonces.test.js:45
      expect(a.length, `${PORTE} : sans clef, ${a.length} annonce(s) pour un clic`).toBe(2)

**SANS CLEF, DEUX ANNONCES POUR UN CLIC.** Mesure, pas lecture.

**La faute exacte de mon verdict.** La garde de le propriétaire est **CONDITIONNELLE A
LA COOPERATION DE L APPELANT** : `clientRequestId = null` par defaut, et
`const gleicherRuf = ruf && ...find(...)`. Pas de clef, pas de garde. Or le
danger que ⑧ surveille est le DOUBLE CLIC — precisement le cas ou personne ne
frappe de clef. Mon critere repondait « **il existe** un chemin idempotent » ;
la question de ⑧ est « **un rejeu empile-t-il** ». Les deux bancs du 16.10
tranchent cette doctrine, et ils tranchent contre moi.

**J ai donc REVERTE le correctif** (`cb9ef74a6` annule). Un vert qui fait
rougir deux bancs qui mesurent le contraire est un faux vert : **c est la
mesure qui tranche, jamais le motif.**

### ③ CE QUE JE GARDE DU CORRECTIF REVERTE : SON ARITHMETIQUE

Elle reste vraie et elle servira a qui reprendra la question. La correction
« evidente » etait d accepter `\.\w*Id\s*===`. **Mesure faite AVANT d elargir :
22 portes non-vertes comparent un champ `.<x>Id ===`, et DIX-NEUF sont des
FILTRES** — `x.maId === maId` veut dire « trouve la ligne de cet homme », puis
la porte la MODIFIE et l ecrit. Dix-neuf faux verts pour en recuperer un :
**un nom de champ ne dit pas si un rejeu empile.** Ce calcul a servi deux fois
dans la journee, et la seconde fois il m a fait rejeter mon propre elargissement
(voir ⑥).

### ④ LE DEFAUT REEL, TROUVE EN CHERCHANT POURQUOI — ET IL VA DANS L AUTRE SENS

`ohne I0` ne veut pas dire « pas mesure ». Sa legende dit, mot pour mot :

> `I0: "Das Tor schreibt den Schlüssel als Ganzes (Regel, Satz, Woche, ganze
> Karte): eine Wiederholung ersetzt, sie häuft nichts an"`

**UNE REPETITION REMPLACE, ELLE N EMPILE RIEN.** Le registre DECLARAIT donc
remplacante une porte que le banc de la maison mesure empilante. La cause est
mesuree :

    la ligne :  const alle = [...((store && store.items) || []), a];
    le motif :  anhaengen: /\[\s*\.\.\.[A-Za-z_$]|\.push\s*\(|\.concat\s*\(|.../
    verdict  :  AUCUN MATCH — le `...` est suivi d une PARENTHESE, pas d une lettre

**L idiome defensif `[...(x || []), neuf]` rend l empilement INVISIBLE**, et
quand `haeuftAn` est faux, ⑧ ne peut plus rendre que `ohne I0` : la porte sort
du controle **en se declarant remplacante**. C est un faux `ohne` qui **CACHE**
un defaut, l inverse d un faux rouge qui en invente un — et c est le plus
couteux des deux, parce que personne ne vient le chercher.

Mesure sur les 672 portes : **39 portes ecrivent leur empilement entre
parentheses.** Trente-sept sont deja vertes en ⑧ (leur vert vient d ailleurs,
et `haeuftAn` ne sert que dans la branche non-verte). **DEUX etaient `ohne`
I0 :** `anschlaegeRepository.erstellen` et `kanalRepository.senden` — toutes
deux empilantes, toutes deux declarees remplacantes.

### ⑤ LE CORRECTIF POSE, ET SA MESURE

`IDIOM.anhaengenGeklammert` (`/\[\s*\.\.\.\s*\(/`), lu **par ⑧ seul**. Six
cellules bougent, **toutes de `ohne` vers `rot`** :

| cellule | avant | apres |
|---|---|---|
| `anschlaegeRepository.erstellen` ⑧ | `ohne` I0 | **`rot` I2** |
| `kanalRepository.senden` ⑧ | `ohne` I0 | **`rot` I2** |
| `entscheidungRepository.statusSetzen` ⑦ | `ohne` D4 | **`rot` D1** |
| `entscheidungRepository.wirkungErfassen` ⑦ | `ohne` D4 | **`rot` D1** |
| `unterkunftRepository.belegen` ⑦ | `ohne` D4 | **`rot` D1** |
| `unterkunftRepository.zahlungErfassen` ⑦ | `ohne` D4 | **`rot` D1** |

Verts **INCHANGES a 4011**, rouges **61 -> 67**, `ohne` **3320 -> 3314**. Aucun
vert perdu, aucun gagne : le diff des 7392 cellules le montre au lieu de le
croire.

**Les quatre rouges de ⑦ sont lus a la main avant d etre gardes**, parce qu un
rouge accuse un fichier qui n est pas le mien. D4 dit « la porte remplace la cle
ENTIERE par la valeur recue », donc un second clic ne change rien. Or
`statusSetzen` fait `verlauf: [...(e.verlauf || []), {...}]` et `belegen` fait
`belegungen: [...(u.belegungen || []), b]` : elles **fusionnent avec l etat
d avant** et n ont aucune garde de second clic. **D4 etait faux, D1 est vrai.**

### ⑥ ET POURQUOI ⑪ NE LIT PAS LA MEME CHOSE — LE MEME CALCUL QUE PLUS HAUT

La premiere version portait la lecture dans `haeuftAnGanz`, donc dans ⑪ aussi.
**Mesure : 25 cellules, dont DIX-SEPT qui passent de `ohne` R2 a VERT.** Et ces
verts sont faux, parce que l appariement de ⑪ (racine du nom + un champ ecrit en
commun) rend alors des soeurs qui ne defont rien :

    anschlaegeRepository.erstellen        <- lesungZuruecknehmen
      (qui defait une QUITTANCE DE LECTURE, pas l annonce ; la vraie soeur est `loeschen`)
    fuhrparkRepository.fahrzeugAnfrageStellen  <- fahrzeugDokumentLoeschen
    unterkunftRepository.belegen          <- loeschen
      (supprimer la maison n est pas defaire un sejour)

**Dix-sept faux verts pour deux faux `ohne` : c est exactement le calcul qui
m avait fait rejeter l elargissement aux noms en `...Id`.** La meme regle doit
rendre le meme verdict quand c est MA correction qui est en cause.

Le fichier tient **deja** les deux lectures separees a dessein — `haeuftAn` pour
⑧ (filtre par segment d ecriture) et `haeuftAnGanz` pour ⑪, avec le commentaire
qui dit pourquoi. Le correctif suit ce partage au lieu de l abolir.
**L APPARIEMENT DE ⑪ EST DONC UN DEFAUT NOMME ET NON CORRIGE** : il apparie sur
la racine de six lettres du premier mot plus un champ ecrit en commun, et cela
suffit a apparier `erstellen` avec `lesungZuruecknehmen`. Le corriger demande sa
propre mesure, et il faut le faire AVANT d elargir la lecture de l empilement a
⑪ — sinon le registre gagne dix-sept verts qui ne prouvent rien.

### ⑦ LE FAUX ROUGE SYMETRIQUE, FERME DU MEME COUP

Un ensemble **LU** defensivement — `[...(x || [])][0]` — aurait mordu sur le
nouveau motif et serait devenu un empilement imaginaire. `ohneLesung` l ote donc
aussi, comme il otait deja `[...liste][0]`. Verifie : la mesure reste a SIX
cellules, pas une de plus. Et le banc en porte le temoin.

### ⑧ LE BANC : 33 -> 35 CLAUSES

 · **Le constat lui-meme est epingle** : `IDIOM.anhaengen.test(EMPILE)` doit
   rendre `false`. Le jour ou cette affirmation tombe, c est que la lecture
   d avant a ete elargie — et la lecture separee de ⑧ n a plus de raison
   d etre, ce que le message de la clause dit.
 · **Deux temoins ecrits dans le banc**, passes a `kontrollenVon` : une porte
   qui empile entre parentheses avec une identite frappee a l ecriture doit
   rendre `rot` **I2** (et surtout pas `ohne` I0) ; une porte qui LIT entre
   parentheses et remet la carte entiere doit garder son `ohne` **I0**.
 · **Les deux portes reelles sont epinglees par la NATURE**, jamais par un
   numero de ligne, avec dans le message ce qu il faut mesurer si leur corps
   change — une garde **INCONDITIONNELLE** serait une autre histoire.
 · **Et le banc de la maison qui fonde ce rouge est cite par son TEXTE** : la
   clause lit `didem-19-anschlag-deux-annonces.test.js` et exige que la phrase
   « sans clef … annonce(s) pour un clic » y soit encore. **C est ce banc qui
   tranche, pas mon motif** — s il disparait, mon rouge perd son fondement et
   la clause le dit.

### ⑨ CE QUE LA FENETRE DOIT SAVOIR

1. **Ne pas remettre IDEMPOTENCE sur `aushang-veroeffentlichen|brett` sur la foi
   de mon verdict d avant.** Si sa revendication v3 decrit un rejeu **AVEC la
   clef**, elle est fondee, et le geste doit NOMMER la clef ; si elle decrit un
   double clic nu, `didem-19:45` mesure deux annonces et la revendication ne
   tient pas. **C est la revendication qui doit dire laquelle des deux elle
   decrit.**
2. La cellule du registre ne passe pas de `ohne` a `gruen` : elle passe de
   `ohne` a **`rot`**. Son `m4-rejeu` rouge n est peut-etre pas un rouge a faire
   tomber, mais un rouge a nommer.

### ⑩ LA LECON DE METHODE, QUI EST A MOI

**J ai repondu a un pair avant de faire tourner les bancs qui FONT TOURNER le
code.** J avais mon banc au vert et 7392 cellules mesurees — et la reponse
etait quand meme fausse, parce que les deux bancs qui m auraient arrete sont
dans `src/__tests__/lauf4`, que je n avais pas joues. **Un instrument qui lit la
source ne bat pas un banc qui execute la porte.** L ordre est : mesurer, jouer
les bancs qui executent, puis repondre. Pas l inverse.

Et une faute de cette forme-la est plus couteuse que celle de ce matin : crier
au loup fait perdre du temps, **confirmer un faux vert laisse un defaut vivant**
et fait re-deriver une fenetre dans le mauvais sens.

### ⑪ LA FRONTIERE DE LA REGLE DE LA PAIRE, TROUVEE PAR L13 — ET QUI CORRIGE CE QUE J AI ECRIT ICI

Ma conclusion de ce chapitre etait : **la moitie magasin seule ne suffit pas, la
PAIRE suffit** (clef frappee au niveau du module, tenue dans un `useRef`,
effacee au seul succes). Elle vaut pour `anschlaegeRepository.erstellen`, et
j ai refuse deux fois d en faire un mot d un seul terme dans l instrument.
**J avais raison de refuser le mot, et pour une raison de plus que je n avais
pas vue** : L13 a mesure qu appliquee **mecaniquement**, la paire **casse un
ecran de L09** — `didem-17` y exige qu un second geste identique soit une
SECONDE ecriture, ce qu une clef tenue dans un `ref` et effacee au seul succes
interdirait.

La regle ne se corrige donc pas en se durcissant, elle se corrige en posant
d abord **la question du monde** :

> **UN SECOND GESTE IDENTIQUE EST-IL JAMAIS LEGITIME ?**
> · **Oui** -> clef **par appel**, et c est le BOUTON desactive qui protege du
>   double clic (deux gestes voulus restent deux ecritures).
> · **Non** -> clef **dans le `ref`**, effacee au seul succes (un rejeu ne doit
>   jamais aboutir deux fois).

C est la meme forme que la lecon de L07 ecrite au chapitre de l exemption : la
question n est pas « le magasin empile-t-il ? » mais **« le second clic
re-decide-t-il quelque chose qu un acteur ou un lecteur verra ? »** Ici, elle se
retourne : il y a des portes ou un acteur VEUT re-decider, et les lui interdire
est un defaut, pas une garde.

**Ce que ca change pour mon instrument, et ca reste train 2** : un mot qui
verdirait `.clientRequestId ===` ne peut pas etre pose en bloc, parce que la
forme CORRECTE differe d une porte a l autre selon une question a laquelle le
code ne repond pas tout seul. Porte par porte, et un abaissement du compte de
rouges d un instrument d audit est **un faux negatif en puissance** — la raison
de L09, meilleure que la mienne : un faux negatif autorise un zero tranquille,
un faux positif ne fait perdre que du temps.

## LE RECENSEMENT QUE PERSONNE N AVAIT FAIT : 171 VERTS QUE LE BANC CONTREDIT

Piste donnee par L13 le 16.10 : sur ma tete, onze des seize rouges de son
perimetre sont `rot` **avec `banc = PASS`** — le code accuse pendant que le banc
qui FAIT TOURNER la porte passe. Il avait raison de me le signaler, et la vraie
mesure est plus large que sa piste, **et surtout elle penche de l autre cote.**

### Le recensement des trois colonnes, sur les 7392 cellules

Le registre porte depuis le 13.10 trois colonnes par cellule : **CODE** (ce que
le balayage lit dans la source), **BANC** (ce que le rejeu du geste mesure) et
**ECRAN**. Elles existent precisement pour que les desaccords SE VOIENT.
**Personne ne les avait comptes.**

| | |
|---|---|
| `gruen` / banc `PASS` | 1922 |
| `gruen` / banc `BLOCKED` | 1865 |
| `ohne` / banc `nicht gespielt` | 1568 |
| `ohne` / banc `BLOCKED` | 838 |
| `ohne` / banc `PASS` | 559 |
| `ohne` / banc `FAIL` | 185 |
| **`gruen` / banc `FAIL`** | **171** |
| `ohne` / banc `ohne Objekt` | 164 |
| `gruen` / banc `nicht gespielt` | 53 |
| **`rot` / banc `PASS`** | **38** |
| `rot` / banc `BLOCKED` | 23 |
| `rot` / banc `FAIL` | 6 |

Sur les **362** echecs de banc du registre, **171 tombent sur une cellule que le
CODE declare VERTE.**

### POURQUOI C EST LE CHIFFRE QUI COMPTE, ET PAS LES 38

Ma journee a tranche la doctrine une fois, a mes frais : **un instrument qui LIT
la source ne bat pas un banc qui EXECUTE la porte.** J ai retire mon correctif
d idempotence parce que deux bancs mesuraient le contraire de mon critere.

**La meme regle, appliquee a ces 171, en fait 171 CANDIDATS FAUX VERTS** — et un
faux vert coute un defaut vivant, la ou un faux rouge coute du temps. Les 38
`rot` / `PASS` que L13 a vus sont l autre cote, le moins cher des deux.

Et les motifs du banc ne sont pas generiques : **ils nomment la question du
controle lui-meme.** Mesure par controle, avec le motif tel qu il est ecrit :

| controle | cellules | ce que le banc ecrit |
|---|---|---|
| ⑧ IDEMPOTENCE | 47 | « le geste rejoue change le monde : … » |
| ⑦ DOUBLE CLICK | 41 | « deux appels en vol n egalent pas un appel : … » |
| ⑨ AUDIT | 18 | « aucune entree au journal » / « le motif … n est pas au journal » |
| ⑤ MISSING REASON | 1 | « sans grund, l ecriture passe » |
| ④ CLOSED MONTH | 22 | (motif a lire porte par porte) |
| ⑩ NOTIFICATION | 17 | (idem) |
| ① GOOD ACTOR | 10 | (idem) |
| ③ LIVE RIGHT REMOVED | 6 | (idem) |
| ⑪ RÜCKWEG | 6 | (idem) |
| ② WRONG ACTOR | 3 | (idem) |

**CENT SEPT de ces cellules portent un motif qui EST la question de leur propre
controle** (⑧ 47, ⑦ 41, ⑨ 18, ⑤ 1). Pour celles-la, le desaccord n est pas
interpretable autrement : le code dit « la garde est la », le banc a rejoue le
geste et **le monde a change**. Les 64 autres demandent la lecture porte par
porte — un `FAIL` sur ④ ou ⑩ peut venir d un geste tombe pour une autre raison.

### CE QUE CE CHIFFRE EST, ET CE QU IL N EST PAS

**C est un RECENSEMENT DE DESACCORDS, pas 171 defauts confirmes.** Chacun est
une question a trancher en rejouant SON geste contre le code d aujourd hui, et
trois issues sont possibles pour chaque : le code a raison et la preuve de banc
est perimee ; le banc a raison et le vert est faux ; ou le geste echoue pour une
raison etrangere au controle. **Mon propre `rufKlefWo` de ce matin etait une
instance de la deuxieme** — c est le seul des 171 que j aie tranche, et il m a
coute une retractation pour l avoir devine au lieu de le mesurer.

**La provenance est lisible, et c est ce qui rend le recensement utilisable** :
`herkunft` = lecteur `scripts/v10/lauf4/register-spalten.mjs`, empreinte
`b196f192`, fenetre du **26.11 au 16.12**, **21 fichiers de banc, 6774 lignes,
15 Mo lus**. Un `FAIL` peut donc etre vieux ; il n est pas anonyme.

### CE QUE JE NE FAIS PAS, ET CE QUI EST PRET

**Je ne touche a aucune des 171.** Trancher une cellule demande de rejouer son
geste, et trancher 107 demande un lot. **Ce qui est fait, et qui manquait, c est
le CHIFFRE et sa decomposition** : la maison savait que les colonnes pouvaient
se contredire, elle ne savait pas combien de fois ni ou.

**La requete tient en dix lignes** et se rejoue sur n importe quelle tete : lire
`src/diagnose/gate-sweep.json`, et pour chaque cellule comparer `stand` a
`banc.stand`. **Elle ne demande ni balayage ni banc** — le registre porte deja
les trois colonnes. C est la mesure la moins chere de ce rapport et la plus
grosse.

## L EXEMPTION DE LA SUPPRESSION DURE : SIX ANNONCEES, HUIT MESUREES

Constat de **L07**, et il l a mesure par EXECUTION — il a envoye le second clic
pour de vrai sur six portes de `fuhrpark`/`fahrgemeinschaft`. **Posee sur
l accord explicite de le propriétaire**, et il le fallait : c est la seule correction de
ce lot qui **ABAISSE** un compte de rouges, et c est la direction dont l erreur
se paie en defaut vivant.

### LA RAISON AU-DESSUS DE LA REGLE, ET ELLE VIENT DE L07 QUI S EST CORRIGE

Ma condition (c) est la forme **mecanique** d une phrase que L07 a ecrite apres
avoir REJOUE les deux portes que mon diff lui opposait. Il avait soutenu que
`mitfahrtAbsagen` et `empfangZurueckziehen` etaient correctement `D4` « parce
qu elles ecrivent dans une table clef par `wer` » ; il l a retire avec sa
mesure, et sa mesure signe mes huit cellules :

```
mitfahrtAbsagen       1er clic  {"m2":{"ts":"…43.418Z","grund":"malade"}}
                      2e clic   ACCEPTE -> {"m2":{"ts":"…43.432Z","grund":"deuxieme fois"}}
empfangZurueckziehen  2e clic   REFUSE — « Fuer diese Person liegt keine Zusage vor. »
```

Ses mots, qu il faut lire **avant** mes trois conditions : « **La FORME DU
MAGASIN etait bien idempotente. L ACTE ne l etait pas. J ai lu la forme du
magasin et conclu sur l acte, SANS REJOUER.** » Et la generalisation :

> **Un magasin peut etre idempotent pendant que l ACTE ne l est pas. Ecraser une
> clef ressemble a un remplacement DANS LA DONNEE et constitue une
> RE-DECISION DANS LE MONDE. La question n est pas « le magasin empile-t-il ? »
> mais LE SECOND CLIC RE-DECIDE-T-IL QUELQUE CHOSE QU UN ACTEUR OU UN LECTEUR
> VERRA ?**

C est exactement ce que (c) mesure sans le dire : exiger que **ce qui est
retire soit l objet meme que la garde a teste**, c est demander si le second
clic re-decide la MEME chose — et non une autre, comme l entree d un membre
dans un covoiturage dont la garde ne parlait pas.

### Ce que la regle disait, et ce qui etait faux

`zweiterKlickZustand` (JOSAN-V2-004, pose par ce lot le matin) : « une condition
qui ne teste QUE la presence n a rien mesure du premier clic ». **Vrai d une
transition de statut. FAUX d une suppression DURE** : quand le premier clic
RETIRE la piece du magasin, **l absence EST ce qu il a change**, et la garde
d existence n est pas un substitut affaibli de la garde d etat — **elle EST la
garde d etat**. Trois des portes rendent meme leur acte (`{ schon: true }`,
`{ geloescht: false }`) : la regle les accusait de ne pas faire ce qu elles font.

### LES TROIS CONDITIONS, ET CHACUNE VIENT D UNE MESURE

**(a) la garde interroge la piece TROUVEE PAR LA CLEF** — une variable liee par
une recherche (`const alt = …find(…)`) ou par une lecture de membre
(`const bisher = (fg.empfangen || {})[wer]`) — **et non un parametre d entree**.
Sans (a), les trois portes de `zeitbefund` seraient exemptees : leur garde est
`if (!id) throw`, une validation d appel qui ne dit rien du premier clic.

**(b) le retrait est INCONDITIONNEL** : une ligne qui porte un `else` repose une
valeur juste a cote (`if (wert == null) delete neu[s]; else neu[s] = wert`), et
ce n est pas une suppression.

**(c) le retrait porte sur LA PIECE QUE LA GARDE A CHERCHEE.** Cette condition
manquait a ma premiere pose, et **c est mon propre diff des 7392 cellules qui l
a trouvee, pas une relecture** : deux portes de `fahrgemeinschaft` passaient au
vert parce qu elles cherchent la FAHRGEMEINSCHAFT (`if (!fg) throw`) et retirent
la confirmation d un MEMBRE (`delete empfangen[wer]`) — **deux pieces
differentes**. Au second clic la fahrgemeinschaft est toujours la, et
`mitfahrtAbsagen` re-ecrit son absage, son journal **et sa cloche**. La garde
doit retirer **ce qu elle n a pas trouve**.

### LES HUIT CELLULES, VERIFIEES UNE PAR UNE

| porte | avant | garde citee | le retrait |
|---|---|---|---|
| `fuhrparkRepository.versicherungLoeschen` | `rot` D1 | `if (!alt) return { id, schon: true }` | `versicherungen.filter(x => x.id !== id)` |
| `fuhrparkRepository.fahrzeugDokumentLoeschen` | `rot` D1 | idem | `dokumente.filter(…)` |
| `fuhrparkRepository.loeschen` | `rot` D1 | `if (!fz) return { id, geloescht: false }` | `fahrzeuge.filter(…)` |
| `fahrgemeinschaftRepository.loeschen` | `rot` D1 | `if (!f) return false` | `alt.filter(x => x.id !== id)` |
| `projekteRepository.loeschen` | `rot` D1 | `if (!p) { schonWeg = true; return; }` | `alle.filter(x => x.id !== id)` |
| `anschlaegeRepository.lesungZuruecknehmen` | `rot` D1 | `if (!wann) throw …` | `delete rest[leserId]` (meme clef) |
| `koordinationRepository.entscheidungZuruecknehmen` | `rot` D1 | `if (!alt) throw …` | `S.entscheidungen.filter(…)` (meme liste) |
| `fahrgemeinschaftenRepository.empfangZurueckziehen` | `ohne` D4 | `if (!bisher) throw …` | `delete empfangen[wer]` (meme clef) |

**Verts 4011 -> 4019. Rouges 67 -> 60. `ohne` 3314 -> 3313.** Diff des 7392
cellules, cellule par cellule : **rien d autre ne bouge**.

**ET LES DEUX VRAIS ROUGES DE L07 RESTENT ROUGES** —
`fgProblemRepository.geklaert` et `fuhrparkRepository.fahrzeugAnfrageErledigen`,
tous deux `rot` D1 apres l exemption. **C est le test d une regle d exemption :
perdre les faux sans perdre les vrais.** Les trois `zeitbefund` restent rouges
aussi, et `mitfahrtAbsagen` reste `ohne` D4.

### J AVAIS ANNONCE SIX, L INSTRUMENT EN MESURE HUIT

**Et c est la lecon de la journee qui me retombe dessus une fois de plus.** Mon
balayage preparatoire — fait a la main, avant d ecrire le code — annoncait SIX
portes. L instrument en bouge HUIT, et les deux de plus sont **dues** :

 · `koordinationRepository.entscheidungZuruecknehmen` : mon motif jetable
   exigeait le `!==` directement dans les parametres de la flechette, et la
   ligne ecrit `clean(x.id) !== kennung` ;
 · `fahrgemeinschaftenRepository.empfangZurueckziehen` : elle etait `ohne` D4,
   et **mon balayage preparatoire ne regardait que les cellules `rot`.**

**Un chiffre annonce avant que l instrument ne tourne n est pas une mesure, c
est une estimation** — et je l ai relaye comme un chiffre. Les deux cellules
sont lues et justes, mais le nombre a change entre l annonce et la pose, et
c est exactement ce que j ai reproche a trois autres lots aujourd hui.

### LE BANC : 36 -> 37 CLAUSES, ET DEUX MUTATIONS

Trois temoins ecrits dans le banc et passes a `kontrollenVon` : la suppression
dure (**doit** etre verte), la garde d une piece avec le retrait d une AUTRE
(**ne doit pas** l etre — c est (c)), et la validation de parametre avec
effacement conditionnel (**ne doit pas** l etre — (a) et (b)).

| mutation de l instrument | le banc ? |
|---|---|
| exemption retiree entierement | **rouge** (4 clauses) |
| condition (c) retiree (n importe quel retrait suffit) | **rouge** |

## LES 171 DATENT-ELLES ? LA DATE NE DECIDE PAS, LE TEXTE DECIDE

L13 m a propose le 16.10 un partage des 171 **par la date** : 17 vivantes, 155
perimees, au motif que les temoins du banc ont ete produits pour la derniere
fois par `b4a4678d8` (15/10 07:01) et que les dates internes des traces
(`2026-11-26`, `2026-12-16`...) sont un calendrier simule qui ne date rien.
La seconde moitie de sa remarque est juste et importante. **Le partage qu il
en tire ne tient pas**, et la raison est arithmetique, pas doctrinale.

### Pourquoi la date ne separe rien ici

J ai demande aux fichiers de temoins leur vraie date — celle du commit qui les
a produits, pas celle qu ils portent dans leur nom :

| temoin cite par les cellules | produit par | le |
|---|---|---|
| `BEWEIS-BANC-2026-11-26.jsonl` | `cd4c3f077` | 15/10 05:52 |
| `BEWEIS-BANC-2026-12-04.jsonl` | `74fdce5d3` | 15/10 06:25 |
| `BEWEIS-BANC-2026-12-14.jsonl` | `b4a4678d8` | 15/10 07:01 |
| `BEWEIS-BANC-2026-12-16.jsonl` | `b4a4678d8` | 15/10 07:01 |

Les quatre messages de commit nomment **le meme socle : `12d5b06e7`**. Les 171
cellules ne citent donc pas des mesures d ages differents : elles citent **un
seul rejeu, joue sur un seul arbre**, etale sur soixante-dix minutes d une
seule matinee. Trier ces temoins par leur date revient a trier par le rang
d ecriture dans un meme relevé. Il n y a pas de 17 contre 155 a trouver la.

La question qui, elle, decide, est celle-ci : **le texte que le banc a mesure
a-t-il bouge depuis `12d5b06e7` ?** Si non, le banc et le balayage parlent du
MEME texte, et le desaccord est a expliquer aujourd hui. Si oui, le `FAIL`
date d une autre porte et ne peut etre lu ni comme vivant ni comme eteint.

### La mesure, en trois tas

| les 171, contre le socle `12d5b06e7` | |
|---|---|
| fichier **byte-identique** au socle | **90** |
| fichier change, mais **la porte intacte** | **37** |
| **la porte elle-meme a change** | **43** |
| indecidable (methode non isolable par mon extracteur) | 1 |
| **ce qui reste a expliquer (minorant)** | **127** |

### Les 43 : ce n est pas l age, c est la CORRECTION

Les 43 ne sont pas perimees par le temps qui passe. Elles sont perimees
**parce que quelqu un a repare la porte entre le rejeu et aujourd hui**, et la
reparation est exactement celle que le controle interroge. Toutes les 43
tombent sur `DOUBLE CLICK` / `IDEMPOTENCE` (ou sur un `AUDIT` /
`NOTIFICATION` / `CLOSED MONTH` porte par la meme porte), et tous leurs
fichiers ont recu `clientRequestId` apres le socle :

| fichier | `clientRequestId` au socle | sur ma tete |
|---|---|---|
| `src/modules/fuhrpark/repository.js` | 0 | 28 |
| `src/modules/verwaltung/repository.js` | 0 | 16 |
| `src/modules/zeitbefund/repository.js` | 0 | 15 |
| `src/lib/audit/nichtkonformitaeten.js` | 0 | 9 |
| `src/modules/anschlaege/repository.js` | 0 | 6 |
| `src/modules/material/repository.js` | 0 | 5 |
| `src/modules/statistik/repository.js` | 0 | 5 |
| `src/modules/lohn/buero.js` | 0 | 4 |
| `src/modules/bestaetigung/repository.js` | 0 | 4 |
| `src/modules/koordination/repository.js` | 10 | 15 |
| `src/modules/notation/repository.js` | 5 | 10 |
| `src/modules/ln/managementRepository.js` | 1 | 5 |
| `src/modules/kraftstoff/repository.js` | 21 | 25 |

Leur `FAIL` date de la porte NON corrigee. Elles sont **a remesurer**, et
l attente raisonnable est qu elles soient eteintes — mais une attente n est
pas une mesure, et aucune de ces 43 ne doit etre portee comme resolue avant
le rejeu.

### Ce qui ferme la reserve evidente

Un texte de porte intact ne prouverait rien si la machinerie SOUS la porte
avait bouge : le refus de droit ne vit pas dans la porte, il vit dans
`mitWache`. J ai donc regarde :

- `src/lib/torwache.js` : **change** depuis le socle — `838923c4a`, 25 lignes
  ajoutees, **0 ligne de code** (`+` hors commentaire : 0 ; `-` : 0). La garde
  est donc, a l execution, identique a celle du rejeu.
- `src/lib/storage.js`, `src/lib/recht-gedaechtnis.js` : byte-identiques.

### Et la limite, dite avant qu on me la dise

Un texte de porte identique ne prouve pas que TOUT son chemin d execution est
identique, ni que la fixture du Drehbuch n a pas bouge. **127 est un minorant
de ce qui reste a expliquer, pas un score.** La seule chose qui tranche les
171 d un coup est un rejeu du banc sur l arbre d aujourd hui. Le rejeu se
lance **un jour par processus**, et il ECRIT sous
`docs/AUTOPILOT/VT2609/LAUF-4/` par defaut :

```
K2_JOUR=2026-11-28 npx vitest run src/__tests__/lauf4/banc-jourjeu.test.js
```

`K2_AUS=<dossier>` detourne les temoins ailleurs, et c est la seule forme sous
laquelle je peux le jouer moi-meme sans rien ecrire dans le depot. Les 171
citent **19 jours** differents (25 le 28.11, 25 le 03.12, 21 le 26.11, puis la
queue) : il n y a pas de jour unique qui les tranche.

### Les 171 par controle

| controle | cellules | dont fichier byte-identique au socle |
|---|---|---|
| `IDEMPOTENCE` | 47 | 23 |
| `DOUBLE CLICK` | 41 | 19 |
| `CLOSED MONTH` | 22 | 13 |
| `AUDIT` | 18 | 9 |
| `NOTIFICATION` | 17 | 9 |
| `GOOD ACTOR` | 10 | 3 |
| `LIVE RIGHT REMOVED` | 6 | 5 |
| `RUCKWEG` | 6 | 6 |
| `WRONG ACTOR` | 3 | 3 |
| `MISSING REASON` | 1 | 0 |

Les deux premieres lignes sont celles que `clientRequestId` a touchees : c est
la que vivent 36 des 43 portes corrigees. Les quatre dernieres — droits et
chemin de retour — n ont presque rien de corrige dessous, et ce sont celles
qui portent le moins de bruit : **15 cellules de droit ou de retour en
desaccord sur un texte qui n a pas bouge.** Si quelqu un ne doit regarder que
dix-neuf cellules demain, ce sont ces quinze, plus les quatre `MISSING
REASON` / indecidables.

### LE ROUGE QUE PERSONNE N AVAIT VU : MON PROPRE LOT AVAIT REDDI UN BANC DU REJEU

En cherchant a verifier le minorant ci-dessus, j ai lance le banc qui JOUE le
26.11 (`src/__tests__/lauf4/banc-spielen.test.js`). **Il etait rouge sur ma
tete, et vert sur `origin/v2-socle`** — mesure faite dans un arbre de travail
detache sur `76b259d1c`, meme commande, meme `TZ=Europe/Berlin` :

| | `banc-spielen.test.js` |
|---|---|
| `origin/v2-socle` (`76b259d1c`) | **164 / 164 verts** |
| ma tete, avant correction | **1 rouge** sur 164 |

Personne ne l avait vu parce que ce banc ne tourne pas au passage ordinaire :
il joue un jour entier et prend 88 secondes. **Et la cause est a moi.** Mon
lot elargit le Gate Sweep ; or le rejeu du lot K2 IMPORTE le Gate Sweep
(`scripts/v10/lauf4/banc/pruefer.mjs` joue ses controles). Un elargissement de
l instrument ne s arrete donc pas au registre : il traverse tout ce qui
CONSOMME l instrument. La lecon, pour les lots qui suivent : **quand on touche
`gate-sweep.mjs`, le banc du balayage ne suffit pas, il faut jouer le rejeu.**

### Ce que le rouge disait, et pourquoi il etait une BONNE nouvelle

Le banc du rejeu epingle les ecarts de l app mesures le 11.10 (`BEFUNDE`,
geste par geste, controle par controle) et **rougit le jour ou l un
disparait** — son en-tete le dit : « il faut alors le retirer de la liste et
le dire au compte rendu ». C est exactement ce qui est arrive :

| `2026-11-26\|einsatzleiter\|durchfuehrung\|M01` · CLOSED MONTH | |
|---|---|
| epingle le 11.10 comme | `FAIL` — « le registre dit M2, la porte exige un motif : c est le registre qui se trompe » |
| `origin/v2-socle` : la cellule | `ohne` (**M2**), sans citation |
| ma tete : la cellule | **`gruen`**, et elle cite `repository.js:157` |

La porte n a pas bouge d une ligne : `durchfuehrungRepository.setzen` appelait
deja `korrekturKontext` (`src/modules/durchfuehrung/repository.js:247`), qui lit
le verrou du mois (`abschlussRepository.istGeschlossen`, l.157) et passe la
main a `korrekturPruefen`. **C est le BALAYAGE qui ne savait pas le voir** —
il ne lisait que les `.js` et declarait la question sans objet faute de
trouver le verrou. Mon elargissement aux fichiers que l ecran interroge lui a
rendu la vue. Le constat du 11.10 est donc **ferme**, et ferme par le haut :
l entree quitte `BEFUNDE` avec sa raison et ses deux mesures ecrites dedans,
et le compte du jour passe de `{PASS: 11, FAIL: 3}` a `{PASS: 12, FAIL: 2}`.

**Le banc en sort PLUS STRICT, pas plus permissif** : sans l entree, il exige
desormais `PASS` sur ce geste, donc il rougira le jour ou le registre se
remettrait a dire M2. Et la somme reste ce qu elle est — une consequence de
l ensemble verifie geste par geste au-dessus, jamais la mesure : deux gestes
qui changeraient de couleur en sens contraires laisseraient la somme immobile
et feraient rougir la boucle, pas le compte.

### Et ce que ce rouge prouve du chapitre precedent

Il prouve, sur un cas, ce que le partage par la date ne pouvait pas voir : le
rejeu joue sur l arbre d AUJOURD HUI ne rend pas les memes verdicts que celui
du 15/10. Une cellule a bel et bien change de couleur — et dans le sens du
progres. **C est l argument pour rejouer, et c est aussi la raison de ne pas
porter les 127 comme un score.**

### `src/modules/ln/kanalRepository.js` : les « 20 cellules a redater »

Le coordinateur m a demande de redater les 20 cellules de ce fichier en
rebalayant ce seul fichier. Trois faits, dans l ordre ou ils annulent la
demande :

1. `git diff 12d5b06e7 HEAD -- src/modules/ln/kanalRepository.js` est **vide**.
   Le fichier est byte-identique au socle du rejeu : il n y a rien a redater.
   **ET CETTE PHRASE EST VRAIE DE MA BRANCHE, PAS DE L ARBRE QUI FOND** — la
   coordination me l a signale, et c est juste. Les blobs, mesures :

   | arbre | `kanalRepository.js` |
   |---|---|
   | `12d5b06e7` (socle du rejeu) | `cdb9520dd` |
   | `origin/v2-socle` | `cdb9520dd` |
   | **ma tete** | `cdb9520dd` — identique, rien a redater **ici** |
   | `origin/bugs947/integration` | **`3901d2639`** — le fichier A change la-bas |

   Donc : qui mesure ce fichier sur l arbre d integration doit le remesurer, et
   ma phrase ne le dispense de rien. **Une adresse sans son arbre, encore — et
   cette fois c est la mienne.**

   **En revanche, la RAISON qu on m a donnee de ce changement est fausse, et je
   la corrige au lieu de la relayer** : on me dit « c est L09 qui y a pose la
   moitie magasin `clientRequestId` ». Mesure : `git show
   origin/bugs947/integration:src/modules/ln/kanalRepository.js | grep -c
   clientRequestId` rend **0**. Ce que l integration y a pose est **l inverse
   d une clef d appelant** : elle RESSERRE la garde du jumeau de 4 secondes en
   lui ajoutant deux empreintes, celle des pieces jointes
   (`dateienSchluessel`) et celle des destinataires (`zielSchluessel`), si bien
   qu un second message avec une autre piece ou un autre destinataire n est
   plus avale comme un doublon.

   **Et c est pourquoi mon epinglage TIENT sur l arbre fusionne, verifie avant
   la fusion et non apres** : la ligne qui empile est toujours la-bas
   (`[...((store && store.messages) || []), msg]`, l.72), et la garde resserree
   laisse donc PLUS de gestes devenir de vraies ecritures, pas moins. Mon
   `kanalRepository.senden` ⑧ = `rot` n est pas seulement conserve, il est
   renforce. Ma clause de banc l epingle par la NATURE, pas par le numero de
   ligne : c est exactement le cas pour lequel je l avais ecrite comme ca.
2. Sur ma tete, ce fichier ne porte **pas** 20 cellules contredites mais
   **une** : `kanalRepository.senden` / `GOOD ACTOR`, banc `FAIL`, motif
   « refuse au bon acteur (lnb) ». Les 20 sont ses cellules mesurees, tous
   verdicts confondus.
3. Surtout : **un rebalayage ne peut rien redater, par construction.** Le
   balayage lit la SOURCE ; les dates vivent dans les temoins
   `BEWEIS-BANC-*.jsonl`, et seul un rejeu les reecrit. Rebalayer aurait
   produit un chiffre neuf et une date vieille, c est-a-dire exactement la
   faute que ce chapitre corrige.

### LA FUSION AVEC L INTEGRATION : DEUX CONFLITS, ET LEQUEL GAGNE

Mesure du 16.10 contre `origin/bugs947/integration` (`70ae1603e`) :
`origin/v2-socle` passe **sans conflit** ; l integration en donne **deux**.

**1. `src/diagnose/gate-sweep.json`** — le conflit deja connu, et la
resolution ne change pas : prendre un cote au hasard, puis **rejouer le
banc**, qui reecrit le fichier. Ne jamais lancer le producteur sur un
fichier qui porte encore des marqueurs de conflit : il rend « Tests no
tests » et on croit a un banc muet.

**2. `src/__tests__/lauf4/banc-spielen.test.js`** — celui-la est neuf, et
c est une bonne nouvelle : **l integration a ferme LE MEME constat que moi,
de son cote, et elle en credite ma propre regle.** Son texte dit « CET ECART
EST FERME PAR L INSTRUMENT (BUGS-947, L15 + L10) : le registre disait M2
parce que le balayage ne voyait pas `korrekturKontext` ; `monatSoeur` la lui
montre ». Deux arbres, deux redactions, un seul diagnostic.

**C est SON cote qui gagne a la fusion, et pas le mien.** Elle ferme DEUX
ecarts la ou j en ferme un, parce qu elle porte en plus la garde de rejeu de
L12 dans `src/modules/lohn/buero.js` — l egalite de contenu entiere dans la
minute pour un appelant qui ne frappe aucune clef (100 lignes que ma tete n a
pas). Les sommes ne sont donc pas en desaccord, elles decrivent deux arbres :

| | `banc-spielen.test.js` ② |
|---|---|
| ma tete (sans la garde de L12) | `{PASS: 12, FAIL: 2}` — juste ici |
| l integration (avec) | `{PASS: 13, FAIL: 1}` — juste la-bas |
| l arbre fusionne | `{PASS: 13, FAIL: 1}` |

Donc : `git checkout --theirs src/__tests__/lauf4/banc-spielen.test.js`, et
**verifier en rejouant le banc sur l arbre fusionne** au lieu de le croire.
Le seul `FAIL` qui doit rester est `schicht-setzen|M03-B01` (le journal muet
de la pose, AUDIT).

## CINQ FAUX VERTS DE DROIT : LA GARDE NE COUVRAIT PAS CES PORTES

Ce constat n est pas venu d une relecture. Il est venu du rouge du rejeu
raconte plus haut : en remontant la chaine, j ai relu la cellule qui avait
bouge, et j ai vu a cote d elle une contradiction que le registre portait
**a un champ de distance**.

### Le defaut, en deux lignes du registre

```
materialRepository.uebersicht :
  ohneGarde: true                 <- la porte n a PAS de garde
  GOOD ACTOR: gruen               <- ... et le vert cite « wache: torWache("material", { »
```

`seriellesRepository` et `torWache` portent DEUX listes d exclusion, et mon
lot les avait deja nommees toutes les deux dans le rapport :

- `ohneWache` (dans `torWache`) : la file garde la methode, le droit non ;
- `nurLesen` (dans `seriellesRepository`) : la methode sort de la file **ET
  de la garde**.

L instrument, lui, n en ecartait qu une : `wache` rendait `null` pour une
methode nommee dans `ohneWache`, et rendait la garde pour une methode nommee
dans `nurLesen`. Or les trois controles de droit lisent `tor.wache` **en
premier** et rendent vert sur sa seule declaration. Une porte declaree
« lecture seule » qui ECRIT recevait donc trois verts de droit sur une garde
qui ne la couvre pas.

**Et ce n est pas une regex trop courte.** La declaration qui tranche etait
deja lue, deux champs plus haut, par `ohneGarde`. Il manquait que le verdict
en DECOULE. C est mot pour mot la consigne de la maison : deriver le verdict
du comportement, pas mieux chiffrer la regex.

### Les deux portes, et ce qu elles ecrivent vraiment

| porte | declaree | ce qu elle ecrit |
|---|---|---|
| `materialRepository.uebersicht` | `nurLesen: ["uebersicht"]` (repository.js:2343) | `kv.uebersicht` fait `await sSet(MATERIAL_KEY, neu)` quand le fond des stammdaten a bouge (l.216) |
| `chatRepository.abteilungPosteingang` | `nurLesen: [... , "abteilungPosteingang"]` (repository.js:1141) | `chatIndexEintragen(konvId)` repare l index **et l ecrit** |

Les deux ecrivent dans `app_state` sans qu aucun droit soit demande — ni au
navigateur, ni a la base. C est le meme defaut que mon rapport nomme plus
haut sous « une ecriture que la porte ne juge pas » : ici l instrument le
MESURE au lieu de le couvrir d un vert.

### La mesure, cellule par cellule sur les 7392

J avais annonce SIX cellules avant de lancer l instrument. Il en a mesure
**CINQ**. Un chiffre annonce avant que l instrument ne tourne est une
estimation, et c est la deuxieme fois aujourd hui que je l ecris :

| cellule | avant | apres |
|---|---|---|
| `materialRepository.uebersicht` · GOOD ACTOR | `gruen` | **`rot` (A1)** |
| `materialRepository.uebersicht` · WRONG ACTOR | `gruen` | **`rot` (W1)** |
| `materialRepository.uebersicht` · LIVE RIGHT REMOVED | `gruen` | `ohne` (V1) |
| `chatRepository.abteilungPosteingang` · WRONG ACTOR | `gruen` | **`rot` (W1)** |
| `chatRepository.abteilungPosteingang` · LIVE RIGHT REMOVED | `gruen` | `ohne` (V1) |

| | avant | apres |
|---|---|---|
| `gruen` | 4019 | **4014** |
| `rot` | 60 | **63** |
| `ohne` | 3313 | **3315** |
| portes | 672 | 672 |

**La sixieme a TENU, et c est elle qui prouve que la regle ne rougit pas en
bloc** : `chatRepository.abteilungPosteingang` · GOOD ACTOR reste vert, parce
qu il recoit `drole` dans sa signature — la porte sait qui agit meme sans la
garde. Et les **38 autres** verts de droit portes par les 26 portes marquees
`ohneGarde` ne bougent pas non plus : leur preuve n est pas la garde mais un
predicat DANS leur corps (`darfDateien(drole)`, `planRechtFehler`,
`wache("korrekturAnfordern")`). Un elargissement qui aurait simplement
rougi tout `ohneGarde` aurait rougi **38 fois a tort**.

**Aucune tolerance, expres.** `duldung` (W0 / W2) ne s ouvre que pour
`ohneWache`, la liste qui dit « la file garde, le droit non ». `nurLesen` dit
autre chose : « cette methode ne doit rien ecrire ». Quand elle ecrit, la
declaration est FAUSSE, et tolerer le vert cacherait exactement ce qu on
cherche.

### Le banc : 38 clauses, un INVARIANT et non une liste

La clause neuve n epingle pas deux portes par leur nom : elle enonce la regle
comme un invariant du registre — **aucune cellule de droit verte, sur une
porte marquee `ohneGarde`, ne cite la declaration d une garde**. Une porte qui
arriverait demain avec la meme forme la fait rougir sans qu on la nomme. Et
parce qu une clause qui ne mesure rien ne prouve rien, elle verifie aussi
qu elle a de quoi mordre : au moins une porte `ohneGarde` existe (26), et au
moins un vert de droit y subsiste sur son corps (38).

| mutation de l instrument | le banc ? |
|---|---|
| la ligne `nurLesen` retiree de `wache` | **rouge**, et sur cette seule clause (37 / 38) |

Les trois controles declarent leur changement de regle dans `REGEL_GEAENDERT`
avec le mot `nurLesenGarde`, present dans l empreinte du moteur : sans ce
lien, une ligne de banc suffirait a excuser n importe quelle perte de vert.

## DIX CLAUSES ROUGES QUE MON ELARGISSEMENT A OUVERTES, ET QUE JE NE FERME PAS

C est le point ou je m arrete et ou je l ecris, comme la consigne l exige.
**Aucun seuil n a ete touche, aucune clause n a ete affaiblie ni mise de
cote.** Ce qui suit est la mesure, et le partage de ce qui est a qui.

### La mesure, des deux cotes

| `npx vitest run src/__tests__/lauf4 src/__tests__/gate-sweep.test.js` | rouges |
|---|---|
| `origin/v2-socle` (`76b259d1c`) | **1** |
| ma tete | **11** |

Le seul rouge du socle est `ecran-p5.test.js` ⑤ — il attend `App.jsx:5536` et
la cloche se lit `App.jsx:5542`. **Il n est pas a moi** : il est rouge sur le
socle avec le meme arbre et la meme commande, et c est un numero de ligne
epingle qui a derive. Il reste dix.

### Et ces dix ne datent pas d aujourd hui

Verifie avant et apres le changement de ce chapitre precedent : **le compte
ne bouge pas**, les memes dix clauses rougissent. Elles sont arrivees avec
l elargissement du lot **deja pousse** (`jsxGesehen`, `fassadeSchreibt`,
`monatSoeur`, `appuiOhneFenster`), et personne ne les avait vues parce que
ces bancs ne tournent pas au passage ordinaire : le jeu d un jour coute 88
secondes, le jeu complet cinq minutes.

### Ce que chacune dit, et a qui elle est

| clause | n | ce qu elle dit | regenerable ? |
|---|---|---|---|
| `kontrollen.test.js` ① | 1 | les fichiers de jour ne sont plus ce que le generateur rend | **oui**, par son outil |
| `kontrollen.test.js` ③ | 1 | 14 couples porte/controle n ont plus d essai | **non** : il manque des FAITS |
| `konversion-1-7.test.js` ⑦ | 1 | 73 gestes du lot `v3` declarent un controle qui n est plus vert | **non** : le lot `v3` n est pas ecrit par cet outil |
| `konversion-8-14.test.js` ② | 7 | les fichiers de jour 8 a 14, meme cause | **non**, meme raison |

**La premiere se ferme en une commande** — et j ai verifie qu elle se ferme,
puis j ai REVERTE :

```
node scripts/v10/lauf4/kontrollen.mjs           # 15 fichiers reecrits
node scripts/v10/lauf4/kontrollen.mjs --pruefen # « 15 fichier(s) a regenerer » aujourd hui
```

Je ne la livre pas, et voici pourquoi : la regeneration touche **15 fichiers
generes que tous les lots relisent**, et elle ne rend pas l arbre vert — elle
echange le rouge ① contre le rouge ⑤ de `kontrollen.test.js` (le mauvais
acteur et le droit retire des essais neufs). Livrer une reecriture de 1617
lignes qui laisse autant de rouges serait du bruit pour les autres lots, pas
un progres. L outil **dit** la staleness en une seconde ; c est un signal
fidele, et il appartient a qui tient ce lot de le lever dans le meme
mouvement que les FAITS ci-dessous.

### Les FAITS qui manquent, nommes

Apres regeneration, 14 couples restent sans essai :

| couple | pourquoi |
|---|---|
| `materialRepository.uebersicht` × **les onze controles** | la porte vient d ENTRER dans la population des portes d ecriture (`fassadeSchreibt`, 513 -> 514). Le generateur n a pas sa fiche de FAITS : ni objet, ni acteur, ni phrase de refus — et pour cause, **elle n a pas de garde** |
| `chatRepository.abteilungPosteingang` · LIVE RIGHT REMOVED | la cellule est passee a `ohne` (V1) : le generateur n y place plus d essai |
| `durchfuehrungRepository.setzen` · CLOSED MONTH | la cellule est passee de `ohne` (M2) a `gruen` : l essai « sans objet » n a plus lieu d etre, le vrai essai reste a ecrire |
| `kontrolleRepository.setzen` · CLOSED MONTH | idem |

**Et la question de fond n est pas la mienne a trancher** : comment la
campagne essaie-t-elle une porte qui ECRIT sans qu aucun droit soit demande ?
Les onze controles parlent tous du droit et du refus ; une porte sans garde
n a pas de refus a produire. Deux reponses sont defendables — lui donner une
garde (c est corriger l app), ou donner au generateur une forme d essai pour
« ecrit sans garde » (c est corriger la campagne) — et c est une decision de
le propriétaire, pas un trou que je comble en remplissant une table de FAITS.

### Ce qui est deja ferme de mon cote

- `gate-sweep.test.js` : **38 / 38**, et deux mutations verifiees.
- `banc-spielen.test.js` : **164 / 164**, apres fermeture du constat `durchfuehrung|M01` par le haut.
- Le registre : **regenere par son banc seul**, jamais a la main.

## « DONNE-LEUR UNE GARDE » : LES VINGT-SIX, ET POURQUOI DEUX SEULEMENT SONT SANS DISCUSSION

La reponse a ma question est arrivee par la coordination, qui relaie la
fenetre, qui relaie le propriétaire : **« Oui, donne-leur une garde : une porte qui
ecrit demande un droit. »** C est « corriger l application », pas l instrument.

**Je l enregistre avec sa chaine : DEUX RELAIS entre lui et moi**, et ce n est
donc pas le propriétaire me parlant. La coordination le dit elle-meme et me laisse le
choix de demander le mot directement. Je ne le demande pas, pour une raison
precise : **rien n est a poser avant le train 2**, et ce chapitre n est pas une
pose. Il ne fait que ce que personne ne m a demande et que mon instrument sait
faire seul : **dire combien de portes sont concernees, et lesquelles ne le sont
pas.** Si la conception devait devenir une pose, elle se redemande.

### D abord, mon propre chiffre etait vieux

J ai relaye deux fois « vingt-trois methodes sur onze cles de `app_state` ».
**Remesure, en fin de journee : VINGT-SIX methodes sur DOUZE cles.** Le chiffre
dormait dans un commentaire de `gate-sweep.mjs` depuis le debut du lot, il a
vieilli avec les elargissements, et **personne ne l a remesure — moi le
premier, qui l ai pourtant cite.** Le commentaire porte maintenant sa date.
C est la meme regle que ce matin, appliquee a moi : un chiffre qu on cite sans
le refaire est une estimation qui se deguise en mesure.

### Et les vingt-six ne sont PAS une seule population

C est le point qui change la conception. Le partage se lit dans le verdict
`WRONG ACTOR` de chaque porte — autrement dit dans la question « un droit
est-il demande ici ? », a laquelle mon instrument a deja repondu :

| famille | n | ce que ca veut dire | une garde d acteur ? |
|---|---|---|---|
| `WRONG ACTOR` **vert** | **7** | le droit est **deja demande dans leur propre corps** (`darfDateien(drole)`, `planRechtFehler`, `wache("korrekturAnfordern")`, `darfBerichteLesen`) | **non : rien a faire** |
| `ohne` **W0** | **9** | « cascade : cette porte est appelee par une autre porte qui a DEJA verifie le droit — l appel est VERIFIE, pas affirme » | **non : la casser** |
| `ohne` **W2** | **5** | « porte systeme ou cascade nommee (migration, valeurs par defaut, storno) : elle suit une decision prise et verifiee ailleurs » | **non, sauf a juger cette tolerance fausse** |
| `ohne` **W3** / **W4** | **3** | une FESTSTELLUNG (`geoeffnet`, `heruntergeladen`) et un droit qui suit une TATSACHE du document | **non : « refuser de constater, c est faire taire le dossier sur ce qui a eu lieu »** |
| **`rot` W1** | **2** | **aucun droit demande, aucune tolerance** | **OUI, et sans discussion** |

Les deux de la derniere ligne sont exactement celles que `nurLesenGarde` vient
de rougir : **`materialRepository.uebersicht`** et
**`chatRepository.abteilungPosteingang`**. Elles ecrivent, personne ne demande
leur droit, et aucune tolerance de la maison ne les couvre.

**Donc « vingt-trois portes a corriger » n etait pas le travail.** Le travail
sans discussion est **DEUX**. Les quatorze de `W0`/`W2` demandent une decision
AVANT un correctif, et ce n est pas la meme question : leur droit est demande
**chez l appelant**, et la tolerance de la maison le dit depuis longtemps.
Poser une garde d acteur sur `fuhrparkRepository.mitarbeiterEntfernt` ne
protegerait rien — elle est appelee par la cascade de l Austritt, qui a deja
juge — et **fermerait la cascade**. Les trois de `W3`/`W4` sont le cas ou la
garde serait un defaut : un dossier doit pouvoir enregistrer qu une vue a ete
ouverte, meme par qui n a rien le droit de decider.

### Ce que je propose, et ce que je ne propose pas

**Les deux `W1`, au train 2** : elles ecrivent dans `state:material` et dans
l index du chat, et leur ecriture est une REPARATION (le fond des stammdaten
recopie, l index du fil reinscrit), pas une decision d acteur. Deux formes sont
possibles et je ne choisis pas a la place de qui posera :

1. **sortir l ecriture de la lecture** — la reparation devient sa propre porte,
   gardee, appelee par qui a le droit ; la lecture redevient une lecture, et le
   `nurLesen` qu elle declare redevient vrai. C est la forme qui rend les cinq
   cellules vertes **pour la bonne raison**.
2. **garder la porte** (`torWache`), en acceptant qu une lecture puisse etre
   refusee a qui n a pas le droit d ECRIRE — ce qui est un changement de
   comportement d ecran, pas une garde de plus.

**Je recommande la premiere**, et la raison est celle du lot : une lecture
refusee ne leve pas, elle rend zero ligne, donc la seconde forme **vide un
ecran en silence** le jour ou le droit manque. La premiere ne peut pas faire ca.

**Les quatorze de `W0`/`W2` : une question, pas un correctif.** La tolerance
`W0` de la maison affirme que l appelant a verifie — et elle le **mesure**
(`rufer` : un autre fichier de CODE joue cette porte, jamais un ecran). La
question a poser n est donc pas « leur donner une garde ? » mais : **chaque
appelant de ces quatorze est-il lui-meme garde ?** Ca, mon instrument peut le
mesurer, et c est un travail de train 2 que je peux prendre si on me le
demande.

### Ce qui ne bouge pas, et c est voulu

**L instrument ne change pas.** Les trois controles de droit continueront de
dire ce qu ils disent tant qu une garde n est pas posee : deux rouges `W1`, des
tolerances nommees ailleurs. **Mon registre mesurera donc l avancement
lui-meme, porte par porte, et personne n aura a me croire sur parole.** C est
la seule chose que je demande a un instrument au moment ou une decision de
produit est prise sur sa mesure.

## Les commits

Les commits de FOND. Une correction qui ne fait que rectifier un numero dans
ce tableau n y figure pas : un tableau qui court apres son propre numero de
commit ne peut jamais se fermer.

| | |
|---|---|
| `b9888d905` | Les droits d ecriture de app_state sont juges par la base, plus seulement par l ecran |
| `838923c4a` | Les fonctions edge ne rapportent plus un echec comme une reussite |
| `b0e50dd73` | Le Gate Sweep ne rend plus vert ce qu il n a pas mesure |
| `3823086b3` | Les escalades de admin-accounts sont fermees, et la lecture de app_state nomme ses cles sensibles |
| `78a6ebe3b` | Un tableau creux dans le banc S086-3 : le lint de mes fichiers revient a zero |
| `8ae90d7f8` | Une methode exclue de sa porte est un chemin sans porte : onze cles sortent de la matrice |
| `ab068ab8d` | Six clauses qui ne pouvaient pas echouer, et trois bancs qui se taisaient sur leur propre saut |
| `fad5626a2` | Le balayage mesure l ecriture sans garde, et la matrice lui demande au lieu de refaire son travail |
| `c54eca81b` | Le verrou du mois se lit dans la fonction d appui, et une surveillance qui tombe ne peut plus se taire |
| `c052fffa3` | Les trois cellules de l arbre d integration : le code avait bouge, et quatre fenetres de l instrument comptaient les commentaires |
| `01c311c7c` | Mon rapport disait faux sur un point, et je le corrige au lieu de l effacer |
| `e4de1bf23` | Le corpus d une porte ne depend plus du rang auquel son fichier declare ses aides |
| `d7f5c6fd9` | Le tableau des commits du rapport nomme les trois derniers |
| `4a6823d39` | Mon epinglage citait un numero de ligne, le defaut meme que j avais diagnostique |
| `70acda652` | La garde que mon correctif retrouve est declaree avant la fusion, mesuree sur l arbre fusionne |
| `c95187d81` | Je retire une ligne que j avais mesuree sur un arbre qui n existe plus, et je nomme les trois autres |
| `73ba6cd22` | Le rapport porte la mesure sur la vraie tete, et un titre qui s etait dedouble |
| `b4d5a3747` | Mon plancher etait juste par coincidence : deux populations differentes donnaient le meme nombre |
| `2639e06be` | Mon 4042 n etait pas faux : la population bouge avec l arbre, et mon rapport enregistrait une faute qui n a pas eu lieu |
| `51bf918e3` | Les deux bancs epinglaient le NOM DU FICHIER de la derniere definition : ils nomment maintenant ce qu elle garde |
| `6a282ff59` | La verification de `state:lohnkosten` entre dans le rapport que le propriétaire lit avant de jouer les migrations |
| `cb9ef74a6` | Un correctif d idempotence pose, puis **retire** : voir les deux lignes suivantes |
| `199e01bc5` | Je retire mon correctif : deux bancs qui FONT TOURNER la porte mesurent le contraire de mon critere |
| `1eb4bb1a5` | Un empilement ecrit `[...(x || [])]` n est plus invisible : deux portes cessent de se declarer remplacantes |
| `1dc9b3fef` | Un registre ABSENT se lisait « aucune regression » : la comparaison devient audible |
| `9c9410b6b` | Le recensement que personne n avait fait : 171 verts que le banc contredit |
| `ab10cd6ce` | Une garde d existence devant une suppression DURE est bien une garde de second clic : huit cellules, pas six |
| `957749152` | La date ne datait rien : les 171 se partagent par le TEXTE, et un constat du rejeu se ferme |
| `13db180d3` | Un vert de droit ne se fonde plus sur une garde dont la porte est exclue : cinq faux verts |

```
git push -u origin bugs947/l15-gardes-droits
```

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
