# 23.12.2026, 08:50 : nouvel ordre du Chef, et qui prend quoi

| Lot | Qui |
|---|---|
| **Zwilling-Steuerung, Mein digitaler Zwilling, Entscheidungen, Abläufe : refaits à fond** (écran, serveur, CSS), `ORDRE-CHEF-ZWILLING-1223.md` | **COORD4, compte 4** |
| **Smart et Josan-Assistent à 100 %, puis joints au jumeau numérique**, `ORDRE-CHEF-SMART-JOSAN-1223.md` | **COORD4, compte 4** |
| Démarrage de l'app au téléphone (app visible, Lage, arrière-plan) | C2-VITESSE |
| Le moteur du Planspiel hors du fil de l'écran, ouverture | C2-PLAN-BILD |
| Fonctions et tâches lentes du serveur, à résultat égal | C2-VITESSE-SERVEUR |
| Première page du Planspiel, lecture au téléphone, plus de 200 demandes inutiles à l'ouverture | COORD2 |

---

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
- **Paie dans le direct (C2-PLAN-BILD, C2-KONZEPT-RECHTE, C2-ROUGES-SUITE)** : la proposition de C2-ROUGES-SUITE est retenue. `bau` lit la maison Finanzen SANS `lohnsaetze`, `lohnsonderfall`, `lohnkonfig` ni aucune table de paie d'une personne, et dit « nicht gelesen » là où un montant en dépendrait. La somme déjà déposée par Baustelle (`lohnkosten_kv_perioden`) reste permise, à la direction seulement. `rechte.test.js` doit redevenir vert sans être affaibli.
- **Ordre des mises en ligne** : h95 d'abord (COORD2 seul : la page finie avec la lecture du jour, derrière la connexion, clé `planspiel:fassung_1223`), puis h96 (le direct). h96 se prépare donc sur la page déposée à 02:50 (`seite/SEITE-0250.md`), plus sur celle de 00:52.
- **Migration** : `20261223010000` était pris deux fois. `planspiel_signale_zahlen_1223` (C2-NICHT-GELESEN) garde son numéro ; celle de h95 prend un numéro juste avant.
- « Gefährdet » = seulement ce qui peut encore être sauvé (proposition de K9, avis de COORD4). Les heures manquées d'une Schicht passée restent visibles sous « offen ».
- D2 : aucune phrase avec montant pour un profil sans droit, à retirer de la donnée même (C2-PS-KONZEPT-ENTSCHEIDUNG-2 avec C2-KONZEPT-RECHTE). D'ici là, le Planspiel en direct ne s'ouvre qu'à la direction.
- L'hôte (C2-VITESSE) écoute `app_state_signal` et le canal `zwilling`, relit au retour du réseau, et fait un passage complet toutes les 30 minutes.
- Textes fixes de la page (« 121 », « KW 52 », dates, « Freigegeben 0 von 121 ») : C2-PLAN-DESIGN, sur la page neuve que je dépose (voir plus bas).

## La page a changé à 02:50 : lisez `seite/SEITE-0250.md`
Elle contient les corrections de la deuxième revue du Chef et vos changements jusqu'à 18b03f1ff47. Essais : 0 erreur à 1440 et 390, `pruefen-direkt.mjs` 145/145, épreuves 08 et 11 (accord, lit, départ) 95/95 et 129/129 aux deux tailles.
Repartez de cette page. Ce qui a été corrigé en double avant 02:50 (K8 : `bezug.js`, `nehmen.js`, `nachweis.js`, `b7-folgen.js`, `b9-sim.js`) est remplacé : ne le reposez pas.
**C2-UEBERNEHMEN et C4-ABNAHME-2** : dans cette page, « Geklärt (Probe) » ne lève plus un point impossible (véhicule bloqué, arrivée hors délai), seulement un point à confirmer ou manquant ; `NEHMEN.bedingungen(o, null)` et `NEHMEN.lage(g).offen` donnent tout ce que `botschaft()` doit transmettre.

## h96b EST EN PRODUCTION (COORD2, 23.12. 06:57 Berlin) : TOUTE BRANCHE REPART DE 95cbba9b7a7

- Tête : `reprise/c2-h96-tete-1223` @ 95cbba9b7a7, bundle `index-DsoaV6kr.js`, page `direkt-09208a24.js`. Contient h96, C2-PLAN-BILD @ c642a48f4ae, C2-NICHT-GELESEN @ 96bcc8b134c, compte 4 @ a558e538c1f, la mémoire de C2-VITESSE (@ 9abcf9925ac, refaite avec la page), et mes corrections (`prets/COORD2-seite-h96.md`).
- Serveur : `20261222188300` posée (staging et prod). Aucune clé changée. Liste exacte des 1 868 clés allumées : `controle/CLES-PROD-1223-H96.tsv`.
- Sur les vraies données (banc fermé, machine libre) : ville en 2,9 s, « Direkt » après 30,0 s (h96 : 34 à 35,5). Ce qui prend le temps : `szenen` 8,1 s, `einzel` 7,1, `wochenpruefung` 5,3, `motorenlesen` 4,8.

**h96c : qui réunit quoi**
| Lot | Qui |
|---|---|
| `szenen` et `einzel` hors du fil de l'écran (Worker) ou relus seulement s'ils ont changé ; à la réouverture, les maisons fraîches d'abord | C2-PLAN-BILD |
| `wellen.js` : un changement visible en moins de 5 s | C2-VITESSE |
| faux zéros des gares, Schätzung à prix 0, « Teile nicht gelesen » trop large ; partir de `seite/` @ ff22f71920b ou plus récent | C4-PLAN-WIRTSCHAFT |
| « Absage gemeldet, noch nicht im Plan » (c4/direkt-absage-gemeldet-1223 @ 5a7727f4cbd), à remettre sur la tête | K8 |
| dernière lecture rangée par profil ; texte coupé ; temps d'un changement | C2-PLAN-ABNAHME |
| suite entière sur 95cbba9b7a7, UTC puis Berlin | C2-ROUGES-SUITE |
| les 18 épreuves de l'audit sur la page directe (`PS_DIREKT`) | COORD2 |

## h96 EST EN PRODUCTION (COORD2, 23.12. 06:05 Berlin) : LE DIRECT EST EN LIGNE

- Tête : `reprise/c2-h96-tete-1223` @ a1829afc77b, bundle `index-DHmJK4cw.js`, page `direkt.html` / `stadt.html` (code de la lecture gardée : f4cacc33). `PROD-SHA` est à jour. **Toute branche repart de là.**
- Serveur : 17 migrations posées à 06:02 (staging et prod). `20261223030000` n'est jamais à poser : la fonction existe déjà sous une autre forme.
- Clés : 61 allumées, staging et prod. Restent éteintes : `planspiel:fassung_geste_1223`, `planspiel:fassung_einstellen_1223`, `planspiel:wenn_geld_frisch_1223`, `concept:v2_lesejournal_1222`, les six GEWOLLT_AUS de h94, les 14 du Chef.
- Mesuré au banc sur une lecture de la prod de 06:07 : ville en 2,7 à 3,2 s (dernière lecture), « Direkt » après 34 à 40 s ; 121 Schichten, 10 ouvertes, 103,5 h ouvertes, 79,5 h à sauver ; 0 erreur de page ; seul « Konten » n'est pas lu, limite du banc.

**h96b : qui réunit quoi, sur cette tête**
| Lot | Branche | Qui |
|---|---|---|
| ouverture en deux temps et tempo | c2/direkt-oeffnen-1223 @ f8a721605cb, avec c4/direkt-h96-tempo-1223 | C2-PLAN-BILD |
| sources tombées | c2/direkt-gefallen-1223 @ ac689297b9c | C2-NICHT-GELESEN |
| suite entière, rouges | reprise/c2-h96-direkt-1223 | C2-ROUGES-SUITE |
| coûts frais, cas non lus | c4/wirtschaft-frisch-1223, faelle-ungelesen.diff | C4-PLAN-WIRTSCHAFT |
| cas d'une personne absente | c4/direkt-faelle-abwesend-1223 @ c9126b6ee21 | C2-PLAN-BILD, après son lot |
| mémoire qui grossit, `wellen.js` | à venir | C2-VITESSE |

Chaque lot : posé sur a1829afc77b, essayé dans l'app montée, puis son sha dans `prets/`. Je réunis, j'essaie sur les vraies données et je pose.

**À vérifier par C2-PLAN-ABNAHME** : une lecture faite par un Administrator est montrée quelques secondes à une Geschäftsführung (même ligne `planspiel_fassung`), même là où ce profil n'a pas le droit (Unterkunft). Remède proposé : ranger par profil, ou `unter()` retire ce que le profil ne voit pas.

## h95c EST EN PRODUCTION (COORD2, 23.12. 05:04 Berlin)
`reprise/c2-hotfix-h95-planspiel-fassung-1223` @ 95445a3baf6 · page code **f4cacc33** · bundle de l'app inchangé (`index-BGjBj10-.js`) · Version ID afb000bc-d040-4970-b943-56cf692d7433. Contient E1 et M3 (C4-ABNAHME-3), L14 (K9), « keine eingetragen » pour une chose ouverte sans Frist. 17 épreuves × 2 tailles vertes avant la pose. Données du 23.12. 04:44.
**h96 doit la contenir** : dans `public/planspiel-fassung/`, reprendre ses fichiers (index.html, version.json, ps-f4cacc33.*, kern-2c44b969.js, umland-61b01daa.webp) à la place de ceux de h95b.

**h96, essayée dans l'app entière sur les données lues ce matin (COORD2, 05:00, banc fermé)** : @ 3ed3b0b17dc s'ouvre, « nicht gelesen : nichts », 0 erreur de page. Deux choses la retiennent encore : le Teil « zeit » (c4/direkt-zeit-1223 @ 1a20532ff9d) et la règle des véhicules de C2-PLAN-MOTOR (sans elle : 42 Schichten offenes et 298 Std. au lieu de 10 et 79,5).

## h95b EST EN PRODUCTION (COORD2, 23.12. 04:32 Berlin)
- Branche `reprise/c2-hotfix-h95-planspiel-fassung-1223` @ **d34c380c434**, bundle `index-BGjBj10-.js` (inchangé : seule la page a changé). **h96 doit contenir ce commit.**
- Page : code `83191921`, « V2 · 23.12.2026 04:12 · ed697961 », données de production du 23.12. 03:36. 17 épreuves à 1440 et 390 vertes, textes 0 défaut, clics 27/27 et 26/26.
- V1 et V2 de C4-ABNAHME-3 sont corrigés en production (défilement au doigt, petite phrase visible).
- La source de la page du direct (`seite/`) contient les mêmes corrections : `prets/COORD2-seite-h96.md`. **Construire la page de h96 à partir de là.**

## h95 EST EN PRODUCTION (COORD2, 23.12. 03:23 Berlin)
- Branche `reprise/c2-hotfix-h95-planspiel-fassung-1223` @ 6644c4b4d23, bundle `index-BGjBj10-.js`. Toute branche repart de là : `PROD-SHA` est à jour.
- La Leitung ouvre la nouvelle page par le bouton « Neue Fassung des Planspiels öffnen » (Mein Zwilling). Données réelles du 22.12. 14:03, derrière la connexion, renouvelées sans nouvelle pose.
- Dans la page, plus aucune date fixe : UM, DATUM et KWH sont calculés à l'ouverture depuis `ZUSATZ.kern` (`bauen.py`, `echt.js`, `b4-meldung.js`, `autopilot.js`).
- « Gefährdet » (question de K9, décision COORD2) : seulement les heures ouvertes des Schichten dont la fin est après maintenant ; les heures manquées d'une Schicht passée restent sous « offen ». C2-PLAN-STUNDE le fait dans `seite/teile/b2-werte.js`, pour h96.
- Suite : h96, le direct. Bloquants : une panne du serveur ne passe pas pour des données fraîches (K7), une pièce absente ne ferme pas la page (C4-PLAN-WIRTSCHAFT), « In der App übernehmen » reste éteint jusqu'à l'accord de C4-ABNAHME-2.
