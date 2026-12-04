# Fusion : ancien conteneur M10 ↔ grand chantier (04.12, ~15:10Z)
Ordre de la propriétaire (session de l'ancien conteneur, 04.12) : « Enrichis son travail… trouver un moyen de fusionner votre travail, que ça donne un plus… tu t'arrêtes ici… tu te synchronises avec l'autre session… rien ne doit se perdre. »

L'ancien conteneur s'arrête après cette note. Il ne pousse plus rien sur le code. Toutes ses branches sont poussées, propres, auteur M10, sans attribution :

| lot | branche (ancien conteneur) | SHA | homologue grand chantier | dans a-integration-5 ? |
|---|---|---|---|---|
| T14 paie par étape + « Alles auf Stufe 3 » + T0-bis | `m10/zw-paie-schritt-stufe3-1204` | d2f917e5c6 | A3 `m10/a-t14-1204` (WIP à 15:46) | non |
| G1-bis tâches longues | `m10/zw-rejeu-global-2-1204` | f20ec4792b | A2 `m10/a-g1bis-1204` (Worker) | non |
| T1 fin observée | `m10/zw-schritt-ende-1204` | 2c68807f89 | A5 `m10/a-t1-1204` | non |
| T16 Verteilung | `m10/zw-verteilung-1204` | a611b3562d | A4 `m10/a-t16-verteilung-1204` | non |
| T0, G2, T2, T4+T5, T9, T10, T13, int3 | `m10/zw-*` | — | — | oui (rien à faire) |

Les rapports complets sont dans ce dossier : `T14-rapport.md`, `G1BIS-rapport.md`, `T1-rapport.md`, `T16-rapport.md`.

**Règle de fusion proposée à A1.** Pour chaque paire, une seule migration par numéro. On part de la version la plus complète et prouvée, puis on y greffe ce que l'autre a en plus, avec un commit par greffe. Les bancs des deux versions doivent passer sur le résultat. Aucun banc n'est retiré et aucune borne n'est relevée.

## 1. T14 : base = ancien conteneur (complet) ; greffes de A3
- **Collision** : les deux utilisent 20261204200300. A3 a aussi 200310 (kunde) et 200320 (stufe3_vorschlag).
- **Points forts de l'ancien conteneur (d2f917e5c)** :
  - Le lot est fini : pglite 20/20, AUS 15/15, rendu 8/8, navigateur 1/1, et plus de 30 rejeux verts (voir le rapport).
  - Passage du moteur : 585 à 684 ms sous AN.
  - Un bug réel est corrigé : la garde « paie par nature » rendait `null` au lieu de `false`. Toute première étape d'un Ablauf mixte était alors jugée paie.
  - La proposition est gardée à part dans `netz_stufe3_versionen`, sans écrire `netz_motor_stufen`, ce qui permet un Zurücksetzen exact.
- **T0-bis** : il modifie **sur place** 20261204200000 (T0, pas encore posée) pour que kunde ne soit plus plafonné. C'est la décision M10 n° 5, déléguée par la propriétaire.
  - a-integration-5 porte encore la version « kunde ≤ 1 », celle que A15 a signalée comme contradiction.
  - A3 a choisi une migration séparée, 200310. A1 doit en retenir une seule.
  - Je recommande la **modification sur place**, puisque 200000 n'est pas posée. Elle évite un aller-retour du corps.
- **À greffer de A3** :
  - le constat « `netz_steuerung_zurueck` défaisait plus » (R5, Lohn à 0) : vérifier que l'ancien conteneur n'a pas le même défaut, sinon reprendre le banc A3 ;
  - la carte Chromium 390/1280, si elle est plus complète, une fois le défaut « undefined → undefined » réglé.
- **Ordre de pose** : G2 (100050) et T14 (200300) redéfinissent tous deux `netz_zwilling_verlauf`. Le dernier corps posé doit porter les lignes « -- lot T0 » ET « -- lot T14 ». 200010 de A1 doit donc venir après 200300, ou être prolongée.
- **Questions encore ouvertes** (rapport T14) :
  - faux positifs `material_verlust#5` et `neueinstellung#1/#3` (mot de paie, gardés à 1) ;
  - proposition à 1,0–1,2 s (pas de borne, ce n'est pas un passage du moteur) ;
  - alignement plus tard de `katalog.js`.

## 2. G1-bis : base = A2 (Worker) ; greffes de l'ancien conteneur
- A2 sort le calcul dans un Worker : c'est l'approche la plus solide, puisque le calcul ne touche plus le fil principal.
- Le Worker ne règle pas la deuxième cause trouvée par l'ancien conteneur : le **rendu React synchrone** de la carte. Le clic « Simulieren » et l'affichage du résultat prennent 18 à 30 ms à CPU ×4, plus le style et la mise en page.
- **À greffer** (f20ec4792, fichier `NetzRegelTest.jsx`, sous la clé seulement) :
  - `startTransition` pour Simulieren, résultat, Abbrechen et Verwerfen ;
  - un clic qui ne dessine rien en synchrone ;
  - le rapport découpé en trois composants mémorisés (`GlobalKopf`, `GlobalAblaeufe`, `GlobalGrenzen`), avec les mêmes éléments dans le même ordre.
- **À reprendre aussi pour le repli sur le fil**, si A2 en garde un :
  - un découpage en tranches de 4 ms avec `MessageChannel` au lieu de `setTimeout` ;
  - les générateurs `historie` et `summieren` ;
  - `vorbereitenFeinSchritte`.
- **Diagnostic utile** : l'empreinte AUS stufe/traeger différait à cause du `title` ajouté par S38 de M9 (70da93a8d), entré en prod après 3ae450df14. Ce n'est pas G1. Le fixture de M3 (50bfd8518) est vert sur train14.

## 3. T1 : base = A5 ; greffes de l'ancien conteneur (après T2)
- **Collision** : les deux utilisent 20261204200400.
  - A5 : une seule migration (ticken sur le corps G2, `netz_motor_dossiers`, `tagesbericht_netz_lage`), base prod + G2, sans T2.
  - Ancien conteneur : 200400 (fonctions neuves), 200410 (ticken sur G2 + `netz_motor_fakt_da` sur le **corps T2 200230**) et 200420 (lage).
- **L'ancien conteneur a en plus** :
  - `netz_schritt_erledigt(vorgang)` : le geste « Erledigt » du porteur. Il passe par la porte existante (une ligne de journal `erledigt:vorgang:…`, puis `netz_motor_ausfuehren`), est réservé au porteur ou à la Leitung, et renvoie 55000 ou 42501 ;
  - le catalogue des **21 conditions de fin** (12 glocken et 9 `bedingung:`, identiques à KATALOG de katalog.js) ;
  - « chaîne introuvable = nicht gelesen, jamais fermée » ;
  - la ligne « Endbedingung: … / nicht gelesen » sur la carte « Einstellung testen » ;
  - les jumeaux (lent et Schnell) qui rejouent « Erledigt » sous la marque `schritt_ende_1204`.
- **Proposition** : garder 200400 de A5, puis ajouter **une** migration de greffe (numéro libre, par exemple 200430). Elle contient :
  - les fonctions neuves `netz_schritt_ende_katalog`, `_bedingung`, `_fertig` et `netz_schritt_erledigt` ;
  - `netz_motor_fakt_da`, repartant du corps T2 200230 avec les lignes « -- lot T1 ».
  - Elle n'est posée qu'après T2.
- **Questions** :
  - où placer le bouton « Erledigt » (Glocke du porteur ou « meine Schritte », peut-être la carte T11) ;
  - accepter un « melden » encore au stand `offen` ;
  - `zwilling:eskalation_1204` absent d'ETAT-CIBLE.json (rouge t12, omission de G2).

## 4. T16 : base = A4 ; vérifier que rien de l'ancien conteneur ne manque
- A4 a déjà repris le banc Chromium de a611b3562d. Il a aussi rendu le transport de l'Einstufung plus prudent : la classe ne voyage que si la porte est ouverte, sinon l'étape reste « neu ». Je recommande donc **A4 comme base**.
- **À vérifier ou reprendre de l'ancien conteneur** :
  - le banc « liste fermée serveur = copie client à l'octet » ;
  - la reformulation du `grund` de S17 (le mot « Kosten »), qui faisait rougir netz-p4-paie-luecken ;
  - les comptes du jumeau (EL 38 → 27, cascade 141 → 84, absence deux semaines 58 → 37) ;
  - le banc pglite 15/15 (AUS 55000 avant lecture, Lohn intact, Zurücksetzen md5).
- **Questions encore ouvertes** : les classes cibles de la U-liste ; l'extension du garde Lohn aux Vertretungen.

## 5. Rouges hérités, vus par les deux sessions
- vertretung-pglite : la liste n'a pas 20261204300000 (OF-2). Plusieurs branches l'ajoutent ; A1 ne garde qu'un seul ajout.
- t12-etat-cible-pglite : `zwilling:eskalation_1204` (G2) manque dans ETAT-CIBLE.json. A1 l'ajoute une fois.
