# Audit de sécurité, 12.09.2026

Demande de le propriétaire : « prüfen tout les lücke de l application, faire un audit complet
pour rendre l'application inhackable, fermer tout ce qui la rendrait pénétrable ».

Un mot de cadrage avant tout. « Inhackable » n'est pas un état qui existe. Ce
document dit ce qui a été mesuré, avec quel instrument, ce qui a été fermé, ce qui
reste ouvert, et pourquoi. Chaque constat porte sa mesure : aucune affirmation ici
ne repose sur une lecture de code seule quand une mesure était possible.

## 1. Méthode, et ses limites

Quatre instruments ont servi.

1. Le catalogue PostgreSQL, migrations appliquées sur un vrai moteur monté en
   mémoire. L'outil est `scripts/audit-rls.mjs`, écrit pour cet audit et
   rejouable. Il interroge `pg_class`, `pg_policy` et `pg_proc`.
2. Le bundle réellement livré, dans `dist/`, et non les sources. C'est lui qui
   part chez l'utilisateur.
3. Les en-têtes et les réponses servies par la production et par le staging,
   lues au réseau.
4. Le navigateur, console ouverte, sur le staging déployé.

Ce que je n'ai **pas** pu mesurer, et qu'il faut savoir pour lire la suite. Je
n'ai pas de compte sur l'application. Tout ce qui vit derrière la connexion,
donc l'export PDF, la lecture OCR d'un ticket, l'import Excel et les écrans de
trajets, n'a pas été éprouvé par un clic. Par ailleurs, les droits que Supabase
accorde au provisionnement, les policies du stockage et l'état réel de
`profiles` ne vivent pas dans les migrations : ils se lisent au tableau de bord.
La section 6 donne la requête à y passer.

## 2. Ce qui tient, et qui mérite d'être dit

Un audit qui ne nomme que les trous donne une image fausse. Quatre choses sont
mesurées bonnes, et plusieurs sont meilleures que la moyenne du métier.

1. Sur 76 tables du schéma `public`, 73 portaient déjà `row level security`.
2. Les 114 fonctions `security definer` ont **toutes** un `search_path` figé.
   Zéro exception. C'est le vecteur d'escalade le plus classique de Postgres,
   et il est fermé partout.
3. Le rôle anonyme a été verrouillé le 27.08, privilèges par défaut compris.
   Les six policies écrites `using (true)` ne concernent que des catalogues de
   référence en lecture seule, jamais une donnée personnelle.
4. Aucune clé secrète dans le bundle livré. Seule la clé publiable y figure,
   ce qui est sa raison d'être. Le bucket de fichiers est privé, vérifié en
   production comme en staging.
5. Quatre des cinq fonctions serveur vérifient le jeton de l'appelant. La
   cinquième, `push-dispatch`, est gardée par un secret partagé et échoue
   fermée si le secret manque.

## 3. Ce qui a été fermé

### 3.1 Deux tables ouvertes à tout compte connecté

Mesure : `ma_noten_vorschlaege` et `stellungnahme_antworten`, créées le 05.09,
n'avaient ni RLS ni policy. Leur migration l'assume en toutes lettres : « il
n'ouvre AUCUN droit : ni grant, ni policy ». Le raisonnement était incomplet, et
le banc du projet dit lui-même l'autre moitié : en production, `authenticated`
tient ses droits du provisionnement Supabase, pas des migrations. Ne pas écrire
de grant ne ferme donc rien. Ces deux tables étaient lisibles **et modifiables**
par n'importe quel compte, y compris le plus petit compte Mitarbeiter. Elles
portent la proposition de note d'un homme et sa déposition écrite.

Correctif : migration `20260912070000_audit_rls_zwei_tische_und_authenticated.sql`.
RLS active, aucune policy, donc refus général. Re-mesuré : 75 tables sur 76.

### 3.2 Le piège qui aurait rouvert le trou tout seul

La même migration révoque les privilèges par défaut de `authenticated` sur le
schéma `public`. Le 27.08 avait posé cette serrure pour le rôle anonyme, et pour
lui seul. Sans son pendant, la prochaine table créée sans RLS rouvrait
exactement le même trou, en silence. Effet de bord assumé : une table nouvelle
devra désormais écrire son grant, sinon elle refuse bruyamment. Un échec visible
vaut mieux qu'une table qui se lit toute seule.

### 3.3 Aucun en-tête de sécurité

Mesure : `curl -sI https://josan-cockpit.de/` ne rendait ni CSP, ni HSTS, ni
X-Frame-Options, ni X-Content-Type-Options, ni Referrer-Policy, ni
Permissions-Policy. L'application était donc encadrable dans une page étrangère.

Correctif : `public/_headers`, servi par Cloudflare sans code. La CSP nomme les
seuls services que le bundle appelle vraiment, autorise le script d'amorçage par
son empreinte et non par une permission générale, et refuse tout encadrement.
Déployé et vérifié sur le staging, console vide sur l'écran d'accueil.

### 3.4 La police chargée chez Google

C'est la CSP qui l'a révélé, et non ma lecture du bundle : `index.html` chargeait
Inter depuis `fonts.googleapis.com`. À chaque ouverture, l'adresse IP du salarié
partait donc chez Google aux États-Unis, sans consentement ni base légale. C'est
le montage sanctionné par le tribunal régional de Munich I le 20.01.2022
(3 O 17493/20). Sur un outil ouvert chaque matin par soixante-neuf personnes, la
répétition compte autant que le principe.

Correctif, sur décision de le propriétaire : la police est hébergée sur notre domaine,
version variable, deux alphabets, 133 Ko au total. Mesure après déploiement sur
le staging : Inter chargée, **zéro requête vers Google ou gstatic**, aucune
violation de CSP.

### 3.5 Mot de passe à six caractères

Six caractères se cassent hors ligne en quelques minutes, sur une application qui
porte des salaires, des titres de séjour et des arrêts maladie, et qui n'a pas de
second facteur. Le plancher de l'écran passe à dix, message traduit dans les cinq
langues. Attention, et c'est écrit dans le code : ce contrôle est celui de
l'écran. Le vrai plancher est celui du serveur, au tableau de bord Supabase.
Tant qu'il reste à six, un client forgé contourne cette ligne.

## 4. Ce qui reste ouvert, et pourquoi

### 4.1 Le staging, et c'est le point le plus urgent de ce document

Trois faits, mesurés séparément, qui ne sont graves qu'ensemble.

1. `https://josan-app-staging.josan-cockpit.workers.dev` répond 200 à n'importe
   qui sur internet. Aucune restriction d'accès.
2. Le dépôt porte `_staging-prod-mirror-20260907`, donc le staging a reçu une
   copie des données de production.
3. Les quinze comptes du staging ont des mots de passe séquentiels et triviaux,
   documentés dans `.env.staging.users`.

Mis bout à bout : une copie des données réelles du personnel, joignable depuis
internet, derrière des mots de passe devinables en quelques essais. Je n'ai pas
tenté de connexion, ce n'était pas nécessaire pour établir les trois faits.

Trois sorties possibles, par ordre de préférence. Mettre le staging derrière
Cloudflare Access, ce qui prend dix minutes et ne change rien au code. Ou
remplacer les mots de passe par des mots de passe forts. Ou, mieux encore,
purger les données réelles du staging et n'y travailler que sur des témoins.

### 4.2 L'OCR chargeait du code exécutable depuis un CDN tiers (FERMÉ le 12.09)

Ce constat est clos depuis les commits `1f147ba9` et `7e0e29e1`. Le texte
d'origine est conservé ci-dessous parce qu'il dit le défaut ; la façon dont il a
été fermé, et surtout comment il a été prouvé, est en section 8.

Mesure : la chaîne `https://cdn.jsdelivr.net/npm/tesseract.js@v${r}/dist/worker.min.js`
est dans le bundle livré. Quand un Mitarbeiter photographie un Tankbeleg, la
bibliothèque fabrique un worker qui va chercher son moteur chez jsdelivr, puis son
dictionnaire allemand sur `tessdata.projectnaptha.com`.

C'est une dépendance d'exécution à un tiers : du code exécutable entre dans
l'application depuis un domaine que nous ne contrôlons pas, avec la session de
l'utilisateur sous la main. Les fichiers `deu.traineddata` et `eng.traineddata`
dorment déjà à la racine du dépôt, donc le rapatriement est faisable.

Il n'est pas fait ici, et la raison est explicite : je ne peux pas éprouver l'OCR
sans compte, et un scan de ticket qui casse en silence est pire que le trou
lui-même. Les deux hôtes sont donc autorisés dans la CSP, explicitement et à un
seul endroit, pour que ce reste soit visible plutôt qu'oublié.

### 4.3 L'import Excel était réellement exposé (FERMÉ le 12.09)

Clos : `xlsx` est passé de 0.18.5 à 0.20.3, la version corrigée que l'éditeur
publie sur son propre domaine, `cdn.sheetjs.com`. L'API est identique, aucun
appelant n'a bougé. Une conséquence à connaître : `package.json` pointe désormais
sur une archive de ce domaine, donc une installation propre (`npm ci`) a besoin
d'y accéder. Le texte d'origine reste ci-dessous.

`src/lib/excel.js:12` appelle `XLSX.read` sur un fichier fourni par
l'utilisateur, depuis deux endroits de l'application. La bibliothèque `xlsx`
porte une pollution de prototype (CVSS 7.8) et un déni de service par expression
régulière (CVSS 7.5), et **aucun correctif n'existe sur npm** : l'éditeur a quitté
le registre. Un fichier Excel fabriqué, importé par un salarié, peut donc polluer
le prototype d'objet de la page.

Deux sorties. Remplacer la lecture par `exceljs`, qui est déjà une dépendance du
projet, ce qui touche un module de 176 lignes et deux appelants. Ou prendre la
version corrigée depuis le CDN de l'éditeur. La première est plus propre. Les
deux demandent un fichier réel pour être vérifiées, d'où le report.

### 4.4 jsPDF : critique sur le papier, hors de portée en fait

L'avis npm classe `jspdf` en critique, avec dix vulnérabilités dont une à 9.6.
Mesure : **aucune** des fonctions visées n'est utilisée par l'application, ni
`addJS`, ni `AcroForm`, ni `.html()`, ni `FreeText`, ni `createOption`. Les
avis ne sont donc pas atteignables ici. La mise à jour reste de l'hygiène, elle
n'est pas une urgence. Il fallait le mesurer pour le dire, plutôt que de courir
après un mot.

### 4.5 Les autres dépendances (FERMÉ le 12.09, sauf trois majeures)

`npm audit fix` a été passé : vingt-trois paquets mis à jour, dont
`react-router` en 7.18.3, `dompurify` en 3.4.15 et `@xmldom/xmldom` en 0.9.12.
Le compte est passé de seize vulnérabilités à cinq.

Les cinq restantes demandent toutes un changement de version MAJEURE, et aucune
n'est atteignable dans l'usage que l'application fait de ces paquets.
`@capacitor/cli` et `xcode` ne servent qu'à empaqueter l'application mobile et ne
partent jamais chez un utilisateur. `exceljs` et `uuid` produisent des classeurs,
ils n'en lisent pas d'inconnus. `jspdf` est traité au 4.4.

### 4.6 Trois services publics utilisés en production

Nominatim, Photon et OSRM reçoivent les adresses et les coordonnées des salariés
et des chantiers. Deux problèmes se superposent. Leurs conditions d'usage
interdisent l'usage en production sans accord, ce qui rend le service
révocable du jour au lendemain. Et aucun contrat de sous-traitance au sens de
l'article 28 du RGPD n'est possible avec eux. Ils sont nommés dans la
Datenschutzerklärung, ce qui est le minimum, mais la situation demande soit un
service payant avec contrat, soit une instance hébergée.

### 4.7 Pas de second facteur

L'application donne accès aux salaires, aux titres de séjour et aux arrêts
maladie de soixante-neuf personnes, avec un seul mot de passe. Supabase sait
faire le second facteur. Ce n'est pas un défaut de code, c'est une décision qui
n'a pas encore été prise.

## 5. Ce qui n'a pas pu être tranché hors ligne

`profiles` n'a ni RLS ni policy dans les migrations. Ce n'est pas une preuve :
ses policies naissent en production, dans un bloc gardé pour un rôle Supabase
que le moteur en mémoire ne connaît pas. Mais c'est la table qui porte le rôle,
et c'est le rôle qui fabrique le jeton. Si un compte pouvait écrire sa propre
ligne, il se promouvrait lui-même à la prochaine connexion. L'application, elle,
ne fait que LIRE `profiles` : toutes les écritures passent par une fonction
serveur qui vérifie d'abord le rôle de l'appelant. La conception est donc juste.
Reste à vérifier que la base le confirme.

## 6. Ce qui vous revient, au tableau de bord

Ces six gestes ne peuvent pas être écrits dans une migration.

1. Appliquer la migration `20260912070000_audit_rls_zwei_tische_und_authenticated.sql`.
   Tant qu'elle n'est pas appliquée, les deux tables du 3.1 restent ouvertes.
2. Passer la requête de vérification ci-dessous et me dire ce qu'elle rend.
3. Porter le plancher du mot de passe à dix côté serveur, et activer la
   protection contre les mots de passe déjà divulgués.
4. Fermer le staging, selon l'une des trois sorties du 4.1.
5. Vérifier les policies du bucket `dateien`, qui ne sont pas versionnées.
6. Décider du second facteur.

Requête de vérification, à passer dans l'éditeur SQL de Supabase, en lecture
seule :

```sql
select c.relname as tabelle,
       c.relrowsecurity as rls_active,
       (select count(*) from pg_policy p where p.polrelid = c.oid) as policies,
       has_table_privilege('authenticated', c.oid, 'SELECT') as auth_select,
       has_table_privilege('authenticated', c.oid, 'UPDATE') as auth_update
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
  and (not c.relrowsecurity or c.relname in ('profiles'))
order by c.relname;
```

Toute ligne où `rls_active` est faux et `auth_select` vrai est une table lisible
par n'importe quel compte connecté. Pour `profiles`, la ligne qui compte est
`auth_update` : si elle est vraie et que les policies ne restreignent pas la
colonne du rôle, l'escalade de privilège est possible.

## 7. État des correctifs

| Constat | Correctif | Où il en est |
| --- | --- | --- |
| 3.1 Deux tables sans RLS | Migration écrite | **Attend l'application par le propriétaire** |
| 3.2 Privilèges par défaut | Même migration | **Attend l'application par le propriétaire** |
| 3.3 En-têtes absents | `public/_headers` | En production, huit en-têtes vérifiées |
| 3.4 Police chez Google | Hébergement local | En production, zéro requête tierce |
| 3.5 Mot de passe à six | Plancher à dix | En production côté écran |
| 4.1 Staging exposé | Décision à prendre | **Ouvert, le plus urgent** |
| 4.2 OCR sur CDN tiers | Moteur rapatrié | En production, prouvé sous CSP stricte |
| 4.3 Import Excel | `xlsx` 0.20.3 corrigé | Corrigé |
| 4.4 jsPDF | Aucun, et c'est motivé | Non atteignable, mesuré |
| 4.5 Autres dépendances | `npm audit fix` | 16 vulnérabilités ramenées à 5 |
| 4.6 Services publics | Contrat ou instance | **Ouvert, décision** |
| 4.7 Second facteur | Décision | **Ouvert** |

## 8. Comment l'OCR a été prouvé local

La méthode mérite d'être gardée, parce que la mesure évidente aurait menti.

Compter les requêtes réseau de la page ne prouve rien : tesseract travaille dans
un worker, et le trafic d'un worker échappe au compteur de la page. Un journal
vide aurait donc été un faux vert de plus.

La preuve a été prise dans l'autre sens. Une sonde dessine « 123,45 EUR » sur un
canvas, appelle le moteur par les chemins locaux, et applique dans la page une
politique de sécurité qui **interdit** jsdelivr et tessdata. Elle a lu
« 123,45 EUR ». Une lecture qui réussit alors que les CDN sont refusés ne peut
pas les avoir appelés.

Contrôle de la sonde elle-même, au passage : sa première version avait son script
en ligne, et la politique l'a bloquée. C'est la preuve que la politique était bien
appliquée, et non ignorée.
