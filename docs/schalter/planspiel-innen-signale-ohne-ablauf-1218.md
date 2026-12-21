# planspiel:innen_signale_1218 — les 5 signaux sans Ablauf (ajout de la fenêtre P, 19.12.2026)

**Clé** : `read_from["planspiel:innen_signale_1218"]` = "an". C'est la clé EXISTANTE de l'intérieur des Signale (PLANSPIEL-2) ; aucune clé neuve. Elle est AUS par défaut, côté client seulement : aucune fonction serveur neuve, aucune migration, aucune écriture.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innen.js#innenLesen` rend `{ art: "aus" }` : rien n'est lu, rien ne s'ouvre, la ville d'hier à l'octet.

**Profil** : Büro-Profile mit Planspiel und Innerem der Signale — nur lesend; Glocken des Speicher-Spiegel-Fehlers nur für den Administrator (`master`), „Pilot anhalten“ nur für die Geschäftsführung (`chefin`). Rechte unverändert.

**Pourquoi** : ordre du Chef, « tous les Signale, chaque élément ouvre un intérieur ». Le catalogue V2 (`src/modules/signale1216/signalPlan.js`) a 5 types qui n'ont aucun Ablauf (`ohneAblauf`) et aucun intérieur dans le Planspiel :

| Type | Ce qu'il dit | Pourquoi sans Ablauf (catalogue) |
|---|---|---|
| `bg_anzeige_frist` | Frist der BG-Unfallanzeige | Die BG-Anzeige selbst geschieht außerhalb der App. |
| `push_fehlt` | Push ist nicht eingerichtet | Technik: betrifft jedes Konto selbst. |
| `kv_spiegel_fehler` | Technischer Fehler im Speicher-Spiegel | Technik: nur der Admin kann es beheben. |
| `dauerauftrag` | Dauerauftrag fällig | Ein selbst gesetzter Auftrag, kein Ablauf. |
| `nachricht` | Neue Nachricht | Kommunikation (Chat, Team, Dispo), kein Ablauf. |

**Ce que fait la clé, pour ces 5 types** (`src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js`, lecteur pur) :
- **Un lecteur par type**, re-exporté par `lesen/innen/signale.js`, le module que l'hôte charge déjà pour « signale » :
  - `signalInnenBgAnzeigeFrist`, `signalInnenPushFehlt`, `signalInnenKvSpiegelFehler`, `signalInnenDauerauftrag`, `signalInnenNachricht` ;
  - leurs noms ne commencent pas par « lesenInnen », pour que le lecteur par défaut du domaine reste `lesenInnenSignale`.
- **La définition du catalogue** : à qui il va, le canal, quand, le délai, les paliers de relance, et pourquoi il n'a pas d'Ablauf.
- **Ses Glocken déjà lues** par l'intérieur des Signale : la même lecture `meldungen`, avec les mêmes champs (id, typ, an, created_at, gelesen_am, bestaetigt_am, prioritaet).
  - Jamais titel, text ni details.
  - La KW suit le contrat `lesen/innen/_kw.js` : la KW de `heute` montre l'état d'aujourd'hui ; une KW passée montre les Glocken créées cette semaine-là ; une KW future n'en a aucune.
- **Ce qui n'est pas lu** dit « nicht gelesen », jamais 0.

**Gardes** :
- celles de `_innen.js` : droits de l'écran, noms par `namenRegel`, aucun montant, aucune paie (aucun des 5 types n'en est) ;
- en plus :
  - `bg_anzeige_frist` (un accident du travail) : le nombre seulement, jamais un lien vers une personne, jamais un nom ;
  - `kv_spiegel_fehler` : hors du profil Administrator, aucune Glocke, seulement la définition ;
  - `nachricht` : le nombre et l'état, jamais l'expéditeur ni le texte.

**Les 6 types de la pose n (V6-1, patch compte 2 `besoins/vague6/03`)** : `stammdaten_unvollstaendig`, `quelle_veraltet`,
`v2_pilot_anhalten`, `v2_freigabe_neu_pruefen`, `ressource_zurueck`, `lektion_revision` — chacun porte SA clé dans le catalogue
(`schalter`). Un lecteur par type (`signalInnen…`, même re-export par `signale.js`) ; tant que la clé du type OU
`concept:signale_v2_1216` n'est pas « an » (`schalterAus`) : la définition seule, « Dieses Signal ist aus: keine Meldungen. »,
aucune Glocke, aucun lien vers une personne. `v2_pilot_anhalten` (décision de la GF) : Glocken pour la Geschäftsführung seulement.
Banc : `lesen/innen/__tests__/vague6-ohne-ablauf-6-1219.test.js`. Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun de ces types n'en est.

**Montage (PLANSPIEL)** :
- la scène dessine `sig.<typ>` pour ces 5 types ;
- la table (`zuordnung-p2.json` → `zuordnung.gen.json`) reçoit `sig.<typ>` → `{ domaene: "signale", datei: "lesen/innen/signale.js", leser: <LESER_JE_TYP[typ]>, anker: "signale", filter: { code: <typ> } }` ;
- `host/innen.js` n'est pas modifié.

**Ce que la clé ne fait PAS** : aucune écriture, aucun geste neuf, aucune lecture de plus que celle de l'intérieur des Signale, aucune paie, aucun motif, aucun montant.

**Bancs** :
- `src/modules/planspiel1215/lesen/innen/__tests__/signal-ohne-ablauf.test.js` : les 5 types lus du catalogue, un lecteur par type exporté par signale.js, la définition, ni titel/text/details, accident sans personne, Admin seul pour le Spiegel, noms, « nicht gelesen », droits, KW, et par l'hôte (`innenLesen` : AUS → « aus », AN → l'intérieur) ;
- les gardes `planspiel-1215-garde/*`, `paie-ohne-innen`, `signale-innen`, `rechte-matrix-1215` et `keine-paie`.
