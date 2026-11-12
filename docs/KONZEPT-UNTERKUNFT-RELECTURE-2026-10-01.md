# Relecture du concept Unterkunft, point par point — Wortlaut 322

le propriétaire, le 01.10.2026 au soir, mot pour mot : « peut on chercher le unterkunft du module? du moins quitter de l application pour les site comme booking rbnb..il ya bcp de fonction que u n as pas programmer..relis le concept.. corrige ..tu dois tout programmer le concept..le prüfung se fait automatiquement et selectionne les canditats.. ensuite un examen se fait humainement. »

Ce document répond à trois choses : **la question de la recherche**, **la liste de ce qui n'est pas programmé** (sans en cacher un seul), et **ce que la dernière phrase tranche**.

---

## 1. La recherche depuis le module : ce qui est possible, et ce qui ne l'est pas sans décision de JOSAN

La question est : peut-on chercher le logement **depuis** le module, au lieu de quitter l'application pour Booking ou Airbnb ?

**Aujourd'hui, l'application quitte.** Depuis un candidat, les boutons ouvrent Booking et Airbnb dans un onglet, avec les seuls paramètres que leurs liens publics acceptent : destination, arrivée, départ, adultes, chambres. Le reste des critères du §4 (parking, arrivée tardive, cuisine, chambres individuelles) ne tient dans aucun paramètre public garanti, donc il part dans une **fiche à copier**, et l'offre revient à la main dans les champs de l'offre.

**Pour que les offres s'affichent DANS l'app, il faut un accès que nous n'avons pas.** Et ce n'est pas une ligne de code qui manque :

* **Booking** : les offres par programme passent par la Demand API, qui exige un **partenariat accordé** (identifiants, contrat, conditions d'affichage).
* **Airbnb** : il n'existe pas d'accès ouvert ; les API relèvent de **programmes partenaires** fermés, et il ne faut pas présumer qu'on l'obtiendrait.

Donc trois chemins, et le choix appartient à JOSAN, pas à moi :

| Chemin | Ce que ça donne | Ce que ça coûte |
|---|---|---|
| **A. Rester comme aujourd'hui** | les liens publics et la fiche à copier ; l'offre se saisit à la main | rien |
| **B. Demander l'accès partenaire Booking** | les offres, les prix et les disponibilités **dans l'écran**, sans quitter l'app | une demande de partenariat, un contrat, des identifiants à garder, et des conditions d'affichage à respecter |
| **C. Un comparateur tiers** | des offres de plusieurs plateformes par un seul accès | un abonnement, et une dépendance de plus |

**Ce que je peux améliorer sans aucun accès, et que je vais faire** : la recherche est aujourd'hui un bouton qui ouvre un site ; elle peut devenir **un panneau de recherche dans le module** qui rassemble tous les critères du §4 au même endroit, calcule le budget du séjour, construit les liens de toutes les plateformes voulues, tient la fiche prête à copier et offre **un seul endroit où coller une offre trouvée** pour qu'elle entre d'un coup dans le dossier. L'app ne chercherait toujours pas elle-même, mais on ne quitterait plus l'écran pour préparer la recherche, et le retour de l'offre ne serait plus une ressaisie.

**Je ne peux pas inventer l'accès.** Dis-moi si je prépare la demande de partenariat Booking (ce que je peux rédiger), et je construis le panneau en attendant.

---

## 2. Ce qui N'EST PAS programmé du concept, sans rien cacher

J'ai relu les dix sections du concept du 30.09 et le document de rapprochement. Voici **tout** ce qui reste, et rien d'autre.

### 2.1 Les trois fonctions réellement manquantes

| § | Fonction demandée | État | Ce qu'il faut construire |
|---|---|---|---|
| **§2, §3** | La présélection pendant la préparation du Wochenplan, qui **détecte et sélectionne les candidats** | **en cours (clause 322)** | le calcul est sorti du rendu aujourd'hui (il ne tournait que si l'on ouvrait l'onglet) ; reste le veilleur qui le fait tourner seul et **inscrit les candidats qu'il a sélectionnés** |
| **§8** | « Une modification importante entraîne une **réévaluation ciblée avec historique** » | **non construit** | détecter qu'un dossier décidé a changé (chantier, dates, horaires, mobilité, logement indisponible, dépassement), rouvrir **ce seul** dossier, et garder la trace de l'ancienne décision |
| **§2, §8** | « Horaires laissant peu de temps pour **récupérer** » : le temps entre la fin d'une Schicht et le début de la suivante | **non construit** | les jours d'affilée se comptent déjà ; l'**intervalle** entre deux horaires ne se mesure pas encore |

### 2.2 Ce qui attend une décision et non du code

| § | Élément | Pourquoi ce n'est pas du code |
|---|---|---|
| §4 | Offres dans l'app | accès partenaire à demander (voir § 1) |
| §7 | Bloquer la **publication du planning** quand un dossier signalé n'a pas de décision | **tranché le 30.09** (Wortlaut 273, point 2) : le planning prévient, il ne bloque pas ; le contrôle obligatoire reste à la Freigabe, là où l'argent part |

### 2.3 Ce qui est construit (pour que la liste soit vérifiable, pas pour me donner raison)

Les huit sections restantes du concept sont exécutées et portent leurs bancs : les deux familles de signaux et leurs seuils (§2), les quatre orientations et la liste « Unterkunft-Bedarf prüfen » avec motif, urgence et prochaine action (§3), la recherche externe avec ses paramètres publics et sa fiche (§4), l'offre avec lien, capacité, annulation et date de vérification, le comparatif à deux colonnes, l'écart financier séparé de la charge de conduite (§5), la décision avec son budget, son motif, son responsable, sa date et ses cinq étapes (§6), la liaison avec Kraftstoff aux deux moments, le budget Anreise / Lokale Fahrten / Abreise et le cumul par mission (§7), les séjours sur plusieurs semaines, les Baustellen proches d'un même séjour, le départ depuis le logement actuel, le carburant du passager, la mémoire des bons logements et le bilan prévu contre réel (§8, §10).

---

## 3. Ce que la dernière phrase tranche

« le prüfung se fait automatiquement et selectionne les canditats.. ensuite un examen se fait humainement. »

C'est la réponse à la question que j'avais posée, et elle est nette :

1. **Le Prüfung tourne seul.** Il ne dépend plus de quelqu'un qui ouvre un écran.
2. **Il SÉLECTIONNE les candidats.** Il ne se contente pas de calculer dans le vide : le candidat devient une inscription que l'on retrouve, avec son motif.
3. **L'examen reste humain, et il vient APRÈS.** La machine présente, l'homme examine et décide.

Trois conséquences que je tiens dans le code :

* un candidat inscrit par le Prüfung dit **qu'il a été inscrit par le Prüfung**, et non par une personne. Un acte automatique ne se trace pas sous un nom d'homme, et pas davantage sous un libellé de fonction (Wortlaut 260) ;
* il est **réversible** : le responsable peut l'écarter avec un motif, et le Prüfung ne le remet pas le lendemain ;
* il **n'engage rien** : aucune réservation, aucun logement créé, aucune décision enregistrée. Ce qui engage l'argent reste un clic d'homme.
