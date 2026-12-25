# Smart et Zwilling, à fond (ordre du Chef, 24.12., 15:47) — fenêtres Fable 5.2

Le Chef n'est pas satisfait : « On peut faire plus que ça. » Aujourd'hui, le Zwilling calcule beaucoup et Josan sait beaucoup, mais il faut aller chercher l'un dans la ville et l'autre dans sa bulle. But : une seule tête, présente partout, qui prévoit, prépare, agit après « Ja », et apprend.

## Le concept accepté par le Chef (24.12., 16:05 : « Je suis d'accord pour le concept. On y va. »)
**Le Zwilling dirige, et il est partout.**
1. Dans chaque écran, pas seulement dans la ville : Wochenplan, Urlaub, Fuhrpark, Lohn, Unterkunft montrent ce que le Zwilling a déjà calculé. La ville sert à voir et à comprendre.
2. Il travaille avant toi : la nuit il simule demain et la semaine, le matin la solution est prête.
3. Des solutions complètes, pas des alertes : « 2 Schichten offen. Marco et Ali können. Auto, Bett und Nachweise sind geprüft. Ja? »
4. Un seul « Ja » règle toute la chaîne (plan, message, véhicule, lit, matériel, LN), un seul « Rückgängig » la défait.
5. Un but, trois plans complets, un choix, il exécute.
6. Sa liberté, domaine par domaine : il propose, il demande, ou il fait seul et rend compte. Le Chef seul change ce réglage. Lexoffice toujours manuel.
7. Meilleur chaque semaine : prévu contre réel, ce qu'il a appris se lit et se corrige.
**Réussi quand** : le matin, les problèmes du jour ont déjà leur solution ; un malade, et la solution complète s'affiche tout de suite ; une phrase à Josan, c'est fait partout après « Ja » ; le même chiffre partout ; personne ne cherche où cliquer.
**Premier travail : les moteurs existent mais sont enfermés dans la ville. Les sortir et les brancher partout.**

## Ce qui existe déjà : s'en servir, ne rien doubler
- Moteurs du Zwilling : `src/modules/planspielFassung/direkt/teile/` (motoren, folgen, machbarkeit, wege, stunde, kosten, autopilot, gedächtnis), page `c4/seite-1223` (KOMB « Der beste Plan », RE.ziel, R.woche, NEHMEN, ANFAHRT, KOSTEN).
- Josan : `src/lib/assistent/`, `src/modules/assistent/` (questions, Aufträge, carte « Ja », Rückgängig), pont `src/modules/planspielFassung/josan/`.
- Smart : `src/modules/smart/`, `src/lib/smart/` (Lage, Radar, Herkunft, Verbunden, Bilanz, Gedächtnis, Daueraufträge, Staffelstab).
- Serveur : tâches de nuit, `zwilling_fakten`, autopilote et ses niveaux.
**Première heure de chaque fenêtre : lire le code et écrire ici, dans sa part, ce qui existe, ce qui dort (écrit, pas branché) et ce qui manque.** Un moteur qui existe et ne se voit nulle part est la première chose à brancher.

## Les six capacités
| N° | Capacité | Ce que la personne vit | Fenêtre |
|---|---|---|---|
| T1 | Parler à la ville | « Zeig mir, was morgen gefährlich ist » : la ville va au lieu, montre la chaîne, Josan explique et propose le geste ; « Was wäre, wenn Ali fehlt? » se joue vraiment ; « Mach das » exécute après « Ja ». Écrit et à la voix. | ZWILLING-SMART-1 |
| T2 | Les suites AVANT chaque geste, dans toute l'app | Urlaub genehmigen, Krankmeldung, Schicht ändern, Fahrzeug tauschen, Material, Unterkunft, Plan senden : une ligne calme dit ce que le geste provoque (heures, lit, trajet, LN, coût) et la meilleure solution ; un clic ouvre le cas dans la ville | ZWILLING-SMART-2 (avec FONCTIONS-1 pour « Plan senden ») |
| T3 | La nuit, le Zwilling répète demain | Le serveur joue les pannes probables de demain et de la semaine (personne, véhicule, lit) et prépare un plan B prêt à prendre ; le matin : « Für morgen liegen 3 Ersatzpläne bereit » ; au moment de la panne, le plan B est revérifié, puis proposé en une seconde | ZWILLING-SMART-3 |
| T4 | Donner un but, recevoir le plan | « Baustelle X, 12 Leute, KW 2 » : trois plans complets (personnes, Nachweise, véhicules, trajets, lits, matériel, coût), comparés A/B/C, un choix, Josan exécute tout avec un seul « Ja » et un seul Rückgängig | ZWILLING-SMART-4 (avec JUMEAU-3) |
| T5 | Avancer seul, au niveau réglé par le Chef | L'autopilote fait ce que son niveau permet et rend compte dans la même liste ; les niveaux ne changent que par le Chef ; Lexoffice jamais automatique | ZWILLING-SMART-3 |
| T6 | Apprendre | prévu → réel → proposition suivante meilleure : une seule mémoire pour Josan, Smart et le Zwilling ; « Das habe ich gelernt » se lit et se corrige | ZWILLING-SMART-4 |

## Règles du Chef, valables ici
- **Écrans premium seulement** : direction `ZWILLING-RUHE-1224.md`, peu de choses à la fois. Images 1440 et 390, clair et sombre (la ville reste sombre), jugées par CSS-BUERO et MA-TELEFON avant la clé.
- **Un seul calcul** : le même nombre dans l'écran, chez Josan et dans la ville, prouvé par un essai.
- Une donnée absente n'est jamais « nicht gelesen » par paresse : `NICHT-GELESEN-1224.md`.
- Entête, menu, navigation, droits : pas touchés. Rien en haut de l'écran (ordre 556). Aucune règle ni limite inventée.
- Jamais une donnée à qui n'en a pas le droit ; paie et santé restent fermées. Aucun vrai nom, montant, clé ou mot de passe dans un commit ou sur le bus. Essais avec un monde inventé, jamais dans la vraie base ; aucun message à une vraie personne.
- Pas de « (?<! » dans le code de l'app (vieux iPhone).
- Chaque capacité : une clé éteinte `zwilling:<nom>_1224`, je l'allume à la pose. Petits lots, un tous les 60 à 90 minutes : sha + essais + images dans FILE-LOTS, puis message à COORD.
- « Validé » : seul le Chef l'écrit. Pas en ligne = le dire.

## Parts (chaque fenêtre remplit la sienne)
### T1 · ZWILLING-SMART-1
État des lieux (24.12., lu dans `c4/zug18b-stand-1550` pour l'app et `c4/jumeau1-ruhe-1224` pour la page ; rien lancé encore). Branche `c4/zwilling-smart-1-1224`, clé `zwilling:stadt_sprechen_1224`.

**Ce qui existe et marche déjà (clés allumées en production)**
| Quoi | Où | Clé |
|---|---|---|
| Josan lit la ville avec les blocs de la page et répond : « Was brennt heute? », « Wer kann einspringen? », « Was passiert, wenn … ausfällt? », questions à un chiffre | `planspielFassung/josan/` (`frage.js`, `antwort.js`, `kopf.js`, `lesung.js`) | `josan:zwilling_eins_1223` |
| « Was wäre, wenn Ali fehlt? » se joue DÉJÀ dans le vrai moteur de la ville (le même fichier `kern-…js`, dans un Worker), d'aujourd'hui à dimanche, sans rien écrire | `josan/rechenwerk.js`, `antwort.js#wenn` | la même |
| Un bouton « Im Digitalen Zwilling öffnen » ouvre un cas, une maison, ou une panne en Simulation | message `josan-ziel`, `josan/post.js#zielRein`, page `seite/josan.js#ziel` | la même |
| La ville envoie une phrase à Josan, le cas ouvert voyage avec ; Josan en parle une fois, puis le garde 10 minutes | `josan-frage`, `josan/post.js` | `planspiel:karte_josan_frage_1222` |
| Josan répond dans la ville même, avec la lecture à l'écran | `josanStadt/`, page `seite/josan-antwort.js` | `planspiel:josan_antwort_1223` |
| Dictée et réponse parlée dans l'assistant ; une phrase dite entre par le même chemin qu'une phrase écrite | `modules/assistent/stimme.js`, `AssistentFrage.jsx` (`stellen(…, { gesprochen })`) | — |
| Carte « Ja », exécution, Rückgängig des Aufträge | `lib/assistent/auftragLauf.js`, `AuftragKarte.jsx` ; un ordre préparé se pose par `stellen(satz, { befehlStatt })` | — |

**Ce qui dort (écrit, pas montré)**
- Le moteur rend la chaîne (7 étapes), les 8 conditions et les profils touchés (`simkern` : `kette`, `bedingungen`, `profile`) : la réponse de Josan n'en dit rien, elle ne donne que des heures et des Wege.
- Dans la page : `act('folgen')` éclaire tous les chemins d'un cas vers ce qu'il touche ; `act('licht:…')` éclaire tout autour d'une Schicht ; `act('faelltAus:ma:…')` ouvre le « Was wäre wenn? » riche (sim 6). Josan n'appelle aucun des trois : son bouton ouvre le cas nu, et la panne dans l'ancienne vue (sim 4), qui ne montre qu'un message quand aucune Schicht ne s'ouvre.
- `body[data-ruhe=fokus]` existe comme attribut, aucun style ne s'en sert : la ville ne s'assombrit pas autour d'un cas.
- Au téléphone, « Zeig mir den Fuhrpark » n'est compris qu'à la voix (`ruhe-telefon.js#fertig`) ; écrit, c'est un simple filtre.

**Ce qui manque pour T1**
1. « Zeig mir, was morgen gefährlich ist » : aucune phrase ne lit « gefährlich », « morgen », « zeig mir ». Josan ne sait dire que « heute ».
2. La ville n'agit pas seule : il faut toucher un bouton. Une ville déjà ouverte ne reçoit rien (le but n'est envoyé qu'à l'ouverture).
3. Aucun but pour une chaîne, un jour ou une Schicht : seulement cas, maison, panne.
4. « Mach das » après une réponse de la ville ne fait rien : la réponse ne porte aucun geste exécutable. Un Weg calculé (« Marco springt ein ») ne devient pas un Auftrag avec « Ja ».
5. Après un Auftrag exécuté depuis Josan, la ville ne montre pas le résultat.
6. « Mach weiter » : rien ne le lit.

**Mes lots, dans l'ordre**
| Lot | Ce que la personne vit | Fichiers |
|---|---|---|
| 1 | « Zeig mir, was morgen gefährlich ist » (aussi heute, un jour, « was droht ») : Josan nomme le lieu, la chaîne de ce qui est touché (Schicht, personne, véhicule, lit, Nachweis, heures de l'équipe), le meilleur geste, et un doigt mène à la ville. Même nombre que la tuile « In Gefahr ». | neufs dans `planspielFassung/stadtSprechen/` ; une ligne d'appel dans `josan/kopf.js` et `josanStadt/antworten.js` |
| 2 | La ville agit seule : elle va au lieu, s'assombrit autour, éclaire la chaîne ; ouverte ou non. « Was wäre, wenn … » ouvre la vue riche. | page : un fichier neuf + `josan.js#ziel` (avec JUMEAU-1) ; app : `post.js#zielRein` |
| 3 | « Mach das » : le Weg proposé devient un Auftrag, carte « Ja », exécution par le chemin existant, Rückgängig ; la ville montre ensuite le résultat. | neufs + `befehlStatt` |
| 4 | Voix : la même chose dite, dans l'assistant et dans la barre de la ville (branché sur FONCTIONS-2 et sur `fragtZurueck` de A5). « Mach weiter ». | selon FONCTIONS-2 |
**Journal de T1**
- 24.12., 17:45 · Lot 1 prêt : `c4/zwilling-smart-1-1224` @ 0edf03aef7f. Lot 2, la page : `c4/zwilling-smart-1-seite-1224` @ 96dbae3ba1b. Lignes dans FILE-LOTS, images dans `captures/stadt-sprechen-1224/`.
- Vu en passant, pas à moi : dans un banc neuf, les premières questions à Josan reçoivent la ville SANS les cas (« Die Fälle sind gerade nicht gelesen ») ; « Noch einmal lesen » ne les ramène pas tout de suite, trois ou quatre sessions plus tard ils sont là. La lecture est `josan/lesung.js`. Ma réponse dit alors « mindestens » et propose « Noch einmal lesen ».
- Ordre du Chef de 17:15 (« Josan s'appelle maintenant Willy », « attention au CSS ») : recopié dans ORDRES-CHEF-1224.md avec la mesure (695 fichiers). Les cartes de ma réponse ont été refaites courtes (cinq lignes au plus).
- Reste à faire, dans l'ordre : « zeig mir » depuis l'assistant de l'app ouvre la ville et y rejoue la phrase ; « Was wäre, wenn … » ouvre la vue riche (`faelltAus`) ; lot 3 « Mach das » ; lot 4 la voix.
- 24.12., 18:40 · Lot 3 « Mach das » et la panne jouée seule : app @ 2adfa79caa6, page @ 5712a7018fb. 731 essais verts côté app, 18/18 côté page. Pas prouvé dans l'app montée (le banc ne lit pas les cas). Le nom : Wily (un seul l), S5 renomme l'app ; mes phrases neuves ne disent aucun nom.
- 24.12., 19:05 · « Zeig mir » dit dans l'assistant ouvre la ville sur le cas et sa chaîne : app @ d9686bfd48c, page @ 07628ccc8b0 (20/20).
- 24.12., 19:40 · Lot 4, la voix : la réponse finit par sa question ; `satzende` ne met plus « ?. ». App @ 8b3f376af29.
- 24.12., 20:20 · « Mach weiter » : app @ 8ab5e8eb558. La barre de la ville (« Suchen oder Josan fragen », écrit et micro du téléphone) passe déjà par `JOSAN.schicken` → la même lecture : rien à changer dans les fichiers de JUMEAU-1. Dans l'app montée : « Zeig mir » a ouvert la ville (le champ de l'assistant a disparu ; pas encore d'image).
- Reste : « Mach das » vu jusqu'à la carte « Ja » dans l'app montée (le banc lit les cas une fois sur deux) ; essai à voix réelle (aucun micro ici) ; jugement des images par CSS-BUERO et MA-TELEFON ; accord de S1, A5 et JUMEAU-1 sur les lignes touchées chez eux.
- 24.12., 20:40 · Wily commence par le premier cas de la page ; « Mach das » partout où UN ordre est proposé, aussi tapé dans la ville ; véhicule seul ; T2 lot 4 (« … genehmige? ») : app @ 1630bc1248f, page @ 301f2225ede.
- 24.12., 21:15 · « Mach das » après « Was wäre, wenn … ausfällt? » ; « Mach das » sans rien à faire se dit ; plus de « 0 Std. » : app @ 9123c76a810. Reste : véhicule seul et ordre d'un autre domaine à voir dans l'app montée ; voix réelle.
- 24.12., 22:05 · « Wily löst » : un bouton après chaque réponse qui montre un problème, 252 sur 317 : app @ 53a4be10b82, clé `josan:loesung_knopf_1224` (AUS). La feuille « Übernehmen » est à FONCTIONS-1.
- **23:25, e1e9db455f1 (base zug38-stand-2215)** : 317 réponses à problème sur 317 ont un bouton (avant 252). Vu dans l'app montée, monde inventé, onze profils : Urlaubskonto, Dokumente, Schicht, Leistungsnachweis, Entwurf, Lohn, Stundensatz, Fahrzeug, Führerschein, Panne, Rechnung, Entscheidung, Tankanfrage, Miete, Abweichung, Nachricht, Aufgabe : le bon écran s'ouvre, la ligne sous les yeux. « Ja, ausführen » appuyé jusqu'au bout pour trois ordres : Material nachbestellen, Kosten zuordnen, Frage an das LN-Management.
- Pas vu, faute de cas dans le monde du banc (tests seulement) : Nachtrag, Projektanfrage, Reklamation, Maßnahme überfällig, Lohn-Klärung, Vorschuss, DATEV, Scan, Unterweisung, Ruhezeit, Material nicht erhalten.
- Images (captures/stadt-sprechen-1224) : kn-blatt, liste-blatt, o-blatt, stadt-mach-das, einmal-390-langsam.
- Reste vu en passant : « 1 Vorschuss-Antrag wartet auf Entscheidung » (lohn-f15) n'est pas compté comme problème par folgen.js, donc sans bouton.

### T2 · ZWILLING-SMART-2
État des lieux (24.12., 17:05, lu dans `c4/zug25-stand-1620` ; rien lancé encore). Branche `c4/zwilling-smart-2-1224`, clé `zwilling:folgen_vor_geste_1224`.

**Ce qui existe et marche (clés allumées en production, liste H96)**
| Quoi | Où | Clé |
|---|---|---|
| Le volet « Vorschau … Wirkung ansehen » sous huit gestes : Urlaub genehmigen, Person in die Schicht, Schichttausch, Rückmeldung der Woche, Plan senden, Einweisung, Bett zuweisen, Fahrgemeinschaft ändern | `zwillingRegler/etape5/ImpaktVorschau.jsx` + `impakt.js` ; montages : App.jsx 10947 et 13596, `SonstigeAntraegeBereich`, `UnbestaetigtBoard`, `PlanSendenKnopf`, `SchichtDetail`, `UnterkunftBedarf`, `FahrgemeinschaftBereich` | `zwilling:modul_band_1213`, `zwilling:raccord_7_1213`, `zwilling:impakt_mehr_1213` |
| Lit, Einweisung et Material qui suivent la personne, dans ce volet | `zwillingRegler/q2rest/impaktFolgen.js` | `n3:q2_reste_1213` |
| « + Mitarbeiter » : heures et Besetzung « comme si », avant le clic | `zwillingRegler/vorSpeichern/WirkungVorab.jsx` | `concept:impakt_vor_speichern_1214` |
| « Was wäre wenn? » de la bande, sur une copie | `zwillingRegler/etape5/WasWaerePanel.jsx` | `zwilling:was_waere_ueberall_1213` |
| La carte avant « Plan senden » (FONCTIONS-1) : chiffre, phrase, Übernehmen, Ansehen | `einsatzsteuerung/besterPlan/` | `planung:bester_plan_vor_senden_1224` |

**Pourquoi ce n'est pas assez** : le volet ne calcule pas. Il compte les Schichten et les heures du plan et récite une liste fixe de profils (« Fahrgemeinschaft: Fahrt neu ordnen »). Il ne dit pas QUELLES heures restent ouvertes après le meilleur remplacement, quel lit, quel trajet, quel Nachweis, quel LN ; il ne propose personne ; il n'a ni bouton pour prendre la solution ni lien vers la ville. Il est fermé par défaut (un mot « Vorschau », il faut ouvrir).

**Ce qui dort (écrit, jamais appelé avant un geste)**
- Le moteur de panne de la ville, `simkern/index.js rechnen(EIN, [événement])` : `krank`, `ausfall`, `plan_aenderung` (avec `faelltAus`), `panne`, `unterkunft_weg`, `material_fehlt`. Il rend exactement ce que T2 demande : `summe` (heures ouvertes), `bedingungen` (Fahrzeug, Fahrt, Unterkunft, Nachweis, Material, LN), `profile`, `optionen[0]` (qui remplace, véhicule, lit, `aktionen` exécutables, `handarbeit`), `optionKosten`. Aujourd'hui seuls la page de la ville et Wily (« Was passiert, wenn … ausfällt? ») l'appellent.
- `freigabeImpakt` (Einsatz freigeben quand un Urlaub touche une Schicht) : bâti, jamais monté.
- La feuille « Übernehmen » (Ja, Rückgängig) : `zwillingNeu/entscheidung/anschluss.js uebergeben(geste)` ; `stadtOeffnen({ ausfall })` ouvre la panne dans la ville. Aucun écran de geste ne s'en sert.

**Ce qui manque**
1. Aucune suite avant : Krankmeldung (bureau), Schicht absagen, Fahrzeug tauschen ou sperren (Fuhrpark), Material ausgeben, Unterkunft beenden, Präsenz feststellen, Einsatz freigeben.
2. Une seule pièce : aujourd'hui trois habits (ziv-, zp-, zvs-) et trois calculs.
3. Le coût, pour qui voit les coûts.

**La pièce commune** : `src/modules/zwillingFolgen/` — `geste → événement du moteur → une ligne`. Même entrée que la carte de FONCTIONS-1 (`eingangAusApp(appStand())`), même moteur que la ville et Wily : le même nombre aux trois endroits, tenu par un essai. Même habit et mêmes mots que la carte « Plan senden » : chiffre fort, phrase, **Übernehmen** (feuille existante, Ja, Rückgängig), **Ansehen**, **Im Zwilling öffnen**. Calcul après l'affichage, hors du fil de l'écran ; le bouton du geste n'attend jamais la ligne.

**Mes lots**
| Lot | Ce que la personne vit | Où |
|---|---|---|
| 1 | La pièce et son premier geste : Urlaub genehmigen. « 15 Std. offen in 2 Schichten. Beste Lösung: 1 Person springt ein, danach nichts offen. » · Übernehmen · Ansehen · Im Zwilling öffnen ; ouverte : lit, trajet, Nachweis, LN, coût | neufs dans `zwillingFolgen/` ; branchée DANS `ImpaktVorschau` (aucune ligne d'App.jsx) |
| 2 | Les sept autres gestes déjà équipés prennent la même ligne ; Krankmeldung et Schicht absagen | `ImpaktVorschau`, `SchichtDetail`, écran des Abwesenheiten |
| 3 | Fahrzeug tauschen ou sperren, Unterkunft zuweisen et beenden, Material ausgeben | Fuhrpark, Unterkunft, Material |
| 4 | « Plan senden » : la même pièce avec FONCTIONS-1 ; Wily dit la même ligne (« Was passiert, wenn ich … genehmige? ») | avec FONCTIONS-1 et ZWILLING-SMART-1 |
### T3 et T5 · ZWILLING-SMART-3
État des lieux (24.12., 17:36, lu dans `c4/zug27-stand-1702`). Branche `c4/zwilling-smart-3-1224`, clé `zwilling:nacht_probe_1224` (éteinte).

**T3 · Ce qui existe et sert tel quel**
| Quoi | Où |
|---|---|
| Le moteur qui joue une panne et rend le plan B avec ses gestes exécutables : `rechnen(EIN, [ausfall / panne / unterkunft_weg])` → `optionen[0].aktionen` | `planspiel1215/host/plan1222/simkern/index.js` : le calcul de la ville, de Wily et de la ligne avant un geste |
| Les trois listes de ce qui peut tomber (personnes inscrites, véhicules qu'elles tiennent, maisons où elles dorment) | `optimum/schwach.js` (« Wo es reißt ») |
| Le calcul hors du fil de l'écran, avec l'entrée de l'app | `einsatzsteuerung/besterPlan/rechnen.js` + son Worker |
| Le calcul d'avance quand l'app est au repos | `planspielFassung/vorbereiten/anstoss.js` (`planspiel:vorbereiten_1224`) |
| La feuille « Ja » et Rückgängig | `zwillingNeu/entscheidung/anschluss.js uebergeben(geste)` ; la main : `hand/index.js` (`handPlan`, `handAusfuehren`, `handZurueck`) |
| La liste commune du matin | `zwillingNeu/kern/liste.js wasLiegtBei` (Lage, Mein Zwilling, « Heute » de Wily) |
| Le point où une absence accordée arrive | `abwesenheit/wirkung.js abwesenheitWirkung` ; panne : `fuhrpark/repository.js` |

**T3 · Ce qui dort** : `schwachLauf` ne sert qu'à la page de la ville, et seulement pour la semaine en cours ; `angespannt.js` (la nuit la plus tendue) n'a qu'un appelant ; `simkern/prognose.js prognoseMerken` (garder une prévision pour la comparer au réel) n'est appelé par personne hors de la ville.

**T3 · Ce qui manque**
1. Personne ne joue demain d'avance, et rien ne garde un plan B.
2. Aucun endroit du serveur ne garde un résultat calculé lisible par un autre compte (les deux dépôts existants sont par compte).
3. La ville lit la semaine d'aujourd'hui : dimanche soir, « demain » est dans la semaine suivante.
4. Rien ne propose quoi que ce soit au moment où l'absence est enregistrée.

**T3 · Où ça tourne (dit clairement)** : aujourd'hui **dans le navigateur**, hors du fil de l'écran, parce que le moteur et son entrée (l'état que l'app a lu, avec les droits de la personne) y vivent. Le serveur ne calcule aucun plan. « La nuit » veut donc dire, au premier lot : dès qu'un bureau est ouvert le soir, puis au premier appareil du matin ; le résultat reste prêt. Coût pour le serveur du lot 1 : zéro lecture, zéro écriture de plus. Un vrai passage de nuit sans appareil ouvert demande de faire tourner le même fichier de calcul sur le serveur (fonction Edge, précédent : `ks-schaetz-waechter` qui importe `src/`) avec un état relu côté serveur : lot 4, mesuré au banc avant d'être proposé.

**T3 · Mes lots**
| Lot | Ce que la personne vit | État |
|---|---|---|
| 1a | Le calcul : chaque panne d'un jour jouée, plan B gardé, revérifié à la minute de la panne (`zwillingNacht/probe.js`). Même calcul que la ville, prouvé : chaque plan est `optionen[0]` de `rechnen`, mot pour mot | fait, 4b6813eacf, 17 essais verts, rien à l'écran encore |
| 1b | La ligne : « Für morgen liegen 3 Ersatzpläne bereit. » dans la Lage, sous « Bei dir », calculée hors du fil de l'écran ; l'appareil garde la phrase et une empreinte, sans nom | fait, e641669864a, vu dans l'app montée ; images `prets/bilder-ZWILLING-SMART-3/` |
| 2 | Une absence est accordée : le plan B, rejoué avec l'état de la minute, s'affiche tout de suite en bas ; « Übernehmen » ouvre la feuille existante (Ja, Rückgängig). Aucun message avant « Ja ». Véhicule en panne et maison qui part : pas encore accrochés | fait, baf62e71dde, 40 essais verts ; joué de bout en bout dans l'app montée : Antrag accordé, carte, Übernehmen, Ja, Rückgängig |
| 2b | Un véhicule tombe (panne signalée, Werkstatt, stillgelegt) : la même carte, « Ersatzplan für Fahrzeug … » | fait, 9cfddd7193a, vu dans l'app montée ; une maison qui part : à faire |
| 3 | La semaine entière (jusqu'à dimanche, et lundi quand on est dimanche) ; le prévu gardé pour être comparé au réel (T6) | à faire |
| 4 | La vraie nuit sur le serveur, mesurée au banc ; le plan prêt pour tous les appareils qui en ont le droit | à faire, migration à réserver |

**T5 · Recensement de l'autopilote (24.12., 17:38, lu dans `c4/zug27-stand-1702` ; l'état des clés en production n'est pas lu ici)**

*Ce qu'il sait faire*
- Cinq niveaux à l'écran : 0 Aus · 1 Meldet · 2 Schlägt vor · 3 Fragt dich · 4 Allein (annonce, 24 h pour dire non, puis il fait). `zwillingNeu/steuerung/namen.js`. Réglés par Bereich, par Ablauf, par chaîne ; tout changement est écrit dans `zwilling_regler_verlauf`. Une seule lecture : `vernetzung_stufe()`.
- 705 Abläufe connus. Avec tout au niveau 4 : **17 partent vraiment seuls** (18 avec les « Türen »), 41 après « Ja », 34 en proposition, 190 signalent seulement, **423 ne sont lancés par rien**.
- Ceux qui partent seuls : PSA-Bestand, Auffälligkeit, Vorschlag klären, Pflichtdeckung, NK-Abschluss, NK-Maßnahme (Verwaltung) ; Aufgabe zuweisen, Organisation akzeptieren et vorschlagen (Plan) ; QM-Freigabe (Terrain) ; LN-Box akzeptieren ; Stellungnahme ; Kostenmodell et Wirtschaftsregeln (Geld) ; Beleg prüfen, Tankbeleg wiederherstellen (Ressourcen).
- Chemin : `lauf.js vernetzungLauf` → `ausfuehren.js stufeHandeln` → `zwilling_auftrag_anlegen` (le serveur revérifie le niveau) → `auftragAusfuehren` → la porte normale du module. Rückgängig : `rueckgaengigMachen` ; un geste sans retour est plafonné à 3.
- À côté, sept autopilotes de domaine (plan, terrain, komm, res, verw, geld, netz), chacun avec sa propre trace.

*Ce qu'il n'utilise pas*
1. **Aucun compte rendu commun.** « Heute passiert » (Zwilling-Steuerung) ne montre que `zwilling_auftraege`. Ce que font le Netz et les autopilotes de domaine est dans cinq autres tables et cinq cartes éparses. Rien de tout cela n'est dans la liste commune du matin.
2. La carte du compte rendu de la Kommunikation (`tagesbericht/components/KommAutopilotKarte.jsx`) est écrite et montée nulle part, alors que le serveur travaille toutes les demi-heures.
3. 88 pas ont de quoi partir seuls (exécution et retour) ; environ 65 n'ont aucun déclencheur. Exemples : Aufgabe prüfen, Bericht archivieren, Postfach-KW schließen, Schulung speichern, Befund abschließen, Miete archivieren, Fahrgemeinschaft geklärt, Unterkunft-Zuordnung beenden.
4. Sans fenêtre ouverte, seuls quatre gestes de la Verwaltung tournent sur le serveur (`vernetzung:server_lauf_1223`). Le reste attend qu'un bureau soit ouvert.
5. L'autopilote de la page de la ville est une démonstration : ses « Ja / Nein » n'agissent pas dans l'app.
6. Le plan B de T3 n'est relié à aucun niveau : au niveau 3 il devrait se présenter avec « Ja », au niveau 4 s'annoncer et se faire.

*Argent et Lexoffice, vérifié dans le code*
- Depuis `fix:autonomie_ohne_deckel_1221` (ordre du Chef, 21.12.), la fonction « nie automatisch » du 14.12. n'est plus appelée (`20261221950000`, ligne 231). **Le seul verrou qui reste contre un envoi automatique à Lexoffice est la clé `autopilot:geld_1214` éteinte** (`geld_autopilot_an()`, lignes 145 et 246), plus le niveau 4. La fiche de la clé dit encore « jamais, même clé rallumée » : ce n'est plus vrai. Même chose dans l'app (`v2/ausfuehrung/tore.js`, lignes 104 à 116).
- Deux pas du Bereich Geld (Kostenmodell, Wirtschaftsregeln) peuvent atteindre le niveau 4 par une suite, sans passer par cette clé. Ils ne touchent pas Lexoffice.
- T5 ne touche ni l'un ni l'autre et n'ajoute aucun envoi.

*Mes lots T5*
| Lot | Ce que la personne vit |
|---|---|
| 5 | Un seul compte rendu : « Das hat der Zwilling heute allein erledigt », dans la liste commune, pour chaque profil ce qui le concerne, avec Rückgängig là où il existe. Tout ce qui est fait seul y est, quel que soit le moteur |
| 6 | Le plan B suit le niveau réglé : 3 = carte « Ja » ; 4 = annoncé, puis fait, puis rendu compte. Niveau lu, jamais écrit |
| 7 | Les pas prêts mais jamais lancés : la liste au Chef, avec pour chacun ce qui le lancerait ; rien n'est branché sans son mot |

**T3, lot 3 · prêt le 24.12. à 18:44, pas en ligne** — branche `c4/zwilling-smart-3-1224`, sha c571cac634f, clé `zwilling:nacht_woche_1224` (éteinte ; ne compte que si `zwilling:nacht_probe_1224` est « an »), fiche `docs/schalter/zwilling-nacht-woche-1224.md`.
- Lage, sous la phrase de demain : « In den 6 Tagen danach: 50 Ersatzpläne bereit, 8 Ausfälle von Hand zu regeln. » « Ansehen » : un jour par ligne (« Mo., 28.12. · 11 bereit · 2 von Hand ») ; seules les pannes sans solution entière sont nommées.
- Même calcul : pour chaque jour, l'appel de demain (`probeRechnen` → SIMKERN) ; un essai tient l'égalité jour par jour.
- Mesuré au banc dans l'app montée (monde inventé, `scripts/zwilling-nacht-1224/messen.mjs`) : 0,35 à 1,95 s de calcul par jour, dans le Worker, hors du fil de l'écran ; sept jours : environ 8,5 s. Pendant le calcul, aucune lecture ni écriture de plus sur le serveur pour lui (les appels vus sont ceux de l'app ouverte).
- Essais : 50 dans `src/modules/zwillingNacht` (7 neufs). Images : `bilder-ZWILLING-SMART-3/{1440,390}-{hell,dunkel}-woche.png`, `*-woche-zu.png`.
- Pas fait : la semaine n'est pas gardée en mémoire de l'appareil (recalculée à chaque ouverture de la Lage) ; la prévision gardée pour T6 ; la nuit sur le serveur.

**T3 · la maison quittée, prêt le 24.12. à 18:49, pas en ligne** — même branche, sha 4129f486c48, sous la clé `zwilling:nacht_probe_1224` (pas de clé neuve).
- Quand une Unterkunft est supprimée (écran des maisons, après la confirmation) : la carte « Ersatzplan für Unterkunft … » dit les heures qui s'ouvrent et, par Schicht et par personne, « Bett suchen ». L'état est lu AVANT l'écriture (après, le moteur ne connaît plus la maison), la carte vient après l'écriture réussie. Même appel que la nuit.
- Fichier d'un autre touché : une ligne dans `unterkunft/components/UnterkunftHaeuser.jsx`. Clé éteinte : rien n'est lu.
- Essais : 53 dans le module ; avec les 48 fichiers d'essais qui regardent cet écran : 555 verts. Images : `bilder-ZWILLING-SMART-3/{1440,390}-hell-haus.png` (la porte est appelée comme l'écran le fait ; la suppression elle-même n'a pas été jouée dans l'app montée).
- Pas fait : la fin d'un contrat (Vertrag beenden) et la fin d'une Zuordnung ne déclenchent pas la carte ; images sombres.

**T3, lot 2c · « Schon ausgefallen », prêt le 24.12. à 19:11, pas en ligne** — même branche, sha e9503e0995c, clé `zwilling:schon_ausgefallen_1224` (éteinte ; ne compte que si `zwilling:nacht_probe_1224` est « an »), fiche `docs/schalter/zwilling-schon-ausgefallen-1224.md`.
- **Défaut trouvé et corrigé (il touchait le lot 2)** : quand l'absence est déjà dans l'état de l'app, le moteur compte ses heures comme déjà ouvertes ; la panne « n'ouvre plus rien » et la carte ne proposait aucun plan. Selon le moment où l'état se rafraîchit, la carte du lot 2 pouvait donc ne pas venir. Le plan se joue maintenant sur l'état sans cette absence (`sofort.js standOhne`), celui que la nuit avait joué ; un essai tient l'égalité de l'empreinte avec le plan de la nuit, un autre garde le constat.
- Neuf : une absence enregistrée sur un autre appareil n'ouvrait aucune carte chez l'Einsatzleitung. La ligne de la Lage dit maintenant en tête « Schon ausgefallen: 1 Person, noch eingeplant. Der Ersatzplan liegt bereit. » ; « Ansehen » liste ces personnes d'abord (jours, heures ouvertes, plan) ; « Ersatzplan öffnen » ouvre la carte du lot 2, puis « Übernehmen » et « Ja ». Aucun message avant ce « Ja ».
- La liste est celle de la ville (`optimum/zwillingModell.js schonAusgefallen`). Rien de plus sur le serveur.
- Joué de bout en bout dans l'app montée (`scripts/zwilling-nacht-1224/schon.mjs`) : Krankmeldung accordée à l'écran des Anträge → carte → Lage → « Schon ausgefallen » → « Ersatzplan öffnen » → carte « Gerade mit dem Stand dieser Minute gerechnet ». Images : `bilder-ZWILLING-SMART-3/*-schon-{zu,offen,karte}.png` (390 clair et sombre, 1440 sombre).
- Essais : 62 dans le module. Avec la Lage, les absences et le compte rendu : 103 fichiers, 1009 verts, 1 rouge par délai (`lage-schnell2-1220`, 20 s dépassées dans la grande série) ; relancé seul : 12 verts.
- Ajout du 24.12. à 19:12 (sha 5f11f71ca5a) : même défaut constaté pour un véhicule déjà « werkstatt » ou « stillgelegt » dans l'état (la carte du lot véhicule pouvait rester vide) ; corrigé de la même façon, en supposant le véhicule « verfuegbar » avant la panne (hypothèse dite dans le code : l'app ne garde pas le statut d'avant). Ces véhicules sont maintenant dans « Schon ausgefallen » : c'est par là que l'Einsatzleitung trouve le plan quand le Mitarbeiter a signalé la panne sur son téléphone. 65 essais dans le module. Cette partie véhicule n'a pas été jouée dans l'app montée.
- Pas fait : dans la session même qui vient d'accorder l'absence, la Lage ne la montrait pas encore comme tombée (l'état de l'app n'était pas rafraîchi ; l'image 1440 claire manque pour cela) ; les maisons ne sont pas dans cette liste.

**T3, lot 4a · le partage par le serveur, prêt le 24.12. à 19:36, pas en ligne** — même branche, sha 97bc6b94c11, **migration 20261224008800_zwilling_nacht_teilen_1224** (numéro donné par COORD à 18:01), inverse `supabase/rollback/…_inverse.sql`, clé `zwilling:nacht_teilen_1224` (éteinte, lue par l'app ET par le serveur ; ne compte que si `zwilling:nacht_probe_1224` est « an »), fiche `docs/schalter/zwilling-nacht-teilen-1224.md`.
- D'où : `SRV2-NACHT-SERVEUR.md` (mesuré : le calcul ne tient pas d'un seul trait dans une fonction du serveur ; avis : d'abord le partage). Fait ici : le premier bureau qui ouvre la Lage calcule, le serveur garde le résultat pour tous ceux qui voient le Wochenplan. **Aucun calcul au serveur, aucune tâche de nuit, aucun message.**
- Ce qui est gardé : une ligne par jour ; les comptes et, par panne, une empreinte courte. Aucun nom, aucun geste, aucune phrase : la porte d'écriture ne garde que ces champs (essai : un nom envoyé n'entre pas). Table fermée, deux portes ; droit `ansicht.plan` vérifié par le serveur ; les jours passés sont retirés à l'écriture.
- Ce que la personne vit : sur un autre appareil la phrase « Für morgen liegen 4 Ersatzpläne bereit. » est là tout de suite, avec l'heure du calcul ; au moment d'une panne, un appareil qui n'a pas calculé peut dire que le plan tient depuis ce calcul.
- Banc PGlite, arbre entier (`src/__tests__/zwilling-nacht-1224/teilen-pglite.test.js`, 4 essais) : clés, droits pour chaque profil du banc, l'anonyme et un inconnu, rien de libre n'entre, jour passé refusé, rejouable, inverse deux fois puis repose.
- Coût mesuré dans l'app montée (monde inventé rebâti avec la migration, `scripts/zwilling-nacht-1224/teilen.mjs`) : lecture 6 à 10 ms à chaque ouverture de la Lage ; écriture 10 ms, seulement quand le résultat diffère (premier bureau : 1 écriture ; deuxième bureau et téléphone : 0).
- **Deux défauts trouvés dans l'app montée et corrigés (ils touchaient le lot 1)** : ① quand la ligne calculait avant que l'état du plan soit chargé, elle n'essayait qu'une fois et restait vide (vu une fois sur deux à l'ouverture directe de la Lage) : elle réessaie maintenant quand l'app annonce l'état ; ② sans calcul possible, elle disait sans fin « Wird gerade neu gerechnet » : elle garde la phrase et son heure, sans cette promesse.
- Essais : 73 dans le module, 4 PGlite. Essais de garde (migrations, fonctions, clés : 47 fichiers) : 373 verts, 2 rouges dans `quellen-factice/factice-erreichbar-1219` sur `planspiel1215/host/plan1222/tor.js`, fichiers identiques à la base `c4/zug27-stand-1702` (pas touchés par moi ; je n'ai pas rejoué la base seule). Images : `bilder-ZWILLING-SMART-3/1440-hell-geteilt-zweites-buero.png`, `390-hell-geteilt-telefon.png`.
- Pas fait : si personne n'ouvre un bureau, rien n'est calculé (les tranches sur le serveur, point 3 de SRV2, restent à faire après une mesure sur le projet de test) ; la semaine et « Schon ausgefallen » ne sont pas partagés ; images sombres. Numéro 20261224008900 : pas utilisé, je le rends.

**Lot 5 · prêt le 24.12. à 18:29, pas en ligne** — branche `c4/zwilling-smart-3-1224`, sha 033529f5762, clé `zwilling:autopilot_bericht_1224` (éteinte), fiche `docs/schalter/zwilling-autopilot-bericht-1224.md`.
- Lage, sous la ligne des Ersatzpläne : « Der Zwilling hat heute 3 Schritte allein erledigt. 1 weiterer nach einem Ja. 1 ist angekündigt, Einspruch ist noch möglich. 1 wurde zurückgenommen. 1 ist nicht gelungen. » « Ansehen » : chaque pas avec son heure et son résultat relu, l'annoncé d'abord avec l'heure de fin de l'Einspruch ; « Zur Steuerung » ouvre la Zwilling-Steuerung, où Rückgängig existe déjà.
- Un seul compte : les traces de la ville (`ville-autopilot/spuren.js spurenVon`) par ses portes (`MOTOR_LESER`). Un essai tient l'égalité des nombres. Moteur du Netz et ordres des domaines sont dans la même liste.
- Par profil : les ordres pour le Büro ; le Verlauf du Netz pour la Leitung seulement, et la ligne dit ce qui n'est pas lu. Lohn n'est jamais nommé.
- Coût mesuré au banc (monde inventé, PGlite) : `zwilling_auftraege_lesen` 5 à 9 ms ; `netz_zwilling_verlauf` 170 à 440 ms, pour la Leitung seulement, une fois à l'ouverture de la Lage, après l'affichage. Aucune écriture.
- Essais : 13 neufs ; avec les voisins (Lage, traces de la ville, registres des clés) 89 fichiers, 1244 verts. Images : `bilder-ZWILLING-SMART-3/{1440,390}-{hell,dunkel}-bericht-{zu,offen}.png`.
- Corrigé le 24.12. à 18:55 (sha 2dd4aae4f01) : joué dans l'app montée pour l'Einsatzleitung, le bouton « Zur Steuerung » ne menait nulle part (ce profil n'a pas cet écran). Il n'existe plus que pour la Leitung ; les autres lisent leur compte rendu (une lecture, 6 à 12 ms) avec « Nicht gelesen: Verlauf des Netzes (liest nur die Leitung). ». Image : `1440-hell-bericht-offen-einsatzleitung.png`.
- Pas fait : Rückgängig directement dans la ligne (pour la Leitung il est dans la Steuerung, un clic ; **les autres profils n'ont aucun endroit pour dire non depuis cette ligne**) ; les journaux hors de ces deux portes (mails classés, cartes des domaines) ; le Büro voit tous les ordres que le serveur lui donne, pas seulement ceux de son Bereich.

**Lot 6 · arrêté sur une décision (24.12., 18:33)** — le geste existe au registre (« Ersatz über die Ersatzkette einplanen », `pl.app.ersatzKette.ersatzSchichtUebernehmen`, `lib/vernetzung/wirkung/plan.js`) mais il est plafonné au niveau 1, motif écrit : « Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie », sans exécuteur ni Rückgängig. Tant que ce plafond tient, le plan B ne part qu'après « Ja » (lots 2 et 2b), quel que soit le niveau réglé. Lever ce plafond est une décision du Chef, dans un fichier de JUMEAU-3 : question posée à COORD et à JUMEAU-3, rien n'est touché.

**Lot 7 · fait (24.12., 18:33)** — la liste pour le Chef : `prets/AUTOPILOT-NIE-GESTARTET-1224.md`. Compté au registre réel : 1167 gestes ; 138 ont exécution et Rückgängig ; 18 ont un déclencheur ; 19 ne partent que comme suite ; **101 ne sont lancés par rien**. Ces nombres remplacent mon estimation de 17:38 (88 / environ 65). Rien n'est branché.
**Lots 6b et 6c · prêts le 24.12. à 22:10 (heure du banc), pas en ligne** — branche `c4/zwilling-smart-3b-1224`, sha 65a539970245cd26fe59c7025b9afcc252edcdde, clé `zwilling:ersatz_stufe_1224`, fiche `docs/schalter/zwilling-ersatz-stufe-1224.md`.
- 6b, trouvé en jouant le niveau 4 de bout en bout : l'ordre échu partait avant que l'app ait lu le plan et finissait « Nichts geschrieben » ; il attend maintenant. Les messages passagers ne couvrent plus « Nicht einsetzen ». Le compte rendu dit la date, regroupe les lignes identiques, et la Geschäftsführung a « Zur Steuerung » dès le premier affichage.
- 6c, décision de COORD (20:15) : délai de 24 h, sinon fini au plus tard 2 h avant la Schicht, 1 h au moins ; trop court : aucun ordre pour tout le plan, « Übernehmen » reste, carte « Ersatz jetzt entscheiden » devant « Bei dir », une cloche par Schicht, sans nom.
- N'importe quel écran du bureau suffit. Une seule exécution : la réservation du serveur est obligatoire.
- Banc (app montée, monde inventé, niveau 4 réglé seulement là) : `scripts/zwilling-nacht-1224/stufe.mjs`, 1440 et 390 verts ; trois postes ouverts (`/plan`, `/lage`, `/antr`), trois demandes, un seul écrit, une seule case changée, puis reprise : plan identique. Rejoué sur le code réuni avec le train 36 : 1440 (annonce) et 390 (cas pressé).
- Pas fait, pas prouvé : la cloche passe au banc par le magasin, pas par `glocke_senden` ; elle ne se retire pas seule quand l'Ersatz est trouvé ; l'exécution vient jusqu'à 20 min environ après l'heure dite (serveur toutes les 15 min, app toutes les 5 min), l'écran dit donc « ab … Uhr » ; sans bureau ouvert, rien ne part.

### T4 et T6 · ZWILLING-SMART-4
État des lieux (24.12., lu dans `c4/zug27-stand-1702` avec `c4/jumeau3-ziel-fahrer-zuerst-1224` @ 885c2de8a43 réunie ; rien d'allumé). Branche `c4/zwilling-smart-4-1224`. Clés : `zwilling:ziel_drei_plaene_1224` (T4), `zwilling:ein_gedaechtnis_1224` (T6).

**T4 · ce qui existe et marche**
| Quoi | Où |
|---|---|
| La recherche par but sur le plan réel, trois variantes (Referenz, Sparsam, Robust), juge du personnel (repos 11 Std., absences, titres) | `v2/ziel/varianten.js zielSuche`, `lesen/realZustand.js`, `rbPruefer.js` ; écran « Ziel suchen » (`ansicht/inverse/reelWelt.js zielEcht`) |
| Un chantier neuf : quels jours une équipe entière est libre, véhicule de l'équipe jugé | `neueBaustelleTermin1224.js terminEcht` (JUMEAU-3, clé éteinte) |
| Véhicule, lit, matériel avec l'équipe de CHAQUE plan ; un départage « ce plan préfère … » | `alleQuellen1224.js mittelMitTeam`, `ohneMittel` ; `mandat.vorzug` (`ziel/vorzugRang.js`) |
| Les montants seulement pour qui les voit | `ziel/rahmen.js betraegeFuer` + `reelSchalter.js betraegeDarf` (droit `sonder.gewinn_sehen`) |
| Chez Wily : carte « Ja », plusieurs pas, un seul Rückgängig dans l'ordre inverse | `lib/assistent/auftragLauf.js` (`auftragAusfuehren`, `rueckgaengigAusfuehren`, table `WIDERRUF`), `AuftragKarte.jsx`, `stellen(…, { befehlStatt })` |
| Poser une Schicht par une seule écriture de semaine, relue au serveur, retour gardé par empreinte | `assistent/voll1224/haus-plan.js schichtAnlegen` / `schichtWeg` |

**T4 · ce qui dort ou reste à moitié**
- `zielEcht` ne rend que des lignes réduites (heures, état, coût) : ni les personnes ni les Schichten du plan choisi ne sortent ; rien ne peut donc être exécuté depuis « Ziel suchen ». « Vorschlag ins Mandat übernehmen » ne fait que cocher une case.
- `terminEcht` dit QUELS jours, pas QUI.
- Le renfort externe n'est créé que pour les postes ouverts du plan lu, jamais pour un chantier neuf.
- `robust` n'existe que si une autre solution résiste à la panne : A/B/C ne sont pas garantis par le moteur seul.

**T4 · ce qui manque**
1. Lire le but : « Baustelle X, 12 Leute, KW 2 ». Aujourd'hui `planSatz` exige jour, heures et sigles ; il ignore KW et « Leute ».
2. Le but comme mandat : les Schichten du chantier neuf (une par jour de la KW) dans l'état de la recherche, avec leur juge.
3. Trois plans complets et différents, chacun avec ses personnes (Nachweis, repos), véhicule, lit, matériel, coût.
4. La page calme A/B/C.
5. Une porte « Kasten + personnes » en un geste, avec son retour : aucune n'existe (`plan.besetzen` exige un Kasten déjà là ; `onKastenAnlegen` n'a pas de retour).
6. Wily : la phrase, la carte « Ja », le Rückgängig.

**T4 · mes lots**
| Lot | Ce que la personne vit | Fichiers |
|---|---|---|
| 1 | Le calcul : un but → trois plans complets, sur le moteur existant (aucun deuxième). Essais sur monde inventé : même nombre que « Ziel suchen » pour la même semaine sans but | neufs dans `src/modules/zielPlan1224/` |
| 2 | La page calme : le but en une ligne, A/B/C côte à côte (bureau) ou l'un sous l'autre (téléphone), le reste replié ; images 1440 et 390, clair et sombre | neufs ; montage sous « Ziel suchen » : une ligne chez JUMEAU-3, demandée d'abord |
| 3 | Le choix s'exécute : un « Ja », un « Rückgängig » (Schichten, personnes, puis message / véhicule / lit par les Aufträge existants) | neufs dans `assistent/voll1224/` et `widerruf1224/` |
| 4 | Wily lit « Baustelle X, 12 Leute, KW 2 », montre A/B/C dans le fil et la ville | une entrée dans `GESTEN` |

**T6 · la preuve : où chacun écrit et lit aujourd'hui**
| Mémoire | Écrit dans | Qui écrit, quand | Lu et montré | Corrigeable |
|---|---|---|---|---|
| Wily | table `josan_gedaechtnis` (verlauf, favoriten, wachen) ; `josan_rueckmeldung` (Ja/Nein « hilfreich ») | chaque question posée ; chaque clic Ja/Nein | l'historique ; « Weniger davon, weil du 3× Nein gesagt hast » | l'avis se reprend ; **aucun fait du métier n'y est** |
| Smart « Erfahrung » | `state:lehren` (aussi `planung_kv_eintraege`) | à la main seulement (`lehreSchreiben`), droit `erfahrung` : master, chefin, teamleiter | carte « Erfahrungsgedächtnis », « Lehren für diese Woche », Lage, fiche de profil ; Wily la lit déjà | fermer avec motif, rouvrir ; une leçon ne vise jamais une personne (refusé par le code) |
| Ville « Gelernt » | **rien de propre** : recalculé à chaque ouverture depuis `state:conf`, `state:conf2`, `state:wa`, `state:unterkunft_entscheidungen` et le RPC `planspiel_gedaechtnis_zahlen` | personne | onglets Überblick, Entscheidungen, Antworten, Vorhersage, Auf Dauer ; Wily le lit déjà | non |
| Journal des gestes de la ville | `event_log` (`szenario_uebernommen`, `erwartetStunden`, `messung`) | à chaque « Übernehmen » | « So wurde schon n-mal entschieden … » | non |
| `v2_lektion` | table, GF/Admin décident | **personne n'insère** (`lektionAusEngagement` n'a que des essais) | `LernenKarte` | Übernehmen / Ablehnen |

Les ponts qui existent : Wily lit `state:lehren` et le « Gelernt » de la ville ; le Zwilling lit `state:lehren` (`r36/gedaechtnis.js`). Aucun pont n'écrit. **Nulle part n'est écrit : proposition acceptée → ce qui s'est vraiment passé → leçon.** Le plus proche : `n3_prognose_ist`, `planspiel_prognose_datiert` (prévision de la semaine contre le réel) et le journal des gestes (heures attendues).

**T6 · ce qui dort** : `v2/gedaechtnis/lernenLn1220.js` et `lektionSchalter.js` (aucun appelant) ; `lernen1219.js lektionAusEngagement` (essais seulement, donc `v2_lektion` reste vide).

**T6 · mes lots**
| Lot | Ce que la personne vit | Où |
|---|---|---|
| 5 | Une seule lecture : `gedaechtnisEins()` réunit les quatre sources en une liste de même forme (quoi, d'où, depuis quand, combien de fois, a-t-il eu raison) ; Wily, Smart et la ville lisent CETTE liste. Même nombre aux trois endroits, tenu par un essai | neufs dans `src/lib/gedaechtnisEins1224/` |
| 6 | Prévu → réel : chaque plan pris par « Ja » (lot 3) garde ce qu'il promettait ; une semaine après, le réel est lu (Schicht tenue, personne venue, heures) et la ligne « prévu 60 Std., tenu 52 » s'écrit | une table (numéro de migration à demander à COORD) |
| 7 | « Das habe ich gelernt » : la page, pour qui a déjà le droit `erfahrung` : lire, corriger, fermer avec motif ; la prochaine proposition s'en sert par `mandat.vorzug` et le dit (« bevorzugt, weil … ») | neufs ; montage dans la Lage, Wily (« Was hast du gelernt? »), onglet « Gelernt » de la ville (avec JUMEAU-1) |

## Les moteurs, comment les appeler, ce qui dort (JUMEAU-3, 24.12., pour ZWILLING-SMART-3 et -4)
Lu dans le code de `c2/zug21-stand-1534`. « Dort » = aucun fichier de l'app ne l'importe (compté par grep, hors essais).

**Deux familles de moteurs. Ne pas les mélanger : elles ne donnent pas le même nombre.**
| Famille | Entrée | Appel | Où on le voit |
|---|---|---|---|
| Ville (SIMKERN, OPTIMUM) : `planspiel1215/host/plan1222/` | `EIN = eingangAusApp({ stand: mitTuevLuecke(appStand(), jetzt), katalog, jetzt })` (`simkern/eingang.js`) | `OZ.vorschlagen(EIN, { merk })` le meilleur plan · `OZ.heuteLesen` ce qui est rouge · `OZ.zieleVon` les buts · `OZ.umkehrenFuer(EIN, ziel)` ce qu'il faudrait pour un but · `OZ.schwachLauf` les points faibles (`optimum/zwillingModell.js`) ; `SK.rechnen(EIN, ereignisse, { umfang })` joue une panne | page de la ville, `planspielFassung/direkt/teile/eingang.js` et `wochenpruefung.js` |
| V2 (15 sources) : `v2/` | `a = anschlussLesen(appStand-Felder, { von, bis, richter: RICHTER_OHNE_LOHN, werkzeuge: v2Werkzeuge() })` (`anschluss/lesen.js`) | `gesamtRechnen(a, stand, opt)` → `g.jeEngagement[].domaene.{personal,fahrzeug,bett,material}` (`anschluss/gesamtEcht.js`) ; `variante(welt, { plusRessourcen, ohneRessourcen, plusFahrzeuge, … })` puis `gesamtPruefen` pour un « et si » (`szenario/gesamt.js`) | Zwilling › Lage, Wochenplan, Vergleich |

La ville lit **la semaine d'aujourd'hui** (`montagDes(heute)`), jamais celle affichée. `merk` n'est qu'une mémoire de calcul. Une source non lue rend `gelesen: false` avec `grund` : pas de chiffre.

**Un but → des variantes (T4).** `v2/ziel/` : `realZustand({ wochen, stammdaten, verf, von, bis, echt, mittelQuellen })` fabrique `{ mandat, zustand }` depuis le plan ; `zielSuche(mandat, zustand)` (`varianten.js`) rend `referenz`, `sparsam`, `robust`, chacune avec `abgedeckt`, `zuteilungen`, `volumen`, `kosten`, `zustand`. Raccourcis déjà faits : `zielEcht(stand, { heute })` et `strategieReal(stand, { heute, horizontTage, optionen })` (`v2/ansicht/inverse/reelWelt.js`). Véhicule, lit, matériel d'une variante : `mittelMitTeam(m, variante)` ; une location : `langzeitmieteRechnen(m, { ab, anzahl })` (`alleQuellen1224.js`, clés `zwilling:ziel_alle_quellen_1224` et `zwilling:ziel_mittel_suche_1224`). Message « Übernehmen » : `zwillingNeu/entscheidung/modell.js nachricht(e, w, …)` ; `w` vient de `wegAus`, non exportée.

**Le plan B de la nuit (T3).** Rien ne le fait encore. Les briques : `angespanntesteNacht(zustand, { von, tage })` (`v2/ziel/angespannt.js`) donne la nuit la plus tendue et une panne à jouer ; `SK.rechnen(EIN, [{ art: "ausfall", personId, von, bis }])` rend les options ; `OZ.schonAusgefallen` pose les absences déjà lues. Côté serveur : `netz_motor_ticken()` fait avancer les Abläufe ; aucun calcul de plan n'y tourne (les moteurs sont dans le navigateur).

**L'autopilote (T5).** Niveaux par Bereich et par Ablauf : `zwillingNeu/steuerung/` (`modell.js bereiche`, `planFuer`, `tun.js uebernehmen`) ; ce que chaque Ablauf fait seul : `beginn.js selbstVon`. Sur la page de la ville : `planspielFassung/direkt/autopilotWache.js` (s'arrête quand la lecture a plus de 60 minutes : gardé, ordre confirmé). `autopilot:geld_1214` ne s'allume jamais ; rien vers Lexoffice.

**Ce qui dort**
| Moteur | Ce qu'il sait faire | État |
|---|---|---|
| `v2/ziel/termin.js terminSuche({ starts, engagementFuer, ressourcen })` | nouveau chantier à date négociable : chaque départ possible est essayé avec l'équipe ENTIÈRE (c'est le cœur de T4) | aucun appelant |
| `v2/ziel/schnittstelle.js` : `fahrzeuge`, `betten`, `artikel` d'un engagement ; ressources `fahrzeug`, `bett`, `artikel` | la recherche sait placer véhicules, lits et articles | `realZustand` ne les remplit jamais : la recherche ne place que des personnes |
| `v2/ziel/weltBruecke.js zustandAusWelt`, `weltAusZustand` | traduit le monde V2 en état de la recherche et retour, sans perte : la passerelle pour le point d'au-dessus | aucun appelant |
| `v2/ziel/gewinn.js gewinnRechnen({ mandat, zustand, aktionen })` | heures gagnées par une action, seule et combinée | appelé seulement par `rahmen.js` |
| `v2/gedaechtnis/lektion.js` (`lektionAnlegen`, `schwelleAdoption`) et `lektionSchalter.js` | la fiche d'une leçon ; un seuil rejoué sur l'historique avant d'être adopté (T6) | `lektionSchalter.js` : aucun appelant |
| `v2/gedaechtnis/lernenLn1220.js` | relie chaque LN à sa semaine de prestation et mesure le délai (T6) | aucun appelant ; clé `concept:v2_lernen_ln_1220` |
| `v2/szenario/arbeit11Tor.js` | droits comparés, comptes absents, première échéance à risque | aucun appelant |

**Mis à jour à 18:10 (JUMEAU-3) : ce qui ne dort plus.** Tout est sur une seule branche, `c4/jumeau3-ziel-fahrer-zuerst-1224` (885c2de8a43), clés éteintes :
- `terminSuche` est branché : carte « Neue Baustelle: ab wann geht ein ganzes Team? » (`ansicht/inverse/neueBaustelleTermin1224.js`, clé `zwilling:neue_baustelle_termin_1224`). Appel : `terminEcht(stand, { heute, tage, posten, naechte })`. Le véhicule de l'équipe y est jugé par le moteur des véhicules (`fahrzeugJeTag`).
- Les heures d'un plan sans les Schichten que véhicule, lit ou matériel refusent : `ohneMittel(mittelMitTeam(m, plan), plan.abgedeckt)` (clé `zwilling:ziel_mittel_stunden_1224`).
- Un départage de plus dans la recherche : `mandat.vorzug` = fonction (affectation) → nombre (`ziel/vorzugRang.js`) ; premier usage `fahrerVorzug` (clé `zwilling:ziel_fahrer_zuerst_1224`). Pour T4 : c'est le crochet à prendre pour « ce plan préfère … », sans toucher au classement 8.2.
- `weltBruecke.js` reste non branchée, et il ne faut pas la brancher telle quelle : dans l'app un véhicule suit une personne (Zuordnung du Fuhrpark) ; le juge des véhicules de la recherche (`kreuzRichter.js`) ne connaît pas l'équipe au moment de juger et refuserait le véhicule de l'équipe elle-même (« belegt »). Le véhicule se juge donc APRÈS la recherche, avec l'équipe du plan : `mittelMitTeam`.
- `gewinnRechnen` ne dort pas (je l'avais mal compté) : `ansicht/tafelZusatz/gewinnTafel.js` l'appelle.
Dorment encore : `lektionSchalter.js`, `lernenLn1220.js` (T6), `arbeit11Tor.js`.

## La ville : où entrer dans la page (JUMEAU-1, 24.12., pour ZWILLING-SMART-1 et -4)

Tête de la page : `c4/jumeau1-ruhe-1224` @ 6fe621a9ba0 (série entière 1440 : 97/97). Partez de cette tête, pas d'une plus vieille. Je ne reconstruis pas la page : la réunion reste celle de la mise en ligne.

| Besoin | Où entrer | À savoir |
|---|---|---|
| Faire aller la ville à un lieu (T1 n° 2) | `seite/josan.js#ziel(z)` : `{ fall }`, `{ haus, raum? }`, `{ ausfall: { wie, name } }`. L'app envoie `ps-app` avec `art: 'josan-ziel'`, la page répond `josan-ziel-da`. | Un but neuf = une branche de plus dans `ziel`, dans un fichier neuf placé après `josan.js` dans `seite/reihenfolge.txt`. Ne pas changer les trois formes qui existent. |
| Assombrir autour, éclairer la chaîne | fichier neuf + feuille neuve `stil-zz…css` (l'ordre des feuilles suit le nom) | La ville calme vit sous la clé `zwilling:ruhe_1224` : `seite/ruhe.js` et `seite/stil-zz9-ruhe.css` sont à moi, `ruhe-grund.js`, `ruhe-telefon.js`, `stil-zzc-ruhe-telefon.css`, `stil-zz4-telefon.css` à MA-TELEFON. Dites-moi ce qu'il faut y changer, je le fais. |
| « Was wäre, wenn … » ouvre la vue riche | `seite/was-waere.js` ; l'état : `S.modus = 2`, `S.sim` | Passer par `act('…')` (les `data-do` qui existent), pas par un clic simulé. |
| Onglet « Gelernt » (T4 n° 7) | `seite/gelernt.js` : tableau à partir de « die Tafel „Gelernt“ », navigation `gvNav` (`gv:0` … `gv:4`) | Un onglet de plus = une entrée de plus dans `NAV` + `gv:5`. Les droits : `rechte-planspiel.js`, on n'y touche pas ; la page ne montre que ce que la lecture a rendu. |
| Les données lues | côté app : `src/modules/planspielFassung/direkt/**` (tourne dans un Worker), reçu dans la page par `ZUSATZ.kern`, `DATEN`, `REST.m.<moteur>` | Une donnée de plus = un champ de plus dans la lecture, jamais une lecture directe depuis la page. Pas lu = « nicht gelesen », lu et vide = « nicht eingetragen », jamais un faux 0. |

Règles de la page : aucun `data-do` ne disparaît ni ne change de nom ; une épreuve par geste neuf dans `seite/abnahme/` ; l'assistant s'appelle Wily dans tout texte neuf.

## T5 lot 6d (ZWILLING-SMART-3, 24.12., 23:00) : 9ebbaf9d2d0, branche c4/zwilling-smart-3b-1224, base zug38-stand-2215. Pas en ligne.
- **Heure exacte** : « Wily setzt den Ersatz am … um … Uhr ein ». Migration 20261224013500 (tic du serveur chaque minute, sortie immédiate si rien n'est fini, inverse, 5 essais PGlite) ; l'app se réveille juste après. À poser avant ou avec le train : sans elle, la phrase promet une heure trop tôt.
- **La cloche « Ersatz jetzt entscheiden » se retire seule** quand la personne absente ne tient plus la case. Il faut un écran du bureau ouvert.
- **Ersatzplan Unterkunft sans lit** : plus de « Übernehmen ». « kein freies Bett », une phrase, une ligne par personne ; le bouton doré ouvre l'Unterkunft, « Aufgabe an Unterkunft » donne la tâche (une seule fois). Il n'existe pas de geste « Haus anfragen » dans l'app : pas de bouton pour ça.
- **Véhicule sans date de TÜV** : plus proposé, sauf à l'équipe qui le conduit déjà. Clé neuve `fix:fahrzeug_ohne_tuev_datum_1224`, éteinte.
- Joué dans l'app montée, monde inventé : 390 JA, 390 EILT (cloche comprise), 1440 JA, 1440 NEIN, Unterkunft à 1440, 390 et 360 : tout juste. 560 fichiers d'essais voisins et 18 de garde : aucun rouge neuf (les rouges sont ceux du train 38 et de l'historique court de ma copie).
- Pas prouvé : la cloche par la table `notifications` de la production (le banc la garde ailleurs) ; la règle TÜV dans l'app montée (essais seulement).
- Images : `bilder-ZWILLING-SMART-3/lot6d/`. Plan « sans bureau ouvert » : `SMART3-OHNE-BUERO-PLAN-1224.md`.

## T5 lot 6e et T3 « la nuit au serveur », à blanc (ZWILLING-SMART-3, 24.12., 23:20) : 51c6b6022bd, base zug39-stand-2230. Pas en ligne.
- **6e** (MA-TELEFON, CSS-BUERO, Z1) : la carte « Ersatz jetzt entscheiden » nomme le remplaçant, le lieu, l'heure ; bouton « Ansehen » ; après « Nicht einsetzen » : « Nicht eingesetzt. Wily setzt hier niemanden ein. » ; la phrase de la feuille n'a plus de cadre ; « Wily hat heute … » ; le signal `ersatz_eilt` a son nom. Images : `bilder-ZWILLING-SMART-3/lot6e/`.
- **La nuit au serveur** : fonction de bord `zwilling-nacht` (0,6 Mo), clé `zwilling:nacht_server_1224` éteinte, migration 20261224015900. Un appel = une tranche. Elle n'écrit jamais dans le plan. Sur le monde du banc, elle trouve les mêmes plans que l'app montée (13 pannes sur 13). Mesure à blanc : `{"messen": true}` avec la clé service.
- Moins lourd qu'écrit plus haut : sans le catalogue des Abläufe et avec 7 semaines au lieu de 26, l'entrée passe de 1,14 Mo à environ 0,16 Mo, un jour de 13 pannes de 3,1 s à environ 1,1 s de processeur, au même résultat.
- Pas prouvé : le temps chez Supabase, une vraie grande semaine, l'appel par pg_cron et pg_net. À faire par COORD sur le projet de test.
- 00:30 ZWILLING-SMART-1 : 249cd0bf062. Un appui exécute (base du banc relue : 3 rappels pour les 3 personnes montrées). Règles CSS lourdes remplacées par `.ja-hat-loesung` (a00ba145622, image comparée 1440/390 clair et sombre : mêmes places, mêmes tailles). Wily → registre : `wissen/fragen/loesen1224.js`. Reste : montrer les boutons communs dans Wily et sur la Lage dès que `src/components/loesen/` (MAQUETTE) est poussé.


## T5 lots 6f, 6g, et l'Ersatz jugé au serveur, à blanc (ZWILLING-SMART-3, 25.12., 00:55) : 78111938a2c, base zug43-stand-0045. Pas en ligne.
- **6f** : le bouton doré « <Name> einsetzen » agit lui-même, puis « Ersatz eingesetzt », « Zum Wochenplan », « Rückgängig ». Aucun message ne part. « Schon ausgefallen » est relu après le clic.
- **6g** (ordre du Chef, 23:08 ; clé `zwilling:loest_alles_1224`) : « Oder jemand anderes », deux noms au plus, seulement s'ils couvrent la Schicht aussi bien. Même calcul, moins de 0,2 s de plus, hors de l'écran ; le premier choix ne change pas (14 pannes comparées). Véhicule tombé : un autre véhicule, par la feuille « Übernehmen ».
- **Corrigé en route** : après un « Rückgängig », la cloche « Ersatz jetzt entscheiden » pouvait rester pour toujours. Elle se retire maintenant à chaque fois.
- **Au serveur, à blanc** : fonction `zwilling-ersatz`, clé `zwilling:ersatz_server_1224` éteinte, migration 20261224016200. À la fin d'un délai, le serveur juge avec les règles de l'app et note « eingesetzt » ou la raison, sans nom. Il n'écrit jamais le plan. `zwilling_ersatz_vergleich()` le compare à ce que l'app a fait : au banc, dans l'app montée, 1 ordre, même avis, 16 ms de lecture et 3 ms de calcul.
- Pas prouvé : le temps chez Supabase (`SMART3-MESSEN-ERSATZ-1224.sql`), de vrais ordres (la base de test n'en a pas), les autres véhicules dans l'app montée (essais seulement).
- Images : `bilder-ZWILLING-SMART-3/lot6g/`.
- 01:00 ZWILLING-SMART-1 : f9e49c6ed61, boutons du registre dans Wily et sur la Lage. Images loesen-wily, loesen-lage, loesen-dunkel. Clic, « Ja » écrit et « Rückgängig » essayés sur le banc. Sur la Lage : boutons vus, pas appuyés.


## T5 lots 6h et 6i (ZWILLING-SMART-3, 25.12., 01:45) : f27fbd6aec3. Pas en ligne.
- **6h** (CSS-BUERO, MA-TELEFON) : la feuille dit « <Name> einsetzen » et inscrit d'un clic ; les autres noms sont côte à côte à 390. Un véhicule ou plusieurs personnes : « Übernehmen » reste.
- **6i, défaut trouvé par le banc** : un Ersatz en congé, un Nachweis échu ou une absence non inscrite s'entendaient répondre « Die Woche oder der Monat ist geschlossen ». La phrase dit maintenant la vraie raison.
- **Donnée d'essai pour le TEST** : `SMART3-TESTDATEN-ERSATZ-1225.sql` (pose), `…-VERGLEICH-…` (lit), `…-WEG-…` (retire). 19 personnes inventées, 2 Baustellen, 13 ordres, verdict attendu dans chaque ordre.
- **Comparé au banc, app montée** : 13 ordres sur 13, même avis et même raison (4 inscrits, 9 refusés) ; retiré, le plan est revenu à l'identique.
- Sans la migration 016200, le code du train marche : aucun appel dans `src`, seule la fonction de bord s'en sert.
- Pas prouvé : la même comparaison au TEST. Un bureau du TEST doit être ouvert pour le côté « app ».
