# Josan et le Zwilling LISENT la donnée, et Josan fait tous les Aufträge (ordres du Chef, 24.12., 15:40 et 16:19, URGENT)

## LE SENS DE L'ORDRE (le Chef, 16:19, mot pour mot ; passe avant tout ce qui suit)
> « Il ne sagit pas d effacer nicht gelesen..il sagit que le systeme doit avoir acces aux donnes et pouvoir lire..que ca soit le jumeau ou le josan assistant »

Changer la phrase n'est PAS le travail. Le travail : la donnée existe quelque part, le Zwilling ou Josan va la chercher, la lit et s'en sert. Pour CHAQUE endroit :
1. Où vit la donnée ? (table, `app_state` / `kv_zeilen`, fonction du serveur, fichier). La nommer.
2. Pourquoi l'app ne la lit pas ? Jamais demandée ; demandée seulement par un autre écran ; mauvais endroit ou ancien format ; fonction du serveur absente ; droit refusé à un profil qui l'a déjà ailleurs ; trop lente, abandonnée.
3. Brancher la vraie lecture, par la porte commune (S1 pour Josan, le lecteur de la ville pour le Zwilling), pour les deux à la fois : ce que l'un sait lire, l'autre le sait aussi.
4. La preuve : la VRAIE valeur à l'écran ou dans la réponse, égale à celle de la base du banc.
« nicht eingetragen » seulement si la source a été lue et que le champ est vide. Les droits des profils ne changent pas.
**Le compte à rendre, trois nombres :** données vraiment lues maintenant · champs lus et vides · seulement la phrase changée (ce dernier est un travail à refaire). Une phrase changée sans lecture branchée ne compte pas comme réparée.

## Le constat
« nicht gelesen » / « nicht gemessen » / « konnte gerade nicht gelesen werden » est écrit environ 4 900 fois dans le code, pour quatre choses différentes. Exemple faux : « Jubiläen: nicht gelesen. Bei niemandem ist der Eintritt eingetragen. » : la liste EST lue, il manque une saisie.

## La règle, pour Josan, la Lage, les écrans, la ville
| Le vrai cas | Ce que l'app fait et dit |
|---|---|
| La source n'est pas encore chargée | Josan (ou l'écran) la charge LUI-MÊME, attend, puis répond. Pas de phrase d'excuse. |
| La source est lue, le champ est vide | « nicht eingetragen », combien, chez qui, et le bouton qui ouvre la saisie pour qui a déjà ce droit |
| Le profil n'a pas le droit | dit que cela ne lui appartient pas et quel profil le sait ; bouton « … fragen » (relais) |
| Le serveur ne répond vraiment pas | une nouvelle lecture toute seule ; « nicht gelesen » seulement si elle échoue aussi, avec « Nochmal lesen » |
Jamais un faux 0. Jamais une donnée montrée à qui n'en a pas le droit. Entête, menu, navigation, droits : pas touchés.

## La mesure (avant et après, un nombre par ligne)
Banc avec un monde inventé COMPLET (toutes les sources remplies) : là, « nicht gelesen » doit sortir 0 fois. Puis chaque source vidée, puis chaque source en panne une fois.

## Qui fait quoi
| Part | Fenêtre |
|---|---|
| N1 · Toutes les réponses de Josan, 16 profils : le chargement à la demande (une seule pièce commune, `src/lib/assistent`), les quatre phrases | S1 |
| N2 · Tous les Aufträge du catalogue et les gestes, chacun jusqu'au bout pour chaque profil qui a le droit : fait après « Ja », vérifié dans la donnée, Rückgängig ; ceux qui n'aboutissent pas ou répondent « nicht gelesen » sont réparés | S2 |
| N3 · Aufträge et réponses Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrgemeinschaft | A4 (après la sauvegarde), MA-2 |
| N4 · Aufträge et réponses Lohn | A5 |
| N5 · Aufträge et réponses Verwaltung, Urlaub, Personal | A6 |
| N6 · Écrans du bureau : 14 profils × 68 écrans | Z3 |
| N7 · App du Mitarbeiter, téléphone | MA-3 : **0 affiché**, voir plus bas |
| N8 · La ville et ses maisons (avec « Einweisungen: nicht gelesen », J1-39) | JUMEAU-1 |
| N9 · « Mein digitaler Zwilling », Lage, écran de démarrage | JUMEAU-2 |
| N10 · Smart : chaque ligne du V5 (`docs/KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07-V2.md`) FAIT avec preuve à l'écran, ou programmée | Z0 (après la fermeture des faits), S1 |
| P · Le meilleur plan proposé avant « Plan senden » (ci-dessous) | FONCTIONS-1 |

## N1 · La pièce commune (S1, livrée 24.12., branche `c4/josan-fragen-1224`, f56714e3e24)
`src/lib/assistent/selbstLesen1224.js`
| Fonction | Usage |
|---|---|
| `selbstLesen(lesen)` → `{ da, wert }` | lit ; si rien ne vient (null, erreur, 9 s), relit une fois tout seul. Une liste vide est lue. Ne lève jamais. |
| `appLesen(name)` | fait relire par l'app ce qu'elle tient : `plan`, `antworten`, `stammdaten`, `antraege`, `file` |
| `nichtEingetragen(was, { ziel, namen })` | lu mais vide : quoi, chez combien de personnes, le bouton vers la saisie |
| `keinRecht(kopf, grenze, ziel)` | pas le droit : jamais relu |
| `panne(antwort, frage)` | seulement après deux essais ; porte « Nochmal lesen » |

Les questions du catalogue l'ont déjà toutes : un lecteur qui rend `gemessen: false` est relu une fois sans rien faire de plus. À faire dans chaque lecteur : un refus porte `recht: true` (sinon il est relu pour rien) ; un champ vide passe par `leerImFeld(...)` ou `ohnePlan(...)` de `wissen/fragen/werkzeug.js`, jamais par `nichtGelesen`.

Mesure dans l'app montée, monde inventé, 507 questions, 16 profils : `node scripts/smart-fragen-1223/alle-1224.mjs <sortie.json> <fichier profil|phrase>`. Avant la pièce (3e2e104eb80) : 19 réponses avec « nicht gelesen », dont 11 chez l'Administrator, parce que le banc ne sert pas la liste des comptes. Après (f56714e3e24) : 2, toutes deux hors de Josan, voir la ligne suivante. Compte des 19 selon l'ordre du Chef de 16:19 (bd70a9b8825) : 13 rendent la vraie valeur (11 venaient de la liste des comptes que le banc ne servait pas, 2 sont lues à la relecture), 3 sont des champs lus et vides (« nicht eingetragen »), 1 n'avait que la phrase changée (Sperrpausen) et lit maintenant vraiment les Angaben du jour, 1 dit maintenant la vraie raison (Entfernung : adresse pas saisie ou trajet pas mesuré), 1 reste : « Wer dran ist: nicht gelesen » dans la Lage (zwillingNeu/kern/liste.js, N9). Chaque lecture en panne une fois par question (`PANNE=1`, 109 questions, 3 profils) : 14 avant, 9 après ; il reste des semaines du plan que la relecture n'a pas rendues (la réponse le dit et porte « Nochmal lesen ») et une réponse de la ville qui n'arrive pas en 12 s. Dans ce cas une réponse sur quatre met plus de 3 s.
Vu en passant, pas à moi : « Entfernung nicht gelesen » dans les propositions de remplacement (S2), « Wer dran ist: nicht gelesen » dans la Lage (N9).

## P · Le meilleur plan avant « Plan senden »
Dans le Planungsassistent, juste au-dessus de la ligne « Plan senden » (`einsatzsteuerung/components/PlanSendenKnopf.jsx`), montré tout seul quand la semaine a des heures ouvertes :
« Besserer Plan möglich: 22,5 Std. mehr besetzt. 1 Person springt ein, 1 Fahrzeug wechselt. » · **Ansehen** · **Übernehmen** · **So senden**
- Le MÊME calcul que « Der beste Plan » du Zwilling (KOMB, Motor 4), le même nombre aux deux endroits ; aucun deuxième moteur.
- « Ansehen » : les pas, ligne par ligne (qui, où, quand, quel véhicule), ce qui manque encore (accord, lit, trajet), et un pas se décoche.
- « Übernehmen » : par le chemin existant (demande d'accord, Wochenplan), avec confirmation et Rückgängig ; puis « Plan senden » comme d'habitude.
- « So senden » : envoie tel quel. La proposition ne bloque jamais l'envoi.
- Rien de mieux : une ligne « Dein Plan ist der beste, der heute geht. » Tout est couvert : rien, ou une ligne calme.
- Elle ne ralentit pas l'ouverture du Wochenplan (calcul à côté, après l'affichage). Visible seulement pour qui a déjà le droit d'envoyer. Bureau et téléphone.
- Josan le dit aussi : « Was ist der beste Plan für diese Woche? » donne le même résultat et le même « Übernehmen » après « Ja ».
- Clé `planung:bester_plan_vor_senden_1224`, livrée éteinte, je l'allume à la pose.

## Écrans premium seulement (ordre du Chef, 24.12., 15:45)
Chaque phrase ou bouton neuf de ce fichier (surtout la part P) : images à 1440 et 390, clair et sombre, données avec la ligne du lot. CSS-BUERO (bureau) et MA-TELEFON (téléphone) les jugent avant que la clé s'allume.

## Josan explique et règle chaque alerte (P1, 24.12., 16:25, pas fini : S1 et S2 prennent la suite)
1. **Fait** : `c4/josan-alertes-1224` @ 78a8b219026 (base zug24-stand-1600, poussé). « Warum steht das hier? », « Warum steht die Rechnung hier? », « Wie bekomme ich das weg? » : la raison du fait, depuis quand, ce qui arrive sinon, « Weg, wenn … ». Clé existante `josan:zwilling_eins_1223`, aucune migration.
2. **Compte, 83 sortes** : raison pour 78 (si le fait n'en porte pas : celle de la règle, sinon « nicht eingetragen »), 5 sujets protégés (paie, absence) disent seulement « geschützter Bereich ». Geste : 40 phrases prêtes pour « Ja » (certaines préparent un écran ou écrivent à la personne), 14 où il manque une date ou un texte, 4 qui interrogent un autre métier, 25 qui ouvrent seulement l'écran (une personne y décide).
3. **Vérifié** : 224 essais verts dans planspielFassung/josan et smart/profil ; chaque phrase y est comprise avec le droit du profil. **Pas vérifié** : la grande série (1012 fichiers, lancée, aucun résultat), l'écran à 1440 et 390, une exécution « Ja » jusqu'à Rückgängig. Donc pas encore dans la file « À poser ».
4. **Reste** : voir l'écran ; « Warum? » juste après la liste ; un vrai geste pour les 25 sortes de `OEFFNET` (S2 écrit « unterschrift », à brancher sur `ln_unterschrift_fehlt`) ; Schichttausch : le fait ne porte pas le nom.
5. **Fichiers** : neufs `planspielFassung/josan/warum1224.js`, `warumFrage1224.js`, `__tests__/warum1224.test.js` ; changés `smart/profil/auftrag.js` (sorte → phrase, le seul endroit à compléter), `josan/kopf.js`, `josan/liegt.js`, `assistent/components/AssistentFrage.jsx`, `lib/assistent/lesart.js`.

## N3 · Unterkunft et Fahrgemeinschaft (MA-2, 24.12., 16:55, pour A5)
1. **Fait par MA-2 : rien** dans les lecteurs. La fenêtre est restée sur les phrases libres (`c4/josan-sprache-1224`), qui ne touchent pas les lecteurs.
2. **Déjà là** : la relecture automatique de S1 (un lecteur qui rend `gemessen: false` est relu une fois).
3. **Reste, Unterkunft** : `leerImFeld` et `recht: true` ne sont encore dans aucun lecteur. Endroits « nicht gelesen » : `unterkunft.js` lignes 55, 102, 107, 141, 172 ; `mehrUnterkunft.js` lignes 12, 23 (Wochenplan absent → `ohnePlan`).
4. **Reste, Fahrgemeinschaft** : `fahrt.js` ligne 67 (date absente) et ligne 95 : « Freie Plätze nicht gelesen » alors que les places ne sont pas **eingetragen**, donc `leerImFeld`.
5. **Fichiers** : `src/lib/assistent/wissen/fragen/leser/` unterkunft.js, mehrUnterkunft.js, fahrt.js ; numéros de ligne pris sur zug25-stand-1620.

## N3 · Fuhrpark, Kraftstoff, Material (A4, 24.12.) : fait, c4/n3-ressourcen-1224 @ 767d87c1531 (zug28-stand-1708 et S2 réunis)
**Les trois nombres : 18 données vraiment lues maintenant · 3 champs lus et vides · 0 phrase seulement changée.**
| Où vit la donnée | Pourquoi Josan ne la lisait pas | Branché |
|---|---|---|
| `state:fuhrpark` | seulement si une question ou un écran l'avait déjà chargée | Fahrzeug zuweisen, wegnehmen, Panne, wieder da (4 ordres) |
| `state:fuelreq` | pareil | Belege anfordern, Anfrage zeigen, freigeben ou ablehnen, Einbehaltung, Beleg zuordnen (5) |
| `state:material` | pareil | Rückgabe anmahnen, annehmen ou buchen, Ausgabe zeigen, ausgeben, nicht erhalten, Schaden ou Verlust, nachbestellen (7) |
| table `kraftstoff_lexoffice_belege` | jamais demandée | « Welche Belege sind noch nicht in Lexoffice? » : la liste vraie, égale à la base du banc (rien ne part vers Lexoffice) |
| `verbrauch` du véhicule | la question tombait sur la liste des véhicules | « Wie hoch ist der Verbrauch der Fahrzeuge? » |
- **Lus et vides** : Verbrauch, Liter, Liter avec Betrag. Ils disaient « nicht gelesen » ou étaient relus pour rien ; ils disent ce qui n'est pas eingetragen.
- **Panne** : deux essais, puis « antwortet gerade nicht » avec « Nochmal lesen », qui repose la phrase entière.
- **Défaut réparé en passant** (`siebenOrdre1224.js`, `unterwegs.js`, venu du train) : la phrase courte était réécrite même quand elle était déjà complète. La raison d'une Freigabe disparaissait, et « Nochmal lesen » perdait celle d'un refus.
- **App montée** (monde inventé, sur ce commit) : 23 questions, 0 « nicht gelesen » ; 6 ordres en Fuhrpark, Material, Kraftstoff, 1440 et 390, clair et sombre, lecture coupée au départ : 6 exécutés dans la donnée, 6 repris. Bancs : `n3-ressourcen.mjs`, `n3-lexoffice-stand.mjs`.
- **Reprendre une Freigabe** la met à 0 € ; reprendre une Rückgabe acceptée la marque « abgelehnt ». La carte le dit avant.

## N6 · Écrans du bureau (Z3, 24.12., 18:21)
Banc, monde inventé, 15 profils, chaque écran ouvert. Avant : 3 231 « nicht gelesen / gemessen / geladen », dont 1 862 chez Josan (S1), Lage et Mein Zwilling (JUMEAU-2), 439 sur la ligne du menu (le monde du banc n'a pas de journal) et **930 sur les écrans**. Après le premier lot : **99**.

**Les trois nombres** (840 textes disparus, 9 autres apparus) :
| Données vraiment lues maintenant | Champs lus et vides | Seulement la phrase changée |
|---|---|---|
| **618** | **116** | **106** |

Sur les 106 : 64 sont un vrai « pas le droit » (Lohn du Teamleiter, coûts par Abteilung), qui dit maintenant à qui c'est. 42 n'ont pas de source dans l'app (Leitfäden, risques et paquets de preuves du QM) ou pas de lien avec le plan : à reprendre.

| Endroit | Où vit la donnée | Pourquoi elle n'était pas lue | Maintenant |
|---|---|---|---|
| « Stunden im Spiel », tous les écrans (369) | Wochenplan, Anträge, Fuhrpark, Tausch, Leistungsnachweise | seules les Schichten nommées dans le fait comptaient | 28 cases avec des heures, 337 vrais 0 (liste lue), 8 sans lien avec le plan |
| Unterkunft, expériences (165) | archive des semaines | il fallait l'ouvrir à la main | se charge seule, relue une fois |
| Fahrzeugliste (49) | Kraftstoff-Anfragen, Fahrgemeinschaften, Verlauf | jamais demandés par cet écran | places, km des trajets et arrêts lus ; litres et km absents : « nicht eingetragen » |
| Kosten je Fahrzeug / Baustelle (64) | Kfz-Kosten, Kraftstoff, Personalakte | le Kraftstoff n'était pas joint ; ailleurs aucun coût saisi | coût par véhicule avec Kraftstoff ; sinon « noch keine Kosten eingetragen » |
| Cockpit, source de l'Ist-Zeit (30) | la déclaration elle-même | cherchée dans un champ que le téléphone n'écrit pas | « vom Mitarbeiter gemeldet » |
| Schulungen (24) | dossiers des collègues de même fonction | aucune comparaison | ce que les collègues ont, avec le nombre |
| Statistik, « seit wann im Minus » (25) | coûts par jour | non calculé | le jour, ou « noch nicht im Minus » |
| Finanzen, semaines Kraftstoff (3) | calcul des trajets | attendait un clic | se calcule seul, avec le droit d'écrire |

Deuxième lot, 12 écrans et 10 profils mesurés de nouveau : **14** textes. 4 viennent du banc sans service de trajets, 4 du banc sans statistique du serveur, 4 de la prévision sans semaine finie, 2 d'une source que le QM ne lit pas (« Zusage fehlt »).
Pas encore fait : gfcockpit (cases de la Lage, JUMEAU-2), Kraftstoff (montant du plan sans distance), chaque source vidée puis en panne une fois. Rien n'a été essayé en production.

### N6, sources en panne (Z3, 18:50)
- **Chaque lecture tombe une fois** (4 profils, 17 écrans, 698 lectures tombées) : 16 textes au plus, 6 encore là après 18 s ; le reste s'est relu seul. Deux endroits ne se relisaient jamais : la Kette du Cockpit et la partie Lohn des Entscheidungen. Corrigé dans le troisième lot ; ils ne paraissent plus. Les textes qui restent sont la ligne « Die App liest von allein neu » (relectures à 15 s, 60 s, 3 min).
- **La source reste en panne** (Administrator, 8 sources, 8 écrans essayés) : trois phrases fausses, toutes de mon premier lot, corrigées : la Fahrzeugliste disait « nicht eingetragen », les Kfz-Kosten comptaient le Kraftstoff absent sans le dire, le QM disait « nicht gezählt ».
- **Pas fait** : les autres sources laissées en panne, chaque source vidée une à une, la production.

## N7 · App du Mitarbeiter, téléphone (MA-3, 24.12., 21:25)
Banc, monde inventé, train 33 et mes lots. Quatre comptes : Fahrer 360, Sakra de nuit 390, un nouveau sans Schicht 360, un jour libre 360. Les sept onglets, toutes les cartes ouvertes : **0 « nicht gelesen »** affiché.

| Vraiment lues maintenant | Lues et vides | Seulement la phrase changée |
|---|---|---|
| 0 | 0 | 0 |

Ces trois zéros veulent dire : sur ces écrans, il n'y avait déjà plus rien à changer quand j'ai mesuré ; je n'ai pas compté avant, et aucun de mes lots n'a remplacé une phrase. Les questions posées à Wily sont chez MA-1. Pas mesuré : chaque source en panne une à une.
Réseau coupé, une semaine jamais ouverte dit « Dein Plan konnte gerade nicht geladen werden » avec « Erneut laden » et la dernière lecture datée : juste, le téléphone ne l'a pas encore.
