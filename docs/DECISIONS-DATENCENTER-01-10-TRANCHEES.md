# Les décisions du Datencenter, tranchées le 01.10.2026 sur délégation

Ordre de le propriétaire, 01.10.2026 : « verifie le schema de production » puis « decide tout selon ton vorschlag ». Les décisions ci-dessous sont celles que le concept Datencenter version 3 (clause 267, §15) et le concept DB laissaient ouvertes pour lui. Chacune porte sa raison et le prix de son retour en arrière, comme les trente-sept décisions du Wortlaut 289.

Elles sont prises sur des FAITS LUS, pas sur la parole d'un outil. Ce qui suit a été mesuré par `scripts/v10/balayage/schema-vergleich.mjs`, en lecture seule, le 01.10.2026.

## 0. Ce que le schéma dit, et qui change deux de ces décisions

**La production porte bien les cinq tables, et son schéma est cohérent de bout en bout.** `ausgangsdokumente`, `zeitbefunde`, `ln_postfach_abschluesse`, `dokumentregister` et `dokumentregister_zeiger` existent, avec la sécurité de ligne activée, leurs deux politiques chacune, leur classe `betrieb` et la bonne clé KV d'origine. Les douze règles du registre sont là : les six sens d'un Zeiger, les dix natures d'objet, le motif obligatoire pour clore un lien, la clé étrangère vers la fiche, et les trois formes de JSON. Les huit index sont là. **Aucune table du schéma public n'est sans classe**, dans aucun des deux mondes : la barrière finale que chaque migration de la maison vérifie tient.

**Les cinq tables portent ZÉRO ligne**, et `app_config.read_from` vaut « kv » pour les dix-neuf domaines, dans les deux mondes. Rien n'a été déversé, rien n'a été basculé : les migrations étaient additives et elles se sont comportées comme telles.

**LES DEUX MONDES ONT DIVERGÉ, et personne ne l'avait vu.** La production compte trois tables de plus que le staging, et ce sont exactement les trois neuves : `dokumentregister`, `dokumentregister_zeiger`, `ln_postfach_abschluesse`. Les trois migrations sont donc passées en PRODUCTION SANS passer par le staging. La règle de la maison dit l'inverse, et elle le dit deux fois : « toute migration passe d'abord par le staging » (concept §12), et « les deux mondes ne doivent plus diverger » (banc n°459). Ce n'est pas une faute de la production, qui est juste ; c'est un ordre inversé, et il se répare par le staging.

## 1. La bascule de lecture vers les tables

**NON, pour aucun domaine, et pas davantage pour le registre que pour les autres.** Le concept la recommandait « dès que les deux mondes sont alignés » : ils ne le sont pas, et surtout les tables sont VIDES. Basculer `read_from` d'un domaine sur les tables aujourd'hui viderait l'écran de ce domaine sans une erreur ni une ligne de journal, parce qu'une table sans ligne ne rend pas les données d'avant, elle rend un vide. C'est exactement ce que l'agent F3 a mesuré ce matin sur la paie, et c'est vrai mot pour mot du registre.

Condition d'un oui plus tard, et elle est entière : les deux mondes alignés ; un déversement écrit, rejoué deux fois et COMPTÉ ligne à ligne contre le magasin KV ; la bascule faite d'abord sur le staging et regardée à l'écran ; puis la production. Tant que ces quatre marches ne sont pas montées, la réponse reste non.

*Prix du retour :* une ligne dans `app_config.read_from`. La décision est bon marché à défaire, c'est son application qui coûte.

## 2. Le désalignement des deux mondes — RÉPARÉ le 01.10.2026

**Le staging reçoit les trois migrations manquantes avant tout autre pas sur ces tables.** Un staging qui ne porte pas la table qu'on prétend éprouver ne prouve rien : toute recette documentaire du registre y serait un faux vert.

**C'est fait, sur l'ordre exprès de le propriétaire (« applique les trois migrations sur staging »), et par la porte de la maison** : `scripts/v10/balayage/migration-anwenden.mjs`, qui n'écrit rien sans le mot `--anwenden`. Les trois tables viennent en réalité de DEUX fichiers, et c'est une précision qui compte pour qui relira : `20260930120000_ln_postfach_abschluesse.sql`, puis `20261001010000_dokumentregister_tabellen_und_klassen.sql`, dans l'ordre de leurs horodatages. Chacun a été passé d'abord à blanc.

Relu par le SCHÉMA et non par la parole de l'outil, après chaque pose : les deux mondes portent désormais 222 tables chacun, les mêmes seize règles sur les trois tables, les mêmes dix index, les mêmes six politiques, la même classe `betrieb` avec la même clé KV d'origine, zéro ligne partout, et aucune table sans classe dans aucun des deux. `schema-vergleich.mjs` rend 0 : **les deux mondes s'accordent**.

*Prix du retour :* aucun. Une table additive n'enlève rien à personne et ne déverse rien.

## 7. Le registre des migrations est abandonné depuis le 13.09, dans les DEUX mondes

**Il ne vaut plus comme preuve, et il ne faut pas le rafistoler.** Mesuré le 01.10 : `supabase_migrations.schema_migrations` s'arrête au 13.09.2026 des deux côtés, et les deux registres ne se ressemblent même pas (71 lignes en production, 97 en staging). Depuis deux semaines et demie, toute migration posée par l'outil de la maison manque à ce registre — le mien compris, et celles de ce matin aussi, avant moi.

Ce n'est donc pas un accident d'aujourd'hui : c'est l'explication mécanique de « le registre ment ». Il dit ce que l'ancienne chaîne y écrivait, pas ce que la base porte.

**Ce qui est décidé :** rien n'est inséré dans ce registre. Y écrire les lignes manquantes ferait croire que la chaîne officielle les a posées, c'est-à-dire fabriquerait une histoire pour faire taire un contrôle. La preuve d'une migration est son SCHÉMA, et la comparaison des deux mondes (décision 6) remplace le registre dans ce rôle.

**Ce qui reste à décider, et qui n'est pas de ce concept :** la garde `scripts/v10/balayage/migrations-wache.mjs` lit ce registre pour son contrôle ①. Tant qu'il est mort, ce contrôle ne mesure rien. C'est à la fenêtre intégratrice d'en faire une mission, pas à moi de la bricoler au passage.

*Prix du retour :* sans objet, rien n'est posé.

## 3. L'ordre des domaines de K2

**Celui du concept, sans changement.** Tankbelege et Anfragen d'abord ; puis la Personalakte et `state:qualis` réunis, qui est le cas le plus difficile (deux cycles de vie, deux cascades de retrait) ; puis Fuhrpark, Anträge, Lohn, Aushang, Berichte. L'Unterkunft à part, puisqu'elle n'a rien à migrer. **La paie en dernier parmi les domaines anciens**, parce qu'elle est la plus protégée et que c'est elle qui a montré ce matin ce qu'une table vide coûte.

*Prix du retour :* l'ordre est une liste dans une mission. Il se change sans toucher une ligne de code, tant qu'aucun domaine n'est commencé.

## 4. Les propositions de Zeiger

**Oui sur le principe, non à l'allumage aujourd'hui.** Le moteur de propositions s'écrit en K3 et reste derrière un drapeau ÉTEINT tant que la couverture de K2 n'existe pas. La raison n'est pas la prudence : une proposition non confirmée ne doit jamais entrer dans une couverture, et tant qu'il n'y a pas de couverture, il n'y a rien à protéger ni rien à montrer à l'humain qui confirmerait.

Ce que cela change aujourd'hui : rien. La file de confirmation existe depuis K1, elle est vide, et aucune proposition n'est fabriquée par l'app.

*Prix du retour :* un drapeau.

## 5. Les durées de conservation (R10 du concept DB)

**Aucune durée n'est écrite, et aucune purge automatique n'est introduite.** Une durée de conservation est une règle de DROIT, pas une préférence de produit : les dix ans des pièces de facturation viennent du code de commerce et du droit fiscal, pas de nous. La maison n'invente rien ; elle écrira la durée le jour où le conseil (Steuerberater pour le fiscal, juriste pour le reste) l'aura dite, et elle l'écrira alors une seule fois, dans le catalogue des exigences de K2 plutôt que dans un module.

Ce qui est décidé en revanche, et qui ne coûte rien : l'archivage se distingue de la conservation, et aucune pièce ayant servi de preuve ne disparaît d'un historique.

*Prix du retour :* sans objet, rien n'est posé.

## 6. La vérification par le schéma entre dans la chaîne

**Le registre des migrations ne vaut plus comme preuve ; le schéma, oui.** L'outil manquait, il existe maintenant : `scripts/v10/balayage/schema-vergleich.mjs`, en lecture seule, qui compare les deux mondes sur leurs tables, leurs classes, les tables sans classe et la source lue par domaine. Son code de sortie est sa conclusion : 0 quand les deux mondes s'accordent, 1 quand ils divergent, **2 quand il n'a pas pu lire** — et ne pas savoir ne se lit jamais comme être d'accord.

Il ne répare rien, et c'est voulu : une comparaison qui corrigerait ce qu'elle mesure ne serait plus une mesure.

*Prix du retour :* un fichier de scripts, qui n'est appelé par rien d'autre.

## Ce qui reste à le propriétaire, et à lui seul

Dire, quand son conseil aura répondu, les durées de conservation de la décision 5. La décision 2 est exécutée : il l'a ordonnée le 01.10 et le staging porte les trois tables.

Et la production garde sa règle : aucune migration ne s'y pose sans lui. Rien n'y a été écrit aujourd'hui par cette fenêtre, ni une table, ni une ligne, ni un réglage — elle n'a été que LUE.
