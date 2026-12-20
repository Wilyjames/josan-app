# Rapport HF1 — « Kette der Stunde » (voie HOTFIX, branche `z1/hotfix-kette-1213`)

Point de départ : `z1/zwilling-fusion-1213` @ `f42baf4965`. Commits : `06368c9779` (vérité + vue premium + scène + captures
AVANT), `d39c3dedb9` (bancs, Lage, finitions, captures APRÈS), puis le commit de ce rapport et des fiches.
Deux clés neuves, **éteintes par défaut** : `fix:stundenkette_wahrheit_1213` (A, vérité) et `zwilling:kette_premium_1213`
(B, visuel). Fiches : `docs/schalter/fix-stundenkette-wahrheit-1213.md`, `docs/schalter/zwilling-kette-premium-1213.md`.
App.jsx : aucune ligne touchée. Paie : rien touché, rien lu. Aucune migration.

## A. Pourquoi chaque chiffre de la capture était faux

Les chiffres de la capture sont reproduits à l'heure près par un monde inventé
(`src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js`) : 1.052 / 1.032 −20 / 964,8 −67,2 / **0 h −964,8 h
Engpass** / **0 h « ohne Verlust »** / System « in Ordnung ».

1. **« Durchgeführt 0 h » et le faux Engpass.** `stundenKette.js#wocheMessen` (l. 205-243) ne lit pas le constat lui-même :
   il prend `e.durchgefuehrt` / `e.konstatOffen`, posés par `lib/woche.js` depuis un état de module rempli au démarrage de
   l'app (`legacy/App.jsx` l. 1614 `dfGeladen(vDf)`, lecture `lade("state:durchfuehrung", dfGeladen, {})` l. 1784).
   Quand cette lecture tombe, ou qu'aucun constat n'existe encore pour la période, l'app pose quand même un état **vide**
   et le déclare « chargé » : chaque Schicht reçoit `konstatOffen`, la chaîne se croit « lue » et compte **0 h** — puis,
   comme le maillon qui perd le plus, il devient l'Engpass. En plus, l'Ist (Zeiterfassung), la présence et les LN prouvés,
   qui prouvent aussi la Durchführung, n'étaient pas lus.
   **Correction** (`kettePremium/wahrheit.js` `schichtWeg` l. 62-95, `ketteWahrMessen`) : les magasins `state:durchfuehrung`,
   `state:ist`, `state:anwesen`, `state:ln` sont lus explicitement (`stundenKetteLaden.js#wahrLesen` l. 86, par `sGetStand` :
   une lecture tombée vaut `null`). Par Schicht : « durchgeführt » = constat, ou Ist relevée, ou « anwesend », ou LN prouvé ;
   perte = « nicht durchgeführt » (ou « abwesend » sans Ist) ; sinon **offen / « noch nicht erfasst »**, jamais une perte.
   Source non lue → « nicht gemessen ». Un maillon sans aucune heure jugée n'est ni mesuré, ni Engpass, ni Lücke.
   Même période que les autres maillons (lundi de la semaine précédente → aujourd'hui). Détail corrigé au passage : une
   Schicht constatée « nicht durchgeführt » sortait des Schichten planifiées (`lib/woche.js` la met à `NICHT_DURCHGEFUEHRT`)
   et sa perte tombait au maillon 2 ; elle est rendue au maillon 4 (`wahrheit.js` l. 65).
2. **« Nachgewiesen 0 h · ohne Verlust ».** `ketteRechnen` borne chaque maillon par le précédent : borné par le faux 0, le
   maillon 5 valait 0 et sa perte 0 — d'où « ohne Verlust ». **Correction** : trois états par Schicht et par maillon
   (ja / offen / verloren), chaque heure suit un seul chemin ; un LN manquant ou à corriger reste offen. Dans le monde de la
   capture : 472 h prouvées, 492,8 h « noch nicht erfasst ».
3. **« Lücke 1.052,1 h » > « 1.052 h beauftragt ».** `ketteSumme` additionnait des pertes **arrondies chantier par
   chantier** (et contre un maillon 4 à tort mesuré). **Correction** (`ketteWahrRechnen` l. 135) : Lücke = beauftragt −
   (dernier maillon MESURÉ + son offen), arrondie une fois ; les pertes affichées sont des différences de pertes cumulées
   arrondies, donc leur somme est exactement la Lücke affichée. Banc ④ : 1500 mondes tirés, Lücke ≤ beauftragt toujours ;
   l'ancien calcul dépasse beauftragt (cause démontrée). Capture : Lücke **87,2 h** (20 + 67,2), Engpass **Bestätigt**.
4. **« System in Ordnung » (et tous les « in Ordnung »).** `BEDINGUNGEN.system.regeln = []` : jamais mesurée, toujours
   verte ; et la Lage passait `[]` quand la file du Kompass n'était pas lue (tout vert). **Correction** :
   `bedingungenWahr` (l. 230) — sans règle → « nicht gemessen » (« Keine Regel misst diese Bedingung bisher. ») ; file non lue
   → toutes « nicht gemessen » (`smart/components/Lage.jsx` l. 432 passe `null`, plus `[]`) ; les heures bloquées se mesurent
   sur les Schichten des **4 semaines à venir** (14.12.–10.01.), et le pied dit « Geprüft an 128 geplanten Schichten ».
5. **Période et fraîcheur.** « gerade eben » → « Stand 08:14 Uhr » (heure de Berlin, `standText`) et « Zeitraum: KW 49–50 ·
   30.11.–13.12.2026 » (`zeitraum`).

Branchement dans `components/StundenKette.jsx` (changements minimaux) : l. 14 import ; l. 105 la seule ligne qui choisit la
vue premium ; l. 111 le calcul passe par `ketteBerechnen` (clé AUS = exactement `wochenMessen + ketteSumme +
bedingungenMessen` d'hier) ; l. 150, 163, 212 : période/heure, « noch nicht erfasst » / « kein Verlust · X h offen »,
« nicht gemessen » pour une condition — chaque fois sans effet clé éteinte.

## B. L'écran premium (`kettePremium/KettePremium.jsx`, nouveau fichier)

En tête période + heure ; 4 chiffres clés (Beauftragt, Angekommen + noch nicht erfasst, Lücke festgestellt, Engpass sur
fond nuit avec profil) ; « Der Weg der Stunden » : 7 barres proportionnelles (Ist plein, offen hachuré, perte rouge), la
perte en heures entre chaque maillon, l'Engpass encadré en rouge avec perte pleine, Soll en repère doré sur la barre et
Ist % vs Soll % (vert / ambre si l'offen comble l'écart / rouge), profil responsable par maillon ; clic → détail par
chantier (barres Ist/offen/Verlust), source, Soll et gestes de la Leitung ; Bedingungen : bloquant d'abord (heures),
puis Fälle, puis non mesuré, l'ordre replié en « 4 Bedingungen in Ordnung » dépliable. Seulement les jetons `--tbd-*` /
`--fs-*` ; aucune taille de police en px ; ni `<select>` ni date native.

## Grand écran (WORTLAUT 489 : LG 34 pouces 21:9, 2560 × 1080) — commit `2192b24d6e`

À partir de 1400 px de conteneur, la page passe sur deux colonnes : « Der Weg der Stunden » à gauche, les Bedingungen à
droite. Les chiffres clés tiennent sur une ligne et les rangées sont compactées. Écran fermé, tout tient dans 1080 px de
haut, à 2560 et à 1920, en clair comme en sombre. Avec un maillon ouvert, les chantiers passent sur deux colonnes.
Seulement des requêtes de conteneur et les jetons existants (aucune clé `ui:*`). Captures :
`nachher-{2560,1920}x1080-{hell,dunkel}.png`, `nachher-{2560,1920}x1080-hell-glied3-offen.png`.

## Captures (relues une par une) — `docs/z1-rapports/captures-hotfix-kette-1213/`

AVANT : `vorher-{1440,390}-{hell,dunkel}.png` (le défaut exact de la prod). APRÈS : `nachher-{1440,390}-{hell,dunkel}.png`,
`nachher-1440-hell-glied3-offen.png`, `nachher-1440-dunkel-erfasst-glied4.png`, `nachher-390-hell-erfasst-glied4.png`,
`nachher-390-hell-nichts-gelesen.png`, `nur-wahrheit-{1440-hell,390-dunkel}.png` (vue d'hier + vérité seule).
Mesuré à chaque capture : aucun débordement horizontal (scrollWidth = largeur), aucune erreur console.
Corrigé après relecture : césures (« Einsatzlei-tung »), Soll en double, tuile « Angekommen » trop dense, nom de chantier
tronqué en 390, ton du % quand l'écart est encore offen, « keine Quelle » vs « Quelle nicht gelesen ».

## Bancs

- `src/modules/zwillingRegler/__tests__/hotfix-kette-1213.test.jsx` : **15/15 verts en UTC et en Europe/Berlin**
  (① AUS à l'octet contre la référence figée `hotfix-kette-1213.aus-gold.json` rendue depuis le composant de `f42baf4965`,
  + défaut reproduit ; ② vérité ; ③ sources absentes ; ④ preuve de l'arrondi ; ⑤ premium ; ⑥ lectures).
- Tous les bancs qui citent les fichiers touchés (53 fichiers : StundenKette, stundenKetteLaden, Lage, kettePremium) + les
  3 bancs design : **654 tests, 652 verts, 2 rouges — identiques en UTC et en Berlin**.
- Restent rouges, **déjà rouges avant ce hotfix, aucune entrée venant de mes fichiers** :
  `design.schrift-einheitlich` (86 tailles hors échelle ailleurs, dont 4 `font-size:11px` déjà présents dans
  StundenKette.jsx) et `design.klassen-existieren` (classes `z36-*` de `zwillingRegler/r36/*` etc.). Non corrigés ici pour
  ne pas élargir le hotfix ni toucher les fichiers d'autres lots.
- ESLint : mes fichiers propres ; les 2 erreurs de StundenKette.jsx (`QUELLE_KURZ` inutilisé, export non-composant) et
  celles de Lage.jsx existaient avant.

## Limites dites

- Le maillon 4 compte les heures **du plan** de chaque Schicht prouvée (même unité que les autres maillons), pas les
  minutes de l'Ist.
- Maillons 6 « Freigegeben » et 7 « Bilanz » : toujours sans source (« nicht gemessen ») — konzept-A point 4, hors hotfix.
- Les heures bloquées ne se comptent que pour un Fall qui porte un `sid` ou chantier + jour d'une Schicht à venir ; sinon
  la condition se compte en Fälle.
- Pour la prod : allumer `fix:stundenkette_wahrheit_1213` et `zwilling:kette_premium_1213` ensemble (la PORTE décide).

## Suite du 13.12 — les lignes du tableau final (C) confiées à HF1, une par commit

Toutes sous la même clé `fix:stundenkette_wahrheit_1213` ; clé éteinte, chaque banc vérifie que le calcul d'hier revient
à l'identique. Bancs verts en UTC et en Berlin (zwillingRegler + zwillingZustand : 83 fichiers, 900 tests).

| Ligne | Commit | Ce qui change, en clair | Banc |
|---|---|---|---|
| 34, 35, 36, 37, 41 | `347e8eb0f3` | Les conditions comptent les heures des Schichten qu'elles bloquent (personne, Einweisung, TÜV, permis, carburant). | `c-bedingungen-stunden-1213` |
| 26 / 56 | `f32a987b27` | Maillon 1 = le Soll du contrat, par projet et par fonction (un pool du LV compté une fois), au prorata de la période. Plus de Soll que de plan : perte au maillon 2. Plus de plan que de Soll : « über dem Soll geplant », pas une perte. | `hf1-zeile26-soll-vertrag-1213` |
| 29 | `9462fcdc8b` | Maillon 4 : le Sakra du chantier est nommé à côté de l'Einsatzleitung, avec ses heures perdues et encore ouvertes. | `hf1-zeile29-sakra-1213` |
| 31 | `55030c2048` | Maillon 6 : une seule règle pour la Kette der Stunde et le Leitstand (statut du Zeitbefund) ; la clôture du mois est lue, statut seul. | `hf1-zeile31-freigabe-1213` |
| 44 | `e1feb20f74` | Leitstand et Kette der Stunde donnent les mêmes heures maillon par maillon ; plus de forfait de 8 h. (Ligne passée ensuite à MESURE : décision à Z1.) | `hf1-zeile44-eine-einheit-1213` |
| 161 | `328da6fd32` | Maillon 5 : les messages du LN-Prüfscore et du Postfach-Radar disent, en heures, pourquoi des Schichten ne sont pas encore prouvées. | `hf1-zeile161-ln-fakten-1213` |

Une référence de banc mise à jour (ligne 31) : `fixtures/conceptReste-premium-vorher.json` fige la vue premium AVEC cette
clé ; seule la ligne du maillon 6 change (« nicht gemessen » → « noch nicht erfasst »), justifié dans le commit.

Captures (2560 / 1440 / 390, clair et sombre) relues : aucun débordement, aucune erreur ; à 390 seuls la bande
« zentrale-glieder » et le badge STAGING dépassent, comme avant. Limite : le monde de capture n'a ni projet avec Soll et
Zeitraum, ni Sakra en fonction 150/175 — à l'écran le maillon 1 reste sur le plan et le maillon 4 dit « kein Sakra im
Plan » ; la liste du Soll et le Sakra nommé sont prouvés par les bancs.
