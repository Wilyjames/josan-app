# Kapitel A — Kette & Profile (Agent A · schicht-kette.js, motor-kette.json)

Concept de référence : VIVANT-1215 (v3), chapitres 2 (règles 1–4 sur la Kette), 3, 4, 10, 11, et §F pour la gare, le signal de voie, le bâtiment de profil, le quai et la carte.
Statuts :
- **bewegt** : programmé dans le code, dessiné plein ou animé.
- **gestrichelt** : prévu par le concept, « noch nicht programmiert ».
- **fehlt** : absent, avec la raison.

« grau » veut dire : programmé, mais la Übungswelt ne le mesure pas (« nicht gemessen » / « nicht gelesen »). Ce n'est jamais un faux 0.

## Ch. 2 — les 4 règles, dessinées sur la Kette

| Point du concept | Ids | Statut |
|---|---|---|
| Règle 1 : pas d'objectif sans mesure fraîche. Cadran grisé « Messung zu alt ». | `frische.g1..g5`, `frische.g7` : anneau doré « Grenze 24 Std. » autour de chaque horloge lue ; gris et « Messung zu alt » si la mesure est veraltet. | bewegt. Code : `stundenKette.js#frische`, FRISCH_STUNDEN 24, sous la clé Q1. En W11, g1–g3 sont frisch ; g4, g5 et g7 n'ont pas de mesure (horloge grise). |
| Règle 2 : chaque Soll est relié par un fil à au moins un levier, sinon il est barré. | `soll.g2..g7` : fil doré vers `hebel.*`, trouvé par REGEL_GLIED puis par l'objectif qui porte un levier. `soll.g6` : barré, car la paie n'a pas de levier. `ziel.*` sans levier : barrés (déjà dessiné). | bewegt |
| Règle 3 : le temps mort est mesuré (sablier). | `totzeit.g*` (déjà dessiné) | grau : le code `conceptReste/totzeit.js` existe, mais la Übungswelt ne le mesure pas. |
| Règle 4 : le goulot commande et pulse. | `g3` (anneau « eng »), `luecke.g3`, `kette.abweichung` | bewegt |
| Beobachter, lumières fantômes. | `beobachter.g4..g7` | grau (geschätzt, nicht gelesen) |

## Ch. 3 — la boucle générale

| Point du concept | Ids | Statut |
|---|---|---|
| Les 7 gares : nom, profil, module, Soll, Ist. | `g1..g7`, `soll.g*`, `frische.g*` | bewegt. `g6` est grise, sans lien. `g4`, `g5` et `g7` ne sont pas mesurées. |
| La phrase du Soll général. | `rk.ziel` (couche kern) | ailleurs (agent B) |
| Bilanz renvoie un fil vers Beauftragt. | `bilanz.schluss` (gris : « wartet auf Abrufe ») ; `bilanz.korrektur` | `bilanz.schluss` : bewegt (gris). `bilanz.korrektur` : gestrichelt, car la correction automatique du plan est seulement affichée. |
| Les heures circulent en lumières dorées, avec la perte sur chaque tronçon. | lumières de `g2..g5`, `luecke.g3`, `luecke`, `schicht` | bewegt |
| Les 8 conditions sont des signaux reliés au bâtiment de leur profil. | `bed.*` et leurs câbles | bewegt. `bed.system` : gestrichelt (aucune règle ne la mesure). |
| « n Std. blockiert » au signal. | Étiquette `bed.*` : « blockiert: nicht gemessen » | grau. Décision de REPRISE : le code compte les cas, pas les heures en W11. |
| Le fait bloque la Schicht (faktTrifft). | `fakt.trifft`, `schicht` | bewegt |
| Le Soll descend, par des fils, vers chaque signal et chaque bâtiment. | `kette.sollfaden`. Les fils vers les gares sont dessinés par la couche kern (`rk.ziel`). | bewegt (profilSollAusGesamt, Soll des conditions sous clé) |
| L'écart remonte. | `kette.abweichung` (Einsatzleitung → tour, 69 Std.) ; écart des gares : couche kern (`rk.vergleich`) | bewegt |
| Les écarts s'additionnent : un clic descend de l'écart à la gare, au projet, au profil, puis à l'action. | `innen("g3")` : Baustelle A, Baustelle C → Einsatzleitung → « Bestätigung nachfassen » ; `warum(luecke)` | bewegt. Le montant par projet de g3 s'affiche « wird korrigiert (Korrektur 13) ». |
| Effets croisés d'une action (remplaçant → Unterkunft, LV). | `kreuz.ersatz` | gestrichelt |
| Effets croisés entre les maillons (querwirkung). | `kreuz.glieder` | grau. Programmé, mais pas d'historique en W11. |
| Une seule liste de priorités : 3 cartes au plus par bâtiment. | `karte.<profil>` (14) | bewegt (profilRegelkreis : aktionen.slice(0,3)). Les cartes sont remplies avec ce que W11 lit (Engpass, conditions ouvertes). Les autres places restent vides et grises, « nicht gelesen ». |
| Ce qui ne se traduit pas en heures (Kraftstoff, System). | `bed.kraftstoff` (« 7 Belege ohne Betrag »), `bed.system` | bewegt / gestrichelt |
| Mécanique des Handlungsketten. | `kette.*`, `kette.*.n`, `kette.weiche`, `kette.mauer`, `kette.veraltet`, `kette.sammelja` | bewegt. Le gemeinsames Ja (`kette.sammelja`) est gestrichelt, car SAMMEL_JA_ERLAUBT = false. |
| Les chaînes du concept sans ketteDefinition. | `kette.konzept` | gestrichelt |
| Wochenplan ⟳ Zwilling (scénario S-020). | `wochenplan.zwilling`, scénario « Wochenplan ⟳ Zwilling » | bewegt |

## Ch. 4 — Soll et Ist sans saisie, les Fristen

| Point du concept | Ids | Statut |
|---|---|---|
| Ist avec pastille de fraîcheur ; une valeur trop vieille est grisée. | `frische.g*` | bewegt (voir règle 1) |
| Origine du Soll : l'échelle des 6 rangs. | `soll.g*` (rang 6 allumé) ; escalier `rk.ziel` (couche kern) | bewegt |
| Bestätigen / Ersetzen ouvre le Regler. | `soll.g*` → oeffnen « Regler · Ziele » | bewegt |
| Flèche « resserrer » sur un Soll tenu 4 semaines. | Cône gris sur `soll.g2..g5`, `soll.g7` | grau. Programmé (`sollBewertung.vorschlag`, ReglerF2b « enger möglich »), mais pas déclenché : W11 a moins de 4 semaines. |
| Un Soll jamais atteint porte sa cause principale. | fakten de `soll.g*` | grau. Programmé (`q2/hauptursache.js`), pas déclenché : moins de 8 semaines. |
| Fristen sur l'objectif. | `innen(prof.*)` → « Fristen » (FRISTEN_KATALOG objektiv) | bewegt |
| Fristen sur chaque étape d'Ablauf. | `frist.schritt` ; horloges du quai dans `innen(prof.*)` | bewegt |
| Relances (cloches). | `frist.relance` : Bestätigung 1 et 3 Tage ; AU 3, 7, 14 Tage ; Netz | bewegt (F2B) |
| Avance des alertes, en ombre portée. | `frist.vorlauf.person_regel` (30 Tage), `frist.vorlauf.fahrzeug` (60, 30, 7 Tage) | bewegt (Q1, F2B) |
| Seuil « veraltet », en poussière. | `kette.veraltet` (plus de 30 Tage sans mouvement, liste en lecture seule) | bewegt (`lib/ketten/veraltet.js`) |
| L'anneau des 3 portées. | `frist.portee` + interrupteur | bewegt. La clé `zwilling:fristen_portee_1213` est éteinte. |
| Les échéances de document sont des cadenas. | Cadenas de `bed.person_regel` et `bed.fahrzeug`, ombre `frist.vorlauf.*` | bewegt |

## Ch. 10 — qui reçoit quoi

| Point du concept | Ids | Statut |
|---|---|---|
| Chaque carte dit sa règle au survol. | `karte.*` : fakten « Regel n · … » | bewegt |
| La taille du bâtiment suit la charge. | `prof.*` | bewegt |
| Les 76 lignes du Cockpit. | `prof.cockpit` | bewegt |
| La Vertretung : aller et retour (scénario S-013). | `ver.*`, scénario « Vertretung eines abwesenden Titulars » | bewegt (vorschlag + zwilling_vertretung_setzen) |
| Les 4 mécanismes de distribution. | Déjà dans `schicht-wechsel.js` (I102 : Kompass, Band, Meine Schritte, Netz-Motor) et `kat.regel.*` (kern) | ailleurs. Je ne les ai pas redessinés. |
| Le moteur unique de distribution. | — | ailleurs (kern et wechsel) |
| Les étapes d'argent, visibles sous le cadenas des droits. | `verteilung.geldschritte` | gestrichelt. Aujourd'hui, « Meine Schritte » masque les étapes de Lohn et de Geld. |

## Ch. 11 — les 15 boucles de profil

| Point du concept | Ids | Statut |
|---|---|---|
| La boucle sur le toit (Soll → Ist → écart, origine). | `ziel.*` et l'anneau du toit ; `innen(prof.*)` → « Dach » | bewegt. L'Ist n'est pas lu en W11. |
| Les leviers en boutons sur la façade. | `hebel.*` | bewegt |
| Où l'Ist est mesuré : un fil vers le module. | — | fehlt. `stadt.json` ne relie pas un objectif à un module. Le lien est seulement dans le texte de `infoBasis`. |
| Le poids : l'épaisseur du fil. | `gewicht.<profil>` (13) | Épais pour le profil qui tient l'Engpass (bewegt). Les autres sont fins et gris, « nicht gelesen » : l'adaptateur ne fournit pas `gewicht`. |
| Le quai : les trains rangés par heures en jeu, chacun avec son horloge. | `innen(prof.*)` → « Bahnsteig » (Abläufe de ses Funktionen, Frist de l'étape) | Les trains et les horloges sont bewegt. Le rang par heures en jeu est grau (« nicht gemessen »). |
| 3 cartes « Wartet auf dich » au plus ; « Alles erledigt » seulement si c'est vrai. | `karte.*` | bewegt |
| À la fenêtre : le titulaire, la Vertretung et le porteur du jour, comptés. | `innen(prof.*)` → « Fenster », 3 silhouettes | Vertretung : bewegt. Porteur du jour : grau, nicht gelesen. |
| Les 2 profils du terrain. | `prof.mitarbeiter`, `prof.sakra`, `ma.band` (MaZwilling) | bewegt |

## §F — premier clic (`innen`)

- **Gare** (`g1..g7`) : la perte se ramifie par projet, puis par profil, puis par action. On voit aussi :
  - le Soll et son origine ;
  - l'Ist et sa fraîcheur ;
  - les signaux qui la bloquent ;
  - les heures arrêtées, en rouge.
- **Bâtiment** (`prof.*`, `karte.*`) : la façade s'ouvre. Dedans : le toit, la fenêtre, l'entrée avec ses cartes, les leviers, les Fristen, le quai, et les fils vers sa gare ou son signal.
- **Signal de voie** (`bed.*`) : les heures bloquées (« nicht gemessen ») et les Schichten touchées (« nicht gelesen »). On voit aussi la cause, et les fils vers le bâtiment et vers la gare.
- Les autres ids n'ont pas de vie intérieure. `warum`, `verlauf` et `undWenn` répondent pour tous les ids. `undWenn` renvoie aux simulateurs `uw.1` à `uw.4`.
