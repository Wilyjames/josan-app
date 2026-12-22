# planspiel:ville_entscheidungen_1222

**Clé** : `read_from["planspiel:ville_entscheidungen_1222"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur, aucune migration, aucune lecture neuve, aucune écriture).
**Retour** : clé absente ou différente de "an" → `ville-entscheidungen/teil.js` n'est jamais chargé, la ville d'hier (branchement commun : `src/modules/planspiel1215/host/plan1222/compte4/tor.js`).
N'agit que là où `concept:planspiel_1215` est « an ». Lit la semaine déjà chargée par l'app : `concept:v2_echte_daten_1217` et `concept:v2_equipe_1219` doivent être « an » (elles le sont en prod, relevé du 22.12.2026, 08:16).

**Profil** : tous les profils du bureau qui ont le Planspiel et le droit « Wochenplan ». Noms selon la règle des noms de l'app ; jamais un motif d'absence, jamais un montant.

**Pourquoi** : concept V2 1.2 (les quatre décisions), 7.3 (obligations et préférences), 7.4 (pas de faux résultat favorable), 7.5 (degré de certitude), 7.6 (prouver l'équipe entière). Paquet K10 du compte 4.

**Ce que fait la clé** :
- **Überblick › « Was entscheidest du? »**, et la fiche des lieux où la décision se prend.
- **Den Dienst halten** : chaque Einsatz à venir de la semaine lue est verhindert, zu prüfen, bereit ohne Reserve ou bereit ; pour chacun l'équipe entière poste par poste, le degré de certitude, le chemin (un bouton par écran de l'app à ouvrir) et les obligations par domaine.
- **Beweis: jede Person zählt nur einmal** : postes demandés, tenus au plan, proposés, sans solution ; doubles affectations du plan ; groupes de postes simultanés avec trop peu de personnes distinctes ; recherche complète ou arrêtée.
- **Zusage und Absage durchspielen** : l'effet du oui et du non d'une personne sans réponse, sur une copie.
- **Einen Auftrag annehmen** (« Überblick » et la fiche « Projektmanager ») : semaine, heures, équipe demandée par fonction, jours d'affilée, jour fixe ou négociable, véhicule, logement, date de réponse du client. La ville calcule chaque départ possible EN PLUS de toute la semaine lue (un départ par tour de la page) et répond : zusagen, nur unter Bedingungen, so nicht ; avec les heures en plus, ce qui manque, l'équipe nommée, les conditions de l'offre et les Einsätze déjà promis qui en souffriraient. Rien n'est réservé.
- **Zwei Wege für denselben Auftrag** (dans « Einen Auftrag annehmen », audit AU-6.20) : A garde l'équipe nommée et cherche les dates sur deux semaines chargées au plus ; B garde la date et cherche l'équipe, le véhicule et les renforts. Chaque sens donne la première contrainte bloquante et la plus petite modification trouvée, recalculée avec toute la semaine. Nature de la commande, priorité contractuelle et statut du lot se cochent (rien de coché = « nicht hinterlegt ») ; ils disent par quel sens commencer, jamais de sacrifier un service promis. Pas encore lus depuis le projet : cette saisie est sur `c2/ps-konzept-daten-1222`, pas dans h94.
- **Die Lage wiederherstellen** (« Überblick » et la fiche « Störung ») : jour, Einsatz, personne qui tombe, pour cet Einsatz ou le reste de la semaine. Options calculées une par une sur toute la semaine : remplaçant, autre remplaçant, renfort extérieur, report de 1 à 3 jours ; pour chacune l'équipe entière, la certitude, le dernier instant utile (trajet non compté, et dit), les autres Einsätze qui en souffriraient et ce que coûte l'attente. Ce qui manquait déjà avant (véhicule, lit, matériel) est nommé.
- **Das Unternehmen verbessern** (« Überblick » et la fiche « Chefin ») : les postes restés sans personne dans les semaines chargées (8 dernières au plus et à venir), puis quatre voies comparées à 30 ou 90 jours : Umorganisation, Schulung, Einstellung, Investition (non calculée, et dit). Une cause ne compte que prouvée ; coût et qualité de prévision non mesurés sont dits.
- **Fiche d'une Baustelle › « Steht das ganze Team? »** : les mêmes Einsätze, pour ce chantier.
- Une personne sans Nachweis enregistré n'est jamais proposée ; elle est comptée à part.

**Moteur complété** : `v2/szenario/neueBaustelle.js#neueBaustellePruefen` accepte une base déjà calculée (`{ basis }`, facultatif ; absent = même calcul qu'avant).
**Moteurs réutilisés, non modifiés** : `v2/anschluss/echt.js#lauf`, `v2/personal/equipe.js#teamPruefen`, `v2/personal/antwortTor.js#antwortPruefen`, `v2/szenario/gesamt.js`, `v2/resilienz/letzterMoment.js`, `v2/ansicht/inverse/reelWelt.js#strategieReal`, `v2/modell/verbessern.js#verbesserungWaehlen`, `v2/modell/entscheidung.js#wiederkehr`, `v2/anschluss/sicht.js` (droits), `v2/anschluss/namenSicht.js` (noms).

**Fichiers** : `src/modules/planspiel1215/host/plan1222/ville-entscheidungen/`, `src/modules/planspiel1215/host/plan1222/compte4/lots/ville-entscheidungen.js`.
**Bancs** : `ville-entscheidungen/__tests__/`, en `TZ=UTC` et `TZ=Europe/Berlin`.

Empfehlung: an

**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
**Rückweg** : `update public.app_config set value = value - 'planspiel:ville_entscheidungen_1222' where key = 'read_from';`
