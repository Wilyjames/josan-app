# L'instrument des 80 contrôles — mode d'emploi pour S1, S2, S4, S5

Écrit par **S3**, la ligne des droits, parce que l'arbitrage du 21.10 (~13 h)
le lui demande : « les quatre autres lignes jouent leurs contrôles **avec son
Soll et son instrument**, chacune sous ses propres comptes ».

- **Le Soll** — ce que chaque profil doit pouvoir et ne pas pouvoir, avec
  `fichier:ligne` : `RUN/DROITS-ATTENDUS.md` (§ 3 pour les seize profils, § 6
  pour ce qui a déjà été relu sur le staging).
- **L'instrument** : `RUN/scripts/s3/mesure-droits.mjs`.
- **La consolidation** : `RUN/ist/profils-80.json`, tenue par S3. Elle ramasse
  automatiquement ce que vous poussez — vous n'avez rien à y écrire.

## En une ligne

```
node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/s3/mesure-droits.mjs <role> --ligne <Sx>
```

Exemples : `… lohn --ligne S2`, `… fuhrpark --ligne S4`,
`… unterkunft --ligne S5`, `… verwaltung --ligne S1`.

Le relevé part dans `RUN/evidence/<Sx>-profils/<role>.json`, écrit **au fil de
la mesure** : une session coupée ne perd pas ce qu'elle a déjà vu. Il ne porte
`etat_du_releve: "COMPLET"` qu'à la fin — et **tant qu'il ne le porte pas,
aucun verdict n'en est tiré**, ni PASS ni écart.

Deux options utiles :

- `--plan-seulement` : affiche ce que la mesure VA jouer (écrans propres,
  adresses interdites) et sort, sans ouvrir de navigateur. À lancer d'abord.
- `--sortie <fichier>` : pour écrire ailleurs que le chemin par défaut.

## Ce que `--ligne` est, et ce qu'il n'est pas

`--ligne` est une **déclaration**, pas une permission : l'outil ne peut pas
savoir dans quelle session il tourne. Il s'en sert pour **refuser** un compte
qui n'est pas celui de la ligne déclarée, et il nomme alors la ligne qui le
tient. Son défaut est `S3`, de sorte qu'une invocation nue depuis la session
de S3 ne peut toucher que ses trois comptes.

**La règle des comptes reste la vôtre** : ne déclarez jamais une ligne qui
n'est pas la vôtre, même pour « juste voir ». Le refresh token Supabase tourne
à chaque chargement, et deux sessions sur un même compte se déconnectent
mutuellement.

`mitarbeiter` est refusé par l'outil : ce n'est pas un profil de Disposition,
il n'a pas de compte `p-rolle-*`, et ses cinq contrôles se jouent dans le
monde Mitarbeiter sous `p-sim5-m01..m05` (S1).

## Ce que la mesure fait, dans l'ordre

1. **Arrivée** — la maison se pose, le menu réellement servi est relevé et
   comparé à `DISPO_ALLOW[<role>]` (`src/lib/roles.js:198`). Une vue en trop
   ou en moins est un écart.
2. **Vos écrans** — chacun est ouvert, et l'on relève ce que le réseau a lu
   pour lui, **clé par clé, avec le nombre de lignes rendues**. C'est le
   nombre de lignes, pas le statut HTTP, qui sépare un refus d'une lecture :
   la RLS d'`app_state` rend `200` + zéro ligne à qui n'a pas le droit.
3. **Les adresses interdites** — chaque vue sensible absente de votre menu est
   demandée **par son URL**, jamais par un clic : un clic n'éprouve que
   l'affichage. L'app doit RABATTRE sur l'écran courant et le dire.
   Pour chaque tentative, on note aussi toute écriture réseau : « refusé » ne
   vaut que « refusé **sans mutation** ».

Les listes des étapes 2 et 3 sont **calculées** depuis `DISPO_ALLOW`, pas
recopiées : écrans de métier (hors socle commun aux quinze), au plus trois par
famille d'écrans, douze au maximum ; adresses sensibles absentes du menu,
vingt-quatre au maximum, les plus graves d'abord. `--plan-seulement` vous
montre le résultat pour votre profil.

## Trois pièges déjà payés — ne les repayez pas

1. **« Wird geladen » n'est pas un écran, et une barre d'adresse n'en est pas
   un non plus.** Deux adresses interdites ont paru « servies » parce que le
   `location.pathname` était resté : l'app n'avait pas fini de démarrer. Le
   verdict `INDECIS_MAISON_NON_POSEE` existe pour ça, et l'outil attend
   jusqu'à trois fois vingt secondes de plus avant de conclure. Si vous voyez
   ce verdict, rejouez l'adresse avec `scripts/s3/ecran-interdit.mjs <compte>
   <chemin> --ligne <Sx> --secondes 50` avant d'écrire quoi que ce soit.
2. **La trace d'un refus n'est pas une mutation.** `go()` écrit
   `zugriff_verweigert` au Verlauf à chaque navigation refusée (S83,
   04.09.2026). Les clés `state:eventlog*`, plus `state:sentinelle`,
   `state:notifv2`, `state:dokumente` et les RPC `glocke_*` /
   `plan_woche_lesen` sont le ménage de l'app : l'outil les écarte déjà.
   Tout ce qui n'est PAS dans cette liste est à nommer.
3. **La porte conclut trop tôt.** `scripts/sim5/porte.mjs#connecter` tient le
   premier écran lu pour définitif. Mesuré : `p-rolle-projektmanager` refusé
   deux fois sur deux à 12,4 s (`anmeldeformular`) alors que
   `POST /auth/v1/token` rendait 200 ; `p-rolle-einsatzleiter` refusé à 22-26 s
   (`kein_netz`) et ouvert à 56,8 s. `scripts/s3/porte-s3.mjs` redemande au
   juge patient (`sitzungAmSchirm`, 75 s) sur ces deux états et réessaie une
   fois. **Un vrai refus reste un refus** : le formulaire tient alors vraiment.

## Les preuves

Elles partent masquées : le staging porte 120 fiches réelles, et un
`innerText` d'écran en sort des noms. `scripts/s3/masquer.mjs` remplace toute
suite de mots en Capitale sauf les cinq du jeu, **à l'écriture** de chaque
fichier (consigne § 7). Le masque est volontairement large — il masque aussi
des groupes nominaux allemands, ce qui coûte un peu de lisibilité et ne coûte
aucun nom.

Ne mettez jamais dans une preuve : un en-tête, un jeton, le mot de passe de
campagne (sa longueur seule, à la rigueur).

## Ce que S3 attend de vous, et rien de plus

Poussez `RUN/ist/profile-<role>.json` sur **votre** branche, au format de ceux
de S3 (`ist/profile-kraftstoff.json` sert de modèle : deux colonnes `ecarts`
et `blancs`, et les cinq `employee_checks` du contrat avec leur `expected`
repris mot pour mot). S3 les ramasse dans `ist/profils-80.json` au prochain
passage de son générateur.

Si un contrôle ne peut pas se jouer, **nommez la cause exacte** et laissez-le
en `BLOCKED_ENV` : un blanc qu'on laisse derrière soi se lit plus tard comme
un vert.

---

## Le second instrument : la couche 4, table par table (`table-lecture.mjs`)

Ajouté le 21.10 au soir, après que les 57 adresses interdites se sont toutes
fait rabattre. Un écran peut refuser parfaitement **pendant que la table reste
ouverte au réseau** : l'observation passive ne montre que les tables que les
écrans du profil lisent **déjà**, jamais ce qui arriverait s'il demandait
celle d'un autre métier. C'est la moitié « **ni fuite** » de X02, et elle ne
dépend pas du monde — elle est jouable tout de suite.

```
node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/s3/table-lecture.mjs <p-rolle-xxx> --ligne <Sx>
node … /table-lecture.mjs <p-rolle-xxx> --plan-seulement     (ce qui sera demandé, sans navigateur)
node … /table-lecture.mjs --juger --ligne <Sx>               (l'arbitrage, sans navigateur)
```

Trente-six sondes sur trente-quatre tables dédiées, **en lecture seule** : un
`HEAD … Prefer: count=exact` (aucune ligne ne revient, seulement le compte que
la RLS laisse voir à ce profil) puis un `GET …?select=*&limit=1` (pour séparer
« zéro visible » d'un échec et lire le code de PostgREST). **Aucun INSERT,
aucun PATCH, aucun DELETE** : un `INSERT` que la garde manquerait laisserait
une ligne de rebut dans le monde que S1 va bâtir. La sonde d'écriture est
**décrite** en fin de `DROITS-ATTENDUS.md § 6.7` et attend le feu vert de la
coordination.

Le relevé part dans `RUN/evidence/<Sx>-fuite/<role>.json`, écrit au fil de la
mesure, et ne porte `etat_du_releve: "COMPLET"` qu'à la fin ; `--juger` ignore
tout relevé qui ne le porte pas. **Le jeton ne sort pas de la page** : les
en-têtes authentifiés sont capturés et réemployés **dans** la page, seuls
`{ statut, compte, nombre de lignes }` reviennent (consigne § 7).

### Le Soll n'est pas recopié, il est CALCULÉ

L'outil lit `role_permissions` **sur le staging** — la table que tout compte
peut lire, par ouverture délibérée et commentée
(`20260717000005_rls.sql:269-273`) — et en déduit ce que ce profil doit
pouvoir lire. Il confronte ensuite cette matrice vivante à celle des
migrations et **nomme toute divergence** (`matrice_des_droits.en_trop_sur_le_staging`,
`…manquantes_sur_le_staging`). Mesuré le 21.10 sur les trois profils de S3 :
**identiques**, retrait du 09.10 compris.

### Ce que l'outil répond, et ce qu'il refuse de répondre

| verdict | ce qu'il veut dire |
|---|---|
| `LU` | le profil lit des lignes, et le Soll le veut |
| `REFUS_DUR` / `MUET_CONFORME` | `401` / `403` / `42501` — aucun `GRANT` : **personne** n'atteint la table, ce n'est pas un refus de droit mais une **source non lue** |
| `FUITE` | le profil lit des lignes que le Soll lui refuse — **l'écart** |
| `REFUS_INATTENDU` | le profil se voit refuser ce que le Soll lui accorde — l'écart dans l'autre sens |
| `REFUS_OU_TABLE_VIDE` | `200` + zéro ligne : **la réponse ne tranche pas**, et l'outil ne tranche pas non plus |
| `TABLE_VIDE_SUR_CE_MONDE` | un profil **autorisé** n'y voit rien : la table est vide |
| `SA_LIGNE_SEULEMENT` | une seule ligne, et c'est la sienne (vérifié en page : `id` = `sub` du jeton) |

**Le piège du zéro, une couche plus bas.** `200` + zéro ligne veut dire deux
choses que rien ne distingue dans la réponse : « la RLS t'a tout masqué » et
« la table est vide ». On en sort par **comparaison** — la même table lue par
un profil qui, lui, porte la permission. C'est tout le travail de `--juger`,
et c'est pourquoi **vos relevés valent pour les miens** : chaque table qu'un
de vos profils lit avec des lignes transforme un de mes zéros ambigus en
**refus démontré**.

### Ce que S3 vous demande ici, précisément

Huit tables restent en blanc faute de témoin : aucun des trois comptes de S3
ne porte la permission qu'exige leur policy. **Trois comptes les ferment :**

| compte | ligne | ce qu'il débloque |
|---|---|---|
| `p-rolle-lohn` | S2 | `lohn_stundensaetze`, `lohn_funktionszusaetze` (`lohnsatz.select`), `lohn_abrechnungen`, `lohn_konfig`, `lohn_exporte` (`lohn.select`) |
| `p-rolle-qm` | S2 | les mêmes, en lecture seule (`20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql`) |
| `p-rolle-verwaltung` | S1 | `personalakte_dokumente`, `medizinisch_zugriffe` (`personal.select`) |

`lohn_stundensaetze` est **la frontière Q15 elle-même** : c'est le refus qui
compte le plus de tous. Une commande, deux minutes, et il est démontré au lieu
d'être supposé.

### Deux pièges déjà payés ici aussi — ne les repayez pas

**Une sonde qui demande `select=*` mesure la colonne la mieux gardée, pas la
table.** PostgreSQL répond à un refus de COLONNE par un message qui nomme la
TABLE : `permission denied for table X` peut vouloir dire « cette table t'est
fermée » ou « une des colonnes que tu as demandées t'est fermée ». Sur ce
monde, deux colonnes sont révoquées à `authenticated` —
`mitarbeiter.zuverlaessigkeit` et `sicherungen.inhalt` — et il a suffi de
cela pour que `mitarbeiter` paraisse close alors qu'elle rend **193 lignes**
sur ses colonnes accordées. Chaque sonde porte donc ses `colonnes`, et une
table dont une colonne est révoquée est sondée **deux fois**, sous deux
étiquettes. Si vous ajoutez une table : vérifiez son `grant` avant de
conclure quoi que ce soit d'un `42501`.



**Le nom du rôle côté base n'est pas celui du profil côté app.** `master` est
`administrator`, `chefin` `geschaeftsfuehrung`, `material`
`materialwirtschaft`, `lnb` `ln_manager`, `qm` `qualitaetsmanagement` — cinq
des seize. Interroger `role_permissions` avec le nom de l'app rend **zéro**
pour ces cinq-là, donc un Soll « ce profil n'a aucun droit », donc **vingt
fausses fuites par compte de Direction**. L'outil lit la correspondance dans
la migration qui l'écrit (`rolle_aus_drole`) et refuse de deviner si elle rend
moins de quinze entrées. Si vous écrivez un outil à côté : ne recopiez pas
cette table, lisez-la.
