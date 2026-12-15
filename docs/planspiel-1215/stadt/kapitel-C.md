# Kapitel C : chapitres 6, 9, 13 et 17, et le §F pour mes éléments

Agent C, couche `netz`, fichiers `schicht-netz.js` et `motor-netz.json`. Ils sont générés par `scratchpad/netz/gen.py` et `gen_motor.py` à partir de `vorlage.js`.

Statuts :
- **bewegt** : programmé dans le code, l'élément est plein et bouge ;
- **gestrichelt** : prévu par le concept, « noch nicht programmiert » ;
- **fehlt** : absent, avec la raison.

Chaque statut a été vérifié dans `src/` le 15.12.

## Ch. 6 — Le Zwilling dans chaque module

| Point du concept | Ids | Statut |
|---|---|---|
| Les 9 quartiers avec leurs modules | `ber.1`…`ber.9`, `mod.<view>` (72) | bewegt. Les Bereiche viennent du code (MODUL_KARTE) : Planung, Abläufe & Koord., LN & Projekte, Geld, Ressourcen, Verwaltung & Konf., Kommunikation & Smart, Leitung, Zwilling. Le concept a « Terrain » et « Wochenplan & Zentrale » à la place de « Leitung » et « Zwilling ». |
| Chaque module a sa lampe et sa phrase | 1 InstancedMesh de lampes par Bereich (id `ber.n`) ; phrase = `info(mod.*).satz` (MODUL_KARTE) | bewegt. Lampe dorée = phrase « fait », orange = « geplant », grise = Lohn, bleue = vue du Zwilling. Les lampes pulsent. |
| Exemples « 4 Bestätigungen gefährdet », etc. | — | fehlt : ce sont des chiffres vivants. La maquette n'a que la phrase de MODUL_KARTE, pas de compteur en direct. |
| Le quartier Terrain (Mitarbeiter-App) à part | `ter` (devant, hors du boulevard, x 58..99, z 72.6..81.4) | bewegt |
| Ses 7 modules (Heute / Mein Zwilling, Einreichen, Profil·Nachweise, Kraftstoff-Anfrage, Fahrgemeinschaft, Checkliste·Unterweisung·Aushang, Arbeitsunfall·Bautagebuch) | `ter.heute`, `ter.einreichen`, `ter.nachweise`, `ter.tank`, `ter.fg`, `ter.aushang`, `ter.unfall` | bewegt pour les 7, tous derrière une clé : `ma:zwilling_einfach_1213`, `zwilling:raccord_7_1213`, `zwilling:modul_verhalten_1213`, `n3:q2_reste_1213`. Fichiers : maKette.js, wasPassiertJetzt.js, nachweisFolgen.js, TankPlanVorschlag.jsx, absageWeiter.js, aushangVorSchicht.js, alarmZwilling.js. |
| Les employés en points, comptés, jamais nommés | `ter.punkte` (1 InstancedMesh, 33 points) | bewegt. Ce sont les personnes ayant une Schicht le Mo 14.12. dans l'Übungswelt W11 (A 15, B 9, C 9 ; 6 + 2 non confirmées, en orange). Source : commentaire des 3 Kästen dans `scripts/planspiel-1215/zahlen.mjs`. |
| « Kann nicht mitfahren » fait monter une lumière et recompose la Fahrgemeinschaft | `ter.fg`, `ter.licht` | bewegt : la lumière monte vers `zw.tuerme` et le point change de groupe. Le code : fgAbsagen → mitfahrtAbsagen → meldeTeilnehmer, puis VERHALTEN.fahrgemeinschaft_plan. Les groupes de 3 dessinés sont un **exemple** : l'Übungswelt n'a pas de Fahrgemeinschaften. |
| Les 2 profils du terrain dans le quartier Terrain | `prof.mitarbeiter`, `prof.sakra` (couche kette) | fehlt chez moi : ils appartiennent à l'agent A, qui les dessine à x 2..8, z ≈ 29. Ils sont reliés par `bezug("ter")`. |

## Ch. 9 — L'app telle qu'elle est

| Point du concept | Ids | Statut |
|---|---|---|
| Chaque quartier montre son nombre de lignes (décisions, actions, alertes) | Étiquette de `ber.n` et de `ter`, plus les `fakten` « Katalog (Kap. 9) » | bewegt. Le total vient de `A.katalog().nachDomaene` (champ **d** du catalogue, pas **v**). La répartition par type vient de KATALOG-1213.json (champs d × art), comptée par gen.py. Les chiffres du code sont **identiques** au concept : Planung 180 (64/71/45), Terrain 161 (31/63/67), Abläufe 215 (71/130/14), LN 163, Geld 132, Ressourcen 162, Verwaltung 178, Kommunikation 231, Zentrale 113. |
| « Wochenplan & Zentrale » | Affiché sur `ber` « Leitung » | gestrichelt : c'est une proposition. Le code n'a pas de Bereich « Zentrale ». Le Bereich « Zwilling » n'a pas de domaine dans le catalogue. |
| Un clic sur un quartier ouvre son catalogue | `oeffnen` de `ber.*` et `ter` vers la route de `kat.dom.<d>` (/mein_zwilling, Verteilung) | bewegt. `bezug` relie aussi `kat.dom.<d>` de la couche kern. |
| Le petit pont gardé vers Lexoffice, « nie automatisch » | `lex.bruecke` (de `mod.fuel` à travers le boulevard, cadenas, socle « Lexoffice » en pointillé) | La Freigabe à la main est programmée (LexofficeStatus, `lexoffice_nie_automatisch` = true, migr. 20261214160200). Le pointillé du pont et du socle dit seulement « dehors, jamais automatique ». Aucune autre couche ne dessinait ce pont : vérifié avec grep, `schicht-wechsel.js` n'a qu'une carte Tankbeleg. |
| Ce que l'app ne fait pas est absent | `lex.bruecke` (E-0738) | bewegt : rien d'autre n'est dessiné. |

## Ch. 13 — La propagation

| Point du concept | Ids | Statut |
|---|---|---|
| Les 8 événements allument chacun leurs bâtiments | `ev.krank` … `ev.unfall` : des arcs fixes de l'événement vers chaque `prof.*` (via `ZS.wo`) | Voir le détail ci-dessous. |
| Ce sont les 10 chaînes qui bougent ; le reste est en pointillé | Arc bleu plein = profil porteur d'une étape de la chaîne liée (table KETTE_TR, src/lib/ketten/*.js). Arc gris en pointillé = pas couvert. Arc rouge = alarme. | **Krank** (kette abwesenheit) : Einsatzleitung, Fahrgemeinschaft, Unterkunft pleins ; Lohn et LN-Management en pointillé. **Planänderung** : aucune chaîne, tout en pointillé (la « Wirkung vor dem Speichern » montre seulement l'effet). **Neuer Auftrag** : tout plein. **Baustellenende** : Material, Unterkunft, LN pleins ; Projektmanager en pointillé (le code donne la clôture au Teamleiter). **Aufnahme** : Verwaltung plein ; Material (PSA), QM et Lohn en pointillé. **Nachweis/TÜV/FS** : tout plein (Vorsteuerung programmée, smart.vorschau_kette). **LN abgelehnt** : aucune chaîne, tout en pointillé, Sakra compris (pris dans le tableau du concept). **Arbeitsunfall** : alarme GF pleine (VERHALTEN.arbeitsunfall_gf_alarm) ; le reste est en pointillé, avec la mention « nur über Netz-Ablauf » quand le Netz-Ablauf arbeitsunfall le porte. |
| Vorsteuerung (anticipation) | `innen(ev.*)` : trait bleu vers `rk.vorsteuerung` | Plein seulement pour `ev.ablauf`, en pointillé pour les 7 autres. |
| « Und wenn? » : deux fantômes côte à côte | `undWenn(ev.*)` → `geister` [A, B] (simulateurs `uw.n` de la couche zeit) ; `innen(ev.*)` dessine les 2 sphères fantômes | bewegt. Pour `ev.aufnahme`, le fantôme B est en pointillé : il n'y a pas de second simulateur. L'association événement → simulateur est une proposition. |
| « übernehmen » ouvre l'écran existant | `undWenn(ev.*).uebernehmen` {label, route} + l'étiquette « übernehmen → … » dans innen | bewegt (route existante, par exemple /plan, /projekte, /dokumente, /lage, /ln) |
| Le simulateur commun unique | `sim.ereignisse` : fils en pointillé de chaque événement vers `uw.kopie` | gestrichelt : l'Anschluss 4 est « teil ». `uw.kopie` n'a pas été modifié. |
| Scénarios S-002…S-009, S-010, S-012, S-014 | `netz.ereignisse` (8 étapes nommées comme l'inventaire), `netz.unfall` (« Kaskade Arbeitsunfall im Netz »), `netz.waswaere`, `netz.eskalation` | bewegt |

## Ch. 17 — Mise en œuvre

| Point du concept | Ids | Statut |
|---|---|---|
| Les 8 étapes en chemin autour de la ville, pleines si faites | `schritt.1`…`schritt.8`, avec `schritt.weg` (côté est) | 1 et 3 pleins (« an ») ; 4 à 7 en pointillé orange (« teil ») ; 2 et 8 en pointillé, `programmiert: false` (« nein »). Source : stadt.json#konzept.schritte. |
| La base existante (53 modèles, ~90 briques, mesure des délais, rejeu de 4 semaines, 10 chaînes, Soll LV Offenbach) | `basis.1`…`basis.6` (pierres dorées sur le boulevard nord) | bewegt |
| Garde-fous : la paie, la trace, seul l'existant est mesuré, chaque clé a sa fiche | `schutz.1`…`schutz.4` (portes avec cadenas) | bewegt. Schutz 4 est en réalité partiel : 61 Schalter n'ont pas de fiche (`schalter.ohneFiche`). |
| Limites en pointillés honnêtes : heures, effets croisés, prévision, anomalies, optimisation | `grenze.1`…`grenze.5` (à l'horizon nord, près de `phase.spaeter`) | gestrichelt |

## §F — Mes éléments au clic

| Élément | innen | warum / verlauf / undWenn |
|---|---|---|
| Train `dossier.*` | Sa ligne : étapes passées en cubes verts, étape en cours (horloge, porteur « nicht gelesen », motif), étapes suivantes en pointillé. Arcs depuis les starters et signaux qui l'ont lancé, et vers les Abläufe qui suivent. | warum : dossier → motif → fonction → Ablauf → starter/signal. verlauf : les étapes. undWenn : `uw.6`. |
| Lumière `sig.*` | Chemin vers la tour, et les Abläufe qu'elle a lancés | verlauf : neu → in_arbeit → erledigt / verworfen |
| Quartier `ber.*`, `ter` | Anneau-lampe sur chaque module, plus un tableau des phrases (lampe, phrase, « x von y Verhalten programmiert ») | — |
| Éclair `ev.*` | Ce qu'il frappe (plein ou pointillé, avec « Kette / nur Netz-Ablauf / noch nicht programmiert »), la Vorsteuerung, 2 fantômes, « übernehmen », le simulateur commun en pointillé | warum : ev → rk.stoerung. verlauf : 4 temps. undWenn : complet. |
| Élément en pointillé | `programmiert: false`, sans `oeffnen` | — |

Pour tous mes ids, `info()` donne `kapitel`, `ebene`, `programmiert`, `oeffnen` (depuis le registre) et `fakten` « Inventar » (les ids E-…/I-… du banc).

## Liste du contrôleur (V8)

153 manques avant ; 0 manque « netz » au banc après (copie locale du banc : PRUEFUNG.md n'a pas été réécrit).

- Les 122 Drähte sont cités (ids I-…) dans `weiche.*` et `abl.*`.
- Le moteur 15 min, le pult, le calcul, l'apprentissage et les 17 écrans du Netz sont dans `netz.motor`, `netz.pult`, `netz.rechnen`, `netz.lernen` et `netz.schirme` (la Netz-Zentrale, à l'ouest).
- `mod.konzept73` est renommé `mod.konzept`.
- Les places 2D `netz.fahrplan` et `netz.abh` sont ajoutées.
