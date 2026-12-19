# concept:v2_prognose_echt_1219 — V2 · §13.4 auf den echten Daten: gespeicherte Prognosen, Horizont, Fälligkeit (compte 2, I166b)

**Clé** : `read_from["concept:v2_prognose_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ansicht/prognose134/prognoseEcht.js`, `prognoseEchtAn` : « an » strict, ET `concept:v2_echte_daten_1217` « an » strict).

**Profil** : Geschäftsführung und Administrator (Recht sonder.vollzugriff; ohne Rollentabelle: chefin, master). Mitarbeiter, Lohn und alle anderen Profile: es wird nichts gelesen.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : le concept §13.4 demande que chaque prévision soit gardée
avec sa date d'émission, son horizon et son périmètre, et que l'échéance soit visible. Avec la clé, l'écran dit ce que la base a
réellement gardé ; sans elle, rien n'est montré. La photographie elle-même n'est écrite que si `n3:q2_reste_1213` est AN (clé
existante, compte 1) : sans elle, l'écran dit honnêtement « keine Prognose gespeichert ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit, réservé ni annulé ; la paie n'est ni lue ni importée
(banc : graphe d'import parcouru, aucun fichier de paie atteint). Jamais de montant, jamais de motif (la table n'en porte pas), jamais de nom.

## Ce qui est lu (SELECT seul, aucune migration, aucune porte neuve)

| Source | Champs | Règle |
|---|---|---|
| Table `public.n3_prognose_ist` (20261213660000_n3_prognose_ist.sql : `revoke all … from public, anon, authenticated` puis `grant select … to authenticated`, RLS, policy `n3_prognose_ist_lesen` = compte du bureau actif par profil principal) | iso_jahr, kw, art, genommen_am, montag, werte.defizit | KW des 12 dernières semaines et à venir, 500 lignes au plus. Par KW et genre : date d'émission, horizon (montag − genommen_am), première comparaison possible (montag + 7). KW échue → « Ergebnis unvollständig: Ist nicht gelesen ». Deux photographies ou plus d'une KW (Abdeckung) → Revision du Defizit en Schichten. Par horizon (24 Std., 7, 30, 90 Tage) : ausgegeben, fällig, 0 auswertbar, mittlerer Fehler und Bias « nicht gemessen » |

- Table illisible, erreur, exception, réponse qui n'est pas une liste → « Gespeicherte Prognosen: nicht gelesen » (jamais la Kopie, jamais 0).
- Table lue et vide → « Für diesen Zeitraum ist keine Prognose gespeichert » (valeur réelle, concept §13.5 « premier démarrage »).
- Ligne illisible (genre inconnu, date cassée, émission après la KW) → écartée et comptée (« unlesbare Zeile(n) verworfen »).

## Standardwerte (valeurs par défaut)
`WOCHEN_ZURUECK` = 12 (comme `n3_prognose_ist_lesen`, au plus 12), `MAX_ZEILEN` = 500, horizons 1 / 7 / 30 / 90 Tage
(mots de `zeit/audit13.js`). Quelle: `prognoseEcht.js`. Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_prognose_echt_1219"] = "aus"`) : `prognoseEchtLesen` rend `{ aus: true }`
sans toucher le client, `PrognoseEcht` ne rend rien ; l'hôte (`prognose134/dazu.js` `prognoseEchtDazu`) rend null : aucun hook, aucune requête, l'écran Zeit identique, à l'octet. En base : rien n'a été
écrit, aucune migration, rien à défaire (`n3_prognose_ist` reste telle quelle). Retrait complet : supprimer
`ansicht/prognose134/` (lecteur et écran) et son banc.

## Hôte (V2-RACCORD, I166b, 19.12.2026)

Monté dans l'écran Zeit (`ansicht/zeit/V2ZeitBand.jsx` `v2ZeitDazu`, ligne existante complétée), sous la Bezugszeit, **seulement
dans le monde réel** (`concept:v2_echte_daten_1217` AN ; l'écran Zeit exige aussi `concept:v2_ecran_zeit_1219` et
`concept:v2_zeit_genau_1219`). Hôte `ansicht/prognose134/PrognoseEchtHost.jsx` : le client par la porte commune
(`kern/appTor.js` `appSupabase`, déposé par `src/supabase.js` hors V2 : ni la base ni la paie importées), le profil par le lecteur
courant (`anschluss/leserHook.js`), la lecture dans l'effet (`hostLesen.js`) : tant que rien n'est lu, porte vide ou échec →
« Gespeicherte Prognosen: nicht gelesen ». Banc hôte : `src/modules/v2/ansicht/prognose134/__tests__/prognose-host-1219.test.jsx`
(AUS = octet sur 8 variantes, AN = carte sous la Bezugszeit, 0 Kopie, lecture réelle simulée, Mitarbeiter sans requête, graphe sans paie).
L'erreur par horizon de l'écran Zeit (`fehlerJeHorizont`) reste « nicht gemessen » dans le monde réel : la table ne fixe pas l'Ist
à l'avance (aucune valeur inventée) ; elle deviendra mesurable avec la migration additive demandée au compte 1 (ist_art, regel_version, quellen).

Banc : `src/__tests__/c2-prevision-glossaire-1219/prognose-echt-1219.test.jsx` (UTC et Berlin, Kopie forcée → rouge). Rapport : `docs/plan-1217/compte2/audit/PREVISION-GLOSSAIRE.md`.
