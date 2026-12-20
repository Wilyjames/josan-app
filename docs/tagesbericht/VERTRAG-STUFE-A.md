# Tagesbericht · Stufe A — le contrat commun des 10 lots (24.11.2026, SUIVI 1065n)

Ordre direct du propriétaire. Concept : v6 (au bus, `travail/M8.ctrl/TAGESBERICHT-CONCEPT-v6.md`).
Ce fichier fixe ce que les 10 agents partagent. **Un agent ne touche QUE ses fichiers** (§5).

## 1. Règles pour chaque agent (non négociables)

- Aucun nom de personne réelle, aucune donnée du classeur Excel, dans le code, les bancs, les commentaires ou les commits. Noms de démo seulement (« Anna Arndt », « Ben Bauer »… ou « Person A »).
- Aucun secret. Aucune pose : ni migration, ni deploy, ni écriture en staging ou en prod. Aucun appel réseau vers Supabase.
- Commits : `git -c user.name=M8.ctrl -c user.email=m8ctrl@bus commit -m "…"`. **Aucune ligne Co-Authored-By, Claude-Session ni nom de modèle.** Jamais `git add -A`, jamais `--no-verify`, jamais `git stash`, jamais de force-push.
- Le module est éteint tant que `read_from["tagesbericht:modul"]` n'est pas `"an"` : sans la clé, AUCUN écran neuf ne se monte et le cockpit d'hier reste identique octet pour octet.
- Textes d'écran en allemand, passés par `tt()` (`src/i18n.js`). Commentaires en français, comme la maison.
- Styles : seulement les classes `tb-*` de §4, aucune couleur en dur dans les composants (pas de hex, pas de style en ligne de couleur).
- **Paie** : aucun import de `lohn/`, `abwesenheit/`, `zeitbefund/`, `stundenzettel`, ni lecture d'Urlaub. Les heures du rapport ne vont dans aucun calcul.
- `src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js` : **seul l'agent A10** y touche, et seulement en REMPLAÇANT des lignes existantes (jamais d'insertion), dans les bornes de `.claude/skills/lauf4-lot/SKILL.md`.
- Bancs : vitest, `TZ=Europe/Berlin`. Un banc par fichier livré. Le banc doit être vert, et le reste de la suite ne doit pas rougir à cause du lot.

## 2. Le serveur (lot 1, `supabase/migrations/20261124210000_tagesbericht_basis.sql`)

Toutes les RPC refusent (42501) sans la clé. Appel client : `supabase.rpc(nom, params)`.

| RPC | Paramètres | Qui | Rend |
|---|---|---|---|
| `tagesbericht_lesen` | `p_profil uuid|null, p_von date, p_bis date` (≤ 400 j) | soi ; un autre avec `sonder.vollzugriff` | `Bericht` |
| `tagesbericht_tag_schreiben` | `p_datum date, p_tag jsonb, p_version int|null` | soi | `Tag` |
| `tagesbericht_team` | `p_von date, p_bis date` | `sonder.vollzugriff` | `Team` |
| `tagesbericht_stamm_lesen` | — | `sonder.vollzugriff` | `Stamm` |
| `tagesbericht_stamm_schreiben` | `p_ops jsonb` (1–500 ops, tout ou rien) | `sonder.vollzugriff` | `{ angewendet: n }` |
| `tagesbericht_stand` (lot 5, A12) | `p_von date, p_bis date` (≤ 62 j) | `sonder.tagesbericht_stand` (compte bureau : QM, GF, Administrator — décision du propriétaire 25.11 « gf qm admin ») ou `sonder.vollzugriff` ; clés `tagesbericht:modul` ET `tagesbericht:erinnerung` | `Stand` |
| `tagesbericht_erinnern` (lot 5) | `p_profil uuid, p_tage date[]` (1–62 jours réellement ouverts ; un rappel par personne et jour de Berlin ; jamais soi-même) | idem | `{ id, text }` |
| `tagesbericht_erinnerung_kanal` (lot 5) | `p_id uuid, p_kanal "team"\|"fehlgeschlagen"` | l'expéditeur seul | `{ id, kanal }` |

Erreurs : `42501` pas le droit / clé AUS · `22023` saisie invalide (le message est en allemand, à montrer tel quel) · `40001` « Ein anderes Gerät war schneller — bitte neu laden » (recharger, ne jamais écraser).

### Formes (JSON)

```
Tag      = { datum:"YYYY-MM-DD", status: <STATUS_KEYS>|null, von:"HH:MM"|null, bis:"HH:MM"|null,
             version:int, nachgetragen:bool, geaendert_am:iso,
             eintraege:[{ thema_id:uuid, erledigt:str|null, geplant:str|null, zielbezug:str|null }] }
Bericht  = { profil_id, standard:{von,bis}, person:{std_von,std_bis,farbe}|null,
             funktionen:[{id,name,position}], zuordnungen:[{funktion_id, art:"haupt"|"vertretung", gueltig_ab, gueltig_bis}],
             themen:[{id,funktion_id,titel,position,gueltig_ab,gueltig_bis}], tage:[Tag],
             vertretung_aktiv:[{funktion_id, datum}] }          // jours où la personne remplace (titulaire absent)
Team     = { standard, personen:[{ profil_id, email, person|null, funktionen:[{funktion_id,art,gueltig_ab,gueltig_bis}],
             tage:[{datum,status,von,bis,nachgetragen,n_erledigt,n_geplant,n_ziel}] }] }
Stamm    = { einstellungen:{standardzeit:{von,bis}}, funktionen:[{id,name,position,archiviert}],
             themen:[{id,funktion_id,titel,position,gueltig_ab,gueltig_bis,archiviert}],
             zuordnungen:[{id,profil_id,email,funktion_id,art,gueltig_ab,gueltig_bis,archiviert}],
             personen:[{profil_id,std_von,std_bis,farbe}], signale:[{typ,funktion_id,thema_id,aktiv}] }
p_tag    = { status, von, bis, eintraege:[{thema_id, erledigt, geplant, zielbezug}] }   // texte vide = null
Stand    = { heute, von, bis, personen:[{ profil_id, email, offen:["YYYY-MM-DD"], erfasst:int, soll:int,
             letzter_tag:"YYYY-MM-DD"|null, letzte_erinnerung:iso|null, heute_erinnert:bool }] }
             // lot 5 : JAMAIS un texte, un statut ou une heure ; offen = dû (logic.js sollTage, fériés RP au serveur,
             // jusqu'à HIER) et non saisi (tagErfasst) ; text du rappel = erinnerung.js erinnerungText, mot pour mot
             // N4 (TB.2) : une affectation archivée ne rend aucun jour dû ; une FONCTION archivée clôt ses affectations au
             // jour de Berlin de l'archivage (les jours d'avant restent dus, ceux d'après non ; ni dus ni rappelables)
op       = { art:"funktion", id, name, position, archiviert? }
         | { art:"thema", id, funktion_id, titel, position, gueltig_ab, gueltig_bis?, archiviert? }
         | { art:"zuordnung", id, profil_id, funktion_id, rolle:"haupt"|"vertretung", gueltig_ab, gueltig_bis?, archiviert? }
         | { art:"person", profil_id, std_von?, std_bis?, farbe? }
         | { art:"signal", typ, funktion_id, thema_id?, aktiv? }
         | { art:"einstellung", schluessel:"standardzeit", wert:{von,bis} }
```

**Tâches d'un jour** (règle, à appliquer côté client par `logic.js`) : les tâches des fonctions où la personne est
`haupt` ce jour-là (zuordnung et thema en vigueur, `gueltig_ab ≤ jour ≤ gueltig_bis|∞`), triées par position de
fonction puis de tâche ; + les tâches des fonctions `vertretung` **les jours listés dans `vertretung_aktiv`** ;
+ toute tâche qui a déjà une entrée ce jour-là (le passé reste visible).


### 2 bis. Le texte riche d'un champ (A11, 24.11.2026 — ordre du propriétaire : paragraphes, souligner, feutres)

Le serveur garde du **texte**, jamais du HTML (limite `TEXT_MAX` = 20 000 caractères, marques comprises). La forme est une
petite syntaxe, lue par `textFormat.js` et rendue par `components/TextAnzeige.jsx` en éléments React (jamais de
`dangerouslySetInnerHTML` ; un `<script>` tapé reste du texte).

| Forme | Syntaxe | Rendu |
|---|---|---|
| paragraphe | une ligne vide | `<p>` |
| retour à la ligne | un saut simple | `<br>` |
| gras | `**Text**` | `<strong>` |
| italique | `//Text//` | `<em>` |
| souligné | `__Text__` | `<u>` |
| Textmarker gelb · grün · blau · rosa | `==Text==` · `=g=Text=g=` · `=b=Text=b=` · `=r=Text=r=` | `<mark class="tb-marker-gelb">` … |
| puce (Spiegelstrich) | `- ` en début de ligne | `<ul class="tb-schreib-liste">` (marque « – ») |
| numérotée | `1. ` en début de ligne (numéro gardé) | `<ol class="tb-schreib-liste"><li value>` |
| point ouvert / fait | `[ ] ` / `[x] ` en début de ligne | `<ul class="tb-schreib-check">` ☐ / ☑ |

Une marque ne compte que si elle tient : l'ouvrante n'est pas collée à une lettre ou un chiffre avant elle (ni `//` à
un `:`, pour `https://`) et elle est suivie d'un non-blanc ; la fermante suit un non-blanc et n'est pas suivie d'une
lettre ou d'un chiffre ; au moins un caractère entre les deux. Sinon les signes restent du texte (`5 * 3`, `a == b`,
`datei__v2`). Une étoile simple n'est jamais une marque : un texte nu écrit avant se relit caractère pour caractère.
Les marques s'imbriquent (`**fett //und kursiv//**`), une seule teinte de feutre à la fois.
**Vide** (`istLeer`) : seulement des blancs, des marques et des préfixes de liste — un tel champ ne rend pas le jour
« saisi » (`logic.js`, `tagErfasst` et les comptes `themen`/`geplant`/`ziel`). Aperçus courts, recherche et
comptage : `reinText` ; lecture complète : `TextAnzeige`.

### 2 ter. Datenschutz (A+1a `20261125100000`, A+1b `20261125110000` — fiche TB.2 FICHE 2)

Clés : `read_from["tagesbericht:modul"] = "an"` **ET** `read_from["tagesbericht:datenschutz"] = "an"` (fiche
`docs/schalter/tagesbericht-datenschutz.md`) ; l'une absente = 42501 « Datenschutz-Funktionen sind ausgeschaltet ».
Qui : exactement `tagesbericht_konto()` (leitung = `sonder.vollzugriff` ; buero = compte bureau actif) ; anon,
Mitarbeiter, compte inactif → 42501. Aucun droit neuf. Toutes `SECURITY DEFINER`, `search_path ''`.

| RPC (EXECUTE `authenticated`, `service_role` ; jamais `anon`) | Paramètres (tous à passer, `null` compris) | Qui | Rend |
|---|---|---|---|
| `tagesbericht_hinweis_lesen` | — | soi | `Hinweis` |
| `tagesbericht_hinweis_bestaetigen` | `p_fassung int` (= `HINWEIS_FASSUNG` ; autre / null → 22023 « Veraltete Fassung des Datenschutzhinweises — bitte neu laden ») | soi | `Hinweis` |
| `tagesbericht_auskunft` | `p_jahr int\|null` (null = sommaire ; 2000 … année de Berlin, sinon 22023 « Jahr ungültig ») | **toujours soi** (aucun paramètre de profil) | `Auskunft` \| `AuskunftJahr` |
| `tagesbericht_text_schwaerzen` | `p_profil uuid\|null` (null = soi), `p_datum date`, `p_thema_id uuid\|null`, `p_feld "erledigt"\|"geplant"\|"zielbezug"\|"verlauf"`, `p_version int` (la version lue) | soi ; un autre profil : leitung seule | `Tag` (§2, version + 1) |
| `tagesbericht_aufbewahrung_purgen` (A+1b) | `p_stichtag date\|null` (01.01.2026 … aujourd'hui), `p_ausfuehren bool` (défaut false = à blanc, sans clé ni verrou ; true = réel, clé PROPRE `read_from["tagesbericht:aufbewahrung_loeschen"] = "an"`, fiche `docs/schalter/tagesbericht-aufbewahrung-loeschen.md` — PAS `tagesbericht:datenschutz`) | **`service_role` seul** — aucun appel client, aucun écran | `Loeschlauf` |

Internes (EXECUTE `service_role` seul, jamais du client) : `tagesbericht_datenschutz_an()`, `tagesbericht_hinweis_fassung()`
(= 1 = `HINWEIS_FASSUNG` de `konstanten.js` ; depuis A+2b, §2 quinquies : la `fassung` des Angaben, 1 sans ligne),
`tagesbericht_datenschutz_konto()`.

Refus de `tagesbericht_text_schwaerzen`, dans cet ordre :
`42501` clé / compte, ou un bureau sur le profil d'un autre (« Keine Berechtigung — nur den eigenen Tagesbericht ») ·
`22023` « Schwärzen: Feld ungültig » (feld inconnu ou null, `verlauf` AVEC thema, un texte SANS thema) ·
`22023` « Kein Eintrag an diesem Tag » (aucun jour non archivé) · `40001` « Ein anderes Gerät war schneller — bitte
neu laden » (version ≠ celle du jour ; recharger, rien écrit) · `22023` « Nichts zu schwärzen » (champ déjà vide, tâche
sans entrée, ou `verlauf` sans aucune « vorher » non nulle). Un champ schwärzé reste une entrée à champ null (pas de
DELETE) : la `TextAnzeige` d'un champ vide reste « — ».

```
Hinweis      = { aktuell:int, fassung:int|null, am:iso|null }      // fassung < aktuell (ou null) → montrer la carte
Auskunft     = { person:{ profil_id, std_von:"HH:MM:SS"|null, std_bis, farbe, geaendert_am, hinweis_fassung, hinweis_am }|null,
                 zuordnungen:[{ funktion_id, funktion:name, art:"haupt"|"vertretung", gueltig_ab, gueltig_bis, archiviert:bool }],
                 jahre:[{ jahr:int, tage:int }],                     // jours archivés compris
                 erinnerungen:[{ tag, tage:["YYYY-MM-DD"], gesendet_am:iso, kanal, archiviert:bool }] }   // JAMAIS von_profil
AuskunftJahr = { jahr:int, tage:[ Tag & { korrekturen:[Korrektur], erstellt_am:iso, archiviert:bool } ],
                 themen:[{ id, funktion_id, titel }] }               // les tâches citées par les entrées de l'année
Korrektur    = { feld:"status", vorher:<statut>|null, am }
             | { feld:"zeit", vorher:{von,bis}|null, am }
             | { feld:"erledigt"|"geplant"|"zielbezug", thema_id, am, art:"text_geaendert" }   // jamais le texte
             | { art:"geschwaerzt", feld:"erledigt"|"geplant"|"zielbezug"|"verlauf", thema_id|null, am,
                 durch:"selbst"|"leitung" }                          // un rôle, JAMAIS un uuid
             // après « verlauf » : vorher = null partout (feld et am gardés)
Loeschlauf   = { stichtag, grenze:"YYYY-01-01", ausgefuehrt:bool, vorher, faellig, geloescht, nachher }
             // chacun { tagesbericht_eintraege:int, tagesbericht_tage:int, tagesbericht_erinnerungen:int } ; nombres seuls
```

Téléchargement (Art. 20) : le JSON reçu de `tagesbericht_auskunft`, tel quel, sans ajout. Aucune de ces RPC n'écrit
dans `event_log` ni `app_state`. Purge (A+1b) : un jour de l'année J vit jusqu'au 31.12.(J+3) ; refus `22023`
« Stichtag liegt in der Zukunft », `22023` « Stichtag vor dem 01.01.2026 (vor dem Tagesbericht) », `42501` (appel réel
sans `tagesbericht:aufbewahrung_loeschen` = "an" ; `tagesbericht:datenschutz` ne l'arme pas), `P0001` (compte AVANT /
APRÈS faux : rien effacé). Verrou SHARE ROW EXCLUSIVE des trois tables au réel seul ; à blanc, aucun.

### 2 quater. Lernen (G3, `20261125230000` — concept v7 §4 G, axe T6 §2.4)

Clés : `read_from["tagesbericht:modul"] = "an"` **ET** `read_from["tagesbericht:lernen"] = "an"` (fiche
`docs/schalter/tagesbericht-lernen.md`) ; l'une absente = 42501 « Lernvorschläge sind ausgeschaltet ». Qui : la
**leitung** (`sonder.vollzugriff`, GF et Administrator) lit ; décide la leitung qui tient le **droit**
`sonder.tagesbericht_lernen_entscheiden` (`hat_recht_fuer` ; catalogue, standard master + chefin, semé à geschaeftsfuehrung
et administrator — « master hat immer alles », 27.10 ; jamais un nom de rôle dans le code, Rechte-Regel ③) ; tout compte
bureau (Teamleiter compris, même avec le droit), Mitarbeiter, inactif, anon → 42501. Un droit neuf (ci-dessus). Toutes
`SECURITY DEFINER`, `search_path ''`, EXECUTE `authenticated` et `service_role` (jamais `anon`).

| RPC | Paramètres | Qui | Rend |
|---|---|---|---|
| `tagesbericht_lernen_lesen` | — | leitung | `{ darf_entscheiden:bool, entscheide:[Entscheid] }` |
| `tagesbericht_lernen_annehmen` | `p_funktion_id text, p_schluessel text, p_titel text, p_gueltig_ab date\|null` (null = aujourd'hui ; ≤ +90 j) | leitung + droit | `{ funktion_id, schluessel, art:"angenommen", thema_id, titel, gueltig_ab, position }` |
| `tagesbericht_lernen_ablehnen` | `p_funktion_id text, p_schluessel text, p_grund text` (3–300 après trim) | leitung + droit | `{ funktion_id, schluessel, art:"abgelehnt", grund, am, rolle }` |

```
Entscheid = { funktion_id, schluessel:"[0-9a-z]{1,7}", art:"angenommen"|"abgelehnt", grund|null, thema_id|null, am:iso,
              rolle:"leitung" }                     // JAMAIS un profil, un auteur, un texte du rapport
```

Les propositions se CALCULENT au client (`lernen.js`, pur) : sources = `tagesbericht_team` puis `tagesbericht_lesen` de
chaque personne sur les 28 derniers jours ; seuil = le détecteur existant (`koordination/logic.js`, `istWiederkehrend` :
3 jours distincts sur 28) ; par fonction ; un texte à montant ou à nom n'est jamais proposé ; `schluessel` = empreinte
(`lib/erfahrung/lehren.js`) du texte normalisé ; une décision (acceptée ou refusée) ne se repropose jamais ; < 2 auteurs :
ni jours ni nombre. « Annehmen » passe par l'op `thema` EXISTANTE de `tagesbericht_stamm_schreiben` (id neuf, position +1),
puis écrit la décision — tout ou rien. Refus : 42501 (clé, compte, pas GF pour décider) · 22023 « Vorschlag ungültig »,
« Funktion unbekannt oder archiviert », « Vorschlag wurde abgelehnt — er kommt nicht wieder », « Vorschlag schon
übernommen », « Titel: 1 bis 120 Zeichen », « Titel mit Betrag — nicht als feste Aufgabe », « Gültig ab: heute bis
höchstens 90 Tage im Voraus », « Grund ist Pflicht (3 bis 300 Zeichen) ». Aucune écriture dans `event_log` ni
`app_state` (hors ce que l'op `thema` fait déjà). Écran : onglet « Vorschläge » de « Tagesberichte · Team » (§21).

### §D. Fonctions vivantes — Vertretung (D0 + D1 `20261125200000`, concept TB.2 v7 §4 D, axe T3)

Clés : `read_from["tagesbericht:modul"] = "an"` **ET** `read_from["tagesbericht:vertretung"] = "an"` (fiche
`docs/schalter/tagesbericht-vertretung.md`) ; l'une absente = `42501` « Vertretungs-Funktionen sind ausgeschaltet »
pour les 4 RPC neuves. Qui : exactement `tagesbericht_konto()` (leitung = `sonder.vollzugriff` ; buero = compte bureau
actif) ; anon, Mitarbeiter, compte inactif → 42501. Aucun droit neuf. Toutes `SECURITY DEFINER`, `search_path ''`.
**Clé AUS = Stufe A au bit près** : `tagesbericht_lesen`, `tagesbericht_stamm_lesen` reprennent leur corps d'avant ;
`tagesbericht_stamm_schreiben` ignore `rang` et `geteilt`. Seule trace passive sans clé (D0) : les `korrekturen` des
affectations, jamais rendues sans la clé. **Aucun lien avec le module Abwesenheit ni la paie (P6 = NON).**

| RPC (EXECUTE `authenticated`, `service_role` ; jamais `anon`) | Paramètres (nommés) | Qui | Rend |
|---|---|---|---|
| `tagesbericht_vertretung_lesen` | `p_von date, p_bis date` (`p_bis − p_von ≤ 62`) | **toujours soi** (aucun paramètre de profil) | `Vertretung` |
| `tagesbericht_fenster_schreiben` | `p_fenster jsonb` (`FensterEin`), `p_version int\|null` (la version lue ; null/0 = neuve) | soi ; un autre compte bureau : leitung seule | `Fenster` |
| `tagesbericht_kann_nicht` | `p_funktion_id text`, `p_datum date`, `p_zurueck bool` (facultatif, défaut false ; true = retirer) | le remplaçant **appelé** ce jour-là | `{ funktion_id, datum, kann_nicht:bool }` |
| `tagesbericht_vertretungsplan` | `p_von date, p_bis date` (`p_bis − p_von ≤ 62`) | leitung seule | `Plan` |
| `tagesbericht_lesen` (§2, remplacée) | inchangés | inchangés | `Bericht` ; sous la clé : `vertretung_aktiv` v2 = `[{ funktion_id, datum, rang }]`, `zuordnungen[].rang` |
| `tagesbericht_stamm_lesen` (§2, remplacée) | — | leitung | `Stamm` ; sous la clé : `funktionen[].geteilt`, `zuordnungen[].rang`, `zuordnungen[].korrekturen` |
| `tagesbericht_stamm_schreiben` (§2, remplacée) | `p_ops` ; sous la clé : op `zuordnung` + `rang`, op `funktion` + `geteilt` | leitung | `{ angewendet: n }` |

Internes (EXECUTE `service_role` seul, jamais du client) : `tagesbericht_vertretung_an()`, `tagesbericht_vertretung_konto()`,
`tagesbericht_abwesend_am(p_profil uuid, p_datum date) → bool`, **`tagesbericht_traeger_am(p_funktion text, p_datum date) → Traeger|null`**,
`tagesbericht_zu_vertreten(p_profil uuid, p_von date, p_bis date) → [{ funktion_id, datum, rang }]`, `tagesbericht_fenster_json(uuid)`.
**`p_funktion` est `text`** : l'id d'une fonction est un code (`tank`, `ln`…), pas un uuid (`tagesbericht_funktionen.id`, §2).

```
FensterEin = { id:uuid|null (null = neuve, id du serveur), profil_id:uuid|null (null = soi), von:"YYYY-MM-DD",
               bis:"YYYY-MM-DD"|null (null = bis auf Weiteres), archiviert?:bool }   // tout autre champ ignoré : AUCUN motif
Fenster    = { id, profil_id, von, bis|null, version:int, archiviert:bool, rueckwirkend:bool }   // jamais `quelle`
Vertretung = { von, bis,
               fenster:[Fenster],                                   // les siennes, non archivées, qui touchent [von ; bis]
               zu_vertreten:[{ funktion_id, datum, rang:int|null }],// jours où il EST le porteur par remplacement,
                                                                    // bornés à [heute − 7 ; heute + 90] ∩ [von ; bis] ; tri jour, fonction
               kann_nicht:[{ funktion_id, datum }],                 // ses « Kann nicht » actifs dans [von ; bis]
               vertreter:[{ funktion_id, profil_id, rang:int|null }] }  // qui remplace les fonctions qu'il TIENT (haupt) :
                                                                    // l'affectation, jamais qui porte tel jour ; tri fonction, rang (null en dernier), profil
Traeger    = { funktion_id, datum, traeger:uuid|null, art:"haupt"|"vertretung"|"ungedeckt", rang:int|null,
               geteilt:bool, werktag:bool, in_kraft:bool, konflikt:bool }
Plan       = { von, bis,
               funktionen:[{ id, name, position, geteilt }],        // non archivées, ou archivées le jour de Berlin ≥ von
               tage:[Traeger sans geteilt ni in_kraft],             // jour d'abord, puis fonction (position, id) ; seulement in_kraft
               fenster:[Fenster & { quelle:"selbst"|"leitung" }],   // toutes, non archivées, qui touchent la période
               raenge:[{ zuordnung_id, funktion_id, profil_id, rang:int|null, gueltig_ab, gueltig_bis }],   // vertretung non archivées
               kann_nicht:[{ funktion_id, datum, profil_id }] }
KorrekturZ = { feld:"art"|"gueltig_ab"|"gueltig_bis"|"archiviert"|"rang", vorher, am }   // D0 ; jamais un uuid ni un texte
KorrekturF = { feld:"von"|"bis"|"archiviert", vorher, am, durch:"selbst"|"leitung" }    // fenêtre (serveur seul ; pas encore rendue)
```

**`traegerAm` — la règle, exacte** (une écriture SQL `tagesbericht_traeger_am` ; jumelle pure `traegerAm.js` de D2,
mêmes cas ; dans cet ordre, la première qui s'applique gagne) :
1. `p_funktion` ou `p_datum` null, ou fonction inconnue → **`null`** (la jumelle aussi, depuis l'intégration D, dès que
   `welt.funktionen` est donnée ; ses listes — `traegerZeitraum` — portent alors `inKraft:false`).
2. **Fonction archivée** : en vigueur jusqu'au jour de Berlin de `archiviert_am` **inclus** ; après → `in_kraft:false`,
   `art:"ungedeckt"`, `traeger:null`, `konflikt:false`.
3. Les **titulaires en vigueur** ce jour = affectations `haupt` non archivées avec `gueltig_ab ≤ jour ≤ gueltig_bis|∞`,
   une personne une fois, ordonnées par **leur début le plus ancien, puis `profil_id`** (ordre des uuid en minuscules).
4. **Konflikt** : fonction NON `geteilt` et **plus d'un titulaire ACTIF** (compte `aktiv`) → `art:"ungedeckt"`,
   `traeger:null`, `konflikt:true` (même un week-end). Sous la clé, l'écriture le refuse ; seule une donnée d'avant le porte.
5. **Week-end ou férié RP** (`werktag:false` ; lundi–vendredi hors `tagesbericht_feiertage_rp` = `feiertageRP` de
   `logic.js`) : **personne n'est appelé** — `traeger` = le premier titulaire du 3 (présent ou non), `art:"haupt"` ;
   sans titulaire → `"ungedeckt"` (à ne pas signaler : `werktag:false`).
6. Le **premier titulaire présent** (ordre du 3) → `art:"haupt"`, `rang:null`. **Fonction partagée** (`geteilt`) :
   « zu vertreten » seulement si TOUS ses titulaires sont absents.
7. Sinon les **remplaçants** = affectations `vertretung` en vigueur dont la personne n'est pas titulaire en vigueur ;
   par personne, sa ligne de plus petit rang (null en dernier) puis de début le plus ancien ; ordre : **rang croissant,
   les sans-rang APRÈS tous les rangés, puis début le plus ancien, puis `profil_id`** ; le premier **présent** et sans
   « Kann nicht » actif ce jour pour cette fonction → `art:"vertretung"`, `rang` = son rang (null possible).
8. Sinon → **`"ungedeckt"`** (`traeger:null`). Un seul porteur par jour, ou aucun.
- **Absent** (`tagesbericht_abwesend_am`) = compte inexistant ou **inactif** (état présent du compte, sans date) **OU**
  une fenêtre non archivée couvre le jour (`von ≤ jour ≤ bis|∞`) **OU** son jour non archivé porte `urlaub`/`krank`/`frei`.
  **Jamais** le module Abwesenheit, aucune table de paie. Une fenêtre ne remplit pas le statut du jour et ne touche pas au Soll.
- Aucune clé lue : la règle porte sur les données ; chaque appelant (C, B, G) garde sa porte. **Ne jamais rendre un
  `Traeger` tel quel à un compte bureau** : `traeger` + `art` d'un autre jour diraient qui est absent.

**Sous la clé, le référentiel** (`tagesbericht_stamm_schreiben`) :
- op `zuordnung` + `rang` : entier JSON **1…20**, seulement pour `rolle:"vertretung"` ; **absent = gardé** (null pour une
  neuve : aucun rang deviné) ; **`null` explicite = sans rang** ; une `haupt` n'a jamais de rang.
- op `funktion` + `geteilt` : Ja/Nein ; absent = gardé.
- Jugé **sur l'état FINAL du lot** (un lot qui ouvre avant de clore passe, `funktionUebergeben` aussi), pour chaque op
  (= `zuordnungPruefen` / `geteiltPruefen` de D2) : même rang, autre personne, périodes qui se recouvrent, quand l'op élargit
  ou change le rang ; un `haupt` neuf ou élargi (début plus tôt, fin plus tard ou ouverte, autre rolle, désarchivé) à côté
  d'un autre `haupt` actif d'une autre personne sans `geteilt` ; `geteilt:false` explicite sur deux `haupt` actifs qui se
  recouvrent. Clore ou archiver ne tombe jamais. Une affectation existante ne change jamais de personne ni de fonction (T-7).

**Refus, dans l'ordre** (messages en allemand, à montrer tels quels) :
- `tagesbericht_vertretung_lesen` / `tagesbericht_vertretungsplan` : `42501` clé / compte · `42501` « Keine Berechtigung »
  (plan, non leitung) · `22023` « Zeitraum ungültig (höchstens 62 Tage) » (null, `bis < von`, plus de 62).
- `tagesbericht_fenster_schreiben` : `42501` clé / compte · `22023` « Eingabe ungültig — keine Abwesenheit » (pas un objet,
  id / profil_id / archiviert mal formés, archiver une fenêtre qui n'existe pas) · `42501` « Keine Berechtigung — nur die
  eigene Abwesenheit » (un bureau pour un autre, ou l'id de la fenêtre d'un autre) · `22023` « Eingabe ungültig — eine
  Abwesenheit wechselt nie die Person » (leitung) · `22023` « Abwesenheit ist archiviert » (modifier une archivée ;
  l'archiver à nouveau = rejeu) · `22023` « Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres) » (von absent ou
  mal formé, avant 2026, plus de 400 jours devant heute) · `22023` « Abwesenheit: bis liegt vor von » · `22023`
  « Abwesenheit: höchstens 400 Tage » (`bis − von + 1 > 400`) · `22023` « Abwesenheit überschneidet sich mit einer anderen —
  bitte die bestehende ändern » · `22023` « Person unbekannt oder kein aktives Büro-Konto » (non bureau ; inactif pour une
  neuve) · **rejeu identique** (mêmes von/bis, quelle que soit la version) = la fenêtre telle quelle · **`PT409`** (jamais
  le code de sérialisation : règle de la maison, PostgREST 14 le rejoue sans fin, cf. `20261021225500`) « Ein anderes Gerät war schneller —
  bitte neu laden » (version ≠ celle lue ; neuve avec version ≠ 0). Le client traduit `PT409` en son `KONFLIKT_CODE` (recharger). Rétroactif (le premier jour qui
  change à plus de 7 jours derrière heute) : **permis**, marqué `rueckwirkend:true` (D3 demande la confirmation à l'écran).
  Archiver = `{ id, archiviert:true }` (von/bis ignorés), version + 1. Rien n'est jamais effacé.
- `tagesbericht_kann_nicht` : `42501` clé / compte · `22023` « Datum ungültig — heute oder später (höchstens 90 Tage im
  Voraus) » · `22023` « Funktion unbekannt » (inconnue ou archivée) · **rejeu** (déjà dit) = `{ kann_nicht:true }` ·
  `42501` « Keine Berechtigung — du vertrittst diese Funktion an diesem Tag nicht » (pas le porteur `vertretung` de ce jour ;
  pour `p_zurueck:true` : pas remplaçant en vigueur). Retirer sans absage = sans effet, `{ kann_nicht:false }`.
- `tagesbericht_stamm_schreiben` (sous la clé) : `22023` « Änderung Nr. n ungültig — Rang: ganze Zahl von 1 bis 20 » ·
  « … — Rang: nur für eine Vertretung » · « … — Rang schon vergeben » · « … — Zwei Hauptverantwortliche gleichzeitig nur bei
  geteilter Funktion » · « … — Die Funktion hat zwei Hauptverantwortliche gleichzeitig — erst eine Zuordnung beenden ».

**Non-fuite (contrat testable, banc ⑪)** : un compte bureau reçoit de D seulement ses propres fenêtres (sans `quelle`), ses
jours `{ funktion_id, datum, rang }`, ses « Kann nicht », et pour ses fonctions de titulaire l'affectation de ses
remplaçants. **Jamais** : un statut d'autrui, la fenêtre / la `quelle` / la date de pose d'une fenêtre d'autrui, l'id du
titulaire, un `Traeger`. Aucune colonne ni clé de motif ou de catégorie n'existe. Libellé d'écran unique : « Funktion zu
vertreten ». Risque résiduel accepté : l'inférence par le moment (T3 §1.2-1).

**Ce que D3 / D4 / D5 doivent savoir** : le client choisit les jours « zu vertreten » par `vertretung_aktiv` (lesen) ou
`zu_vertreten` (vertretung_lesen) — les deux sont la même liste ; les remplaçants non appelés gardent le droit d'écrire
(serveur inchangé, `tagesbericht_themen_am`) : bloc replié « nicht dran » ; la fenêtre ne change ni le Soll ni le statut du
titulaire (« abwesend laut Vertretungsplan — Status wählen » à l'écran) ; les `korrekturen` des fenêtres ne sortent encore
d'aucune RPC (à ajouter à l'Auskunft, Art. 15, avec D4) ; aucune notification n'est envoyée par D1.

**Le client de D (intégration D1 + D2 + D3)** : UN adaptateur, celui de D2 — `vertretungRepository` (repository.js, les
quatre noms en littéral dans `vertretungRpc`) et ses hooks (`useVertretung`, `useVertretungsplan`, `useFensterSchreiben`,
`useKannNicht`, `vertretungNeuLaden` ; `an` faux = aucune requête). `vertretungQuelle.js` ne garde que des projections
pures (`meineZeitraum`, `meineProjizieren`, `planProjizieren` indexé par jour, `kontenNamen`). « Meine Vertretung » lit
`meineZeitraum(datum, heute)`, bornée des deux côtés à [heute − 7 ; heute + 90] et à 62 jours. Aucun nom de personne ne
sort du serveur pour D : les remplaçants sont nommés par la liste des comptes de la maison. Fenêtre rétroactive : l'écran
la fait confirmer (`fensterRueckwirkend`, la règle de D1) avant l'envoi. PT409 → KONFLIKT_CODE → « Neu laden ». Un
message vaut pour son jour. « Doch vertreten » = `kannNicht({ zurueck: true })` (archive). La démo suit la carte comme
le serveur (`demoSpeicherErstellen({ vertretung })`, défaut : la carte).

### 2 septies. Wochenvorrat (C1-a `20261125210000` — concept v7 §4 « C », axe T2 ; M3, fenêtre M3-1)

Clés : `read_from["tagesbericht:modul"] = "an"` **ET** `read_from["tagesbericht:vorrat"] = "an"` (fiche
`docs/schalter/tagesbericht-vorrat.md`). **Dépend de D1** (`20261125200000`) : `public.tagesbericht_traeger_am(p_funktion text,
p_datum date) → jsonb` (§D) ; la migration refuse de se poser sans elle (garde `to_regprocedure`). Pour chaque jour d de la KW et
chaque fonction f d'une affectation non archivée du lecteur, (f, d) est rendu quand `traeger = soi` et `in_kraft` ; `art`, `rang`
viennent du Traeger ; clé `tagesbericht:vertretung` AUS (ou absente) : seulement `art = "haupt"` (R6, le remplacement ne
se voit pas avant sa clé). La table signal → fonction → tâche **validée** (bus ayfw) est une constante, `tagesbericht_vorrat_standard()`
= `VORRAT_STANDARD` de `vorrat.js` (27 lignes) : appliquée pour un typ que la GF n'a pas posé ; une ligne de la GF l'emporte, même
éteinte. Aucun droit neuf, aucun `40001`. Toutes `SECURITY DEFINER` (sauf les constantes), `search_path ''`.

| RPC / op | Paramètres | Qui | Rend |
|---|---|---|---|
| `tagesbericht_vorrat_lesen` (EXECUTE `authenticated`, `service_role`) | — (la KW de Berlin en cours) | soi (`tagesbericht_konto()`) | `Vorrat` |
| op `signal` de `tagesbericht_stamm_schreiben` | `{ art:"signal", typ, funktion_id, thema_id?, aktiv? }` | leitung (`sonder.vollzugriff`) | `{ angewendet }` |

```
Vorrat = { von:"YYYY-MM-DD" (lundi), bis (dimanche), heute,
           traeger:[{ funktion_id, datum, art:"haupt"|"vertretung", rang:int|null }],   // traeger_am(f, d).traeger = soi, in_kraft
           signale:[{ typ, funktion_id, thema_id|null, standard:bool }] }   // GF actives, puis table validée ; fonction portée, non
                                                                            // archivée ; jamais un code de paie
```
Refus : `42501` clé / compte (« Wochenvorrat ist ausgeschaltet ») ; op `signal`, clé AUS : `22023` « Änderung Nr. n ungültig —
Signale kommen erst mit Stufe C » (le refus d'hier, mot pour mot) ; clé AN : `22023` typ hors `^[a-z0-9_]{2,60}$`, **code de paie**
(« Signal der Lohnabrechnung (Lohn, Urlaub, Abwesenheit, AU, Vorschuss, Zeiterfassung): nie im Wochenvorrat » ; liste fermée
`tagesbericht_vorrat_lohn_regeln()` + fragments `tagesbericht_vorrat_lohn_wortteile()`, jumelles de `VORRAT_LOHN_REGELN` /
`VORRAT_LOHN_WORTTEILE` de `vorrat.js`), fonction inconnue ou archivée, tâche d'une autre fonction ou archivée. Jamais de DELETE :
`aktiv:false`. Client : `vorrat.js` (`wochenvorrat`, pur), `components/WochenVorrat.jsx` (onglet KW), `TagEditor` prop `geplantZusatz` ;
coque : `docs/tagesbericht/C-APP-PATCH.md` (une ligne remplacée : `vorratWelt`, `drole`, `planMontag`).

### 2 quater bis. B · Dialog (`20261125220000_tagesbericht_dialog.sql`, clé `tagesbericht:dialog`)

Clé PROPRE, lue EN PLUS de `tagesbericht:modul` (`tagesbericht_dialog_konto()` = `tagesbericht_konto()` puis la clé ; l'une absente : 42501). La GF = `sonder.vollzugriff` **sans** Administrator (`rollen_von`) : elle seule écrit une Rückmeldung, clôt un point, reçoit « Braucht GF ». L'Administrator lit (`rolle: "admin"`, `darf_schreiben: false`), n'écrit rien, ne marque rien lu. Aucun droit neuf. Jamais `state:dispomsgs`, jamais `app_state` ni `event_log`.

| RPC (authenticated) | Qui | Rend |
|---|---|---|
| `tagesbericht_dialog_lesen(p_profil uuid, p_von date, p_bis date)` (≤ 62 j) | soi ; leitung pour un autre | Dialog (ci-dessous) |
| `tagesbericht_rueckmeldung_schreiben(p_profil, p_datum, p_thema, p_text, p_zitat_feld, p_art, p_client_id, p_erledigt)` | GF dans le rapport d'un autre (`rueckmeldung`, jour ≤ heute ; `p_erledigt` clôt le point du fil) ; soi (`antwort` \| `stellungnahme`, jour ≤ heute + 14) | Nachricht |
| `tagesbericht_rueckmeldung_korrigieren(p_id, p_text)` | l'auteur, 15 minutes | Nachricht |
| `tagesbericht_rueckmeldung_zuruecknehmen(p_id)` | l'auteur | Nachricht (`text: null`, `zurueckgezogen: true`) |
| `tagesbericht_faden_gelesen(p_profil, p_datum)` | soi ; la GF ; l'Admin : `{ gemerkt: false }`, rien écrit | `{ gemerkt }` |
| `tagesbericht_gf_punkt_setzen(p_datum, p_thema, p_dringend, p_text, p_client_id)` | soi (−30 … +14 j ; ≤ 1 ouvert par fil, ≤ 10 par personne ; texte ≤ 280 = premier message `anliegen`) | `{ id, datum, thema_id, dringend, status }` |
| `tagesbericht_gf_punkt_zurueckziehen(p_id)` | soi, point ouvert | `{ id, status }` |
| `tagesbericht_gf_punkt_erledigen(p_id, p_ohne_antwort)` | la GF | `{ id, status }` |
| `tagesbericht_gf_punkte_offen()` | leitung (GF et Admin) | `{ heute, darf_schliessen, punkte:[{ id, profil_id, name, datum, thema_id, titel, dringend, gesetzt_am, anliegen }] }` (Dringend d'abord) |
| `tagesbericht_weitergabe_anbieten(p_thema, p_datum, p_an, p_notiz, p_client_id)` | soi : une tâche de SES fonctions (pas une reçue), heute … +14, à un compte bureau actif qui ne l'a pas | `{ id, status }` |
| `tagesbericht_weitergabe_entscheiden(p_id, p_ja)` | le collègue, jusqu'au jour même | `{ id, status }` |
| `tagesbericht_weitergabe_zurueckziehen(p_id)` | le donneur, offre ouverte | `{ id, status }` |

Rejeu : un `p_client_id` (8–80 `[A-Za-z0-9_:.-]`) déjà écrit par le même auteur rend la ligne telle quelle. Le préfixe `punkt:` est réservé au serveur (22023). La GF n'écrit une Rückmeldung que dans le rapport d'un compte bureau actif (22023 sinon). Les cloches réglées par le temps (offre « verfallen », « Braucht GF » d'un jour passé) sont retirées quand le lecteur marque un fil lu ou que la GF ouvre la liste (remarques k97p 3, 5, 6). Erreurs : 42501 (droit, clé), 22023 (message allemand à montrer).

```
Dialog = { profil_id, rolle: "selbst"|"leitung"|"admin", darf_schreiben, heute,
  nachrichten: [{ id, datum, thema_id|null, art: "rueckmeldung"|"antwort"|"stellungnahme"|"anliegen", von_name, eigen,
                  text|null, zitat_feld|null, erstellt_am, korrigiert, zurueckgezogen, geschwaerzt, korrigierbar_bis, version }],   // version = 1 + nombre de korrekturen (décision TB.2 : le Schwärzen A+3 depuis le fil)
                    // A+3 : retiré ou schwärzé → text null ; en base, la marque seule
  gelesen: { "YYYY-MM-DD": ts }, gegenseite_gelesen: { "YYYY-MM-DD": ts },
  punkte: [{ id, datum, thema_id|null, dringend, gesetzt_am, status: "offen"|"erledigt"|"zurueckgezogen", erledigt_am, ohne_antwort }],
  weitergaben: { gegeben:  [{ id, thema_id, titel, datum, an, an_name, notiz, status, verfallen }],
                 erhalten: [{ id, thema_id, titel, position, funktion_id, funktion_name, datum, von_name, notiz, status, verfallen }] } }
```
`erhalten` ne porte JAMAIS le texte ni le statut du donneur ; aucune réponse du dialogue ne porte un statut de jour. `tagesbericht_themen_am` gagne, sous la clé, la branche `art = 'weitergabe'` (Weitergabe acceptée ce jour-là) : le collègue écrit la tâche dans SON rapport par `tagesbericht_tag_schreiben` ; le client la montre par `weitergabeBloecke` (logic.js, section B), bloc `tb-funktion--weitergabe`.

Cloches (RPC existante `notification_upsert`, posées par le serveur ; `quelle_id` stable ; non lue = mise à jour sans push ; absent du jour = sans push ; jamais pour soi, jamais à l'Admin ni au Teamleiter ; retirées quand le fait est réglé ; titre et texte sans contenu du rapport ni statut) : `tb:rm:<profil>:<jour>:konto:<profil>` (`tagesbericht_rueckmeldung`, wichtig), `tb:aw:<profil>:<jour>:konto:<gf>` (`tagesbericht_antwort`, info), `tb:gf:<aujourd'hui>:konto:<gf>` (`tagesbericht_braucht_gf`, wichtig, la 1re du jour sonne), `tb:gfd:<punkt>:konto:<gf>` (`tagesbericht_braucht_gf`, kritisch), `tb:wg:<id>:konto:<an>` (`tagesbericht_weitergabe`, wichtig), `tb:wgd:<id>:konto:<von>` (`tagesbericht_weitergabe_entschieden`, info, silencieuse). Les actions de ces types dans la cloche : `docs/tagesbericht/B4-APP-PATCH.md`.

Client : `schalter.js` `tagesberichtDialogAn()` ; `dialogRepository.js` `dialogRepository` (fichier à part : la liste des RPC de repository.js est close au banc) ; `hooks.js` `useDialog`, `usePunkteOffen`, `useDialogAktion` ; `logic.js` section B ; `demo.js` section B. Écrans : `DialogTagRahmen` (MeinTagesbericht, onglet Tag, À LA PLACE de TagEditor sous la clé), `DialogFaden`, `DialogGesten` (`BrauchtGf`, `Weitergeben`), `OffenePunkte` (TagesberichteTeam, au-dessus du cockpit). AUS : aucun de ces écrans ne se monte.

### 2 quinquies. E · Ziele (E1–E3 `20261125240000` — concept v7 §4 « E », axe T4)

Clés : `read_from["tagesbericht:modul"] = "an"` **ET** `read_from["tagesbericht:ziele"] = "an"` (fiche
`docs/schalter/tagesbericht-ziele.md`) ; l'une absente = 42501 « Ziele sind ausgeschaltet » ; client : `tagesberichtZieleAn()`
(`schalter.js`, section E). Qui : `tagesbericht_konto()` puis la clé. Aucun droit neuf. Toutes `SECURITY DEFINER`, `search_path ''`.
`tagesbericht_tag_schreiben`, `tagesbericht_lesen`, `tagesbericht_team`, `tagesbericht_tag_json` : **inchangées** (aucune
colonne neuve dans `Tag`).

| RPC (EXECUTE `authenticated`, `service_role` ; jamais `anon`) | Paramètres | Qui | Rend |
|---|---|---|---|
| `tagesbericht_ziele_lesen` | `p_von date`, `p_bis date` (≤ 400 j) | leitung : tout ; bureau : Funktionsziele de ses fonctions (haupt/vertretung, + celles de ses tâches reçues par Weitergabe acceptée sous `tagesbericht:dialog`) + SES Entwicklungsziele | `ZieleLesen` |
| `tagesbericht_ziele_schreiben` | `p_ops jsonb` (1 … 50, tout ou rien ; **liste blanche des clés** par op, sinon 22023) | `ziel`/`schritt`/`abschluss`/`janein` : leitung (schritt d'un Entwicklungsziel : aussi la personne) ; `stand` : la personne SEULE | `{ angewendet, ziele:[Ziel] }` |
| `tagesbericht_messpunkt_schreiben` | `p_ziel_id uuid`, `p_datum date` (≤ heute, dans la période), `p_wert int\|null` (null → 22023 « Nicht gemessen — kein Messpunkt »), `p_notiz text\|null` | leitung, ou titulaire (haupt) de la fonction ce jour-là | `[{ datum, wert, notiz }]` |
| `tagesbericht_zielbezug_schreiben` | `p_datum date`, `p_bezuege jsonb` `[{ thema_id, ziel_id\|null, hindernis_art\|null }]` | soi (son jour) | `{ datum, bezuege:[{ thema_id, ziel_id, hindernis_art }] }` — **la version du jour ne change pas** |
| `tagesbericht_ziele_jauge` | `p_von date`, `p_bis date` (**un trimestre civil entier**, sinon 22023 — R2) | leitung | `Jauge` (R2 : une ligne klein par fonction klein ; `team.*` compté **sans** la part cachée quand elle vient d'une seule personne, Art omise si ce compte vaut 0 — jamais `null` ; un Hindernis ne compte qu'avec son texte) |
| `tagesbericht_hindernis_auszuege` | `p_funktion text`, `p_art text`, `p_von date`, `p_bis date` (un trimestre entier, R2) | leitung | `{ klein:bool, auszuege:[{ datum, thema_id, thema, text }] }` (jamais l'auteur ; klein → []) |

Ops : `{ art:"ziel", id, typ:"funktion"|"person", funktion_id|profil_id, titel, beschreibung, von, bis, messart:"messpunkt"|"meilensteine"|"janein",
richtung:"hoechstens"|"mindestens", startwert, zielwert, einheit, folgt_auf, version, archiviert }` (Funktionsziel : un trimestre civil
exactement ; Entwicklungsziel : jamais `messpunkt`) · `{ art:"schritt", id, ziel_id, titel, position, erledigt, archiviert }` ·
`{ art:"stand", ziel_id, stand:"offen"|"in_arbeit"|"erledigt"|"zurueckgestellt", notiz, version }` ·
`{ art:"abschluss", ziel_id, ergebnis:"erreicht"|"teilweise"|"nicht_erreicht", warum (obligatoire si ≠ erreicht), version }` (Funktionsziel
seulement) · `{ art:"janein", ziel_id, erfuellt:bool, version }`. Version périmée → PT409 (R0 ; le client le lit comme KONFLIKT_CODE).

Refus de `tagesbericht_zielbezug_schreiben` (22023) : « Bitte zuerst den Tag speichern » · « Bitte zuerst einen Text zu dieser Aufgabe
speichern » · « Dieses Ziel gilt an diesem Tag nicht » (clos, archivé, hors période) · « Dieses Ziel passt nicht zu dieser Aufgabe »
(autre fonction, Entwicklungsziel d'un autre) · « Hindernis kurz beschreiben (…) » (champ zielbezug vide) · Art hors liste · clé hors liste.
R2 : quand « Zielbezug & Hindernisse » est vidé (`tag_schreiben`) ou schwärzé, un trigger de 20261125240000 remet `hindernis_art` à null.

```
Ziel       = { id, art:"funktion"|"person", funktion_id|null, profil_id|null (person seulement), titel, beschreibung, von, bis, messart,
               richtung, startwert, zielwert, einheit, erfuellt_am, status:"aktiv"|"abgeschlossen", ergebnis, warum,
               stand, stand_notiz, folgt_auf, version, faellig:bool,
               schritte:[{ id, titel, position, erledigt_am }], messpunkte:[{ datum, wert, notiz }] }   // jamais d'auteur
ZieleLesen = { heute, hindernis_arten:["rueckmeldung","information","technik","kapazitaet","extern","sonstiges"],
               ziele:[Ziel], bezuege:[{ datum, thema_id, ziel_id, hindernis_art }] }                    // SES Bezüge seulement
Jauge      = { von, bis,
               ziele:[{ ziel_id, funktion_id, klein:bool, n_bezuege:int|null, letzte_hindernisse:[art] }],
               tafel:[{ funktion_id, art|null, klein:bool, n_tage:int|null, wiederkehrend:bool|null }],
               team:{ n_bezuege:int, hindernis_tage:{ [art]:int } } }    // JAMAIS profil_id ni nombre d'auteurs
Korrektur += { feld:"ziel_bezug"|"hindernis", thema_id, am, art:"bezug_geaendert" }               // jamais l'ancienne valeur
```

Seuil : moins de 2 auteurs distincts (jours non archivés, entrée avec texte) sur une fonction dans la période → `klein` : comptes à
null, une seule ligne `art:null` dans la Tafel, versés au `team`. « wiederkehrend » = même Art, même fonction, ≥ 3 jours ouvrés
distincts dans une fenêtre de 10 jours ouvrés (`ziele.js` `wiederkehrend`, même règle). Les Entwicklungsziele n'entrent dans
aucun compte. Client : `zieleRepository` (`repository.js`, section E), hooks `useZiele`, `useZieleJauge`, `useZieleSchreiben`.
**Correctif E (seuil PAR CASE, verdict be-2b08 n° 1)** : une case fonction × Art de la Hindernis-Tafel n'est rendue que si au moins 2 personnes y ont écrit ; sinon elle est tue comme une case vide (aucune ligne), ses jours vont à la part cachée du total d'équipe, et `tagesbericht_hindernis_auszuege` rend `{ klein:true, auszuege:[] }`. Même règle dans la démo.
**Correctif E bis (verdict k97p cl36)** :
- **R1 (« zuletzt »)** : `ziele[].letzte_hindernisse` d'un Funktionsziel ne cite qu'une Art dont la case fonction × Art est **visible** (≥ 2 auteurs) ; une case tue se tait aussi sur la Zielkarte (jointure sur la case, `not klein`). Même filtre `zelleKlein` dans la démo.
- **R2 (règle, décision TB.2)** : quand la part cachée qui entre dans un total d'équipe (`team.n_bezuege`, `team.hindernis_tage[art]`) vient d'**une seule personne**, le total est compté **sans cette part** ; l'Art est **omise** si ce compte vaut 0. **Aucune clé `null`** : la réponse est celle d'un monde sans cette personne (une clé `null` disait « exactement une personne cachée a signalé cette Art »). 0 ou ≥ 2 personnes cachées : la part cachée entre au total (k = 2 : total − cases visibles = la part commune d'au moins deux personnes). Bancs : `ziele-pglite` ⑦, ⑧, ⑧ bis, ⑧ ter (B1, B2, B3), `ziele-ansichten` (démo).
- **R3 (risque résiduel ACCEPTÉ)** : deux lectures dans le temps. La fenêtre est le trimestre civil en cours ; une case tue (ou une fonction klein) qui reçoit un 2e auteur devient visible avec tous ses jours et tous ses extraits, et la différence avec la lecture précédente peut donner la part de la personne seule d'avant. Même saut sans qu'aucune case ne devienne visible : quand la part cachée d'une Art passe d'une à deux personnes (deux cases tues ou fonctions klein différentes), le total d'équipe inclut d'un coup toute la part de la première (variante Ra, k97p M3 12:44Z ; code et md5 inchangés). Même limite que le seuil par fonction depuis E1 ; elle ne se fermerait que par des trimestres clos ou un délai d'apparition, non retenus ici.
Écrans (sous la clé) : `ZielBezugWahl` (dans la `ThemaKarte`, prop `zusatz`), `MeineZiele` (Mein Tagesbericht), onglet « Ziele »
`ZieleTeam` (Tagesberichte Team) ; la colonne « Zielbezüge » par personne du `StatusSpiegel` disparaît. Clé AUS : rien de cela.

### 2 sexies. A+3 · DSGVO des étapes (`20261125310000_tagesbericht_dsgvo_etapes.sql`, aucune clé neuve)

Clés : `tagesbericht:datenschutz` (et `tagesbericht:modul`) **et** la clé de l'étape : `tagesbericht:dialog` (B),
`tagesbericht:ziele` (E), `tagesbericht:vertretung` (D). Clé d'étape AUS : sa section n'existe pas dans l'Auskunft ; le
Schwärzen de ses textes → 42501. Toutes les clés d'étape AUS : `tagesbericht_auskunft` rend ce que rendait `20261125100000`,
au bit près (banc).

`tagesbericht_auskunft(p_jahr)` — **redéfinie** (toujours soi, aucun paramètre de profil) ; en plus :

```
sommaire + dialog: { nachrichten:[{ id, datum, thema_id, titel, art, eigener_bericht, von_rolle:"selbst"|"leitung", text|null,
                                    zitat_feld, erstellt_am, korrekturen, zurueckgezogen, geschwaerzt, version, schwaerzbar }],
                     punkte:[{ id, datum, thema_id, titel, dringend, gesetzt_am, status, erledigt_am, ohne_antwort }],
                     weitergaben:{ gegeben:[{ id, datum, thema_id, titel, notiz|null, status, erstellt_am, entschieden_am,
                                               korrekturen, geschwaerzt, version, schwaerzbar }],
                                   erhalten:[{ id, datum, thema_id, titel, notiz|null, status, erstellt_am, entschieden_am, geschwaerzt }] },
                     gelesen:[{ datum, gelesen_am, eigener_bericht }] }
sommaire + ziele:  { entwicklungsziele:[{ id, titel, beschreibung, von, bis, messart, status, stand, stand_notiz, erstellt_am,
                                          geaendert_am, archiviert, korrekturen, version, schwaerzbar,
                                          schritte:[{ id, titel, position, erledigt_am, archiviert, schwaerzbar }] }],
                     messpunkt_notizen:[{ id, ziel_id, ziel_titel, datum, wert, notiz|null, erfasst_am, geschwaerzt, version, schwaerzbar }] }
sommaire + vertretung: { fenster:[{ id, von, bis, quelle, rueckwirkend, version, erstellt_am, geaendert_am, archiviert, korrekturen }],
                         absagen:[{ funktion_id, funktion, datum, erstellt_am, archiviert }],
                         zuordnungen:[{ funktion_id, art, gueltig_ab, rang, korrekturen }] }
année + zielbezuege: [{ datum, thema_id, ziel_id, ziel_titel, hindernis_art }]
```

Jamais l'uuid d'un auteur ni d'un autre rapport (`von`, `an`, `erledigt_von`, `gesetzt_von`, `geaendert_von`, `erfasst_von`) ;
un texte retiré ou schwärzé : `null`. Dans un objectif, un champ schwärzé garde la marque « — geschwärzt — ».

`tagesbericht_stufen_schwaerzen(p_objekt text, p_id uuid, p_feld text, p_version int)` (authenticated, service_role) →
`{ objekt, id, feld, geschwaerzt:true, durch:"selbst"|"leitung", version }`.

| objekt | feld | qui |
|---|---|---|
| `rueckmeldung` | `text` | l'auteur ; la leitung pour tout |
| `weitergabe` | `notiz` | le donneur ; la leitung |
| `ziel` | `titel`, `beschreibung`, `warum` | la leitung |
| `ziel` | `stand_notiz` | la personne de SON Entwicklungsziel ; la leitung |
| `schritt` | `titel` | la personne de SON Entwicklungsziel ; la leitung |
| `messpunkt` | `notiz` | qui l'a saisi ; la leitung |

Le texte devient « — geschwärzt — » en base (la ligne reste) ; korrektur `{ art:"geschwaerzt", feld, am, durch }` (schritt : sur
l'objectif, avec `schritt_id`). `version` exigée = celle de l'Auskunft : ziel et schritt = `tagesbericht_ziele.version` ; les
autres = 1 + le nombre de korrekturen. Refus : 42501 (droit, clé), 22023 (objet ou champ inconnu, rien à schwärzen, retiré),
**PT409** (version dépassée ; jamais 40001). D n'a aucun texte libre. Client : `dsgvoStufenRepository.stufenSchwaerzen`
(`repository.js`, section A+3), hook `useStufenSchwaerzen` ; écran `MeineDatenStufen` (dans `MeineDaten`, seulement quand une
section d'étape est rendue). B · zurücknehmen : la marque « — zurückgenommen — » de `20261125220000` (rien en clair).

`tagesbericht_aufbewahrung_purgen` — **redéfinie**, même échéance, même clé de réel, à blanc par défaut ; LISTE FERMÉE :
`tagesbericht_eintraege`, `_tage`, `_erinnerungen`, `_rueckmeldungen`, `_faden_gelesen`, `_gf_punkte`, `_weitergaben`,
`_ziel_messpunkte`, `_ziel_schritte`, `_ziele` (bis < grenze, gardé tant qu'un objectif ou une entrée gardés le citent),
`_absagen`, `_fenster` (bis < grenze ; jamais « bis auf Weiteres »). `vorher` / `faellig` / `geloescht` / `nachher` portent ces
12 clés.

### 2 octies. Auftrag (G1 `20261125260000` — concept TB.2 v7 §4 G, clé `tagesbericht:auftrag`)

Clés `tagesbericht:modul` ET `tagesbericht:auftrag` ; l'une absente → 42501 « Aufträge sind ausgeschaltet ». Le commandement EST un
todo existant de `state:koordination.todos` (id = id de l'Auftrag `tba-…`, champs existants seulement, `refTabelle`
« tagesbericht_auftraege ») ; le serveur du module garde l'adresse (fonction), la Frist et le journal de réception.
Client : `auftrag.js` (règles pures), `auftragDienst.js` (geste en deux temps), `traegerAm.js` (celui de D2 : le STUB D de G1 remplacé à l'intégration TB.2), écrans
`AuftraegeBlock.jsx` (jour de la personne) et `AuftraegeLeitung.jsx` (onglet « Aufträge » de la leitung).

| RPC | Qui | Rend |
|---|---|---|
| `tagesbericht_auftrag_abteilung_setzen(p_funktion text, p_rolle text)` | leitung | `{ funktion_id, rolle }` |
| `tagesbericht_auftrag_anlegen(p_id text, p_funktion text, p_frist timestamptz)` | leitung, porte `e18_01` scharf | Auftrag |
| `tagesbericht_auftraege_lesen(p_datum date)` | leitung : tout ; bureau : ses fonctions (règle ci-dessous) | `{ datum, quittung_stunden, auftraege, abteilungen? }` |
| `tagesbericht_auftrag_uebernehmen(p_id text)` | qui voit l'Auftrag aujourd'hui | Auftrag (PT409 « Schon übernommen » → client KONFLIKT_CODE) |
| `tagesbericht_auftrag_auskunft()` | soi | `{ quittungen: [{ auftrag_id, funktion_id, art, grund, datum, am }] }` |

Auftrag = `{ id, funktion_id, funktion, rolle, frist, erstellt_am, als: null|"haupt"|"vertretung", ohne_quittung,
empfang: null | leitung { art, grund, datum, am, profil_id } | bureau { art, datum, am, von_mir } }`.
Visibilité d'un bureau (jour `p_datum`, fenêtre : envoyé dans les 60 jours) : titulaire en vigueur toujours ; remplaçant si
D1 (`tagesbericht_traeger_am`, 20261125200000) le désigne porteur du jour (titulaires absents, rang, « Kann nicht », jours
ouvrés RP), ou 4 h d'horloge (`QUITTUNG_STUNDEN`) sans quittance, ou s'il l'a quittancé. Sans D1, 20261125260000 refuse
de se poser (P0001).
Auskunft (Art. 15 / 20) : 20261125340000 (numéro PROPOSÉ, après D4 20261125320000) ajoute au sommaire de
`tagesbericht_auskunft()` la section `auftrag_quittungen: [{ auftrag_id, funktion_id, funktion, rolle, art, datum, am,
frist }]` — seulement s'il y en a (sinon le JSON de D4 au bit près) ; jamais le `grund`.

### 2 nonies. Vorschlag (F2 `20261125280000` — concept v7 §4 F2+ ; F2b SUPPRIMÉ, décision du propriétaire P2 NON)

Clés : `read_from["tagesbericht:modul"] = "an"` **ET** `read_from["tagesbericht:vorschlag"] = "an"` (fiche
`docs/schalter/tagesbericht-vorschlag.md`) ; l'une absente = 42501 « Der Vorschlag ist ausgeschaltet ». Qui :
`tagesbericht_konto()` = `buero` SEULEMENT (la leitung, `sonder.vollzugriff`, reçoit 42501 « Keine Berechtigung — der
Vorschlag gehört nur zum eigenen Büro-Konto ») ; anon, Mitarbeiter, inactif → 42501. **Aucun paramètre de profil.**
Aucun droit neuf. Toutes `SECURITY DEFINER`, `search_path ''` ; aucune n'écrit dans `event_log` ni `app_state`.

| RPC (EXECUTE `authenticated`, `service_role`) | Paramètres | Rend |
|---|---|---|
| `tagesbericht_vorschlag_lesen` | `p_datum date` ∈ [heute − 7 ; heute] (Berlin), sinon 22023 « Vorschlag nur für heute und die letzten 7 Tage » | `Vorschlag` |
| `tagesbericht_herkunft_lesen` | `p_datum date` (null → 22023 « Datum fehlt ») | `{ datum, herkunft: { <thema_id>: { feld: wert } } }` (champs non vides) |
| `tagesbericht_herkunft_setzen` | `p_datum date` (fenêtre ci-dessus), `p_thema_id uuid`, `p_feld "erledigt"\|"geplant"\|"zielbezug"`, `p_wert "vorschlag"\|"vorschlag_bearbeitet"\|"geplant_uebernommen"\|null` (null = retirer) | `{ datum, thema_id, herkunft }` |
| `tagesbericht_vorschlag_abwahl` | `p_aus bool` (null → 22023 « Ja oder Nein ») | `{ abgewaehlt }` |

Internes (`service_role` seul) : `tagesbericht_vorschlag_an()`, `tagesbericht_vorschlag_konto()`, `tagesbericht_vorschlag_iso_tag(text)`.
Refus de `herkunft_setzen` : 22023 « Herkunft: Feld ungültig » / « Herkunft: Wert ungültig » ; 22023 « Bitte zuerst
speichern » (aucun jour, aucune entrée, ou champ vide) ; 22023 « An diesem Tag gibt es keinen Vorschlag » (Urlaub /
Krank / Frei). Ni version ni korrektur : la marque n'est pas le texte. `tagesbericht_tag_json` ne rend JAMAIS la marque
(la leitung ne la voit pas) ; `Auskunft.person` porte désormais aussi `vorschlag_aus`.

```
Vorschlag = { datum, abgewaehlt:true, gesperrt:false }                       // opposition (Art. 21) : rien lu
          | { datum, abgewaehlt:false, gesperrt:true }                       // Urlaub / Krank / Frei du jour : rien lu
          | { datum, abgewaehlt:false, gesperrt:false,
              letzter_tag:{ datum, geplant:int }|null,                         // le dernier jour (≤ 14 j) avec un « Geplant »
              verlauf:{ anzahl:int, gruppen:[{ rolle, domaene, anzahl:int,
                        aktionen:[{ aktion, anzahl:int }] /* ≤ 3 */, thema_id|null }] }|null,   // null = nicht gelesen
              auftragsbuch:{ erledigt:int }|null }                             // null = nicht gelesen
```

### 2 decies. E4 · Zielgespräch (`20261125300000_tagesbericht_zielgespraech.sql`, clé `tagesbericht:zielgespraech`)
Clé effective seulement avec `tagesbericht:modul` ET `tagesbericht:ziele`. RPC (authenticated, jamais anon) :
- `tagesbericht_zielgespraech_lesen(p_profil uuid default null)` → `{ heute, profil_id, darf_planen, gespraeche:[Gespraech] }`
  (soi ; une autre personne : leitung seulement, sinon 42501).
- `tagesbericht_zielgespraech_schreiben(p_op jsonb)` → `Gespraech` ; UNE op, liste blanche des clés (autre clé → 22023) :
  `planen {id, profil_id, datum, termin_ref}` (la GF = `sonder.vollzugriff` sans Administrator ; rejeu = même ligne) ·
  `verschieben {id, version, datum, termin_ref}` · `absagen {id, version}` · `protokoll {id, version, rueckblick, unterstuetzung,
  entwicklungsziele, vereinbarungen}` · `abschliessen {id, version}` (la GF qui a ouvert) · `vorbereiten {id, version, markiert,
  punkte}` · `freigeben {id, version}` · `bestaetigen {id, version}` · `stellungnahme {id, version, text}` (la personne).
  Version périmée → 40001.
- `tagesbericht_zielgespraeche_uebersicht()` → `{ heute, darf_planen, personen:[{ profil_id, letztes, naechstes, status }] }` (leitung).
`Gespraech` = `{ id, profil_id, datum, termin_ref, status ('geplant'|'gefuehrt'|'bestaetigt'|'stellungnahme'|'abgesagt'), version,
vorbereitet, freigegeben_am, vorbereitung (leitung : null tant que non freigegeben), protokoll (personne : null tant que geplant),
gefuehrt_am, frist_bis, nicht_bestaetigt, bestaetigt_am, stellungnahme, stellungnahme_am, eigen_gf, eigen_person, ziele:[uuid] }` —
jamais l'uuid de la GF. Protocole : `{ rueckblick:[{ziel_id, text}] ≤ 20, unterstuetzung:[{text, wer:'leitung'|'person', bis}] ≤ 10,
entwicklungsziele:[{titel, beschreibung, messart:'meilensteine'|'janein', bis, schritte:[text]}] ≤ 3, vereinbarungen }` — aucune
valeur numérique. Les Entwicklungsziele proposés naissent dans `tagesbericht_ziele` à `bestaetigen` seulement. Client :
`zielgespraech.js` (logique pure), `zielgespraechRepository.js`, `zielgespraechHooks.js` ; écrans `MeinZielgespraech` (Mein
Tagesbericht), `ZielgespraecheTeam` (onglet « Ziele »), `ZielgespraechTeile`. Clé AUS : rien de cela.

### 2 undecies. Übergabe et cloches de la Vertretung (D4, `20261125320000` — concept v7 §4 D, axe T3 §2.3)

**Exige D1** (`20261125200000`, contrat §D du VERTRAG de D1) : la migration commence par une garde
(`to_regprocedure('public.tagesbericht_traeger_am(text,date)')`, `tagesbericht_fenster`) qui lève sans elle ; elle ne
redéfinit rien de D1, elle APPELLE `tagesbericht_traeger_am` depuis ses fonctions DEFINER. Clés : `tagesbericht:modul`
**ET** `tagesbericht:vertretung` **ET** `tagesbericht:uebergabe` = "an" (fiche `docs/schalter/tagesbericht-uebergabe.md`) ;
l'une absente = 42501 « Übergabe-Funktionen sind ausgeschaltet » (ou le refus de D1 / du module, qui passe avant). Qui :
`tagesbericht_vertretung_konto()` (leitung = `sonder.vollzugriff`, GF et Admin ; buero = compte bureau actif ; anon,
Mitarbeiter, inactif → 42501). Aucun droit neuf. `SECURITY DEFINER`, `search_path ''`.

| RPC (EXECUTE `authenticated`, `service_role`) | Paramètres | Qui | Rend |
|---|---|---|---|
| `tagesbericht_uebergabe_lesen` | — (toujours soi) | tout compte bureau ; `leitung` en plus pour la leitung | `Uebergaben` |
| `tagesbericht_uebergabe_schreiben` | `p_notiz jsonb`, `p_version int\|null` (null/0 = neuve) | titulaire de la fenêtre ; leitung : archiver / schwärzen seulement | `Notiz` |

```
Notiz      = { id, fenster_id, funktion_id, text:string|null (≤ 500, texte brut), version:int, archiviert:bool, geaendert_am:iso }
Uebergaben = { heute,
               eigene:[{ fenster_id, von, bis|null, funktionen:[{ funktion_id, name, notiz:Notiz|null }] }],
                         // ses fenêtres vivantes (fin ≥ heute − 7 ou ouverte) ; les fonctions qu'il/elle y tient (haupt)
               fuer_mich:[{ id, funktion_id, funktion, text, tage:["YYYY-MM-DD"] }],
                         // les jours où il/elle PORTE la fonction par remplacement (traeger_am, jour par jour) dans la
                         // fenêtre ∩ [heute − 7 ; heute + 55] (62 jours, la borne de D1) ; JAMAIS la fenêtre, l'id ni le nom
                         // du/de la titulaire, un statut, une quelle, une date de pose
               leitung?:[Notiz & { profil_id, funktion, von, bis }] }   // la leitung seule ; jamais le Teamleiter
p_notiz    = { fenster_id, funktion_id, text } | { id, text } | { id, archiviert:true } | { id, schwaerzen:true }
             // tout autre champ ignoré : AUCUN motif ; schwärzen = texte → null ET archivée (Art. 17)
korrekturen (serveur, Auskunft) = [{ art:"text_geaendert"|"archiviert"|"geschwaerzt", am, durch:"selbst"|"leitung" }]
             // un rôle, JAMAIS un uuid, JAMAIS l'ancien texte
```

Refus, dans l'ordre : `42501` clé / compte · `22023` « Eingabe ungültig — keine Übergabe » (pas un objet, id / fenster_id
mal formés ou inconnus, sans fonction, archiver sans note) · `22023` « Übergabe: Text erwartet » · `42501` « Keine
Berechtigung — nur die eigene Übergabe » (fenêtre d'autrui ; leitung qui écrit un texte) · `22023` « Übergabe ist archiviert »
(rejeu d'un archivage = la note) · `22023` « Abwesenheit ist archiviert » · `22023` « Abwesenheit liegt mehr als 7 Tage
zurück » · `42501` « Keine Berechtigung — keine eigene Funktion in dieser Abwesenheit » · `22023` « Übergabe: Text fehlt
(zum Entfernen archivieren) » · « Übergabe: höchstens 500 Zeichen » · « Übergabe: nur einfacher Text » · rejeu identique =
la note telle quelle · **`PT409`** « Ein anderes Gerät war schneller — bitte neu laden » (jamais 40001).

**Cloches** (`tagesbericht_uebergabe_glocken(p_ausfuehren boolean default false)`, service_role SEUL, job ; à blanc par
défaut : `{ heute, ausgefuehrt, glocke:"da"|"fehlt", soll, senden, zurueckziehen, unveraendert }`, des nombres) : par la
fonction EXISTANTE `notification_upsert` (si `to_regprocedure` la trouve) ; typ `tagesbericht_vertretung` (au porteur
`vertretung` d'aujourd'hui, jour ouvré : « Funktion X heute zu vertreten », ziel `{view:"tagesbericht"}`) et
`tagesbericht_ungedeckt` (à chaque compte actif de la leitung, par fonction et jour ouvré `ungedeckt` des 3 jours ouvrés à
partir d'aujourd'hui : « Funktion X am TT.MM. ungedeckt », ziel `{view:"tagesberichte_team"}`), prioritaet `wichtig` ;
quelle_id `tagesbericht:vertretung:<funktion>:<jour>` / `tagesbericht:ungedeckt:<funktion>:<jour>` ; retrait SANS DELETE
(`zurueckgezogen_am`) quand le jour (≥ heute) n'est plus dû ; aucun nom de personne. Réel : les trois clés, sinon 42501.

**Exige A+3** (`20261125310000`, TB.2) : ordre de pose D1 → B (220000) → E (240000) → A+3 (310000) → D4 (320000) ;
garde de tête (`tagesbericht_stufen_schwaerzen`, `tagesbericht_stufen_version`) : sans A+3, « A+3 (20261125310000) doit
être posée avant » et rien n'est posé. **Auskunft** (sommaire `p_jahr` null) : le JSON d'A+3 (§2 sexies : sections dialog,
ziele, vertretung = fenster / absagen / zuordnungen, chacune sous sa clé), + `uebergaben:[{ id, fenster_id, funktion_id,
funktion, text, version, erstellt_am, geaendert_am, korrekturen, archiviert }]` — SEULEMENT si la personne a une note ;
sinon le JSON d'A+3 au bit près. **Purge** : la liste fermée d'A+3 (12 tables) + `tagesbericht_uebergaben` = 13 (échue
quand le dernier jour de sa fenêtre — `bis`, sinon le jour de l'archivage de la fenêtre — est avant `grenze`), effacée
AVANT `tagesbericht_fenster` (clé étrangère sans ON DELETE) ; `Loeschlauf` porte une clé de nombres de plus. L'inverse
remet les corps d'A+3 à l'octet.
Écran : `UebergabeNotiz` (§28), monté par « Mein Tagesbericht » sous les trois clés, soi seulement.

### 2 duodecies. Les Angaben du Datenschutzhinweis (A+2b, `20261125330000` — décision du propriétaire 24.11 / 25.11)

La Geschäftsführung remplit les trous du texte Art. 13 (`HINWEIS_TEXT`) DANS L'APP ; `tagesbericht:datenschutz` ne passe
« an » qu'ensuite (fiche `docs/schalter/tagesbericht-datenschutz.md`, « Die Angaben füllt die Geschäftsführung »).
Client (r5, verdict TB.2, concept v7) : l'éditeur (`HinweisAngaben`, Stamm) ne vit que sous la clé propre
`tagesbericht:datenschutz_angaben` (client seul, fiche `docs/schalter/tagesbericht-datenschutz_angaben.md`) ; clé AUS = le
Stamm d'hier au bit près. Ordre : datenschutz_angaben « an » → saisie → sonde `vollstaendig` → `tagesbericht:datenschutz` « an ».
Clé : `read_from["tagesbericht:modul"] = "an"` SEULE (par `tagesbericht_konto()`) — PAS `tagesbericht:datenschutz` ; module
absent = 42501. Aucun droit neuf. Toutes `SECURITY DEFINER`, `search_path ''`, EXECUTE `authenticated` et `service_role`
(jamais `anon`) ; les appels aux fonctions du module passent par une garde `to_regprocedure`.

| RPC | Paramètres | Qui | Rend |
|---|---|---|---|
| `tagesbericht_hinweis_angaben_lesen` | — | tout compte du module (leitung, bureau) | `Angaben` |
| `tagesbericht_hinweis_angaben_schreiben` | `p_felder jsonb` (objet ; une clé absente garde sa valeur ; `""` / blancs = null), `p_version int` (la version LUE ; null = 0 = rien encore) | **leitung** (`sonder.vollzugriff`) ; bureau, Teamleiter → 42501 | `Angaben` |

```
Angaben = { felder:{ verantwortlich, kontakt, auftragsverarbeiter, rechtsgrundlagen, freigabe:text|null,   // une ligne chacun
                     freigabe_am:"YYYY-MM-DD"|null },
            version:int,            // 0 = aucune ligne
            fassung:int,            // = tagesbericht_hinweis_fassung() ; sans ligne 1 (= HINWEIS_FASSUNG, défaut)
            vollstaendig:bool,      // les six remplis
            geaendert_am:iso|null } // JAMAIS korrekturen, jamais un uuid
```

Refus de `…_schreiben`, dans cet ordre : `42501` (module, compte, pas la leitung : « Keine Berechtigung — die Angaben des
Datenschutzhinweises füllt die Geschäftsführung ») · `22023` « Eingabe ungültig — die Angaben als Objekt », « Unbekanntes
Feld: … », « <Feld>: Text erwartet », « <Feld>: nur eine Zeile, ohne Zeilenumbruch », « <Feld>: höchstens N Zeichen »
(300 / 200 / 500 / 300 / 200), « Datum der Unterschrift ungültig — als JJJJ-MM-TT », « Datum der Unterschrift: frühestens
01.01.2026, spätestens heute » · `PT409` « Ein anderes Gerät war schneller — bitte neu laden » (HTTP 409, jamais rejoué ;
le client le lit comme `KONFLIKT_CODE` → « Neu laden »). Un rejeu IDENTIQUE rend `Angaben` tel quel, sans écrire, quelle
que soit `p_version`. Une modification d'un texte DÉJÀ complet → `fassung + 1` (chacun reconfirme : `Hinweis.aktuell`
suit) ; tant qu'il n'était pas complet, `fassung` ne bouge pas. L'ancienne valeur de chaque champ changé reste dans
`korrekturen` (`{ feld, vorher, am, version, durch:"leitung" }`, côté serveur seulement). Aucune écriture dans
`event_log` ni `app_state`. Table `tagesbericht_hinweis_angaben` : une ligne (id = 1), RLS sans policy, classe `betrieb`,
jamais de DELETE. Interne (service_role seul) : `tagesbericht_hinweis_angaben_json()`.

Client : `tagesberichtRepository.hinweisAngabenLesen()` / `.hinweisAngabenSchreiben({ felder, version })`, hook
`useHinweisAngaben({ an })` ; `hinweisAngaben.js` (pur : champs, mêmes refus, `hinweisTextMit` — tout vide = `HINWEIS_TEXT`
octet pour octet, un champ vide garde son trou) ; `DatenschutzHinweis` montre les valeurs et confirme la Fassung du SERVEUR ;
l'éditeur `HinweisAngaben.jsx` (onglet Stamm de « Tagesberichte · Team », §29 des styles).

Ce que A+2b change au §2 ter (sans en réécrire la table) : `tagesbericht_hinweis_bestaetigen(p_fassung)` attend la Fassung
du SERVEUR (`Hinweis.aktuell` = `Angaben.fassung`), plus la constante ; `HINWEIS_FASSUNG` (= 1) n'est que le défaut sans
ligne. Le client confirme `max(Hinweis.aktuell, Angaben.fassung)` (`fassungVon` de `DatenschutzHinweis.jsx`) et attend la
lecture des Angaben avant « Verstanden ». Concurrence : la ligne est verrouillée (`FOR UPDATE`) ; la toute première
écriture (aucune ligne à verrouiller) est gardée par `ON CONFLICT … WHERE version = la version lue` — deux premiers
enregistrements simultanés : le second → `PT409`.

**r2 (verdict k97p de M3, tranché par TB.2) :**

1. **Garde « Angaben vollständig ».** Tant que les six Angaben ne sont pas complètes (`Angaben.vollstaendig` ≠ `true`,
   ou Angaben pas encore lues / illisibles), la carte Datenschutzhinweis NE S'AFFICHE PAS, même clé
   `tagesbericht:datenschutz` AN : `MeinTagesbericht` monte `DatenschutzTor` (`DatenschutzHinweis.jsx`), qui rend
   l'ancienne case « Wer liest meinen Bericht? » telle quelle — au bit près comme clé AUS (empreintes de
   `datenschutz-hinweis.test.jsx` ③) — et ne lit pas le Hinweis. Le serveur refuse aussi « Verstanden » d'un texte
   incomplet : `22023` « Der Datenschutzhinweis ist noch nicht vollständig ». Fiche : « Clé tagesbericht:datenschutz :
   à allumer seulement après Art. 13 vollständig. »
2. **Qui écrit.** La leitung (`sonder.vollzugriff`, droit EXISTANT) : la GF ET l'Administration, même règle que le Stamm
   (acté). « Unterschrift der Geschäftsführung » reste la responsabilité de la GF : l'écran l'affiche en clair sous le
   champ (`ANGABEN_UNTERSCHRIFT_GF` : « Unterschreiben muss die Geschäftsführung selbst — auch wenn die Administration die
   Angaben speichert. », relié par `aria-describedby`).
3. **Version du texte.** La Fassung EFFECTIVE est le couple (`fassung` en base, version du texte dans le code =
   `HINWEIS_TEXT_FASSUNG` de `konstanten.js` = `tagesbericht_hinweis_textfassung()`, interne, service_role seul ; banc
   d'égalité). Une hausse de l'un OU de l'autre fait revenir la carte chez chacun. Côté serveur (20261125330000 ⑤) :

   | RPC | Paramètres | Rend |
   |---|---|---|
   | `tagesbericht_hinweis_lesen` (recréée) | — | `Hinweis = { aktuell, text_aktuell, fassung, text, am, vollstaendig }` |
   | `tagesbericht_hinweis_bestaetigen` (NEUVE) | `p_fassung int`, `p_textfassung int` — le couple, stocké (`tagesbericht_personen.hinweis_fassung`, `.hinweis_textfassung`) | `Hinweis` |
   | `tagesbericht_hinweis_bestaetigen` (recréée) | `p_fassung int` — l'appel d'avant A+2b (texte à trous, sans les Angaben) : r3, ne confirme RIEN — 42501 (clé, compte) sinon toujours `22023` « Veraltete Fassung – bitte die Seite neu laden. » | — |

   Refus de « Verstanden », dans cet ordre : `42501` (clé, compte) · `22023` « Der Datenschutzhinweis ist noch nicht
   vollständig » · `22023` « Veraltete Fassung des Datenschutzhinweises — bitte neu laden » (l'une OU l'autre ≠ la
   courante). Rejeu du même couple : la première date reste. La carte est due si `fassung` ou `text` manque, ou si
   `fassung < aktuell` ou `text < max(text_aktuell, HINWEIS_TEXT_FASSUNG)` (`faelligFuer`) ; « Verstanden » envoie
   `(angaben.fassung, HINWEIS_TEXT_FASSUNG)` — r3 : la Fassung du texte RÉELLEMENT affiché (les Angaben lues), jamais
   le max avec `aktuell` ; la carte affiche « Fassung <fassung>.<texte> ». « Verstanden » désactivé dit son motif en
   texte visible sous le bouton (envoi en cours, Angaben en lecture, Angaben illisibles).
   Une confirmation d'avant r2 (`text` null) ne vaut plus : la carte revient. **Une mention ajoutée au texte par un lot
   à venir (décision G2 n° 6) monte la version du code** : dans le même lot, `HINWEIS_TEXT_FASSUNG` + 1 ET une migration
   qui recrée `tagesbericht_hinweis_textfassung()` à la même valeur ; r3 (k97p A3) : **client d'abord, puis la migration du
   texte**, aussitôt après (fiche datenschutz, « Reihenfolge ») — aucun code pour la fenêtre. Bancs :
   `hinweis-angaben-pglite.test.js` ⑧ (texte incomplet → 22023) et ⑧bis (le couple : texte seul, fassung seule, appel
   d'avant r2, confirmation d'avant r2), `datenschutz-hinweis.test.jsx` ③, `repository.test.js` ⑥.

Invariant : clé `tagesbericht:datenschutz` AUS, compte non leitung → `MeinTagesbericht` rend les octets d'hier (empreintes
de `datenschutz-hinweis.test.jsx` ①, inchangées) et ne lit pas les Angaben ; « Tagesberichte · Team » (seul lieu de
l'éditeur) reste réservé à la leitung (`tagesberichtMenue`, `istLeitung`). Clé `tagesbericht:modul` AUS : l'éditeur rend
`null`, aucune lecture. Rollback : `supabase/rollback/20261125330000_tagesbericht_hinweis_angaben_inverse.sql` (la table
reste, avec ses valeurs ; r2 : la colonne `hinweis_textfassung` aussi ; Hinweis et `bestaetigen(int)` reprennent leur corps de 20261125100000). Fiche : `docs/schalter/tagesbericht-datenschutz.md`. Bancs : `hinweis-angaben-pglite.test.js`
(⓪–⑪, ②bis la course), `hinweis-angaben.test.jsx`, `datenschutz-hinweis.test.jsx` ①, `styles.test.js` (§29).

## 3. Les règles de calcul (classeur, corrigées) — `logic.js`, lot A2

- **Saisi** : un jour avec au moins un texte (erledigt, geplant ou zielbezug) OU un statut de `STATUS_OHNE_BERICHT`. Un statut seul ne suffit pas.
- **Soll** : les jours du lundi au vendredi, sans `feiertageLand(jahr, "RP")` (`src/lib/feiertageLand.js`), jusqu'à aujourd'hui inclus, sans les jours avant la première affectation de la personne. Un jour au statut `feiertag` sort aussi du Soll.
- **Week-end** : facultatif, compté à part (jamais dans le Soll, ni dans « saisi en jours ouvrés »). Ses heures comptent dans les totaux.
- **Heures** : `bis − von` en heures décimales (8.5). **Heure manquante** : un jour saisi sans von/bis, compté à part, jamais dans la moyenne.
- **Ø h/jour** = heures / jours avec heure. **Quote** = jours ouvrés saisis / Soll (borne à 1).
- **Offen** : jours du Soll non saisis. **Nachgetragen** : rendu par le serveur.
- **Proposition d'heure** : celle de la personne (`person.std_von/std_bis`), sinon `standard`, sinon `STANDARDZEIT`, dès que le jour a un contenu.
- Les dates : jour de Berlin (`src/lib/dates.js`, `berlinTag`, `isoWeek`) ; une KW = lundi–dimanche.

## 4. Les classes de style (`src/styles/tagesbericht.js`, lot A9)

Préfixe `tb-`. Les composants n'utilisent que celles-ci (en ajouter = demander dans le RENDU, A9 les pose au lot suivant) :

```
tb-modul tb-kopf tb-kopf-titel tb-kopf-unter tb-leitsatz tb-reiter tb-reiter-aktiv tb-werkzeug tb-knopf tb-knopf-prim
tb-navi tb-navi-pfeil tb-navi-heute
tb-jahr tb-jahr-monat tb-jahr-zelle
tb-monat tb-monat-kopf tb-monat-tag tb-monat-tag--erfasst tb-monat-tag--offen tb-monat-tag--heute tb-monat-tag--we
tb-monat-tag--feiertag tb-monat-tag--urlaub tb-monat-tag--krank tb-monat-tag--frei tb-monat-tag--leer tb-kw-seite
tb-kw tb-kw-tag tb-kw-fortschritt tb-kw-stunden
tb-tag tb-tag-kopf tb-tag-status tb-tag-zeit tb-tag-stunden tb-funktion tb-funktion-kopf tb-funktion--vertretung
tb-thema tb-thema-kopf tb-thema-nr tb-feld tb-feld-label tb-feld-text tb-hinweis tb-fehler tb-gespeichert tb-nachgetragen
tb-kachel-reihe tb-kachel tb-kachel-wert tb-kachel-label
tb-personen tb-person-karte tb-monogramm tb-person-name tb-person-quote
tb-matrix tb-matrix-kopf tb-matrix-zeile tb-matrix-zelle tb-matrix-summe tb-heat-0 tb-heat-1 tb-heat-2 tb-heat-3 tb-heat-4
tb-spiegel tb-spiegel-balken tb-legende tb-legende-punkt
tb-teamkal tb-teamkal-zeile tb-teamkal-name tb-teamkal-zelle
tb-stamm tb-stamm-liste tb-stamm-zeile tb-stamm-form
tb-farbe-<REGISTERFARBEN.key>     (12 classes : bordure et monogramme)
tb-status-<STATUS_KEYS>           (10 classes : pastille et case de calendrier)
tb-filter-liste tb-hinweis--zukunft                                    (demandes A4/A6)
tb-schreib tb-werkzeugleiste tb-schreib-knopf tb-schreib-knopf--trenner tb-schreib-farbe tb-schreib-text tb-schreib-zaehler
tb-schreib-zaehler--nah tb-schreib-anzeige tb-schreib-anzeige--leer tb-schreib-vorschau tb-schreib-liste tb-schreib-check
tb-schreib-haken tb-schreib-blatt tb-schreib-blatt-kopf tb-schreib-blatt-koerper tb-schreib-blatt-koerper--zwei
tb-marker-gelb tb-marker-gruen tb-marker-blau tb-marker-rosa       (A11 : le champ d'écriture, §2 bis ; button.tb-hinweis = 44 px)
tb-stand tb-stand-filter tb-stand-gruppe tb-stand-gruppe-titel tb-stand-liste tb-stand-person tb-stand-person--offen
tb-stand-person--ok tb-stand-kopf tb-stand-name tb-stand-zahl tb-stand-tage tb-stand-chip tb-stand-meta tb-stand-aktion
tb-stand-grund tb-stand-vorschau tb-stand-an tb-stand-text tb-stand-meldung   (A12 : la vue « Tagesbericht · Stand », §17)
tb-datenschutz tb-datenschutz-kopf tb-datenschutz-text tb-datenschutz-aktion tb-meine-daten tb-meine-daten-jahr
tb-meine-daten-tag tb-korrektur tb-korrektur--geschwaerzt tb-schwaerzen tb-geschwaerzt   (A+2 : Datenschutz, §18 ; button.tb-schwaerzen = 44 px)
tb-status-puecke tb-status-puck tb-status-puck--an tb-status-puck--zuletzt tb-zeit-wieimmer tb-geplant-block tb-geplant-kopf
tb-geplant-punkt tb-geplant-text tb-geplant-aktion tb-thema--zu tb-thema-vorschau tb-thema-umschalter tb-schnell-leiste
tb-schnell-stand tb-schnell-aktion tb-konflikt-zwei tb-konflikt-spalte tb-entwuerfe   (F1 : saisie éclair, §19 ; la seule barre collante du module)
tb-lernen tb-lernen-kopf tb-lernen-meta tb-lernen-gruppe tb-lernen-gruppe-titel tb-lernen-liste tb-lernen-vorschlag
tb-lernen-text tb-lernen-form tb-lernen-aktion   (G3 : Lernen, §21 ; button.tb-knopf dans tb-lernen-aktion = 44 px)
tb-vertr tb-vertr-titel tb-vertr-untertitel tb-vertr-teil tb-vertr-block tb-vertr-block-titel tb-vertr-text tb-vertr-themen
tb-vertr-uebergabe tb-vertr-von tb-vertr-notiz tb-vertr-nichtdran tb-vertr-summary tb-vertr-liste tb-vertr-fenster tb-vertr-luecke
tb-vertr-form tb-vertr-check tb-vertr-plan tb-vertr-alarm tb-vertr-hinweise tb-vertr-hinweis tb-vertr-hinweis--alarm
tb-vertr-zelle--gehalten tb-vertr-zelle--vertreten tb-vertr-zelle--ungedeckt tb-vertr-last tb-vertr-last--hoch tb-vertr-meldung
                                                                   (D3 : « Meine Vertretung », Vertretungsplan, §20 ; contrat §D ci-dessus)
tb-vorrat tb-vorrat-kopf tb-vorrat-unter tb-vorrat-funktion tb-vorrat-funktion--vertretung tb-vorrat-thema tb-vorrat-thema-titel
tb-vorrat-liste tb-vorrat-fall tb-vorrat-fall--rot tb-vorrat-fall--orange tb-vorrat-fall--info tb-vorrat-text tb-vorrat-meta
tb-vorrat-aufgabe tb-vorrat-aktion tb-vorrat-meldung tb-vorrat-quelle   (C1-c : Wochenvorrat, §27, avant 17 ; boutons 44 px)
tb-dialog tb-dialog--tag tb-dialog-titel tb-dialog-kopf tb-dialog-aktionen tb-dialog-faden tb-dialog-form tb-dialog-wg
tb-dialog-liste tb-dialog-nachricht tb-dialog-nachricht--leitung tb-dialog-nachricht--eigen tb-dialog-nachricht--zurueck
tb-dialog-punkt tb-dialog-punkt--dringend tb-dialog-meta tb-dialog-text tb-dialog-check tb-dialog-marke tb-dialog-marke--offen
tb-dialog-marke--dringend tb-dialog-punkte tb-funktion--weitergabe   (B : le dialogue, §2 quater bis ; feuille §22, avant les §18, 21, 19 et la §17)
tb-ziel-bezug tb-ziel-check tb-ziele tb-ziele-inhalt tb-ziel-zweck tb-ziel-karten tb-ziel-karte tb-ziel-karte--zu tb-ziel-kopf
tb-ziel-zeile tb-ziel-balken tb-ziel-balken-fuellung tb-ziel-wert tb-ziel-jauge tb-ziel-ergebnis tb-ziel-gesten tb-ziel-schritte
tb-ziel-form tb-ziel-eingabe tb-ziel-tafel-bereich tb-ziel-tafel tb-ziel-zelle tb-ziel-wiederkehrend tb-ziel-auszuege
tb-ziel-auszug-liste                                               (E1–E3 : Ziele, §2 quinquies, §16 bis)
tb-auftrag tb-auftrag-kopf tb-auftrag-liste tb-auftrag-karte tb-auftrag-karte--vertretung tb-auftrag-titel tb-auftrag-meta
tb-auftrag-zustand tb-auftrag-zustand--ueberfaellig tb-auftrag-zustand--ohne-quittung tb-auftrag-zustand--uebernommen
tb-auftrag-aktion tb-auftrag-form tb-auftrag-frist tb-auftrag-uebersicht   (G1 : Aufträge, §26 ; boutons de tb-auftrag-aktion = 44 px)
tb-vorschlag tb-vorschlag-kopf tb-vorschlag-marke tb-vorschlag-quelle tb-vorschlag-liste tb-vorschlag-zeile tb-vorschlag-text
tb-vorschlag-ziel tb-vorschlag-aktion tb-herkunft   (F2 : Vorschlag « Aus dem Cockpit », §30 — §27 de la r3, renuméroté : 27 est C1-c ; boutons 44 px)
tb-josan tb-josan-kopf tb-josan-meta tb-josan-text tb-josan-gruppe tb-josan-liste tb-josan-zeile tb-josan-zeile-text
tb-josan-aktion tb-diktat tb-diktat-frage tb-diktat-text tb-diktat-knopf tb-diktat-vorlaeufig   (F3/F4 : Josan et dictée, §24 ; boutons 44 px)
tb-zg tb-zg-inhalt tb-zg-liste tb-zg-karte tb-zg-karte--zu tb-zg-kopf tb-zg-status tb-zg-text tb-zg-teil tb-zg-punkte
tb-zg-aktionen tb-zg-person tb-zg-meta                           (E4 : Zielgespräch, §2 decies, §23 après la §21, avant la §19 et la §17)
tb-uebergabe tb-uebergabe-kopf tb-uebergabe-gruppe tb-uebergabe-gruppe-titel tb-uebergabe-notiz tb-uebergabe-titel
tb-uebergabe-meta tb-uebergabe-hinweis tb-uebergabe-text tb-uebergabe-form tb-uebergabe-zaehler tb-uebergabe-aktion   (D4 : Übergabe, §28 ; 44 px)
tb-angaben tb-angaben-kopf tb-angaben-meta tb-angaben-stand tb-angaben-stand--voll tb-angaben-stand--offen tb-angaben-form
tb-angaben-aktion tb-angaben-vorschau tb-angaben-meldung tb-angaben-ok   (A+2b : Angaben Art. 13, §29 ; button.tb-knopf dans tb-angaben-aktion = 44 px)
tb-zwei tb-zwei-oben tb-zwei-arbeit tb-zwei-unten tb-leitsatz-fuss   (Design TB.2 lot 2 : le jour au PC en deux colonnes, clé tagesbericht:design ; Leitsatz en bas)
tb-tasten tb-tasten-titel tb-stamm-rang tb-stamm-geteilt tb-leitung-notizen   (Design TB.2 lot 7, clé tagesbericht:design : raccourcis au bureau, Rang/geteilt au Stamm, Übergabe-Notizen)
tb-zwei-woche tb-miniwoche tb-miniwoche-kopf tb-miniwoche-titel tb-miniwoche-kw tb-miniwoche-liste tb-miniwoche-tag tb-miniwoche-datum tb-miniwoche-heute tb-miniwoche-zustand tb-miniwoche-stunden tb-miniwoche-summe   (Design TB.2 lot 8, clé tagesbericht:design : la semaine en miniature)
tb-zwei-seit tb-zwei-josan   (M9, Design TB.2 n° 16 et n° 15, clé tagesbericht:design : les cases de contexte « Seit deinem letzten Bericht » et la carte du soir de Josan)
tb-nur-lesen tb-nur-lesen-zeile   (M9, Design TB.2 n° 12, clé tagesbericht:design : « Nur lesen » de l'Administration, par onglet)
tb-weitergabe-marke   (M9, Design TB.2 n° 17, clés tagesbericht:design + dialog : « Angeboten von {Funktion} · angenommen »)
```

## 5. Le découpage : un agent = ses fichiers

Tous sous `src/modules/tagesbericht/` sauf mention. Base de chaque agent : la tête de `claude/nice-brown-3bubyx` au lancement.

| Agent | Lot | Fichiers (à lui seul) |
|---|---|---|
| **A1** | 1 · serveur | `supabase/migrations/20261124210000_tagesbericht_basis.sql`, `supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql`, `__tests__/tagesbericht-basis-pglite.test.js` |
| **A2** | 1 · logique | `logic.js`, `__tests__/logic.test.js` |
| **A3** | 1 · données | `repository.js`, `hooks.js`, `schalter.js`, `demo.js`, `__tests__/repository.test.js`, `__tests__/schalter.test.js` |
| **A4** | 2 · jour | `components/TagEditor.jsx`, `components/ThemaKarte.jsx`, `components/ZeitWahl.jsx`, `__tests__/tag-editor.test.jsx` |
| **A5** | 2 · vues | `components/MeinTagesbericht.jsx`, `components/JahrAnsicht.jsx`, `components/MonatKalender.jsx`, `components/KwLeiste.jsx`, `components/PeriodenNavi.jsx`, `__tests__/ansichten.test.jsx` |
| **A6** | 3 · cockpit | `components/TeamCockpit.jsx`, `components/KachelReihe.jsx`, `components/PersonenKarten.jsx`, `components/MonatsMatrix.jsx`, `components/StatusSpiegel.jsx`, `__tests__/team-cockpit.test.jsx` |
| **A7** | 3 · calendrier GF | `components/TeamKalender.jsx`, `components/PersonLeser.jsx`, `components/TagesberichteTeam.jsx`, `__tests__/team-kalender.test.jsx` |
| **A8** | 3 · référentiel | `components/StammEditor.jsx`, `stammOps.js`, `__tests__/stamm-editor.test.jsx`, `__tests__/stamm-ops.test.js` |
| **A9** | 2-3 · style | `src/styles/tagesbericht.js`, une ligne dans `src/styles/qualitaet.js` (remplacement), `__tests__/styles.test.js` |
| **A11** | 4 · texte riche | `textFormat.js`, `components/SchreibFeld.jsx`, `components/TextAnzeige.jsx`, `__tests__/text-format.test.js`, `__tests__/schreib-feld.test.jsx` ; pour ce lot : `components/ThemaKarte.jsx`, la règle `hatText` de `logic.js`, `src/styles/tagesbericht.js` + `__tests__/styles.test.js`, ce contrat (§2 bis, §4) |
| **A12** | 5 · stand & rappel | `supabase/migrations/20261124230000_tagesbericht_erinnerung.sql` + son inverse + `__tests__/erinnerung-pglite.test.js`, `erinnerung.js`, `components/ErfassungsStand.jsx`, `__tests__/erfassungs-stand.test.jsx` ; pour ce lot : `repository.js`, `hooks.js`, `schalter.js`, `demo.js` (+ leurs bancs), §17 de `src/styles/tagesbericht.js` (+ `styles.test.js`), `docs/schalter/tagesbericht-erinnerung.md`, `docs/tagesbericht/A12-APP-PATCH.md` |
| **A10** | 2-4 · câblage + reprise | `index.js`, la ligne de menu / de vue dans `App.jsx` (remplacement) et si besoin `roles.js` (remplacement), `docs/schalter/tagesbericht-modul.md`, `supabase/migrations/20261124220000_tagesbericht_import.sql` + son inverse + banc PGlite, `scripts/tagesbericht/classeur-ops.mjs` (lit un .xlsx LOCAL passé en argument, écrit un JSON d'ops ; ne lit aucun fichier du dépôt ; aucun appel réseau), `__tests__/import-pglite.test.js`, `__tests__/classeur-ops.test.js` |

### Les interfaces entre agents (à respecter à la lettre)

- **A2 `logic.js`** exporte au moins : `themenAmTag(bericht, datum)` → `[{ funktion, themen:[thema], vertretung:bool }]` ;
  `tagErfasst(tag)` ; `tagStunden(tag)` → nombre|null ; `zeitVorschlag(bericht)` → `{von,bis}` ;
  `sollTage(von, bis, { heute, ab })` → `["YYYY-MM-DD"]` ; `monatsKennzahlen(bericht, jahr, monat, heute)` et
  `periodenKennzahlen(tage, von, bis, { heute, ab })` → `{ erfasst, soll, offen, wochenende, stunden, tageMitZeit, ohneZeit, schnitt, quote, einsatz, status:{<key>:n}, themen, geplant, ziel, nachgetragen }` ;
  `teamKennzahlen(team, von, bis, heute)` → par personne et total, mêmes clés ;
  `monatsGitter(jahr, monat)` → semaines (lundi d'abord) de jours `{ datum, imMonat, wochenende, feiertag }` ;
  `kwVon(datum)`, `kwLabel(datum)`, `stundenText(n)` (« 8,5 Std. »), `zeitRaster()` → `["05:00",…,"23:00"]`.
- **A3 `repository.js`** exporte `tagesberichtRepository` : `lesen({profil, von, bis})`, `tagSchreiben({datum, tag, version})`,
  `team({von, bis})`, `stammLesen()`, `stammSchreiben(ops)` ; erreurs rendues `{ fehler, code }` (code SQLSTATE).
  Sous `?demo=` : `demo.js` (données inventées, rien au serveur). **`hooks.js`** : `useBericht(profil, von, bis)`,
  `useTagSpeichern()`, `useTeam(von, bis)`, `useStamm()`. **`schalter.js`** : `tagesberichtAn()`,
  `tagesberichtMenue(menu, drole, { istHauptprofil, istLeitung })` et `tagesberichtNav(nav, allow, icon)` sur le modèle de
  `src/modules/projektierung/schalter.js` (clé AUS = l'entrée telle quelle, même objet).
  Vues : `"tagesbericht"` (Mein Tagesbericht, **profil principal seulement**) et `"tagesberichte_team"` (leitung).
- **A4** : `<TagEditor bericht={Bericht} datum="YYYY-MM-DD" nurLesen={bool} onGespeichert={(tag)=>…} />`.
- **A5** : `<MeinTagesbericht profil={uuid|null} nurLesen={bool} />` (contient PeriodenNavi + Jahr/Monat/KW/Tag, et monte `TagEditor`).
- **A6** : `<TeamCockpit von bis onPersonOeffnen={(profil_id)=>…} onMonatOeffnen={(profil_id, jahr, monat)=>…} />`.
- **A7** : `<TagesberichteTeam />` = onglets Cockpit (A6) · Kalender · Lesen (`PersonLeser` monte `MeinTagesbericht nurLesen`) · Stamm (A8).
- **A8** : `<StammEditor />` ; `stammOps.js` exporte les constructeurs d'ops et `funktionUebergeben({funktion_id, von_profil, an_profil, ab})` (clôt l'affectation haupt à la veille, en ouvre une neuve, garde l'historique).
- **A10** : `index.js` réexporte `MeinTagesbericht`, `TagesberichteTeam`, `schalter`. Le noms des personnes s'affiche par la liste des comptes existante (`dispoKontenLesen`, `src/modules/dispoteam/kontenLeser.js`) ; à défaut l'e-mail.

## 6. Le rendu de chaque agent

Une branche locale `tb-aN` (dans son worktree), un ou plusieurs commits M8.ctrl|M8.ctrl, et un compte rendu :
fichiers, bancs lancés avec leur code de sortie, ce qui reste ouvert, toute classe de style ou export manquant demandé.
M8.ctrl rassemble les branches sur `claude/nice-brown-3bubyx`, relance tous les bancs, puis remet le RENDU à M8 et M3.
