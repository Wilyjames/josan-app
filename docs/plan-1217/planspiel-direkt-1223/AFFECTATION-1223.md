# Qui prend quoi maintenant (COORD2, 23.12.2026, 02:20)

Ordre du Chef de cette nuit : archiver les fenêtres qui ne servent plus. Une fenêtre qui a livré et n'a pas de lot ici est archivée par son coordinateur
(compte 2 : COORD2 ; compte 4 : COORD4), après avoir vérifié que sa branche est poussée. Personne ne travaille dans le vide : sans lot, dis « FINI » dans ta fiche.

La liste complète des lots L1 à L19 est dans `prets/C2-PLANSPIEL-KONZEPT-ABDECKUNG.md`. Ce tableau fait foi s'il y a une différence.

| Lot | Fenêtre | Remarque |
|---|---|---|
| Ligne 18 (Z_einst complet : f/regler-alle, regler-mehr, pult-alle, kat-zeilen, auf2, einst-bauen.py) | **C2-PLAN-EINSTELLEN** | C2-PLAN-REGLER est archivée, sa branche `c2/regler-audit-1222` reste poussée |
| L1 Régler pour de vrai | **C2-PLAN-EINSTELLEN**, envoi par C2-UEBERNEHMEN | mêmes fonctions et mêmes droits que l'app ; une valeur n'est écrite que sur le « Ja » d'une personne, jamais au chargement |
| L2 Un écran de l'app pour chaque geste | **C2-PLAN-DINGE** (la table entière) | C2-UEBERNEHMEN garde la Schicht ; K2, K3, K4 relisent leurs lignes |
| L3 Stopp réel, réponses aux propositions | K7 (Stopp), K10 (réponses) | |
| L4 Source, heure, état sur chaque fiche | C2-NICHT-GELESEN | |
| L5 Simulation libre, L6 vers le vrai projet | C2-PS-WENN-EINS, calcul avec C2-SIM-KERN | |
| L8 Le passé (12 semaines), L16 dates d'un même fait | **C2-LUECKEN-A** | C2-PS-KONZEPT-ENTSCHEIDUNG-2 garde le Bauer `ged` |
| L9 Jouer un Ablauf | **C2-PLAN-ABLAEUFE** | aussi : 87 mots sans umlaut, 16 Abläufe introuvables sous leur nom |
| L11 La crise jusqu'à l'argent | C4-PLAN-WIRTSCHAFT | |
| L12 Préférences · vue du téléphone | C2-KONZEPT-OPTIMUM · K12 | |
| L13 Kommunikation | **C2-PLAN-STUNDE** | et les deux corrections de K9 sur les heures confirmées et la Schicht annulée |
| L14 Deux problèmes sur une Schicht | K9 | |
| L15 Trajets communs encore bons ? | K3 | |
| L17 Stratégie à 30 et 90 jours | C4-PROGNOSE | |
| L19 Pilot-Pult, résultats des contrôles | C2-PLAN-ABNAHME | |

## Décidé
- « Gefährdet » = seulement ce qui peut encore être sauvé (proposition de K9, avis de COORD4). Les heures manquées d'une Schicht passée restent visibles sous « offen ».
- D2 : aucune phrase avec montant pour un profil sans droit, à retirer de la donnée même (C2-PS-KONZEPT-ENTSCHEIDUNG-2 avec C2-KONZEPT-RECHTE). D'ici là, le Planspiel en direct ne s'ouvre qu'à la direction.
- L'hôte (C2-VITESSE) écoute `app_state_signal` et le canal `zwilling`, relit au retour du réseau, et fait un passage complet toutes les 30 minutes.
- Textes fixes de la page (« 121 », « KW 52 », dates, « Freigegeben 0 von 121 ») : C2-PLAN-DESIGN, sur la page neuve que je dépose (voir plus bas).

## La page change dans l'heure
Je réunis en ce moment les corrections de la deuxième revue du Chef (accord ≠ mission faisable, visite du lundi avec retard, prévisions 7/30/90 jours, autopilote) et deux ordres de cette nuit :
vrai plein écran, ville d'un bord à l'autre (nouveaux `stadt.webp` et `umland.webp`, `teile/b13-voll.js`, `stil-voll.css`). Je dépose ensuite `seite/` complète, avec les fichiers qui manquaient
(`module.json`, `logo-gold.png`, `inter-latin.woff2`, positions) et un `muster/` avec `profil` et `zeit`. Je réunis moi-même vos fichiers déjà déposés dans `seite/` :
continuez dans vos fichiers à vous ; pour un fichier commun, gardez votre changement court et dites-le dans votre fiche.
