# PLANSPIEL EINGESTELLT — inventaire et réglage (C2-PS-EING, 21.12.2026)

Fenêtre : C2-PLANSPIEL-EINGESTELLT (compte 2). Base : prod `ea05d52206` (reprise/c2-hotfix-h68-1221). Lecture du code seulement ; aucune donnée réelle, aucun nom, aucun montant.

Demandes du Chef (21.12) traitées ici : « tout le Planspiel eingestellt : Sollwerte, signaux, Abläufe, tout interconnecté » ; « chaque paramètre a un réglage standard ou automatique et marche d'abord avec lui » ; « automatique jusqu'au niveau 4 ».

## 0. Résumé chiffré

| Famille | Total | Réel / vivant | Statique ou mort | Sans valeur / sans déclencheur |
|---|---|---|---|---|
| Paramètres réglables (Sollwerte, seuils, Fristen, niveaux) | 18 familles | 13 ont un standard ou une règle auto | — | **5 sans valeur** : Gesamt-Ziel, Autopilot par domaine (« nicht eingestellt »), Frist d'étape sans `frist_werktage`, Frist « Schritt » de la Bedingung system, Soll des Bedingungen (refusé par conception) |
| Signaux (tours de la ville) | 46 | 0 calculé (couleur figée dans `daten.json`) ; la répartition (qui reçoit) est réelle dans le lecteur O2 | 46 statiques | **23 ne déclenchent rien** (20 « startet », 3 « meldet ») |
| Signaux V2 (`signale1216`) | 117 | 0 compteur | 117 tables | **117 ne lancent aucun Ablauf** |
| Ereignisse | 10 | 10 compteurs réels (`n3_ereignis_starts_lesen`) | — | 5 départs réels ; 2 incohérences (`unfall`, `chat_problem`) |
| Abläufe dessinés (voies de la ville) | 53 | 0 n'agit (Züge « erfunden ») | 53 | 3 sans départ ; **les 53 disparaissent avec `planspiel:pupitre_1217` AN** |
| Abläufe catalogués | 534 (1216) / 700 (1217) | 6 gestes de réglage + 5 départs Ereignis + 38 Auslöser Vernetzung agissent | — | catalogue 1217 sans champ `ausloeser` |
| Drähte | 183 | **147 vivants** (produisent une proposition) | **13 morts** (11 niveau 0, 2 sources hors app) | **23 ouverts** (sans décision connue) |
| Niveaux d'autopilot | 12 domaines/gestes | Plan, Terrain, Res, Verw, Komm, Netz, LN, Zentrale : max 4 | — | Lohn 1, Lexoffice jamais, Tausch jamais, Projekte 2, Geld (clé aus), nouveaux gestes V2 interdits |

Défaut de niveau aujourd'hui : **trois valeurs différentes** — Steuerpult `stufe.js` 1, V2 `zulaessigkeit.js` 2, serveur `coalesce(…,2)` avec un seed global 4 / Projekte 2.

## 1. Paramètres (Sollwerte, seuils, niveaux) — Standard / Automatisch / Manuell

| Paramètre | Défini où | Standard aujourd'hui | Règle automatique | Marche sans réglage manuel ? | Ce qui manque | Après paquet 1 (clé `planspiel:eingestellt_1221`) |
|---|---|---|---|---|---|---|
| Gesamt-Ziel | table `zwilling_soll` (migr. 20261213060000) ; `lesen/regelkreis.js` | aucun | aucune | **non** : « kein eigenes Ziel », compté « nicht gemessen » | valeur standard | **95 % Standard** (proposition, §5) ; Automatisch = médiane des 4 meilleures semaines sur 12 du maillon 7 si l'hôte la passe |
| Soll maillons 2–7 | `zwillingRegler/stundenKette.js` SOLL_QUELLEN, STARTWERTE | 100/97/97/95/95/95 % | oui (leitung → vertrag → fristen → gesamt → historie → start) | oui dans l'app ; **non dans le Planspiel** (Regelkreis lit seulement les lignes réglées) | brancher la cascade | **branché** : Manuell → Automatisch (Gesamt-Ziel, historie) → Standard |
| Soll maillon 1 (LV) | `leitstand/bedingungParameter.js` | contrat | oui | oui | — | — |
| Soll des 8 Bedingungen | Regelkreis | aucun | non | refusé par le serveur sous Q1 | voulu | inchangé |
| Ziele par profil (%) | `zwilling_regler_ziel` (20261213090000) | 90 | médiane 4 meilleures / 12 | oui | — | — |
| Schwellen des objectifs | `leitstand/ziele.js` SCHWELLEN | concept ch. 11 | non | oui | — | — |
| Fristen (relances, TÜV, Nachweis…) | `leitstand/fristenWirken.js` | « hier » codé | non | oui (« Standard ») | — | — |
| Frist d'une étape | serveur (frist_werktage du modèle) | aucune | oui (modèle) | oui si le modèle en a | standard quand le modèle n'a rien | paquet 2 (proposition : 2 jours ouvrés, la valeur la plus fréquente des SCHWELLEN) |
| Bedingung-Vorlauf | fristenWirken | 28 jours | non | oui | — | — |
| Frist « Schritt » Bedingung system | `bedingungParameter.js:18` | vide | non | affichage vide | valeur | paquet 2 (même proposition) |
| Eskalation (paliers) | migr. 20261204100050 | échelle serveur | non | oui | — | — |
| Selbstständigkeit globale / Bereich | migr. 20261214120200 seed | global 4, Projekte 2 | non | oui | — | origine affichée (paquet 2) |
| Steuerpult : Stufe par Ablauf | `lib/vernetzung/stufe.js` stufeFuer | **1** | héritage chaîne/domaine | oui | — | **Standard 4** dans le Planspiel, origine affichée |
| Plafond par Ablauf | `pupitre.gen.json` | calculé | build | oui | — | — |
| Autopilot par domaine | RPC `autopilot_stufen_lesen` | `{}` | non | **« nicht eingestellt »** | valeur | **Manuell si réglé, sinon Stufe 4 · Standard** |
| Schutz-Regler | `stufe.js` netzDeckel | Lohn 0, Schutz 2, sinon 4 | non | oui | — | — |
| Stufe V2 (admissibilité) | `v2/autonomie/zulaessigkeit.js:45` | **2** | non | oui | incohérent avec 1 et 4 | paquet 2 (voir §4) |
| Messung veraltet | stundenKette FRISCH_STUNDEN | 24 h | non | oui | — | — |

Libellés d'origine aujourd'hui : sept vocabulaires (« Grundeinstellung », « Startwert des Konzepts », « Ausgangswert », « (Standard) », « nicht eingestellt »…). Paquet 1 : triplet **Standard / Automatisch / Manuell** (champ `einstellung`) dans Regelkreis, Steuerpult, Zentrale.

## 2. Signaux

| Signal | Source réelle | Calculé sur données réelles ? | Affiché où | Déclenche | Si lecture échoue | Ce qui manque |
|---|---|---|---|---|---|---|
| 46 tours (schicht_problem, ln_fehlt, kraftstoff_offen…) | `daten.json` (instantané 1204) | **non** (couleur figée) | tours de la ville, fiche `sig.<typ>` | 20 « startet », 3 « meldet », **23 rien** | rien lu, rien ne tombe ; chiffres inventés masqués seulement avec `fix:planspiel_keine_fakezahlen_1219` | lampe calculée sur la vraie file des signaux ; fil vers un Ablauf pour les 23 |
| Les mêmes 46 (lecteur O2 `lesenSignale`) | `zwilling_katalog_stand` + entscheidungen/roles | oui (répartition) ; pas de compteur | onglet Einstellen | rien | « nicht gemessen » | compteur d'occurrences |
| 117 types V2 (`signale1216/signalPlan.js`) | table du code | non (qui/canal/moment) | fiche signal, Mein Zwilling | **rien** | retour aux 46 | lien signal → Ablauf (104 ont déjà `Ablauf#Schritt`) |
| 10 Ereignisse | `zwilling_ereignis_profile` + `n3_ereignis_starts_lesen` | **oui** (compteurs) | fiche Ereignis | 5 départs serveur | « nicht gemessen » | `unfall` → arbeitsunfall (ville dit oui, lecteur dit non) ; `chat_problem` jamais affiché |
| Signaux des intérieurs | Glocke de la personne | oui | section Signale | rien | « nicht gelesen » | — |
| Signaux du Netz (MotorPult) | Verlauf du Netz | oui | pupitre | rien | à vérifier (vide ≠ non lu) | distinguer vide / non lu |
| Klingel | temps réel | oui | bandeau Live | relecture | « nicht gelesen » | — |

## 3. Abläufe

| Ablauf | Étapes | Déclencheur | Relié signal / Sollwert ? | Agit vraiment ? | Visible dans la ville ? | Ce qui manque |
|---|---|---|---|---|---|---|
| 53 voies (`daten.json`) | ≈ 250 | 183 fils statiques ; 3 sans départ (`altfall_klaerung`, `ausschreibung_angebot`, `steuer_finanzamt`) | signal : 20 ; Soll : 53 « VORSCHLAG » | **non** | oui, **mais disparaissent avec `planspiel:pupitre_1217` AN** (AN en prod) | dessiner les Abläufe du catalogue 1217 en voies (C2-PLANSPIEL-VIVANT) |
| Lecteur O1 / « Du bist dran » | 53 / 252 | lecture | non | lecture réelle | fiche | — |
| Catalogue 1216 | 534 / 1376 | clic 430, écran 9, Ereignis 62, temps 2, suite 22, Lohn 9 | 74 avec signal V2 ; pas de Soll | non (description) | fiches | — |
| Catalogue 1217 (Steuerpult) | 700 / 1382 | **aucun champ `ausloeser`** | non | non | fiches, Steuerpult | reprendre les déclencheurs du 1216 |
| Départs par Ereignis | 5 + 1 melden | serveur | Ereignis | **oui** | compteurs | — |
| Auslöser Vernetzung (`lib/vernetzung/lauf.js`) | 38 (verw 37, plan 1) | **seulement à l'ouverture de Mein Zwilling** | niveau via stufeFuer | **oui** | quartier « Getan » | minuterie ; 10 tableaux `_AUSLOESER` vides (terrain, geld, netz, komm…) |
| 6 gestes H2 (Soll, Selbst, Fristen, Vertretung, Netz, Autonomie) | 1 | manuel | Soll oui | **oui (RPC)** | Einstellen | — |
| « Was läuft? » | — | — | — | lecture réelle | oui | — |

## 4. Niveaux d'autopilot par geste (jusqu'au niveau 4)

Échelle : ≤ 2 propose · 3 attend un Ja · ≥ 4 agit seul (opposition possible). **Effet hors app** marqué ⚠.

| Geste / domaine | Défaut | Max aujourd'hui | Ce qui bloque (fichier:ligne) | Pour aller au niveau 4 | Effet hors app |
|---|---|---|---|---|---|
| Lohn / paie | 1 | 1 | zulaessigkeit.js:52,115 ; autopilot.js:26 ; selbst.js:20 ; niveau4.js:55 ; tore.js:100 ; pupitre/regeln.js:7,39 ; SQL 20261214120200:111,118,301 ; 20261217202300:90 | retrait des gardes (fenêtre **C2-GARDES-RETRAIT**) + clé `vernetzung:wirkung_lohn_1217` | ⚠ paie |
| Lexoffice (Tankbelege) | proposition | jamais | zulaessigkeit.js:53,126 ; tore.js:49 ; SQL 20261214160200:24,30,37,66 | C2-GARDES-RETRAIT (inverse de 20261214160200) + clé `autopilot:geld_1214` | ⚠ **argent vers Lexoffice** |
| Geld (hors Lexoffice) | global | proposition (clé aus) | `autopilot:geld_1214` aus ; pupitre/regeln.js:13 ; 20261204200000 (Netz argent ≤ 1) | allumer `autopilot:geld_1214` (COORD2) ; Steuerpult : rendre Geld réglable (paquet 3) | écritures comptables dans l'app |
| Projekte | 2 | 2 | projekte.js:61,64 ; zulaessigkeit.js:46,86 ; niveau4.js:56 ; pupitre/regeln.js:59,62,72 ; SQL 20261218600000:54-62 ; seed 20261214120200:62 | inverse `supabase/rollback/20261218600000_projekte_deckel_inverse.sql` + constante client (C2-GARDES-RETRAIT) ; ne pas allumer `concept:v2_projekte_deckel_1219` ni `fix:planspiel_max_ohne_projekte_1220` | ⚠ documents client |
| LN nachtragAbrechnen | Standard | 2 | 20261218600000:8,56 | idem Projekte | ⚠ facturation |
| Plan : inscrire un Tausch | bouton | jamais | tauschAuto.js:22,59 ; zulaessigkeit.js:54 ; tore.js:43 | C2-GARDES-RETRAIT | ⚠ **écrit dans le vrai plan** |
| Plan (autres) | global | 4 | 5 seulement avec seuil | — (déjà 4) | ⚠ vrai plan, Glocken aux salariés |
| Terrain / Res / Verw | global | 4 | client/irréversible : 24 h d'opposition (zulaessigkeit.js:49,186 ; tore.js:35,119) | — (4 ; l'opposition reste possible, c'est la définition du niveau 4) | ⚠ demandes aux salariés |
| Komm | global | 4 | idem | — | ⚠ **messages et push aux salariés** |
| Netz / Abläufe | clé maîtresse | 4 (moteur 0–3) | 20261201001000:31-41 ; 20261217202000 (plafond par Ablauf) | — | selon l'Ablauf |
| LN (Vernetzung) | global | 4 | clés de la Vernetzung | — | — |
| Zentrale | Bereich | 4 | — | — | — |
| Lignes « eigene » | 2 | 2 | SQL 20261214120200:99,233 | allumer `fix:selbst_eigene_1219` (migr. 20261219660000 à poser) | — |
| Drähte | proposition | 1 | regelkreis.js:378 ; drahtVorschlaege.js | paquet 4 : un fil vivant démarre l'Ablauf au niveau de cet Ablauf | selon l'Ablauf |
| Nouveaux gestes V2 | interdits ; 2 si non lu | aucun | tore.js:104 ; zulaessigkeit.js:125 ; glossar.js:51 ; v2/ausfuehrung/voreinstellung.js:16,27 | C2-GARDES-RETRAIT (règle « chaque geste évalué un par un ») + défaut 4 | selon le geste |

Le défaut d'exécution **réelle** (lib/vernetzung `automatikStufe` : « Standard = faire comme aujourd'hui ») n'est PAS changé par le paquet 1 : il ne touche que le Planspiel. Le passage du défaut réel à 4 (paquet 2) fera partir seuls les gestes ⚠ ci-dessus : à allumer par COORD2 en connaissance de cause.

## 5. Valeurs proposées (absentes du concept) — à faire trancher par le Chef, sans bloquer

| Paramètre | Valeur proposée | Justification |
|---|---|---|
| Gesamt-Ziel (standard) | **95 %** | = Startwert du dernier maillon (concept ch. 11) et l'exemple « G = 95 % » du concept Q1 (`q1Konzept.js:172`) ; dès 4 semaines de données : médiane des 4 meilleures sur 12 (règle de l'app) |
| Niveau standard de tout Ablauf / domaine | **4** | ordre du Chef du 21.12 (« automatique jusqu'au niveau 4 ») |
| Frist d'une étape sans `frist_werktage` | **2 jours ouvrés** | valeur la plus fréquente des SCHWELLEN du concept ch. 11 (`leitstand/ziele.js:35`) |
| Frist « Schritt » de la Bedingung system | **2 jours ouvrés** | idem |

## 6. Paquets

| Paquet | Branche | Contenu | État |
|---|---|---|---|
| 1 | `c2/ps-eingestellt-p1-1221` | clé `planspiel:eingestellt_1221` : module pur `lesen/einstellung1221.js` ; Regelkreis (Ziel jamais vide), Steuerpult (Standard 4), Zentrale (plus de « nicht eingestellt ») ; triplet Standard/Automatisch/Manuell ; banc « Planspiel neuf » | **PRÊT @2ae21b185a** |
| 2 | `c2/ps-eingestellt-p2-1221` | défaut 4 unifié (zulaessigkeit, voreinstellung, stufe.js côté exécution, SQL coalesce) sous clé ; Fristen d'étape standard ; anteile réels passés au Regelkreis ; origine affichée dans l'hôte | à faire |
| 3 | `c2/ps-eingestellt-p3-1221` | signaux : lampe des 46 tours calculée sur la vraie file ; fils signal → Ablauf pour les 23 + 117 V2 ; Ereignisse `unfall`/`chat_problem` | à faire |
| 4 | `c2/ps-eingestellt-p4-1221` | Drähte : 23 ouverts décidés « ja » niveau du Ablauf ; Auslöser sur minuterie ; déclencheurs 1217 | à faire |

## 7. Qui touche quoi (coordination)

| Fenêtre | Fichiers |
|---|---|
| C2-PLANSPIEL-EINGESTELLT (ici) | `src/modules/planspiel1215/lesen/{einstellung1221,regelkreis,pupitre,zentrale}.js`, leurs bancs ; plus tard `v2/autonomie/zulaessigkeit.js` (défaut seulement), `lib/vernetzung/stufe.js`, `signale1216/`, `lib/zwilling/draht*` |
| C2-PLANSPIEL-VIVANT | `host/` de la ville (planspiel.gen.js, voies, Züge, animation) — je n'y touche pas |
| C2-INTERIEURS-COMPLETS | `lesen/innen/**`, `host/innen*` — je n'y touche pas |
| C2-GARDES-RETRAIT | les gardes Lohn / Lexoffice / Tausch / Projekte / nouveaux gestes (client et SQL) — je ne les retire pas, je les liste (§4) |


## 22.12 — Relevé réel des réglages et suite
Voir `REGLAGES-ETAT-1222.md` (COORD2) : 4 165 réglages du Zwilling (12 sans valeur), 55 valeurs de fonctionnement hors catalogue (4 suspectes, 4 sans valeur), autonomie déjà au maximum pour 631 Abläufe sur 633 ; suite E1 à E7 après validation de la maquette.
