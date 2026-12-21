# fix:lesen_ohne_schreiben_1219 — regarder un écran n'écrit rien : sentinelles Material et Fuhrpark sous droit

**Clé** : `read_from["fix:lesen_ohne_schreiben_1219"] = "an"` — AUS par défaut (absente). Client seulement, aucune migration,
aucun réseau de plus. **Empfehlung: an** (point d'audit final O1 « écritures à l'affichage » ; même règle que W1-k
`unterkunftWaechterAktiv` / `kraftstoffWaechterAktiv`, déjà vraie pour Unterkunft, Kraftstoff et l'AU).
Inventaire complet des écritures déclenchées par un simple affichage : `docs/plan-1217/terrain/LESEN-OHNE-SCHREIBEN-1219.md`.

**Profil** : Alle Büro-Profile ohne Schreibrecht Material bzw. Fuhrpark (z. B. Lohn, QM, Statistiker, Teamleiter, Verwaltung, Kraftstoff, LNB, Unterkunft, Fahrgemeinschaft, Projektmanager) — sie lösen beim bloßen Ansehen keine Glocken mehr aus. Profile mit Schreibrecht (Material: master, chefin, einsatzleiter, material ; Fuhrpark: master, chefin, fuhrpark ; oder laut Rechte-Tabelle) unverändert. Mitarbeiter unverändert (die Sentinellen sitzen nur in der Dispo-Schale). Rechte unverändert, kein Lohn.

**Ce que fait la clé AN** (aucune ligne ajoutée dans les deux sentinelles, lignes complétées ; `App.jsx` intact) :

| Sentinelle | Avant (tout profil de bureau qui ouvre l'app) | Après (AN) |
|---|---|---|
| `MaterialWaechter.jsx` (coque Dispo, montée sans porte) | pose / retire « Rückgabe fällig », « Mindestbestand », « Material geplant », retire « Material übernommen » | seulement chez qui a `schreiben.material` (`darfSchreiben`, table puis standard). Le constat Zwilling `material_nachbestell_radar` (lecture) reste chez tous |
| `FuhrparkWaechter.jsx` (TÜV) + `useFahrzeugBedarfGlocke` + `useOhneUebergabeGlocke` + `FuehrerscheinWaechter` | pose / retire les cloches TÜV, Bedarf, Übergabe, Führerschein | seulement chez qui a `schreiben.fuhrpark` ; sans le droit, la sentinelle lit la flotte par un `useFuhrpark` local (ligne d'import complétée) qui la rend « nicht gelesen » (`geladen: false`) : chacune de ses écritures sort sur ce garde existant |

Le profil vient de `verlaufAkteur().drole` (posé par App.jsx à la connexion, même source que les portes des repositories) ;
acteur pas encore connu → rien ne s'écrit, la sentinelle attend (`aufAkteur`). Code : `src/lib/waechterGate.js`
(`materialWaechterAktiv`, `fuhrparkWaechterAktiv`, `quelleNurMitRecht`), `src/lib/akteurDrole.js` (lecture seule).
Les cloches restent posées par les profils qui ont le droit (et, sous les clés serveur déjà AN, par le serveur).

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « true », vide) → l'app d'hier à l'octet : `materialWaechterAktiv`
et `fuhrparkWaechterAktiv` rendent `true`, `quelleNurMitRecht` rend le MÊME objet ; les lots envoyés, balayages et retraits
sont ceux d'hier (banc ①, empreintes contre b1eebe51f3). Rien n'est écrit par la clé : après son arrêt, rien ne reste.

**Banc** : `src/__tests__/terrain-o1/lesen-ohne-schreiben-1219.test.jsx` (UTC + Europe/Berlin, sous surveillant de paie) ;
voisins rejoués : `src/__tests__/m10-t45/t45-client-aus-an.test.jsx`, `src/__tests__/w1k-waechter-gate.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun écran ni fichier de paie n'est touché ni ouvert.
