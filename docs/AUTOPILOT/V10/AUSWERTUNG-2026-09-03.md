# AUSWERTUNG DU 02–03.09.2026 — TOUTES LES CORRECTIONS, TOUTES LES RÉADAPTATIONS

Généré depuis les sorties des vagues d'agents et l'état de l'arbre au matin du 03.09.

## A. LES CORRECTIONS DE L'APPLICATION

| étape | agents | résultat |
|---|---|---|
| mesure (02.09, 20 h) | 32 | 245 défauts : 112 graves (73 confirmés, 39 réfutés), 133 moyens/bas |
| réparation, trois vagues (02.09, soir) | 45 | 194 réparés, 37 refusés (scénario sans producteur → tests sains), 32 renvoyés |
| la session, six derniers rouges | — | euro dans statistik, plancher TÜV, Q21 dans n194, G10, i18n, une preuve retournée |
| un agent par banc (03.09, nuit) | 42 | 146 preuves réparées, 39 devenues saines, 13 laissées, 31 questions à le propriétaire |
| les 31 décisions (03.09, matin) | 15 + session | toutes tranchées sur recommandation ; 111 points posés, 4 migrations appliquées (57), 82 remarques hors propriété |

Suite complète au dernier passage : 790 fichiers verts, 10 990 tests, 7 preuves encore debout. Registre : 69 des 73 clefs de campagne fermées par relecture du banc, 4 ouvertes.

### Ce qui n'est PAS encore corrigé (inventaire du 03.09, 09 h 30)

Sept preuves `it.fails` tiennent encore, et neuf renvois des agents d'implémentation sont du travail réel. Tout est petit, tout est nommé :

- **sentinelle ⑧** — la bibliothèque compare au brut (Q6), mais le point d'appel dans LohnBereich.jsx lui passe encore la somme de TOUTES les lignes : passer `zeilen`, retourner la preuve.
- **r06-monatsabschluss ⑥** — la garde est obligatoire depuis ce matin (Q29) : la preuve doit se retourner.
- **r10-ist-zeiten-ampel** — Q27 est posée (date de bascule au 01.09) : adapter la preuve au chip nouveau.
- **r06-entzogene-recht ③** — `rechtEntzogenNotif` existe (agent notifications) mais `saveRollen` ne l'appelle pas encore : les deux agents ont couru en même temps. Câbler l'appel, retourner la preuve.
- **rollen-lohnsaetze ①②③** — Q15 est appliquée (lohnsatz.select) : ① et ② se retournent contre la migration 20260903091000 ; ③ (la fusion client des Stammdaten) reste à juger sur le code.
- **Q22, moitié écran** — `urlaubJahrUebernehmen` existe dans le repository ; il manque son hook (verwaltung/hooks.js) et l'appel à l'ouverture d'une fiche dont l'année est passée.
- **Q21, la fonction Edge** — `supabase/functions/notify/index.ts` ne route pas encore l'adresse `konto:<id>` (400 « unbekanntes Format »).
- **Q23, les lecteurs** — `calcFuelWeek` écrit `proTag` ; trois lecteurs d'App.jsx (rapport WhatsApp, KPI de semaine, prévision) et `buildGeld` lisent encore la semaine entière ; la démo n'a pas de `proTag`.
- **Q7 bis** — `TeamleiterBereich.jsx` appelle `zielStatus` sans `wer` : la trace retombe sur le rôle. Et `todoLoeschen` doit émettre `aufgabeGeloeschtNotif` (renvoi 13, la fonction existe).
- **Q3 bis** — DiagnoseView signe encore trois gestes en dur avec le rôle « Administrator » (démo on/off, Werksreset) au lieu de la personne.
- **Q5** — le banc de l'outil `avances-doppelt.mjs` n'est pas écrit.
- **Les 4 clefs du registre** encore ouvertes : K-1462, K-1463 (écritures muettes restantes), K-1468, K-1469 (compte de congés).

## B. LES RÉADAPTATIONS DE L'INSTRUMENT (la V10)

| vague | agents | corrections | fichiers | remarques |
|---|---|---|---|---|
| Fable, 03.09 01 h | 33 | 0 — morte sur la limite de session, huit fichiers à moitié écrits, repris par la vague suivante | — | — |
| la nuit des 112, Opus | 111 | 1190 | 211 | 618 points nommés |
| mise à jour aux updates, 05 h | 15 | 0 — morte sur la limite de session (reset 6 h 20), quatre fichiers repris à la main | — | — |
| état final, 09 h | 13 | 147 | — | 79 points nommés |
| la session | — | contrat du worker < 5000 caractères, logique du moteur, quota de sortie (couloir A à 3 h, 48 mesureurs/jour), registre fermé par relecture | | |

ESLint propre sur tout `scripts/v10` ; les 20 bancs qui gardent la V10 sont verts (193 tests). Les modèles n'ont pas bougé : opus juge, sonnet mesure, rien n'utilise Fable.

### Ce que la nuit des 112 a trouvé, par famille

- le sol non rendu : une sonde qui écrit en production restaure dans un finally, jamais sur le seul chemin heureux
- la cécité du mois : une sonde choisit son mois avant de lire, par l'outil partagé lohn-monat-suchen
- les sélecteurs morts : des classes et libellés disparus de src faisaient crier l'instrument sur une app saine
- les catch silencieux : une panne de git, de Chrome ou du réseau se racontait comme une mesure
- les profils Chrome en chemin relatif (K-0997), l'horloge UTC qui datait la nuit à la veille
- dans la série : un timeout de 75 min se classait OK, le dossier trop gros n'était jamais mis de côté

### Ce que la vague finale a posé (extraits)

- **moteur-serie** · scripts\v10\moteur\serie.ps1 — EN-TETE (l.20-54) porte a l'ETAT FINAL du 03.09 : « LA CAMPAGNE DES AGENTS EST FINIE » ; ENTSCHEIDUNGEN-31-2026-09-03.md ajoute a la liste des rapports ; la suite passe de 772 fichiers / 10 789 verts a 790 fichiers / ~10 975 verts (les deux etats d'avant garde
- **moteur-serie** · scripts\v10\moteur\serie.ps1 — LE FAIT LE PLUS FAUX, corrige (fin de l'en-tete) : le script annoncait « 31 regles ATTENDENT LA DECISION de le propriétaire » et disait au tick de les nommer « en attente ». Elles sont TRANCHEES ET POSEES depuis ce matin (reponse en bloc de le propriétaire, 15 agents d'implem
- **moteur-serie** · scripts\v10\moteur\serie.ps1 — BORNE DE TEMPS DES 75 MIN (l.538 s.) : le tarage cite desormais 790 fichiers / ~10 975 verts (772 / 10 789 garde en parenthese). Les 75 min, les 2-3 min a vide et les 6-10 min sous charge sont INCHANGEES — le raisonnement (4 a 20 min de vitest dans un tick, ta
- **moteur-serie** · scripts\v10\moteur\serie.ps1 — CE QUE LA SERIE LIT DANS UN BILAN VITEST (bloc des 60 dernieres lignes, l.612 s.) : 772/10 789 -> 790/~10 975, ONZE -> SEPT « expected fail », echelle completee (469 le 02.09, 98 dans la nuit, 11 plus tot ce matin, 7 maintenant). La garde de fond est reaffirme
- **moteur-serie** · scripts\v10\moteur\serie.ps1 — MOTIF DE SESSION du BLOCKED (l.676 s.) : la justification du garde citait « ses 16 phrases traduites dans les SIX langues, les deux listes de dette vides » — faux depuis Q24. Reecrite sur l'app d'aujourd'hui (banc agenten-r23-anmeldeschirm-sechs-sprachen : 22 
- **moteur-ronde-logik** · scripts\v10\moteur\ronde.mjs — En-tete, seuils de la suite : « 772 fichiers, 10 789 verts, 11 expected fail » -> 790 fichiers, ~10 975 verts, SEPT expected fail (98 cette nuit, 469 le 02.09). Les 790 fichiers sont comptes moi-meme sur l'arbre (src/**/__tests__/*.test.js).
- **moteur-ronde-logik** · scripts\v10\moteur\ronde.mjs — En-tete, la base : « garde VERTE a 54 migrations » -> 57, les quatre neuves nommees (20260903031700 profils, 090000 Q13 permissions miroir, 091000 Q15 lohnsatz.select, 092000 kosten_zuordnung_manuell en texte) ; empreinte des droits 6e27776a48da -> e1334423811
- **moteur-ronde-logik** · scripts\v10\moteur\ronde.mjs — En-tete, LA CLASSIFICATION : le bloc disait « TRENTE ET UNE regles sont OUVERTES et attendent le propriétaire » et « les trois profils ont un role mais ZERO permission — c'est Q13 ». Les deux sont faux ce matin. Reecrit : les 31 sont TRANCHEES ET POSEES (reponse en bl
- **moteur-ronde-logik** · scripts\v10\moteur\ronde.mjs — En-tete, bloc neuf « UNE CLEF FERMEE NE SE ROUVRE QUE SUR UN FAIT NEUF » : le registre refuse le re-constat d'une clef OUVERTE mais ACCEPTE celui d'une clef close (register.mjs l.197-205), donc rouvrir est un geste libre et c'est a la ronde de se l'interdire ;
- **moteur-ronde-logik** · scripts\v10\moteur\ronde.mjs — SEUIL CORRIGE (defaut reel, pas seulement une phrase) : MESS_WARTE_MAX_MIN valait 25 en dur et son commentaire se justifiait par « plus large que SCHLEUSE_MESS_MAX_MIN (15) ». Ce plafond vaut 45 depuis le 03.09 : l'attente etait donc devenue PLUS COURTE que ce
- **moteur-ronde-logik** · scripts\v10\moteur\ronde.mjs — Commentaire de PORTE_FILET_MIN : la tare citait « 772 fichiers / 10 789 tests » -> 790 / ~10 975. La valeur (75 min) ne bouge pas : porte.mjs a toujours ZEITBUDGET_MIN = 20 par marche (verifie), et la duree de la suite est inchangee (2-3 min libre, 6-10 sous c
- **moteur-ronde-logik** · scripts\v10\moteur\logik.mjs — En-tete « ce que la nuit des agents a change » : 772 fichiers / 10 789 verts / 11 expected fail -> 790 / ~10 975 / SEPT, et la chaine historique corrigee (98 cette nuit, 469 le 02.09).
- **moteur-ronde-logik** · scripts\v10\moteur\logik.mjs — En-tete des 31 regles : ajout de la 57e migration (20260903092000, kosten_zuordnung_manuell en texte) et de l'etat final de la garde — 57, VERTE, empreinte e1334423811b.
- **moteur-ronde-logik** · scripts\v10\moteur\logik.mjs — Commentaire de SCHLEUSE_MESS_MAX_MIN et bloc des motifs JETON/NETZ : « ~770 fichiers / ~10 700 tests » -> 790 / ~10 975 (deux endroits). Les valeurs (45 min, motifs ancres sur la parole du CLI) ne bougent pas.
- **moteur-ronde-logik** · scripts\v10\moteur\logik.mjs — MAX_MARKEN : ajout de `abschluss`. Les decisions du matin ont mis de l'argent dans la cloture du mois (Q26/Q29 garde obligatoire des deux verrous, Q30 la trace nomme le profil reel, Q49 la photo prend summe.brutto), or un dossier qui dit « Monatsabschluss » sa
- **porte** · scripts\v10\porte\porte.mjs — LE PLUS GRAVE — l'en-tete disait « 31 REGLES POSEES A LE PROPRIÉTAIRE, encore sans reponse » et posait la regle « tant que le propriétaire n'a pas repondu, ces 31 points se nomment en attente de decision, jamais en rouge — ni ici, ni dans une sonde ». Cette phrase commandait 
- **porte** · scripts\v10\porte\porte.mjs — Les 31 decisions listees nommement dans l'en-tete (Q1..Q31 + Q49), pour qu'aucune sonde n'accuse un ecran qui obeit : Datum unlesbar en Klaerung, demo deja allumee sans effet, Protokolle leeren sous motif+auteur, mention « Stunden gerundet angezeigt », avances
- **porte** · scripts\v10\porte\porte.mjs — RETRAIT DE LA LIGNE « SUSPENDUE » : l'en-tete gardait une exception disant que les trois profils rendus par la migration ont un role et ZERO permission, « c'est la question Q13, posee a le propriétaire ». Q13 est posee (migration 20260903090000_q13_drei_profile_rechte
- **porte** · scripts\v10\porte\porte.mjs — Seuils et chiffres de la suite remis a l'etat du 03.09 au matin, aux QUATRE endroits ou ils vivaient : 772 fichiers -> 790 ; 100 bancs d'agents -> 118 ; 10 789 verts -> ~10 975 ; 11 « expected fail » -> 7. Ajout de la maniere de relire le chiffre sans jouer la
- **porte** · scripts\v10\porte\porte.mjs — La phrase IMPRIMEE a l'ecran sous le bilan de P2 disait « pas un rouge : 11 le 03.09, 98 la nuit meme, 469 le 02.09 » — elle nommait un chiffre mort. Devenue « 7 le 03.09 au matin, 11 apres la nuit, 98 a 00:46Z, 469 le 02.09 ». Les commentaires de vitestBilanz
- **porte** · scripts\v10\porte\porte.mjs — GARDE DES MIGRATIONS : l'en-tete disait « passee a 53 le 02.09 puis a 54 le 03.09 » et donnait l'empreinte des droits 6e27776a48da. Mesure du jour (MIGRATIONS-WACHE-LETZTER-LAUF.json, 03.09 06:13Z ; 57 fichiers .sql comptes au depot) : 57 migrations depot ET b
- **porte** · scripts\v10\porte\porte.mjs — AMBIGUITE DE NUMEROTATION, jamais dite jusqu'ici : trois listes de questions coexistent (les 8 du 02.09 au soir, les renvois de la nuit, les 31 du 03.09 au matin) et elles se croisent sur les memes numeros sans parler des memes choses — « Q21 » vaut a la fois 
- **porte** · scripts\v10\porte\porte.mjs — Ajout au bloc des mesures : le dernier lauf (00:46Z) est ROUGE, et sa cause n'est PAS le code — Supabase repond HTTP 402 a tout, les 174 erreurs de console de P5 en descendent, P1/P2/P3/P4 etaient verts. Consequences mecaniques ecrites pour ne pas les redecouv
- **porte** · scripts\v10\porte\porte.mjs — Deux renvois de ligne morts, re-mesures : « schleuse.mjs l.140 » pour le refus de gib -> l.219 (`export function gib`, le refus est `if (inhalt.wer !== wer) return false`) ; « serie.ps1 l.335 » pour JOSAN_V10_PROFIL -> l.406 (la ligne qui compose `$psi`).
- **porte** · scripts\v10\porte\baumbewegung.mjs — SEPTIEME MAIN ajoutee a l'en-tete : la campagne est FINIE, et son chiffre final est plus gros que celui qui etait ecrit (245 mesures, 194 REPARES, 37 refuses en tests SAINS ; puis 42 agents un par banc ; puis 15 agents d'implementation ce matin, territoires di
- **porte** · scripts\v10\porte\baumbewegung.mjs — Le tarage cite pour ZEITBUDGET_MIN disait « ~770 fichiers, ~10 700 tests » : remis a 790 fichiers, ~10 975 verts et 7 « expected fail », avec les deux regimes (2 a 3 min machine libre, 6 a 10 sous charge). Le bullet sur le seau « expected fail » porte desormai
- **porte** · scripts\v10\porte\baumbewegung.mjs — Deux renvois de ligne re-mesures, et le piege nomme : « profil-couloir.mjs l.38 » designait en fait le profil MAITRE — le COULOIR du pool est l.42 (`join(homedir(), "JosanV10", "couloirs", …)`) ; « serie.ps1 l.393 » -> l.406.
- **balayage** · scripts\v10\balayage\migrations-wache.mjs — En-tete « OU EN EST LA GARDE » re-ecrit sur l etat reel : 54 -> 57 migrations, les QUATRE du 03.09 nommees une par une (031700 rolle_aus_drole, 090000 Q13 permissions miroir 0->3 / 0->4 / 0->3, 091000 Q15 lohnsatz.select, 092000 renvoi26 kosten_zuordnung_manue
- **balayage** · scripts\v10\balayage\migration-anwenden.mjs — En-tete « CE QU IL A DEJA POSE » : trois migrations -> six, avec les trois du matin et leur delta (54->55->56->57) ; « la garde se tient a 54, empreinte 6e27776a48da » -> 57 et e1334423811b. Correction de FOND : l en-tete presentait Q13 comme une question OUVE
- **balayage** · scripts\v10\balayage\filet-not-null.mjs — PORTEE : 53 -> 57 migrations. Les quatre du 03.09 sont examinees une par une et le fichier dit ce qu elles portent (corps de fonction + lignes profiles ; inserts dans role_permissions ; drop/create d une signature) : aucun create table, aucun add column, aucun
- **balayage** · scripts\v10\balayage\familie-i.mjs — L en-tete annoncait « 117 blocs, 6 candidats (1 directe, 5 indirectes), les six dans src/legacy/App.jsx » et, pour le marqueur de veille <x>Repository.<verbe>, « 0 bloc — pose pour ne pas devenir aveugle DEMAIN » puis « apres elargissement le compte reste 6 ».
- **balayage** · scripts\v10\balayage\familie-ii.mjs — Ajout d un bloc « ETAT MESURE » date, absent jusque-la (l en-tete ne portait aucun chiffre) : mesure refaite ce matin — 2057 exports dans 293 fichiers de production, 407 candidats sans lecteur de production, 95 que pas meme un banc ne nomme, 673 bancs ordinair
- **balayage** · scripts\v10\balayage\familie-iii.mjs — Ajout d un bloc « ETAT MESURE » date : 293 fichiers, 8 promesses au nombre introuvable, 143 textes « automatisch ». Note qui confronte l instrument aux regles du matin : Q1 (« Datum unlesbar »), Q4 (« Stunden gerundet angezeigt »), Q10 (case (offen) du PDF), Q
- **balayage** · scripts\v10\balayage\avances-doppelt.mjs — Reference de ligne recalee : la photo du mois clos est schnappschuss.lohn.abzuege a abschluss/logic.js l.207 (l en-tete disait l.188, perime depuis les regles du matin). Ajout d un bloc « DEUX REGLES POSEES LE MEME MATIN QUI CHANGENT CE QUE CET INSTRUMENT MESU
- **greffier** · scripts/v10/greffier/register.mjs — En-tete refait sur MESURE du 03.09 au matin (node, pas de souvenir) : KONSTATE.jsonl 1675 lignes / 2,89 Mo / dernier id K-1670 / 43 faits ouverts / 0 mis de cote, contre « 1581 lignes, K-1576 » avant. Repartition des art re-mesuree : 366 bericht, 343 zurueckge
- **greffier** · scripts/v10/greffier/register.mjs — L'en-tete dit maintenant l'etat FINAL de la campagne : 245 defauts, 112 graves (73 confirmes / 39 refutes), 194 repares par 45 agents + 37 refuses (bancs SAINS), 42 agents un par banc (146 preuves reparees, 39 saines, 13 laissees, 31 questions tranchees). 69 d
- **greffier** · scripts/v10/greffier/register.mjs — RIEN NE ROUVRE UNE CLEF CLOSE PAR ACCIDENT (le trou de mon angle) : troisieme etat ajoute, `geschlossenAus(alle)` / `geschlosseneEintraege(nom)` — une clef dont la derniere entree de vie est un `clot` (234 sur le registre reel). `schreibeEintrag` calcule ce tr
- **greffier** · scripts/v10/greffier/register.mjs — Le banc d'unicite ne fait plus paniquer un tick : mesure du jour, `pruefeRegisterIntegritaet('konstate')` rend DIX fautes et en rendra toujours dix — les cinq collisions d'avant le verrou (K-1169, K-1257, K-1266, K-1278, K-1299) et leur double « non monotone »
- **greffier** · scripts/v10/greffier/instruktion.mjs — LAGE_DER_SUITE (le bloc servi en tete de CHAQUE dossier instruit) reecrit sur l'app d'aujourd'hui : 790 fichiers / ~10 975 tests verts, 2 a 3 min machine libre et 6 a 10 sous charge (au lieu de « ~770 fichiers / ~10 700 tests, 6 a 10 minutes »), 118 bancs agen
- **greffier** · scripts/v10/greffier/instruktion.mjs — Section neuve « LES 31 REGLES SONT TRANCHEES ET POSEES — MESURE LA NOUVELLE » dans LAGE_DER_SUITE : les 31 decisions Q1..Q31 + Q49 servies en une ligne chacune (Datum unlesbar dans Lohn ▸ Klaerung ; demo idempotente ; motif+auteur sur Protokolle leeren ; menti

### Le quota de sortie, mesuré

Supabase a coupé le projet le 03.09 au matin (402, exceed_egress_quota). Cause : le couloir A jouait 34 sondes toutes les 10 minutes, chacune chargeant l'app (~1,5 Mo de magasin) : ≈ 4 900 chargements et ≈ 7 Go par jour, pour un quota Free de 5 Go par mois. Nuit du 02 au 03 : 22 tours et 143 mesureurs. Plafonné dans 8d0b9aa3 ; le propriétaire a passé le projet sur Pro.

## C. CE QUI SUIT

1. La Porte avec `--deploy`, lancée par le propriétaire à 09 h 22 : production sur l'état du matin.
2. Une dernière vague finit la liste A (sept preuves, neuf renvois), puis suite, commit, seconde Porte.
3. STOP retiré : la série choisit son Revier, batterie des axes puis transversal, sous le plafond de sortie.
## D. CORRIGÉ À MIDI — LA LISTE A EST FERMÉE

Quatorze agents Opus (« corrige tout », 03.09, 11 h 30) : la dette des écritures
muettes tombe de 77 à 5 (quatre lectures ou aides exemptées par Q8, plus six
faux positifs du détecteur, nommés avec leur motif) ; la moitié restante de Q15
lit les montants dérivés sur la photo de clôture ; les congés se lisent juste
hors de la fiche ; un compte désactivé ou supprimé prévient la personne ; les
rapports WhatsApp passent par le traducteur ; la corbeille des Aufgaben demande
confirmation ; la V10 aligne le temps d'attente de l'écluse et ne porte plus
qu'une vérité pour le frein des 48. Suite : 813 fichiers, 11 258 tests, zéro
preuve debout. Ce qui reste est le geste de le propriétaire : la seconde Porte et le
déploiement des deux fonctions Edge.
