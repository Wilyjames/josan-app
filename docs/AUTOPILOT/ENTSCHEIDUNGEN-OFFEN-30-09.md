# Décisions ouvertes pour Wilfrid — 30.09.2026 au soir

Ce que les agents des phases E et F, W7 et l'intégration ont laissé ouvert parce que c'est un DROIT, une CONCEPTION ou de l'ARGENT : rien de tout cela n'est décidé à ta place. Une ligne par question, la source entre parenthèses, et ce qui se passe tant que la réponse manque.

## Argent et règles de la maison

1. **Unterkunft : le plafond par nuit** (F2, clause 224 point 6). `maxProNachtEuro` vaut null et l'écran écrit « kein Deckel, von JOSAN festzulegen ». Sans réponse : aucun plafond ne s'applique.
2. **Unterkunft : le service de recherche externe** (F2). Aucun prestataire n'est vérifié (`sucheBasisUrl` vide) : l'écran montre destination et dates et dit de vérifier le lien et les conditions. Sans réponse : pas de préremplissage.
3. **Unterkunft : une offre externe choisie ne crée pas de maison** (F2). Quand la décision retient une offre externe, aucune Zuordnung ne se propose (ni Wochenplan, ni coûts). Faut-il créer l'Unterkunft d'abord par sa porte ? Sans réponse : rien ne bouge.
4. **Unterkunft : la veille et le lendemain** (F2). `anreiseVorabend` et `abreiseFolgetag` sont calculés mais aucun champ du plan ne dit qu'une équipe arrive la veille. Où se saisit cette information ?
5. **Unterkunft : les sept paramètres** (F2, clause 224). Ils se montrent, la porte `parameterSetzen` existe, aucun formulaire ne l'appelle tant que JOSAN n'a pas confirmé les valeurs. Veux-tu un geste « von JOSAN bestätigen » ?
6. **Material : un Verbrauch solde-t-il le matériel dehors ?** (F1). Pour un consommable (Sh2 posés) oui, pour un durable (ATWS benutzt puis zurück) non : la règle se décide PAR ARTICLE et personne ne l'a écrite. Sans réponse : le tableau `verbrauch` vit à côté des mouvements, le stock ne bouge pas.
7. **LN : la quantité confirmée inférieure à la commande** (F1 contre les manuels, `mengeAmTag`). Le concept dit « les remarques des LN lisent uniquement le fait confirmé » ; les manuels disent qu'une quantité inférieure ne descend pas le document (« 8 x Sh2 » même si 6 confirmés). Facturer moins que commandé est une décision d'argent. Sans réponse : les manuels font foi.
8. **E4 : le rattrapage après clôture du mois**. `abrechnungSetzen` refuse même la Geschäftsführung avec motif après clôture (le concept, mot pour mot). Veux-tu une porte de rattrapage nommée (un Nachtrag) ? Sans réponse : rien après clôture.
9. **E4 : la pièce justificative d'un réajustement**. La porte accepte un `beleg`, l'écran n'a pas de sélecteur. Passe-t-elle par le dépôt de documents existant (lib/dokument/ablage.js) ? Sans réponse : pas de pièce jointe.
10. **E3 : le délai contractuel `fristTage`** n'a aucune source. Vient-il des Kunden-Stammdaten (un champ à ajouter) ? Sans réponse : le dossier dit « unbekannt » pour toutes les dates limites.
11. **E1 : un miroir SQL des Befunde de la Wirtschaft ?** Le magasin est la clé KV `state:statistik_befunde` (sauvegardée, remise à zéro à la sortie d'usine). Sans réponse : KV seulement.
12. **E2 : le Zusatz global d'un code** (`sd.funktionsZusaetze`) n'a pas de version datée. Faut-il l'historiser ? Sans réponse : non daté.

## Menus et écrans

13. **Unterkunft : l'atterrissage** (F2). La décision de logement est le PREMIER onglet mais l'écran d'arrivée reste l'Übersicht (une ligne à changer). Veux-tu arriver sur la décision ?
14. **Material : le doublon du menu** (F1, proposition 4A). Le groupe PLANUNG porte « Material » et « Material-QR » qui rendent le même composant. Fusionner les deux entrées ? (n°60 : les menus sont sacrés.)
15. **Le menu de bureau** (n°60, P5) : accordéon ou tous les groupes ouverts ? Statu quo aujourd'hui.

## Production

16. **Les deux migrations SQL de production** (ausgangsdokumente, zeitbefunde) : les deux commandes te sont chez toi depuis le 29.09 ; l'assistant ne peut pas les jouer (classifieur). Sans elles, les deux tables manquent en production ; l'app lit ses clés KV et n'en dépend pas pour fonctionner aujourd'hui.
17. **La sauvegarde complète des deux mondes** : en pause sur ton mot (clause 261), reprise quand tu le dis.

## Ce qui a été tranché aujourd'hui, pour mémoire

- 264 : l'Einsatzleiter a accès à tout ce qui concerne le matériel (la vue « material » est dans son menu ; les notifications de F1 lui parviennent).
- 265 : tout ce qui est vert part en staging et en production ; la retenue de la clause 228 (captures premium avant déploiement) est levée.
- 263 : le LN digital (mission L2 lancée).

## Ajouts de la nuit du 30.09 au 01.10 (fenêtre 1, pour la reprise depuis l'autre compte)

### Tranchés par Wilfrid cette nuit
- 272 : le temps de trajet n'est pas payé comme temps de travail (fenêtre Tankgeld).
- 273 : seuils Tankgeld 150 € / 2 j / 400 € / 5 j ; règle de trajet = Tankgeld sur les valeurs de Kraftstoff ; pas de blocage de la publication du planning ; pas de plafond fixe par nuit (limite = prix de bascule de chaque dossier, dépassement avec motif).
- 274 : les versions 1 des concepts font foi, les versions 2 de la fenêtre 1 sont refusées.
- 275 : tout est commité et poussé pour la reprise depuis l'autre compte.

### Ouverts, à trancher
- W5 : le registre `abbildung-seiten.json` (le régénérer retirerait « mitarbeiter-neue-version » de la couverture ; soit « Neue Version » retrouve sa page dans l'Abbildung, soit le registre reste au 11.09 et on le dit).
- M1 : le partage WhatsApp d'un document par la Sakra laisse-t-il une trace au Verlauf (ouverture de droit du domaine « dokument-senden ») ? ; `sakra-mappe.js` derrière `faul` (démarrage de tous les profils) ?
- L2 (cinq) : le mot d'état « konform » ; la Blockschrift Auftraggeber ; l'Ablage dans le corpus du Gate Sweep ; le fil M1 ; le n° 12 des manuels.
- Concepts LN et « entreprise vivante », §15 et §16 : libération « Bereit zur Unterschrift » (libellé et raccord) ; tri mois et année (groupe du début avec chevauchement, ou référence dans chaque groupe traversé) ; création d'un Papier-LN (profils habilités, scans sans attribution) ; obligations (autorités, échéances, exigences bloquantes, exceptions) ; conservation (durées par catégorie, R10) ; Zeiger proposés dès le socle ou non ; horizons par profil ; chaînes à un seul « oui » ; assistant (frontière des données : externe, hébergé, aucun ; modèle ; voix).
- Vorschau (S2) : l'horizon par défaut (trente jours ?) ; les formations planifiées comme donnée à saisir.
- Fenêtre Tankgeld : l'accès partenaire Booking / Airbnb.
- Concept DB : l'ordre de la phase G et la date du Cockpit dans la déclaration du 13.10 ; qui peut lancer un Nachweis-Paket.
- Concept smart : garder les dix-sept dimensions ou revenir aux sept.
- F1 (toujours ouvert) : « un Verbrauch solde-t-il le matériel dehors ? » par article ; contradiction `mengeAmTag`.

## Ce que la matinée du 01.10 a ajouté (fenêtre 1 rouverte, clauses 278 à 285)

Dans l'ordre où elles pèsent sur le travail d'aujourd'hui. Chacune dit ce qui se passe tant que la réponse manque, et aucune n'est tranchée en attendant.

1. **LA MISE EN LIGNE.** Rien n'est en ligne depuis 98efbcb1 (01.10, 04h13). Depuis, neuf fusions dorment : les quatre points du Wortlaut 270 et la QM-Freigabe, les exigences nouvelles de la revue 269, la couche du Nachweis-Paket, le Leistungsnachweis-Postfach complet, et deux rouges corrigés. Le garde-fou de la fenêtre d'aujourd'hui refuse la commande de production (« Production Deploy ») : soit tu l'autorises quand elle se présente, soit tu lances toi-même `bash scripts/reprise/deploy-chain.sh <sha>`. Tant que la réponse manque, la clause 265 n'est pas tenue et aucune preuve d'écran ne peut être prise sur ce qui a été fait ce matin.
2. **LE PROFIL QUALITÄTSMANAGER : sept questions en une seule liste**, au §21 de `docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md` (le profil existe ou non ; une personne à part ou une seconde fonction du Teamleiter ; la QM-Freigabe reste aux trois profils actuels ou passe à lui ; voit-il la paie ; le masque du médical ; la propriété des règles de la file de décision ; et le groupe de menu, parce que déplacer une entrée de menu est une refonte de menu et que la règle n°60 te la réserve). Tant que la réponse manque, rien n'est inscrit dans `src/lib/roles.js` et la mission QM1 ne se lance pas.
3. **CINQ LIBELLÉS DU MENU PERDENT LEUR FIN À 375 px** (mesuré : 408 mesures, 68 libellés par six langues ; un en allemand, deux en polonais, deux en roumain, aucun en français), et rien ne rend le nom entier puisque les boutons portent un `title` vide. La clause 270 ③ l'accepte, la règle n°60 dit qu'un libellé du menu ne se raccourcit pas. Trois issues : le `title`, l'`aria-label`, ou une taille de texte plus petite pour ces cas. C'est de la conception : rien n'est forcé en attendant.
4. **UN DOCUMENT NAÎT D'UN ÉCRAN ET NE PEUT SORTIR PAR AUCUN ÉCRAN.** `dokumentAblage` n'a aucune opération d'effacement, et l'état « archivé » existe dans le modèle (une pièce archivée quitte bien la version courante, donc la Mappe) mais AUCUN écran ne le pose. Qui peut retirer un Leistungsnachweis de la circulation, et sous quelle trace ? Tant que la réponse manque, ce qui est semé sur staging y reste, et aucun bouton n'est ajouté.
5. **R14 DE LA LETTRE DB (plan d'audit, rapport signé, Managementbewertung) N'A PAS DE TITULAIRE.** Le titulaire proposé est le profil Qualitätsmanager, donc la réponse dépend de la question 2. La mission S5 ne le porte pas. Tant que la réponse manque, la déclaration du 13.10 écrira cette ligne comme NON TENUE, ce qui est la vérité.
6. **LE SEMIS DE VÉRIFICATION SUR STAGING, ET PERSONNE NE LE FERA SANS TOI.** Il n'existe AUCUN Leistungsnachweis préparé sur ce sol : M1 ② ③ ④, L2 ② ③ ④ et les cinq recettes du Postfach butent tous sur ce mur, et resteront sans preuve d'écran. La fenêtre 1 avait autorisé la forme douce (par la porte de l'app, nommé, résidu assumé, aucun SQL) ; la fenêtre 2 a été BLOQUÉE par sa propre garde (« Modify Shared Resources ») et a refusé de passer par une autre main, avec la bonne raison : si une fenêtre obtenait d'une autre ce que sa session lui refuse, la garde ne garderait plus rien. Personne ne sème donc, ni par agent, ni par SQL, ni plus tard. Trois voies, toutes à toi : tu demandes à une fenêtre de le faire ; tu le fais toi-même et tu donnes l'identifiant de la pièce (les deux sondes sont écrites et rendront leur verdict dans la minute, dont celle qui juge la zone de signature contre les quatorze libellés de profil) ; ou ces six gestes restent sans mesure et les rapports le disent, ce qu'ils font déjà. Si tu veux en plus qu'un sol de vérification se remette à zéro régulièrement plutôt que de garder ses résidus, c'est une règle à poser une fois pour toutes.
7. **UN ÉCRAN PROMET UN EFFET QU'IL N'A PAS, ET C'EST DEVENU VIF CE MATIN.** L'écran « Konditionen mit Gültig-ab » est monté depuis la fusion de l'agent I1 : quelqu'un peut y poser une date d'effet sur un taux. Mais la lecture datée des conditions n'a AUCUN appelant de production, et la câbler est tout ou rien : sa soeur non datée a quatorze appelants dans huit fichiers, dont cinq hors de la région de l'agent (la caisse, la clôture de Durchführung, sa logique, l'einsatzsteuerung, la statistique). Un câblage partiel ferait diverger les surfaces, c'est-à-dire exactement le défaut que l'update 10 existe pour fermer. Tant que la réponse manque, une date posée dans cet écran ne change aucun montant : c'est une règle juste que rien n'appelle. Trois réponses possibles : on câble les huit fichiers d'un seul geste (une mission à part, avec ses bancs) ; on retire l'écran jusqu'à ce que le câblage soit fait ; ou l'écran reste et dit en toutes lettres qu'une date d'effet ne s'applique pas encore.
8. **Le périmètre des deux portes d'export de la paie** (mesuré par l'agent I1, qui a refusé de les fusionner comme sa mission le lui demandait) : l'une porte les retenues et l'arrondi sans la case « Abgerechnet », l'autre porte cette case qui LIBÈRE le salaire et pas les retenues. La clause 241 les avait séparées exprès. Les fusionner perdrait une colonne qui décide d'un versement : est-ce voulu, ou faut-il un troisième fichier qui porte les deux ?
9. **R3 DU CONCEPT DB RENVERSERAIT UNE RÈGLE VOULUE** (mesuré par la fenêtre 5 avant d'écrire la déclaration). Le concept du 30.09 écrit qu'« une Unterweisung échue bloque la planification comme un document échu ». Dans l'app, une Unterweisung non confirmée AVERTIT et ne bloque pas, et c'est une décision explicite du cahier (scénario S62 : « le bandeau ne BLOQUE PAS la planification, nommer n'est pas condamner », et la signature d'échec nommée est justement qu'il se mette à bloquer). La déclaration ne le promet donc PAS et l'inscrit comme ta décision. Deux réponses possibles : l'Unterweisung échue devient bloquante comme une pièce échue, et le cahier change sur ce point ; ou elle continue d'avertir, et le concept DB se corrige. Tant que la réponse manque, l'app avertit.
10. **Trois points de la déclaration DB attendent ta main**, écrits en section 7 du projet avec leur coût : la date du Cockpit à déclarer (le dossier d'août, déjà chez la DB, annonçait un démarrage productif à confirmer : une date antérieure contredirait notre propre dossier, et une date qui taira l'exploitation nous priverait de notre meilleure preuve) ; l'ordre de la phase G (la proposition est le registre des non-conformités, puis la porte ArbZG, puis l'accès au Nachweis-Paket, puis ce qui s'écrit au lieu de se programmer, puis la sauvegarde, puis le plan d'audit) ; et qui signe. La nomination du Qualitätsmanagementbeauftragter est la moins chère des trois réponses et la plus efficace : elle transforme à elle seule le seul point sans terme en engagement daté.
