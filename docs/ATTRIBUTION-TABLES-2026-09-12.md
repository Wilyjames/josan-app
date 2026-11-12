# Attribution des tables, reprise à zéro (12.09.2026)

> Ordre de le propriétaire : « il faut que chaque prossessus a sa propre table », « il ne
> doit plus avoir de probleme de collision », « refait l attribution de tout les
> chemin..il ya eu bcp d update entre temp », « recommence l attribution des
> tables a zero..sans rien oublier », puis « reverifie profondement ton
> attribution si tu n a pa oublier quelque chose ». Wortlaut n°211.
>
> Cette attribution est CALCULÉE sur le code du 12.09.2026, puis confrontée à ce
> que la base de production contient réellement.

## 0. Ce que la première version de ce document avait oublié

Il faut le dire avant tout le reste, parce que le propriétaire a eu raison de faire
revérifier. Ma première passe ne cherchait qu'une seule famille de clefs, celle
qui commence par `state:`. Or le magasin en porte SEPT. Les semaines du plan,
les conversations, les fichiers, les photos, les réglages et le miroir de
démonstration n'y figuraient pas. Le plan, qui est le cœur du métier, était
absent d'un document censé n'oublier personne.

La cause est la même que celle des fautes de sonde de la journée : j'ai cherché
ce que je savais déjà, au lieu de demander au code ce qu'il contient. La
recherche porte désormais sur toute clef de la forme `préfixe:suite`, sur les
clefs CONSTRUITES à la volée (`chat:konv:${id}`), et sur les constantes passées
au magasin dont la valeur est résolue une par une.

## 1. Comment cette liste est établie

Quatre sources croisées, parce qu'aucune seule n'est complète.

1. L'inventaire que la maison tient elle-même, `src/lib/backup.js`, qui énumère
   les clefs à sauvegarder. C'est la liste qu'un retour en arrière emporte.
2. Toutes les constantes déclarées, de la forme `export const X_KEY = "…:…"`,
   fonctions fabricantes de clefs comprises.
3. Toutes les clefs écrites en clair dans un fichier de l'application, quelle
   que soit leur famille, y compris celles qui n'ont aucune constante.
4. Ce que la base de production contient vraiment, lu en lecture seule.

## 2. Les sept familles du magasin, et ce qu'elles pèsent

Ce qui atteint réellement le magasin, mesuré sur le code puis compté dans la
base de production.

| Famille | Forme de la clef | Une ligne contient | Lignes en production |
|---|---|---|---|
| `state:` | une clef par domaine | TOUT un domaine | 12 |
| `plan:` | `plan:week:<semaine>` et `plan:index` | une semaine entière | 18 |
| `app:` | `app:ui`, `app:stammdaten`, `app:demoglobal` | les réglages, les données de base | 2 |
| `backup:` | une par sauvegarde nommée | une sauvegarde entière | 1 |
| `chat:` | `chat:konv:<conversation>` | une conversation | 0 |
| `file:` | `file:<identifiant>` | un fichier | 0 |
| `foto:` | `foto:<identifiant>` | une photo | 0 |

Ce tableau change le diagnostic, et c'est pourquoi la revérification valait la
peine. Quatre familles sont DÉJÀ granulaires : une conversation, un fichier,
une photo et une sauvegarde ont chacun leur ligne. Elles ne produisent pas de
collision entre gestes sans rapport.

Deux familles la produisent, et ce sont elles que l'ordre vise.

`state:` d'abord : quatre-vingt-dix clefs possibles, une par domaine, et une
ligne contient tout le domaine. Tout le carburant, tout le matériel, tout le
Fuhrpark tiennent chacun dans une seule valeur. Une demande de carburant et le
justificatif d'un autre homme se disputent donc la même ligne.

`plan:` ensuite, et c'est le point le plus chaud de la maison : une ligne par
SEMAINE. Or c'est précisément là que plusieurs personnes travaillent en même
temps, sur le même Wochenplan. Dix-huit semaines vivent en production.

## 3. Ce que la forme actuelle provoque

Toutes ces familles vivent dans UNE table, `app_state`, où une clef est une LIGNE. Chaque
écriture compare la version de la ligne avant d'écrire. Deux personnes qui
touchent le même domaine se heurtent donc, même si leurs gestes n'ont aucun
rapport : une demande de carburant et le justificatif d'un autre homme sont
dans la même ligne, parce que tout le carburant tient dans une seule valeur.
C'est exactement la collision que l'ordre veut supprimer, et elle est dans la
forme, pas dans un accident.

Cinq processus savent déjà vivre en tables, derrière le drapeau `v2:read_from` :
le Fuhrpark, le Kraftstoff, la Verwaltung, les Notifications et la Planung.
Soixante-cinq tables existent déjà dans les migrations. Le chemin est ouvert.

## 4. Les vingt clefs sans propriétaire

Vingt clefs sont écrites en clair, sans constante, et dix-huit appartiennent au
monolithe `App.jsx` : la clôture, la présence, le tableau d'affichage et son
accusé de lecture, les messages de la Disposition, les profils, les finances,
la semaine de carburant, les avis, les heures réelles, la paie et sa clôture,
les messages, le registre des factures, le showroom, les disponibilités, les
quittances de vêtements et le WhatsApp. Deux autres vivent dans les
bibliothèques. Ce sont elles qu'un déplacement oublie en premier, et elles
doivent recevoir une constante avant toute migration.

## 5. L'attribution des clefs `state:`, processus par processus

Les processus déjà en tables figurent en tête, puis ceux qui vivent encore dans
une ligne partagée. La colonne « Table proposée » est un nom, pas un schéma :
le schéma se décide domaine par domaine, avec la règle du chapitre 5.

| Processus | Clef d'aujourd'hui | Mode | Table proposée | Existe déjà |
|---|---|---|---|---|
| lib | `state:admin_reset_audit` | tables | `admin_reset_audit` | non |
|  | `state:baustelle_delete_audit` | tables | `baustelle_delete_audit` | non |
|  | `state:chatindex` | tables | `chatindex` | non |
|  | `state:eventlog` | tables | `eventlog` | non |
|  | `state:eventlog_archiv` | tables | `eventlog_archiv` | non |
|  | `state:fileindex` | tables | `fileindex` | non |
|  | `state:kaskade_journal` | tables | `kaskade_journal` | non |
|  | `state:lohnsaetze` | tables | `lohnsaetze` | non |
|  | `state:nachweis` | tables | `nachweis` | non |
|  | `state:sentinelle` | tables | `sentinelle` | non |
| verwaltung | `state:antraege` | tables | `antraege` | non |
|  | `state:personalakte` | tables | `personalakte` | non |
|  | `state:qualis` | tables | `qualis` | non |
|  | `state:verwaltung` | tables | `verwaltung` | non |
| notifications | `state:notifstatus` | tables | `notifstatus` | non |
|  | `state:notifv2` | tables | `notifv2` | non |
| kraftstoff | `state:fuelreq` | tables | `fuelreq` | non |
| fuhrpark | `state:fuhrpark` | tables | `fuhrpark` | non |
| App.jsx (monolithe) | `state:abschluss` | ligne partagée | `abschluss` | non |
|  | `state:anwesen` | ligne partagée | `anwesen` | non |
|  | `state:brett` | ligne partagée | `brett` | non |
|  | `state:brettack` | ligne partagée | `brettack` | non |
|  | `state:dispomsgs` | ligne partagée | `dispomsgs` | non |
|  | `state:dispoprofiles` | ligne partagée | `dispoprofiles` | non |
|  | `state:finanzen` | ligne partagée | `finanzen` | non |
|  | `state:fuelwk` | ligne partagée | `fuelwk` | non |
|  | `state:hinweise` | ligne partagée | `hinweise` | non |
|  | `state:ist` | ligne partagée | `ist` | non |
|  | `state:lohn` | ligne partagée | `lohn` | non |
|  | `state:lohnabschluss` | ligne partagée | `lohnabschluss` | non |
|  | `state:msgs` | ligne partagée | `msgs` | non |
|  | `state:psaq` | ligne partagée | `psaq` | non |
|  | `state:rechnreg` | ligne partagée | `rechnreg` | non |
|  | `state:showroom` | ligne partagée | `showroom` | non |
|  | `state:verf` | ligne partagée | `verf` | non |
|  | `state:wa` | ligne partagée | `wa` | non |
| lohn | `state:buero` | ligne partagée | `buero` | non |
|  | `state:bueroabschluss` | ligne partagée | `bueroabschluss` | non |
|  | `state:buerokonfig` | ligne partagée | `buerokonfig` | non |
|  | `state:lohnfreigabe` | ligne partagée | `lohnfreigabe` | non |
|  | `state:lohnklaerung` | ligne partagée | `lohnklaerung` | non |
|  | `state:lohnkonfig` | ligne partagée | `lohnkonfig` | non |
| fahrgemeinschaft | `state:fahrgemeinschaft` | ligne partagée | `fahrgemeinschaft` | non |
|  | `state:fahrgemeinschaft_papierkorb` | ligne partagée | `fahrgemeinschaft_papierkorb` | non |
|  | `state:fahrgemeinschaft_probleme` | ligne partagée | `fahrgemeinschaft_probleme` | non |
|  | `state:fahrgemeinschaft_regeln` | ligne partagée | `fahrgemeinschaft_regeln` | non |
|  | `state:fahrgemeinschaft_vorschlaege` | ligne partagée | `fahrgemeinschaft_vorschlaege` | non |
|  | `state:fahrgemeinschaften` | ligne partagée | `fahrgemeinschaften` | non |
| ln | `state:ln` | ligne partagée | `ln` | non |
|  | `state:lnanfragen` | ligne partagée | `lnanfragen` | non |
|  | `state:lnklaerung` | ligne partagée | `lnklaerung` | non |
|  | `state:rechnungzuordnung` | ligne partagée | `rechnungzuordnung` | non |
|  | `state:sakrakanal` | ligne partagée | `sakrakanal` | non |
|  | `state:tankbelegzuordnung` | ligne partagée | `tankbelegzuordnung` | non |
| dateien | `state:baustellenfotos` | ligne partagée | `baustellenfotos` | non |
|  | `state:baustellenfotos_papierkorb` | ligne partagée | `baustellenfotos_papierkorb` | non |
|  | `state:dateien_archiv` | ligne partagée | `dateien_archiv` | non |
|  | `state:dateien_status` | ligne partagée | `dateien_status` | non |
|  | `state:lohnexporte` | ligne partagée | `lohnexporte` | non |
| bestaetigung | `state:conf` | ligne partagée | `conf` | non |
|  | `state:conf2` | ligne partagée | `conf2` | non |
|  | `state:erinner` | ligne partagée | `erinner` | non |
|  | `state:planungsfaelle` | ligne partagée | `planungsfaelle` | non |
|  | `state:warueck` | ligne partagée | `warueck` | non |
| unterkunft | `state:unterkunft` | ligne partagée | `unterkunft` | non |
|  | `state:unterkunft_regeln` | ligne partagée | `unterkunft_regeln` | non |
|  | `state:unterkunft_vertraege` | ligne partagée | `unterkunft_vertraege` | non |
|  | `state:unterkunft_zahlungen` | ligne partagée | `unterkunft_zahlungen` | non |
|  | `state:unterkunft_zuordnungen` | ligne partagée | `unterkunft_zuordnungen` | non |
| einsatzsteuerung | `state:bareme` | ligne partagée | `bareme` | non |
|  | `state:distanzmatrix` | ligne partagée | `distanzmatrix` | non |
|  | `state:steuerfaelle` | ligne partagée | `steuerfaelle` | non |
| projekte | `state:kundenkataloge` | ligne partagée | `kundenkataloge` | non |
|  | `state:nachtraege` | ligne partagée | `nachtraege` | non |
|  | `state:projekte` | ligne partagée | `projekte` | non |
| statistik | `state:statistik` | ligne partagée | `statistik` | non |
|  | `state:statistik_entscheidungen` | ligne partagée | `statistik_entscheidungen` | non |
|  | `state:statistik_wirtschaftregeln` | ligne partagée | `statistik_wirtschaftregeln` | non |
| anschlaege | `state:anschlaege` | ligne partagée | `anschlaege` | non |
|  | `state:anschlag_lesungen` | ligne partagée | `anschlag_lesungen` | non |
| dokumentation | `state:dokumentation_regeln` | ligne partagée | `dokumentation_regeln` | non |
|  | `state:dokumentationen` | ligne partagée | `dokumentationen` | non |
| durchfuehrung | `state:durchfuehrung` | ligne partagée | `durchfuehrung` | non |
|  | `state:elkontrolle` | ligne partagée | `elkontrolle` | non |
| datencenter | `state:datencenter` | ligne partagée | `datencenter` | non |
| koordination | `state:koordination` | ligne partagée | `koordination` | non |
| material | `state:material` | ligne partagée | `material` | non |
| abschluss | `state:monatsabschluss` | ligne partagée | `monatsabschluss` | non |
| notation | `state:notation` | ligne partagée | `notation` | non |
| antraege | `state:sonstige_antraege` | ligne partagée | `sonstige_antraege` | oui |

## 6. La règle qui décide du résultat

Donner un nom de table à chaque clef ne suffit pas. Si la table reçoit une
ligne unique contenant tout le domaine, la collision est simplement déménagée.
Une table par processus n'a de sens que si la LIGNE est l'unité du métier : une
demande de carburant, un justificatif, un mouvement de matériel, une occupation
de chambre. C'est cela qui fait que deux gestes sans rapport n'écrivent plus au
même endroit.

Le mode de conversion se lit déjà chez les cinq processus qui ont franchi le
pas : une table par objet, une clef étrangère vers le chantier ou le salarié, et
le drapeau qui permet de revenir en arrière tant que la preuve d'écran n'est pas
faite.

## 7. L'ordre des travaux que je recommande

D'abord les vingt clefs sans propriétaire, qui reçoivent une constante et un
dépôt. Sans cela, chaque étape suivante risque d'en oublier une.

Ensuite le PLAN, avant tout le reste, parce qu'une ligne y porte une semaine
entière et que c'est là que plusieurs personnes écrivent en même temps. Une
table dont la ligne est une Schicht, et non une semaine, supprime la collision
la plus fréquente de la maison. Aucune clef `state:` ne vient avant celle-là.

Ensuite les processus entiers, du plus exposé aux collisions au moins exposé.
Le Material et la Durchführung viennent en tête, parce que plusieurs personnes
y écrivent le même jour. Puis le LN et ses six clefs, la Bestätigung et ses
cinq, l'Unterkunft et ses cinq, la Fahrgemeinschaft et ses six, la paie et ses
six. Le monolithe vient en dernier, non parce qu'il compte moins, mais parce
que ses dix-huit clefs se déplacent plus sûrement une fois que les modules
autour d'elles sont déjà en tables.

Chaque domaine se prouve à l'écran avant le suivant. Une migration non vérifiée
en base ne compte pas, et un correctif non déployé n'existe pas.

## 8. Ce qui bloque aujourd'hui, et qu'il faut lever d'abord

La garde des migrations, lancée en lecture seule sur la base de production, est
rouge. Deux migrations du dépôt n'ont jamais été appliquées, et l'empreinte des
droits a changé sans qu'aucune migration ne l'explique, ce qui signale un
réglage fait à la main dans la console. Poser de nouvelles tables sur une base
dont les droits ont dérivé reviendrait à bâtir sans savoir sur quoi.

## 9. Ce qui a été bâti, le 12.09.2026 dans la journée

Le chapitre 5 dit « Existe déjà : non » sur presque toutes les lignes. Cette
colonne est périmée. Voici l'état mesuré à la fin de la journée, sur la base de
test.

| ce qui est mesuré | avant | après |
|---|---|---|
| tables du schéma public | 78 | 225 |
| tables portant des lignes | 8 | 97 |
| lignes dans les tables | 0 hors socle | 1 885 |
| clefs `state:` sans table | 89 sur 90 | aucune |
| familles du magasin sans migration | trois | aucune |

Quatorze migrations ont été posées et vérifiées par leurs effets, dans l'ordre
du métier : le plan d'abord, parce qu'une ligne y portait une semaine entière
et que c'est là que plusieurs personnes écrivent ensemble ; puis le matériel et
la mise en œuvre, où plusieurs personnes écrivent le même jour ; puis les
justificatifs et les factures, la paie et le bureau, le carburant et le parc,
l'hébergement et le covoiturage, les conversations et les fichiers,
l'administration et le personnel, les projets et la statistique, les journaux
et les audits. Le registre des migrations de la base de test correspond
exactement au dépôt : soixante-dix-neuf de part et d'autre, aucun écart.

## 10. Les trois familles que cette attribution avait manquées

L'attribution du chapitre 5 part des clefs `state:`, et elle est complète sur
ce périmètre. Le recoupement par FAMILLE a montré qu'elle décrivait moins d'un
tiers du magasin réel : le cache de géocodage, le cache d'itinéraires et le
standard d'affichage n'étaient réclamés par aucune migration, alors qu'ils
pèsent soixante-cinq des cent soixante-seize lignes du sol de test.

Ces trois familles étaient orphelines de tout. Ni la sauvegarde, ni la sortie
d'usine, ni la purge du monde de démonstration, ni l'écran de diagnostic ne les
connaissaient. Le filtre d'isolement de la démonstration ne les nommant pas non
plus, une adresse géocodée pendant une démonstration s'écrivait dans le monde
réel. Elles ont maintenant leur table.

## 11. Les deux portes ouvertes que la migration a fait apparaître

Aucune des deux n'était visible tant qu'on regardait les clefs une par une.

La première est le préfixe du monde de démonstration. Le verrou de la paie
reconnaît sa donnée au texte de son nom de clef. Le monde de démonstration
écrit les mêmes données sous un nom préfixé, qui ne ressemble plus au motif et
tombait dans le « sinon, lisible par tous ». Or ouvrir la démonstration recopie
le réel clef par clef. Salaires et fiches de personnel devenaient donc lisibles
par n'importe quel compte connecté, sans message d'erreur, un refus de lecture
se présentant comme une liste vide. Fermé sur la base de test ; la production
attend une commande.

La seconde est le nom des lignes du cache géographique. Il portait l'adresse du
domicile en clair, quarante-trois fois. Les mêmes adresses, dans le dossier du
personnel, demandent une permission, et sortaient par cette porte sans en
demander aucune. Le nom est devenu une empreinte.

La leçon commune tient en une phrase, et elle vaut pour toute la suite du
travail : dans un magasin clef-valeur, le nom voyage sans protection. On
protège la valeur, et l'on oublie que la clef se lit. C'est aussi l'argument le
plus fort pour la règle du chapitre 6 : une table se garde par son nom, et un
nom de table ne se préfixe pas.

## 12. Ce que les migrations écrites par des tiers ont appris

Sept fautes ont été trouvées dans le SQL avant qu'il ne passe, et chacune a été
corrigée avec son motif écrit dans le fichier. Deux méritent d'être retenues.

Cent trente-quatre parcours supposaient qu'un champ du magasin est un tableau.
Le magasin n'a aucun schéma : rien n'a jamais empêché un champ de changer de
forme entre deux versions de l'app, et les plus vieilles lignes sont justement
celles dont personne ne se souvient. Une seule ligne d'une forme inattendue
arrêtait le déversement d'un domaine entier. Deux fonctions d'aide rendent
désormais toute reprise robuste.

Et deux migrations créaient la même table sous deux dessins différents : la
collision que ce document veut supprimer, reproduite entre deux auteurs. La
première appliquée gagnait, la seconde échouait, et laquelle gagnait dépendait
de l'ordre des fichiers. Une table a maintenant un seul propriétaire, et qui a
besoin d'une colonne de plus l'ajoute au lieu de redessiner la table.

