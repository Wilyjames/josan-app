# Proposition : catalogue des Abläufe et des signaux v2-1216 (ABL-AUDIT, 16.12.2026)

> **REMPLACÉE (REPRISE, 16.12, 3e message).** Le catalogue décrit ici venait de textes et d'une liste écrite à la main (`spec.mjs`, supprimé). Le catalogue livré sous `concept:ablaeufe_v2_1216` est maintenant **tiré du code** : voir [CATALOGUE-CODE.md](CATALOGUE-CODE.md). Les signaux appartiennent à la session SIGNALE. Ce texte reste comme trace de l'audit.

Constat de la Chefin : il faut plus d'Abläufe, mieux découpés, mieux partagés par profil. Toute l'app doit s'y retrouver, et rien de ce qui se fait hors de l'app. L'audit chiffré est dans [AUDIT.md](AUDIT.md).

**Une seule source** : `scripts/ablaeufe-1216/spec.mjs` (Abläufe et pas) et `scripts/ablaeufe-1216/signale-spec.mjs` (signaux). Le script `scripts/ablaeufe-1216/katalog-bauen.mjs` en tire :
- le catalogue `docs/ablaeufe-1216/katalog-v2-1216.json`, au même format que `profilVerteilungV2.json`, plus `frist_werktage`, `frist_std`, `ausloeser`, `signale` et `paliers` ;
- **[PROPOSITION-TABELLEN.md](PROPOSITION-TABELLEN.md)**, avec pour chaque Ablauf, chaque pas et chaque signal l'**avant**, l'**après** et la **raison**.

Le script refuse un catalogue où un pas de la v2 n'est ni repris ni retiré avec une raison, où un pas est repris deux fois, où un pas n'a ni porteur ni Frist, où un pas neuf n'a pas de geste (fichier:ligne), ou bien où un signal vise un pas ou un profil inconnu.

## 1. Les règles du nouveau catalogue

1. **N'entre que ce qui se fait dans l'app.** On retire 74 pas : 57 hors app (Lexoffice 13, Zahlung 14, Steuer et Bilanz 13, Ausgangsrechnung 7, client 2, sur place 2, papier 1, portail externe 2, amélioration de l'app 3), 9 fantômes et 8 doublons. Six Abläufe disparaissent en entier (`eingangsrechnung`, `prozess_verbesserung`, `rechnung_verfolgung`, `storno_ausgangsrechnung`, `ust_bwa`, `steuer_finanzamt`). `altfall_klaerung` est remplacé par `fall_dossier`, le geste réel de l'app.
2. **Toute l'app y est.** Les 55 gestes métier sans Ablauf reçoivent 10 Abläufe neufs : `aufgabe_delegieren`, `tagesbericht`, `ziele_gespraech`, `vertretung`, `bewertung_stellungnahme`, `fall_dossier`, `aushang`, `einstufung_funktionen`, `fahrgemeinschaft_problem` et `bautagebuch`. Chaque pas neuf cite son geste (fichier:ligne).
3. **Un pas = un geste, un porteur, une Frist.** Les métiers qui agissent en même temps forment UNE étape « teile » au lieu d'une file : `austritt`, `baustellenende`, `fahrzeug_rueckgabe`, `fahrzeug_schaden`, `schicht_tausch`, `neue_baustelle`, `wochenbedarf` et `inventur`. Un même profil au même écran forme un seul pas (13 pas fondus).
4. **Chaque Ablauf dit ce qui le démarre** (`ausloeser`), et c'est toujours un geste de l'app ou un terme fixe. 36 Abläufe n'ont jamais tourné en prod parce que rien ne les démarrait.
5. **Les Fristen collent au métier.** Un pas urgent a sa Frist en Std. (`frist_std`) et des paliers en Std. Un pas normal a sa Frist en WT, avec des paliers à +0, +1 et +3 WT (porteur, puis Vertretung, puis Geschäftsführung). Avant, les paliers étaient de 1/2/3/5 WT pour tout le monde.
6. **Lohn** : les pas gardent leur titre, gris, sans geste (`nicht_anwendbar`, grund « lohn ») ; on ne lit aucune donnée de paie. `austritt_lohn`, `vorschuss` et `monatsabschluss_lohn` ne portent plus que des titres et les pas d'app des autres profils.
7. **Partage par profil** : avant → après, Admin 24 → 1 pas (ses pas étaient Zahlung et Lexoffice), GF 0 → 7 (ses décisions dans l'app), Verwaltung 36 → 18, Projektmanager 25 → 12. Le détail est dans le tableau §5 des tableaux générés.

## 2. Abläufe : avant → après

Le détail complet est dans [PROPOSITION-TABELLEN.md §1-§3](PROPOSITION-TABELLEN.md). Les changements de structure :

| avant | après | raison |
|---|---|---|
| `austritt` (8 pas, 6 profils, file) | `austritt` (3 pas, dont une étape « teile » à 4 profils) + `austritt_lohn` (titres seuls) | rendus parallèles ; paie séparée |
| `wochenplan_bestaetigung` (5 pas) | `wochenplan_bestaetigung` (envoi, check-in) + `wochenbedarf` (une étape « teile » à 4 profils) | 4 métiers attendaient en file derrière l'envoi |
| `ausschreibung_angebot` + `neue_baustelle#1` | `angebot_auftrag` (5 pas) | offre et commande dans un seul Ablauf ; portails externes sortis |
| `neue_baustelle` (7 pas) | `neue_baustelle` « Baustellenstart vorbereiten » (4 pas) | les besoins en parallèle |
| `jahresabschluss` (6 pas) | `inventur` (1 étape « teile ») | Bilanz et Steuer hors app |
| `altfall_klaerung` (fantôme) | `fall_dossier` (projektmanager → GF → projektmanager) | `smart/dossierRepository.js` |
| `fahrzeug_rueckgabe` (3 pas en file) | 1 étape « teile » Fuhrpark + Kraftstoff | parallèle |
| `fahrzeug_schaden#1,#2` | 1 étape « teile » de 4 Std. | urgence, parallèle |

## 3. Signaux : par profil, au bon moment, une seule fois

Le détail est dans [PROPOSITION-TABELLEN.md §4](PROPOSITION-TABELLEN.md) : 60 types, avec l'avant mesuré en prod par profil, l'après, le canal, le moment, l'Ablauf et la raison. Les grandes lignes :

- **Le porteur du pas reçoit le signal, et lui seul.** Kraftstoff, Fuhrpark, Unterkunft et Statistiker reçoivent enfin leurs signaux (0 en 30 jours aujourd'hui). Lohn ne reçoit plus aucun signal hors paie. Verwaltung, LNB, Material et QM perdent leurs copies.
- **Geschäftsführung et Administrator** ne reçoivent plus de copie. Ils arrivent au 3e palier, ou par une décision qui est la leur (`fall_dossier`, `bewertung_stellungnahme`, `einstufung_funktionen`, `ziele_gespraech`).
- **Trois canaux** : `sofort` pour un geste à faire maintenant, `digest` pour un suivi (une fois par jour et par profil), `still` pour une information sans geste (visible, sans sonnerie). Les suivis (`zuweisung_status`, `ist_abweichung`, `kraftstoff_freigabe`, `dokument_ablauf`, …) passent de 6 376 Glocken en 30 jours à un digest par profil et par jour.
- **Le bon moment** : `ln_fehlt` et `rechnung_fehlt` partent une fois la donnée là. `fuehrerschein_laeuft_ab`, `dokument_ablauf` et `nk_frist` partent avant l'échéance. `einweisung_fehlt` part à J-1. `schicht_ohne_ersatz_eskalation` part à J-2. `bg_anzeige_frist` compte en jours calendaires et appelle la GF au 2e jour. `tankbeleg_mahnung` part au jour de la Frist du pas.
- **Une seule fois** : TÜV passe de 4 voies à 1, LN du lundi de 3 à 1, `tankbeleg_ergaenzt` devient `still`, `fahrzeug_tuev` est fondu dans `fz_tuev`.
- **Sans Ablauf** : 56 des 60 types sont rattachés à un pas. 4 restent hors Planspiel (`push_fehlt`, chat, team, dispo), parce qu'ils sont techniques ou relèvent de la communication.

## 4. Ce qui est livré en phase 2 (sans validation de la logique, sans écran nouveau)

- Clé **`concept:ablaeufe_v2_1216`**, livrée **AUS**. Absente ou autre que « an », le Planspiel reste celui d'aujourd'hui, à l'octet.
- Clé « an » : `quellenFuer` (`src/modules/planspiel1215/host/quellenLeser.js`) donne aux lecteurs du Planspiel (Abläufe, Signale, Läuft, Geschichten, Fiche) le catalogue `ablaeufeV2_1216.gen.json` à la place de la v2. Les écrans du Planspiel restent les mêmes.
- **Aucune requête nouvelle** : le catalogue est un fichier statique, et un banc compte les lectures.
- Bancs : forme du catalogue, chaque pas a un porteur et une Frist, aucun pas hors app, Lohn gris, aucun nom, AUS à l'octet. Ils tournent en `TZ=UTC` et en `TZ=Europe/Berlin`.

## 5. Ce qui demande REPRISE (migrations : non appliquées)

| changement serveur | gain attendu | où |
|---|---|---|
| destinataires des Glocken selon `signale-spec.mjs` (Kraftstoff, Fuhrpark, Unterkunft, Statistiker ; plus de copies GF / Admin / Lohn) | ≈ 4 600 copies GF / Admin en moins par mois | fonctions émettrices de `notifications` |
| canal `digest` pour les suivis | 6 376 → ≤ 15 digests par jour | `netz-signal-digest` existe déjà (*/15) : il suffit d'y router ces types |
| une tâche Fuhrpark au lieu de 6 | 12 → 2 passages par jour | `cron.job` |
| une seule voie « LN de la semaine » | 2 tâches du lundi → 1 | `cron.job` |
| `netz-vorschlaege`, `-folgen` et `netz-motor` déclenchés par l'insertion d'un fait, plus 1 balayage par heure | 288 → ≈ 72 passages par jour, ≈ 160 s de calcul de moins | déclencheur + `cron.job` |
| `team-anforderung-auto-erinnern` horaire | 96 → 24 par jour | `cron.job` |
| déclencheurs (`ausloeser`) câblés pour les 36 Abläufe jamais lancés | les Abläufe tournent vraiment | `n3_ereignis_start_ziel` / moteur |
| paliers en Std. pour les pas à `frist_std` | la GF arrive en 8 Std. au lieu de J+5 WT | `reglerSimulation.js:108` + moteur serveur |
| `kraftstoff:lexoffice_1201` (« an » en prod) : décider si l'envoi automatique d'un Beleg **validé à la main** respecte « Lexoffice jamais automatique » | — | décision REPRISE / Chefin |

## 6. Choix tranchés (sans question, comme demandé)

- **« Hors app »** = aucun écran ni geste qui écrit. Un pas qui se fait dans l'app mais dont le titre disait « Anruf », « Kunde » ou « Vermieter » est gardé, avec un titre ramené au geste de l'app.
- **Lexoffice des Tankbelege** : gardé, comme un pas de **validation à la main** (`tankbeleg#3`, Verwaltung). C'est le seul pont Lexoffice de l'app, et il reste humain.
- **Le Mitarbeiter** n'a pas de bâtiment dans le Planspiel (comme le 15.12.) : ses gestes sont les `ausloeser` des Abläufe, et ses signaux sont listés.
- **Porteur sans profil fixe** (`aufgabe_delegieren`, `vertretung`, `tagesbericht`) : le pas est « nicht_anwendbar » avec un grund `empfaenger`, `auftraggeber` ou `jedes_profil`, comme les pas de fonction d'aujourd'hui. Il n'est compté chez aucun profil.
- **`audit_probe`** reste un Ablauf d'un pas, parce que le moteur le démarre en prod.
- **Fristen** : on reprend celles du modèle 1204 (`katalogModelle-1204.gen.json`), sauf les 15 corrigées.
