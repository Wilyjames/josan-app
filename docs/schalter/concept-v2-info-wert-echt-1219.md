# `concept:v2_info_wert_echt_1219` — V2 · « Welche Auskunft entscheidet? » in „Jemand fällt aus“ auf der echten Woche (concept 8.1 l. 587 ; E1-303 ; compte 3, lot K-INFO-WERT-ECHT)

**Clé** : `read_from["concept:v2_info_wert_echt_1219"] = "an"` — AUS par défaut (absente). Livrée AUS (clé neuve, 19.12.2026, branche `c3/info-wert-echt-1219`). Aucune migration.
**Profil** : jedes Büro-Profil mit der Zwilling-Steuerung (Reiter „Szenarien“), wie `concept:v2_szenarien_echt_1219`. Namen und Schichten nach der Namensregel von V2 (`anschluss/namenSicht.js`) ; der Mitarbeiter hat diesen Bildschirm nicht.
**Rückweg** : clé absente, illisible ou ≠ "an", OU `concept:v2_szenarien_echt_1219` ≠ "an", OU `concept:v2_echte_daten_1217` ≠ "an" → l'écran « Szenarien » est celui de `concept:v2_szenarien_echt_1219`, à l'octet (banc ②) : aucun bouton, aucun calcul de plus.

## Pourquoi
Concept 8.1 l. 587 : « la proposition la plus utile peut être la demande d'information qui départagera réellement les solutions ». Le moteur `ziel/infoWert.js` (lot K-INFO-WERT, clé `concept:v2_info_wert_1219`) le calcule, mais aucun écran ne l'appelait et aucun mandat réel n'existait (zielEcht n'en pose pas).

## AUS (défaut)
L'écran szenarien-echt d'hier. `ziel/infoWert.js` n'est pas appelé.

## AN
Dans « Jemand fällt aus », quand au moins une Schicht de la semaine reste SANS Ersatz, un bouton « Welche Auskunft entscheidet? ». Sur demande seulement (rien n'est calculé à l'ouverture) :
- un MANDAT est posé sur la COPIE du plan réel sans la personne : couvrir les Schichten qui ont perdu un poste ; tout le reste protégé ; le plan tenu reste en place (`planFest`). L'état du moteur suit les règles de `ziel/lesen/realZustand.js` (fonctions tenues au plan, un renfort externe « à confirmer » par poste ouvert, repos 660 Min., juge R-B), construit depuis l'entrée déjà lue par `anschluss/echt.js` ;
- `ziel/infoWert.js` dit, pour chaque confirmation en attente : « Diese Auskunft entscheidet: wenn ja …, wenn nein … » / « Ändert die Variante » / « Ohne Einfluss auf die Wahl », la plus décisive d'abord ;
- les Schichten se disent « Baustelle · Mo 14.12.2026 » (TT.MM.JJJJ), les fonctions par leur sigle (« 100 SI ») ; deux postes identiques = une ligne « (2 ×) » ;
- prix d'un renfort : « Preis nicht festgelegt » (aucun prix n'est décidé, DECISIONS D1) ; jamais un prix inventé, jamais un montant ;
- une question qui garderait un identifiant technique (ressource ou Schicht) est remplacée en entier par « Eine offene Bestätigung » : 0 id à l'écran ;
- les questions « Aus dem Auftrag » du moteur (Kostengrenze, Störung…) ne sont pas montrées : le mandat est posé par l'écran, pas par le décideur.
Plan non déposé → « Wochenplan: nicht gelesen ». Double affectation déjà dans le plan → la phrase de szenarien-echt, pas de bouton. Aucun `<select>`, aucun px, aucun nouveau CSS.

## Standardwerte (valeurs par défaut)
Ordre de choix : celui du moteur (`ziel/abwaegung.js VORRANG_STANDARD`, proposition 8.2). Hebel : intern + externe Verstärkung. Aucun prix. Rien n'est supposé : une source absente reste « nicht gelesen ».

## Ce que la clé ne fait PAS
Rien n'est écrit, envoyé, réservé ni planifié (banc : état gelé en profondeur, identique après). Aucun droit ajouté. Aucun fichier épinglé touché. Aucune paie, aucun projet. Au passage (remarque A3 sur K-INFO-WERT) : `ziel/infoWert.js` ne pose plus de question de prix quand `vorne` ou `hinten` ne correspond à aucune variante (avant : `undefined.titel`).

## Preuve
`src/__tests__/c3-info-wert-echt-1219/info-wert-echt-1219.test.jsx` — UTC et Europe/Berlin sous le surveillant de paie STRICT (« lohn » n'importe où dans le chemin, règle 13:08Z).

## Empfehlung: an
Avec `concept:v2_echte_daten_1217` et `concept:v2_szenarien_echt_1219`. Dit au bureau quelle confirmation demander en premier quand quelqu'un manque, sans rien inventer.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit ni paie ni montant ; ni projet.
**Rückweg** : `update public.app_config set value = value - 'concept:v2_info_wert_echt_1219' where key = 'read_from';`
