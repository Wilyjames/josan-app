# T4 · Étape E — objectifs et jauges (Ziele, Zielbezug, Jauges GF, Zielgespräch)

Agent T4 · base lue : worktree `/home/user/tb-wt`, sha 20d67e1975 (lecture seule, rien modifié, aucun appel réseau).
Personnes désignées par leur fonction ou par les noms de démo du module (`demo.js:43-46`). Aucun chiffre réel.

**Thèse en une phrase.** Un objectif appartient à une **fonction** (pas à une personne), se mesure sur **le stock de travail** (pas sur l'activité de quelqu'un), et la jauge de la GF montre **l'avancement de l'objectif et les obstacles par fonction**, jamais un compteur par personne ; l'objectif personnel n'existe que comme **objectif de développement convenu en Zielgespräch**, sans verdict, sans note, sans lien paie.

---

## 1. Ce qui existe dans le code (preuves)

### 1.1 Stufe A : le champ « Zielbezug & Hindernisse » est un texte libre, rien de plus
- Libellé et aide : `konstanten.js:53` — `{ key: "zielbezug", label: "Zielbezug & Hindernisse", hinweis: "Beitrag zu den Abteilungszielen · Was blockiert?" }`. Le texte renvoie à des « Abteilungsziele » **qui n'existent nulle part dans le module** (aucune table, aucun champ objectif).
- Bandeau : `LEITSATZ` « Ich werde Gespräche führen, bis wir gemeinsam unsere Ziele erreichen. » (`konstanten.js:77`, affiché `MeinTagesbericht.jsx:166,205`).
- Serveur : `tagesbericht_eintraege.zielbezug text ≤ 4000` (`20261124210000_tagesbericht_basis.sql:151-160`), unique `(tag_id, thema_id)` ; écrit par `tagesbericht_tag_schreiben` avec historique `korrekturen` (`…sql:473-561`, `:542`, `:575`). Ni lien vers un objectif, ni marque « Hindernis » distincte : objectif et obstacle sont **dans le même texte**.
- Forme équipe : `tagesbericht_team` ne rend que des comptes par jour, dont `n_ziel` = nombre d'entrées avec `zielbezug` non vide (`…sql:616`) ; leitung seulement (`…sql:592`).
- Saisie : `TagEditor.jsx:71` (envoi `zielbezug`), `:230` (champ vide par défaut) ; carte par tâche `ThemaKarte.jsx:5-9`.
- Calcul : `logic.js:61` et `:302` — `ziel` = nombre d'entrées avec `zielbezug`, par période ; `tagErfasst` compte `zielbezug` comme texte saisi (`logic.js:16-17,131`).
- Écran GF (déjà en Stufe A, **par personne**) :
  - `StatusSpiegel.jsx:19` colonne « Zielbezüge » **par personne**, à côté de « Themeneinträge », « geplante Einträge » (`:16-22`, ligne `:46-55`) ;
  - `TeamCockpit.jsx:162-175` tuiles avec valeur par personne : « Erfassungsquote », « Ø Std./Tag », « Gesamtstunden », « nachgetragen » ; la liste filtrée montre la valeur de chaque personne (`:185-210`) ;
  - `MonatsMatrix.jsx:16,41` « Quote » par personne et par mois, carte de chaleur `tb-heat-0…4` (`:6`) ;
  - tri des personnes **par nom** (`TeamCockpit.jsx:154`), jamais par valeur : pas de classement aujourd'hui.
- Démo : un seul obstacle écrit (`demo.js:167` « Demo: Hindernis — Zufahrt gesperrt ») ; fonctions Disposition / Abrechnung / Verwaltung (`demo.js:85-89`), Verwaltung n'a **qu'une** titulaire (`demo.js:107-111`) → tout agrégat « par fonction » y désigne une personne.
- Table `tagesbericht_signale (typ → funktion_id, thema_id)` vide en Stufe A (`…sql:162-169`, démo `demo.js:121`) : le pont prévu vers les signaux des modules (axe T2).
- Information DSGVO à la première ouverture (concept v6 §2) : **non trouvée** dans `src/modules/tagesbericht` (grep « Datenschutz/Zweck/Information » vide) → à porter par T8 avant E.

### 1.2 Des objectifs existent déjà ailleurs : `koordination` (Tages-/Wochenziele)
- Stockage : sidecar kv `state:koordination { todos, ziele, berichte, … }` (`koordination/repository.js:3-7,140,175`), lu en lignes par `20261027060000_w4_kv_lesen_tabellen.sql:122`.
- Modèle : `{ titel, beschreibung, periode: "tag"|"woche", datum, rolle, an, status, gesetztVon, gemeldetAm, gemeldetVon, gemeldetNotiz, nachbesserung… }` (`repository.js:938-960`, `:1075-1100`).
- Cycle : `offen → gemeldet → erreicht | unzureichend → …`, `verfehlt` par le poseur (`koordination/logic.js:447-471`, `ZIEL_STATUS :471`). Celui qui reçoit **signale**, celui qui a posé **juge** (`darfZielMelden :518`, `darfZielPruefen :528`).
- Destinataires : par Abteilung (`rolle`), « Gesamtes Dispo-Personal » (`an: "dispo"`), **et par Mitarbeiter nommé** (`an: "ma:<id>"`) (`logic.js:2186-2196`).
- Taux d'atteinte `zielFortschritt → quote = erreicht/(erreicht+verfehlt)` « que la GF relit au trimestre » (`logic.js:468-469,581-600`). Combiné à `an: "ma:<id>"`, c'est **déjà un verdict par personne** : hors du périmètre Tagesbericht, mais à signaler à M3 (§6).
- Écrans : Teamleiter `ZieleTab` (`TeamleiterBereich.jsx:1152-1420`), Abteilung `MeineZiele` (`MeineZiele.jsx:1-75`, `:214-236`), Lage (`smart/lageZiele.js:6-9`), GF « Ziele offen / zu prüfen » par Abteilung (`GfAbteilungLeiste.jsx:44`, `GfAufgabenblick.jsx:40,55`). Droit de vue `ziele` : master, chefin, teamleiter (`lib/roles.js:1569`).

### 1.3 Ce que l'app a en jauges et indicateurs
- `cockpitMetier/logik.js:28-61` : `METIER_KENNZAHLEN` par métier (lohn, verwaltung, lnb, material), chaque indicateur = une **règle existante de la file** (`entscheidungenFuer`), un **compte de cas ouverts** (ex. `abwesenheit_offen`, `nachweis_laeuft_ab`, `ln_fehlt`, `kontrolle_offen`) ; source muette = `null`, jamais 0 (`:65-90`). Lohn : comptes seulement, aucun montant (`:16-17`). Clé `cockpit:metier` (`cockpitMetier/schalter.js:1-12`). → **La bonne matière pour mesurer un objectif de fonction** : un stock de travail, pas une personne.
- `kennzahlenSchirm/logik.js:1-25` : lit `auditKennzahlen` (`lib/audit/kennzahlen.js:130-290`) — sept mesures d'entreprise (délais LN, Rückstände, Vorlauf, Wirksamkeit NK…), avec `nichtGemessen` et un bloc `aussage { belegt, nichtBelegt }` qui **voyage avec les chiffres** (`kennzahlen.js:283-290`). Paramètre `ziel {art,id,bezeichnung}` déjà prévu (`:279`). Clé `audit:kennzahlen_schirm`.
- `statistik/lohnSichtbarkeit.js:1-12` : précédent « petit groupe : on peut reconnaître une personne » (décision C7 : chiffre laissé, ligne marquée d'un avertissement si < 3 personnes).
- `projekte/trackerStatus.js` : registres de Nachträge par lot (compteurs par projet) — source possible d'objectifs de projet, hors bureau ; non nécessaire à E.
- **`notation/logic.js:1-60`** : une **note de fiabilité** (Startwert 100 + Σ delta) des Mitarbeiter, sources `BEWERTUNG_QUELLE` (`:28-31`), composantes automatiques `AUTO_QUELLEN` (`:56-59`). C'est l'outil de notation de la maison : E doit en être **séparé par un mur**.
- Termine des fils Team Dispo : `dispoteam/kommServer.js:204-250` (`termineLesen`, `terminZusagen`, `terminAnzeige`) — là où T1 pose le Zielgespräch.

---

## 2. Le concept de l'étape E

### 2.1 Trois sortes d'objectifs, une seule est « personnelle »
| Sorte | Porte sur | Qui pose | Période | Mesure | Verdict |
|---|---|---|---|---|---|
| **Funktionsziel** | une fonction du référentiel (Disposition, Abrechnung…) | leitung (`sonder.vollzugriff`) | Quartal par défaut ; Monat ou Jahr possibles ; dates `von–bis` | Kennzahl d'un module, Meilensteine, ou Ja/Nein au Stichtag | `Ergebnis` de l'objectif (erreicht / teilweise / nicht erreicht) posé par la leitung, **attaché à la fonction** |
| **Entwicklungsziel** (persönlich) | une personne bureau | **convenu** dans un Zielgespräch (proposé par la personne ou la leitung, accepté des deux) | jusqu'au prochain Gespräch | Meilensteine ou Ja/Nein seulement | **aucun** : la personne tient le `Stand` (offen / in Arbeit / erledigt / zurückgestellt + motif) |
| *Leistungsziel par personne* | — | — | — | — | **refusé** (voir 2.6) |

Règles :
- **L'objectif suit la fonction, pas la personne.** Passation datée (T3) : le Funktionsziel reste, le nouveau titulaire l'hérite ; l'ancien n'en garde rien. Le résultat d'un objectif de fonction n'est **jamais** recopié sur la personne (aucune colonne `profil_id` sur un Funktionsziel).
- Un Funktionsziel a **1 à 3 mesures au plus** ; au-delà, c'est un plan, pas un objectif.
- **Kennzahl** = une règle de `METIER_KENNZAHLEN` / `entscheidungenFuer` (compte de cas ouverts), avec `richtung` (`höchstens` / `mindestens`), `Zielwert`, `Startwert` relevé à la pose, `Stichtag`. Exemple démo : « Abrechnung · Q1 · Leistungsnachweise offen höchstens 5 am 31.03 » (règle `ln_fehlt`). La valeur est un **stock** de l'entreprise : elle bouge avec le volume des chantiers, pas avec l'effort d'une personne — c'est voulu.
- **Messpunkt** : le serveur ne calcule pas la file (`entscheidungenFuer` est client). Un relevé est donc **écrit à la main, valeur calculée affichée** : la leitung (ou le titulaire haupt) ouvre l'objectif, l'écran montre « heute: 7 (aus Regel ln_fehlt) », un clic « Messpunkt übernehmen » l'écrit, daté. Pas de relevé automatique la nuit (aucun job neuf, et l'humain reste dans la boucle comme `notation` l'a décidé pour la ponctualité, `notation/logic.js:32-52`).
- Source muette (`wert: null`, `cockpitMetier/logik.js:89`) → le Messpunkt est refusé (« nicht gemessen »), jamais 0.
- Fin de période : l'objectif passe en « zur Bewertung » ; la leitung pose `Ergebnis` + une phrase « Warum » (obligatoire si ≠ erreicht, pour que l'écart parle de la cause, pas d'une faute). Sans geste après 30 jours : reste « zur Bewertung », aucune valeur par défaut.
- Report : « verlängern » crée un objectif neuf lié (`folgt_auf`), l'ancien garde son Ergebnis.

### 2.2 Zielbezug relié à un objectif précis
Dans la carte d'une tâche (`ThemaKarte`), sous le champ « Zielbezug & Hindernisse » qui **reste un texte libre** :
- **« Bezug zu Ziel »** : liste courte des objectifs **en vigueur ce jour-là** pour la fonction de cette tâche (+ ses propres Entwicklungsziele pour le titulaire). Un choix au plus par tâche et par jour (un second lien = une autre tâche, ou le texte).
- **« Hindernis »** (case) + **« Art »** parmi une liste fermée : `Rückmeldung fehlt` · `Information/Unterlage fehlt` · `Technik/System` · `Kapazität/Zeit` · `Extern (Kunde, Baustelle, Behörde)` · `Sonstiges`. Le texte dit le détail ; l'Art sert la jauge.
- Cas limites :
  - Case Hindernis cochée sans texte → refus « Hindernis kurz beschreiben » (une ligne suffit) ; texte sans case → simple texte, rien n'est déduit du contenu (aucune analyse de texte, aucun mot-clé).
  - Objectif hors période à la date du jour → non proposé ; objectif clos après l'écriture → le lien reste, affiché « (abgeschlossen) ».
  - **Remplaçant** : sur la tâche d'une fonction qu'il couvre ce jour-là (`vertretung`), il voit et peut citer les Funktionsziele de cette fonction ; **jamais** les Entwicklungsziele du titulaire.
  - Jour `nachgetragen` (> 7 jours, `…sql`/`konstanten.js:41`) : le lien est permis, la jauge le compte au jour du rapport, pas au jour de l'écriture.
  - Correction : changer le lien ou l'Art s'inscrit dans `korrekturen` comme un texte.
  - Statut Urlaub/Krank/Frei : aucune tâche, donc aucun lien (inchangé).
- Le lien n'entre **dans aucun total par personne** (2.4).

### 2.3 Jauges au cockpit GF (onglet neuf « Ziele »)
Onglet ajouté à `REITER` (`TagesberichteTeam.jsx:33-38`) **derrière la clé** ; AUS = les quatre onglets d'hier.
1. **Zielkarten** (une par Funktionsziel actif) : titre, fonction, période ; **barre de temps écoulé** de la période ; **jauge de l'objectif** selon sa mesure — Kennzahl : Startwert → dernier Messpunkt → Zielwert, avec la date du relevé et la mention « Stand der Arbeit, nicht der Person » ; Meilensteine : n / m ; Ja/Nein : offen / erfüllt. **« Zielbezüge im Zeitraum »** : nombre d'entrées liées, **pour la fonction entière** ; les trois dernières Arten d'obstacle citées sur cet objectif.
2. **Hindernis-Tafel** : matrice fonction × Art, valeur = nombre de **jours distincts** où l'obstacle est cité ; marque **« wiederkehrend »** si une même Art revient sur une même fonction **≥ 3 jours ouvrés distincts dans 10 jours ouvrés**. Un clic montre les extraits (date, tâche, texte) **sans nom d'auteur** ; « Im Bericht lesen » ouvre le lecteur existant (geste volontaire). But : la GF lève l'obstacle (réponse via T1, tâche proposée via T2), pas chercher qui.
3. **Gesprächsübersicht** (si la sous-clé Zielgespräch est AN) : par personne, date du dernier et du prochain Gespräch, statut (geplant / vorbereitet / geführt / bestätigt) — des dates, aucun chiffre.

**Ce que la GF ne voit pas (règle de l'écran ET du serveur)** :
- aucun compte de Zielbezüge ni d'Hindernisse **par personne** ; aucune « Zielerreichungsquote » par personne ; aucun Entwicklungsziel agrégé (ni nombre, ni taux) ;
- aucun tri, rang, top/flop, couleur rouge/vert, flèche ou comparaison **entre personnes** ; tri des cartes par fonction (position du référentiel) ;
- la préparation d'une personne tant qu'elle ne l'a pas **freigegeben** ;
- aucun export par personne des données E.

**Seuils.** Les comptes d'une fonction (Zielbezüge, Hindernis-Tage) ne s'affichent que si **au moins 2 personnes** ont écrit sur cette fonction dans la période (haupt + vertretung). Sinon la case montre « kleine Gruppe — im Teamwert enthalten » et le compte n'est versé qu'au total d'équipe ; la jauge de l'objectif lui-même (stock de travail) reste visible. Le seuil est appliqué **au serveur** (la RPC ne rend pas le compte supprimé) ; le nombre d'auteurs ne sort jamais. Différence assumée avec le précédent C7 (`lohnSichtbarkeit.js:7-11`, « montrer avec avertissement ») : ici on **retire**, parce que l'enjeu est le contrôle de performance et non la transparence d'un coût (question 4).

Limite honnête : la GF lit déjà tous les rapports (décidé, Stufe A). Les seuils n'empêchent pas la lecture ; ils empêchent que **l'app fabrique** un chiffre comparatif par personne. C'est exactement ce qui sépare une lecture humaine d'un dispositif de contrôle automatisé.

### 2.4 Zielgespräch (sous-clé à part)
- **Pose** : T1 crée le Termin « Zielgespräch » dans le fil Team Dispo de la personne (`kommServer.js:204-245`, Zusage) ; E crée l'objet `Gespräch` et le Termin porte seulement sa référence. Le titre du Termin ne contient aucun contenu ; **rien du Gespräch n'est posté dans le fil**.
- **Vorbereitung — Person** (« Mein Zielgespräch vorbereiten ») : ses Funktionsziele de la période avec la **même** jauge que la GF ; ses Entwicklungsziele ; **ses propres** Zielbezüge et Hindernisse de la période (ses textes, à elle) ; elle **markiert** ce qu'elle veut aborder ; champ libre « Meine Punkte » (Unterstützung, Wünsche, Weiterbildung). **Privé** jusqu'au bouton « Für das Gespräch freigeben ».
- **Vorbereitung — Leitung** : jauges des fonctions de la personne, obstacles de ces fonctions (sans compte par personne), points freigegeben.
- **Protokoll** (structure fermée, aucune case de note) : `Rückblick` par objectif (Stand + phrase), `Hindernisse & Unterstützung` (mesures avec **wer: Leitung | Person** et `bis`, pour que l'engagement de la GF soit tracé autant que celui de la personne), `Entwicklungsziele` neufs / adaptés / zurückgestellt, `Vereinbarungen` (texte).
- **Bestätigung** : la leitung clôt, la personne **bestätigt** ou ajoute une **Stellungnahme** (son texte reste joint, non modifiable par la leitung). Sans geste de la personne en 14 jours : « nicht bestätigt », sans conséquence.
- Lecture : la personne et la leitung (règle existante `sonder.vollzugriff`, aucun droit neuf). Remplaçant, collègues, Mitarbeiter, teamleiter : rien.
- Refus écrits dans la RPC : clé de protocole hors liste blanche (`note`, `bewertung`, `score`, `rang`, `stufe`, `gehalt`, `bonus`…) → 22023 ; pas d'échelle, pas d'étoiles, pas de « Gesamteindruck ».

### 2.5 Ce que l'étape E fait du champ libre existant
Rien n'est ôté : le texte « Zielbezug & Hindernisse » reste tel quel, `n_ziel` reste dans `tagesbericht_team` (Stufe A). Mais quand la clé E est AN, la colonne **« Zielbezüge » par personne** du StatusSpiegel (`StatusSpiegel.jsx:19`) est **remplacée** par l'onglet Ziele (comptes par fonction). Proposition à trancher par le propriétaire/M3 (§6), car elle touche un écran de la Stufe A (relais T10).

### 2.6 Refus (écrits, non négociables sans OUI M3)
- Aucun objectif chiffré **par personne** (ex. « 20 Nachweise/Tag pour Person A »), aucun objectif tiré des comptes du rapport (`n_erledigt`, heures, Erfassungsquote).
- Aucune note, score, étoile, niveau, classement, « Mitarbeiter des Monats », ni comparaison entre personnes, ni « Trend » d'une personne.
- **Aucun lien paie** : ni prime d'objectif, ni Zielvereinbarung rémunérée, ni lecture Lohn, ni export vers un module Lohn.
- **Mur avec `notation`** : aucune donnée E (ni Tagesbericht) ne devient un événement de `ma_bewertung_ereignisse` ; `BEWERTUNG_QUELLE` (`notation/logic.js:28-31`) ne reçoit jamais de source `tagesbericht*`.
- Aucune analyse automatique du texte (sentiment, mots-clés, IA de résumé de « performance ») — le brouillon de T5 ne peut pas écrire un Ergebnis ni un Stand.
- Aucun objectif imposé à un **remplaçant** au nom de la fonction pendant sa seule vertretung : l'objectif reste au titulaire de la fonction ; le remplaçant peut seulement y contribuer.

---

## 3. Ce que voit chaque rôle

| Rôle | Voit | Fait | Ne voit jamais |
|---|---|---|---|
| **Personne de bureau (titulaire)** | « Meine Ziele » dans Mein Tagesbericht : Funktionsziele de ses fonctions (même jauge que la GF), ses Entwicklungsziele ; ses propres liens et obstacles | lie une tâche à un objectif, coche Hindernis + Art ; tient le Stand de ses Entwicklungsziele ; prépare et freigibt ; bestätigt / Stellungnahme ; peut proposer un Messpunkt (si haupt) | les Entwicklungsziele et Gespräche des collègues ; tout compte par personne |
| **Remplaçant** | les Funktionsziele des fonctions couvertes **aux jours de vertretung** | cite ces objectifs sur les tâches de la fonction | les Entwicklungsziele, la préparation, le Gespräch du titulaire ; le statut privé (inchangé, v6 §2) |
| **GF** (`sonder.vollzugriff`) | onglet Ziele : Zielkarten, Hindernis-Tafel, Gesprächsübersicht ; protocoles | pose / clôt les Funktionsziele, Messpunkte, Ergebnis + Warum ; conduit le Gespräch | préparation non freigegeben ; comptes par personne ; aucun tri par valeur |
| **Admin** (`sonder.vollzugriff`) | comme la GF (règle déjà décidée : la lecture totale = ce droit, aucun droit neuf) | idem ; en pratique support | idem GF |
| **Mitarbeiter** | rien (inchangé : `tagesbericht_konto()` refuse) | — | — |
| teamleiter, autres profils | rien de E (leurs Tages-/Wochenziele `koordination` restent où ils sont) | — | — |

---

## 4. Données et serveur (proposition, migration E1, rien de posé)

Tables neuves (RLS on, aucune policy, revoke anon/authenticated, `tabellen_klassen`, jamais de DELETE, `archiviert_am`, `korrekturen` comme la Stufe A) :
- `tagesbericht_ziele` : `id uuid`, `art ('funktion'|'person')`, `funktion_id text null → tagesbericht_funktionen`, `profil_id uuid null → profiles`, `titel ≤120`, `beschreibung ≤2000`, `von date`, `bis date`, `messart ('kennzahl'|'meilensteine'|'janein')`, `kennzahl jsonb null {regel, richtung, zielwert, startwert}`, `status ('aktiv'|'zur_bewertung'|'abgeschlossen'|'zurueckgestellt')`, `ergebnis text null ('erreicht'|'teilweise'|'nicht_erreicht')`, `warum text null`, `stand text null`, `folgt_auf uuid null`, `gespraech_id uuid null`, `gesetzt_von uuid`, horodatages, `korrekturen`.
  CHECKs : `art='funktion'` ⇒ `funktion_id not null and profil_id is null` ; `art='person'` ⇒ `profil_id not null and funktion_id is null and ergebnis is null and messart <> 'kennzahl'` ; `ergebnis <> 'erreicht'` ⇒ `warum not null` ; `bis ≥ von`, `bis − von ≤ 400 jours`.
- `tagesbericht_ziel_schritte` : `id, ziel_id, titel, position, erledigt_am date null, erledigt_von uuid null`.
- `tagesbericht_ziel_messpunkte` : `id, ziel_id, datum, wert int ≥ 0, quelle ('regel'|'manuell'), notiz, erfasst_von` ; unique `(ziel_id, datum)`.
- Colonnes ajoutées à `tagesbericht_eintraege` (nullable, sans défaut, aucune réécriture) : `ziel_id uuid null → tagesbericht_ziele`, `hindernis_art text null check in (liste)`. Contrainte : `hindernis_art not null ⇒ zielbezug not null`.
- `tagesbericht_gespraeche` : `id, profil_id, datum, termin_ref text null (T1), vorbereitung jsonb, freigegeben_am, protokoll jsonb, stellungnahme text, bestaetigt_am, status, gefuehrt_von uuid`, horodatages, `korrekturen`.

RPC (SECURITY DEFINER, `search_path = ''`, 42501 sans clé) :
- `tagesbericht_ziele_lesen(von, bis)` — leitung : tout ; buero : Funktionsziele des fonctions où il est haupt/vertretung **aux jours concernés** + ses Entwicklungsziele.
- `tagesbericht_ziele_schreiben(ops)` — tout ou rien ; Funktionsziel : leitung ; Entwicklungsziel : seulement via un Gespräch (création), `stand` par la personne seule.
- `tagesbericht_messpunkt_schreiben(ziel_id, datum, wert, quelle)` — leitung ou haupt de la fonction ; date future refusée.
- `tagesbericht_tag_schreiben` **étendu** : `eintraege[].ziel_id`, `eintraege[].hindernis_art` ; **clé absente = inchangé** (compatibilité Stufe A) ; vérifie que l'objectif est en vigueur à `p_datum` et visible par l'auteur (remplaçant : Funktionsziel seulement), sinon 22023.
- `tagesbericht_ziele_jauge(von, bis)` — leitung ; **agrège au serveur** : par objectif `n_bezuege`, par fonction × Art `n_tage`, drapeau `wiederkehrend` ; applique le seuil (< 2 auteurs ⇒ compte versé au total équipe) ; **ne rend jamais `profil_id` ni le nombre d'auteurs**. Le client GF ne reçoit donc aucune donnée E par personne : la garantie ne dépend pas de l'écran.
- `tagesbericht_gespraech_lesen(id)` / `…_schreiben(op)` — personne concernée + leitung ; `vorbereitung` rendue à la leitung **seulement si `freigegeben_am` non nul** ; liste blanche des clés de `protokoll`.
- Bancs PGlite (cas nommés par refus) : remplaçant ne lit pas un Entwicklungsziel ; jauge sans `profil_id` ; seuil à 1 auteur ; `ergebnis` refusé sur `art='person'` ; clé `bewertung` refusée dans le protocole ; préparation non freigegeben invisible à la leitung ; aller / retour (inverse) / re-aller.
- Banc « Brandmauer » (statique) : aucun fichier de `src/modules/tagesbericht` n'importe `notation`, `statistik/lohn*`, `lohnPforte` ; aucune FK/trigger de `ma_bewertung_ereignisse` vers `tagesbericht_*`.

Conservation (avec T8) : objectifs et liens = durée du rapport (proposé 3 ans) ; **Gespräch et Entwicklungsziele : plus court** (proposé : 2 ans après le Gespräch suivant), puis `archiviert_am` + effacement du contenu par la procédure T8.

---

## 5. Clé et découpage en lots

- Clé `tagesbericht:ziele` (absente = AUS ; effective seulement si `tagesbericht:modul` est AN) : Ziele, Zielbezug, jauges.
- Sous-clé `tagesbericht:zielgespraech` (absente = AUS) : séparée parce qu'elle relève du §94 BetrVG et peut attendre l'accord du Betriebsrat sans bloquer le reste.
- Retour par `aus` (UPDATE ||), comme toute la maison.

| Lot | Contenu | Dépend de |
|---|---|---|
| **E1** serveur | migration + inverse (tables, colonnes, RPC, extension de `tag_schreiben`), bancs PGlite, banc Brandmauer | Stufe A posée |
| **E2** saisie | `ThemaKarte`/`TagEditor` : « Bezug zu Ziel », « Hindernis » + Art ; panneau « Meine Ziele » ; logique pure (`zielInVigueur`, `wiederkehrend`) ; démo | E1 |
| **E3** GF | onglet « Ziele » : éditeur Funktionsziel (dans Stamm ou l'onglet), Messpunkt, Zielkarten, Hindernis-Tafel ; retrait de la colonne « Zielbezüge » par personne sous clé AN | E1, E2 ; décision §2.5 |
| **E4** Zielgespräch | préparation, freigabe, protocole, Bestätigung/Stellungnahme, lien Termin T1 | E1–E3, lot B (T1), **décision Betriebsrat / OUI M3** |
| E5 (option) | pont lecture seule vers `koordination` Tages-/Wochenziele (question 5) | E2 |

Ordre : E1 → E2 → E3 ; E4 seulement après B et la décision §87/§94. Chaque lot : sa relecture M3.

---

## 6. Risques et ce qui est soumis au OUI de M3

### 6.1 Contrôle des performances (§87 Abs. 1 Nr. 6 BetrVG) — analyse
- **Le seuil n'est pas l'intention mais l'aptitude** : selon la jurisprudence constante du BAG, un dispositif technique est soumis à cogestion dès qu'il est **objectivement apte** à surveiller comportement ou performance, même si personne n'en a l'intention ; une seule donnée rattachable à une personne suffit. **Conclusion : la Stufe A y entre déjà** (rapport nominatif, heures von–bis, Erfassungsquote, Ø Std./Tag, colonne « Zielbezüge » par personne — §1.1). E ne crée pas la question ; E peut l'**aggraver** (objectifs + atteinte = évaluation) ou la **contenir**.
- **§94 BetrVG** (allgemeine Beurteilungsgrundsätze) : un Zielgespräch au formulaire uniforme avec retour sur des objectifs peut constituer des principes d'évaluation → cogestion. D'où la sous-clé séparée et un protocole **sans échelle**.
- **§87 Abs. 1 Nr. 10/11** : tout lien objectif → rémunération (prime, bonus) ouvrirait une cogestion de plus et toucherait la paie → **refusé** (2.6).
- **Nr. 1** (ordre de l'entreprise) : l'obligation de remplir le champ « Hindernis » ou d'assister au Gespräch peut en relever ; E reste **facultatif** (aucun champ obligatoire, aucun rappel automatique « Zielbezug fehlt »).
- **DSGVO** : données de salariés (art. 88 ; base de §26 BDSG fragile depuis la décision de la CJUE sur la règle hessoise équivalente — base à fixer par T8), minimisation, information, DSFA probable (art. 35 : évaluation systématique de salariés) ; s'il n'y a pas de Betriebsrat, ces règles valent seules et l'information directe des personnes remplace l'accord.
- *Ces points sont une analyse d'ingénieur, à faire valider par un conseil en droit du travail avant la clé E4.*

### 6.2 Protections proposées (ce qui rend une Betriebsvereinbarung simple)
1. Objectif = fonction ; mesure = stock de travail ; résultat jamais recopié sur la personne.
2. Agrégats **par fonction au serveur**, seuil ≥ 2 auteurs, aucun `profil_id` dans la jauge.
3. Aucun tri / rang / couleur par personne, aucun export par personne.
4. Entwicklungsziel sans verdict, Stand tenu par la personne, préparation privée jusqu'à freigabe, Stellungnahme garantie.
5. Mur `notation` et mur paie, prouvés par banc.
6. Finalité écrite à l'écran (« Ziele dienen der Steuerung der Arbeit und der Unterstützung, nicht der Leistungsbeurteilung einzelner Personen ») + information à la première ouverture (T8).
7. Conservation courte du Gespräch ; aucune utilisation des données E pour une mesure disciplinaire (clause de la BV, hors code).
8. Le texte des Eckpunkte pour une BV peut être tiré de cette liste par T8.

### 6.3 Autres risques
- **Goodhart** : si l'on compte les Zielbezüge, on obtiendra des Zielbezüge. D'où : aucun compte par personne, et la jauge principale porte sur l'objectif, pas sur le nombre de liens.
- **Deux systèmes d'objectifs** (`koordination` Tages-/Wochenziele vs E) : confusion possible. Mitigation : libellés distincts (« Funktionsziel », « Entwicklungsziel » vs « Tagesziel / Wochenziel ») ; E ne lit ni n'écrit `state:koordination` sans la question 5.
- **Existant hors périmètre, à signaler** : `koordination` permet un Ziel `an: "ma:<id>"` avec verdict et taux d'atteinte relu au trimestre (`logic.js:468,2192`) et `notation` note les Mitarbeiter — deux dispositifs déjà concernés par §87 ; E ne doit pas s'y brancher.
- Messpunkt manuel erroné → toujours daté, signé, corrigible avec `korrekturen`.
- Petite équipe : même agrégée, une fonction à un titulaire est identifiable ; le seuil le traite pour les comptes, pas pour la jauge de l'objectif (assumé : c'est un stock de travail).

### 6.4 Soumis au OUI écrit de M3
- toute activation de `tagesbericht:zielgespraech` (E4) ;
- le retrait / maintien des valeurs par personne de la Stufe A sous clé E (colonne « Zielbezüge », et à discuter : « Ø Std./Tag » et « Erfassungsquote » par personne) ;
- tout pont vers `koordination` (E5) ;
- la durée de conservation du Gespräch ;
- (rappel) tout lien Lohn/Urlaub : **aucun n'est prévu par E** ; un futur souhait de prime d'objectif serait une étape à part, refusée ici.

---

## 7. Liens avec les autres axes
- **T1 Team Dispo** : pose le Termin « Zielgespräch » (Termine des fils, `kommServer.js:204-250`), porte la référence `termin_ref` ; la réponse de la GF à un obstacle « wiederkehrend » passe en fil (« braucht GF »). Rien du protocole dans le fil.
- **T2 réserve KW** : un Hindernis wiederkehrend ou un Funktionsziel à Kennzahl peut **proposer** une tâche de la KW ; la règle de Kennzahl (`METIER_KENNZAHLEN`) et le `typ` de `tagesbericht_signale` doivent parler le **même vocabulaire de règles** (`entscheidungenFuer`).
- **T3 fonctions vivantes** : l'objectif suit la fonction lors de la passation datée ; l'Übergabe liste les Funktionsziele ouverts et leurs Meilensteine ; le remplaçant contribue sans hériter.
- **T5 saisie éclair / Josan** : le brouillon peut **proposer** un lien Ziel (même tâche, même objectif que la veille) mais jamais poser un Ergebnis, un Stand, ni cocher Hindernis à la place de la personne ; aucune analyse de « performance » des textes.
- **T6 chaînes / apprentissage** : un Hindernis d'Art `Information/Unterlage fehlt` récurrent est un candidat de chaîne ; un Entwicklungsziel « Einarbeitung Vertretung » se nourrit des fiches d'apprentissage.
- **T7 carte d'intégration** : placer E à côté de `cockpitMetier`, `kennzahlenSchirm` (même discipline : source muette = « nicht gemessen », `aussage` qui voyage avec le chiffre) et **loin** de `notation` et `statistik/lohn*`.
- **T8 serveur / DSGVO** : RPC agrégée, seuil serveur, liste blanche du protocole, conservation différenciée, information, DSFA, Eckpunkte BV.
- **T9 expérience par rôle** : « Meine Ziele » au profil principal ; onglet « Ziele » GF ; le remplaçant ne voit que les objectifs de la fonction couverte.
- **T10 relecture Stufe A + banc visuel** : signaler la colonne « Zielbezüge » par personne (`StatusSpiegel.jsx:19`) et les tuiles par personne (`TeamCockpit.jsx:162-175`) comme points §87 de la Stufe A ; ajouter au banc visuel l'onglet Ziele sans aucun nom sur la Hindernis-Tafel.

---

## 8. Questions au propriétaire (5)
1. **Y a-t-il un Betriebsrat** dans l'entreprise ? (Oui ⇒ E3/E4 attendent son accord ; non ⇒ information directe des personnes et DSFA suffisent.)
2. Veut-on des **Entwicklungsziele personnels** du tout, ou seulement des **Funktionsziele** (plus simple, risque bien plus faible) ?
3. Rythme : Funktionsziele **par trimestre** ? Zielgespräch **une fois par an** ou **deux fois** ?
4. Petites fonctions (un seul titulaire) : **retirer** les comptes de Zielbezüge/obstacles de cette fonction (recommandé), ou les **montrer avec avertissement** comme la décision C7 sur les salaires ? Et sous clé E, retire-t-on la colonne « Zielbezüge » par personne de la Stufe A ?
5. Les **Tages-/Wochenziele** de la coordination restent-ils séparés, ou une tâche du rapport doit-elle pouvoir les citer comme Zielbezug (lot E5) ?
