# Die Regel des « nicht gelesen » im Direkt (C2-NICHT-GELESEN, 23.12.2026)

Le code : `src/modules/planspielFassung/direkt/nichtGelesen.js` (branche `c2/direkt-signale-1223`).

**Quatre états, jamais confondus**

| État | La page dit | Jamais |
|---|---|---|
| lu, et il n'y en a aucun | 0, « keine », « still » | |
| la lecture a échoué | « nicht gelesen », et pourquoi | 0, « still », « erledigt », une couleur verte |
| le serveur refuse ce profil (42501, 403) | « für dein Profil nicht sichtbar » | « Störung » |
| lu plus tôt, pas cette fois | « nicht gelesen », avec « Letzter Stand: TT.MM.JJJJ HH:MM » | l'ancienne valeur sans son heure |

**Pour un Teil**
1. Lecture impossible → `throw` avec la raison. `lauf.js` retire alors ses valeurs ; ce qui en dépend est « ausgelassen ».
2. Un Teil dont une partie reste vraie (une liste écrite dans le code, par exemple) se livre quand même : chaque nombre non lu vaut `null`, et `nichtGelesen` porte la raison. Modèle : `teile/signale.js`.
3. Une somme avec une part non lue vaut `null` (`plus(a, b)` dans `signale.js`), pas la somme du reste.
4. Pièges : `x || 0`, `Number(null)` (= 0), `(l || []).length`, `filter(q => !q[8])` : tous changent « pas lu » en zéro.

**Pour l'hôte** : après chaque passage, `zuletztMerken(bericht, K.jetzt, zuletzt)`, puis `nichtGelesenListe(bericht, teile, zuletzt)` → les lignes à montrer, `[{ teil, was, wo, kurz, satz, weil, zuletzt }]`. Une panne = une ligne ; ce qui en dépend nomme sa cause.

**Ce que la page doit dire quand une livraison manque**

| Livraison | « … : nicht gelesen » | Où |
|---|---|---|
| Q, ST, AS, EIN | Wochenplan und Regeln · Stammdaten · Stand des Wochenplans · Eingang des Rechenkerns | ganze Stadt, Fälle, Proben |
| BAU | Zahlen der Häuser | alle Häuser |
| EINZEL, BSPLAN, BSALT | Baustellen und Personen einzeln · Schichten der Baustellen · frühere Wochen | Baustellen, Mitarbeiter |
| SAKRA | Einsätze der Sakra | Sakra |
| GRAPH | Verbindungen zwischen den Dingen | Karte |
| ROH, VORG | Folgen der offenen Fälle · Vorgänge der Woche | Fälle, Motoren |
| WO | Woche für den Rechenkern | Fälle, Profile |
| FAELLE, VERLAUF | Fälle · Verlauf | Karte, Häuser |
| SIGNALE | die Liste bleibt, jede Zahl « nicht gelesen » | Leitstelle |
| ABLAEUFE, STUNDE, STUNDEOUT | Abläufe · diese Stunde | Ablauf-Haus, Karte |
| MOTOREN, PROFILE, EINSTELLEN | Motoren · Aufgaben der Profile · Einstellungen | Zwilling, Häuser, Einstellungen |
| D1, D2 | Häuser und Dinge der Stadt · Fälle, Profile, Signale und Abläufe | ganze Stadt |
| Z_kern, Z_vorab | Welt des Rechenkerns · Ausgangslage der Probe | Proben (keine Probe starten) |
| Z_kom, Z_ged, Z_betr | Vergleich von Plan und Ergebnis · frühere Entscheidungen · Betriebswerte | Zwilling |
| Z_bew, Z_einst, Z_profil, Z_zeit | Führung an der nächsten Schicht · Regler · Startfall des Profils · Zeitachse | ihr Ort |

Une livraison qui n'est pas dans la liste (`SAGT`) ne se montre pas elle-même : ce qui en dépend parle. Un nom manque ? Une ligne dans `SAGT`.

**Dans la page** (`seite/ungelesen.js`) : une partie nommée dans `D2.ng`, ou absente de D3, reçoit une forme vide et entre dans `UNGELESEN` ; chaque bloc qui la montre demande `UNGELESEN` avant d'écrire un nombre. Une lecture cassée qui ne nomme rien échoue, et la dernière bonne page reste. Sans le monde du Rechenkern, la page s'ouvre avec l'heure de la lecture et ne calcule aucune Probe.
**Message de l'hôte** : `nichtGelesen: [{ was, grund, stand }]`. Une simple phrase est jetée par la page.
**Épreuves** : `node abnahme/ausfall.mjs <seite> <muster> 1440|390` (page seule) et `node abnahme/ausfall-direkt.mjs <oeff> <muster>` (page dans l'app).

**Une lecture que l'app avale** (elle rend `[]` ou `null`) : l'auteur d'un Teil n'a rien à faire. `frisch.js` surveille les clés `app_state`, `gefallen.js` les tables et les fonctions serveur. Un Teil qui livre lui-même `null` et sa raison le déclare : `sagtSelbst: true`. Une source sans mot humain : une ligne dans `EIGENE` (`gefallen.js`).
