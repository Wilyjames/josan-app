# concept:v2_vergleich_1219 — V2 · comparaison V1 ↔ V2 sur la même population, registre des différences (R11 ; concept 17.3, 17.4 ; compte 2, C2-VERGLEICH, lot F2)

**Clé** : `read_from["concept:v2_vergleich_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/vergleich/schalter.js` (`v2VergleichAn`).
**Profil** : Geschäftsführung (chefin), Administrator (master) und Einsatzleiter (Disposition) lesen den Vergleich; kein Bildschirm in diesem Lot — eine spätere Anzeige läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`).
**Empfehlung: an** — calcul en lecture seule : rien n'est écrit, envoyé ni affecté. A31 (19.12) : l'écran « Pilot » (`ansicht/pilot/V2Pilot.jsx`, Geschäftsführung + Administrator, derrière `concept:v2_pilot_1219`) l'appelle par `ansicht/pilot/pilotDaten.js`, seulement si cette clé est « an ».

**Rückweg** : clé absente ou ≠ "an" → personne n'appelle `src/modules/v2/vergleich/` : hors du module, seuls `V2Pilot.jsx` (la clé elle-même) et `pilotDaten.js` l'importent, et l'écran Pilot rend alors exactement le composant d'hier (bancs `vergleich-r11-1219` ③ et `a31-pilot-daten-1219` ①) → app identique à l'octet.
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant de paie n'est lu ni calculé ; aucun projet, Auftrag, Nachtrag ni Angebot n'est touché.

## Ce que la clé ouvre
- `vergleich/vergleich.js` `v1v2Vergleichen` (pur, seul import : kern) : la réponse V1 « Diese Woche prüfen » (Machbarkeit) et le verdict
  V2, Schicht par Schicht, sur la MÊME semaine.
  - **Population** : les Schichten de la semaine V2 ; une Schicht que la V1 juge et que la V2 ne connaît pas → « nur V1 » (anderer Umfang, wichtig).
  - **Classes** : Lücke → nicht möglich · zu bestätigen → zu bestätigen · gedeckt → bereit · sans poste ouvert → bereit (la V1 ne
    contrôle pas la Besetzung, le registre le dit) · « nicht beurteilbar » → nicht vergleichbar (motif proposé : fehlende Daten).
  - **Sens** : V2 strenger / V2 milder ; **wichtig** = bereit ↔ nicht möglich (deux paliers), ou « nur V1 ».
  - **Registre** : une ligne par différence, au format de la fiche 17.4 (`pilot/plan.js` `abweichungAnlegen`, c2-pilot) : aktuell (V1),
    v2, versionen (rechnungsId de la base lue + état des sources), motif, `entscheidung: null`, `begruendung: null`.
  - **Motif** : PROPOSÉ seulement quand il est certain par construction — « fehlende Daten » (la Fachprüfung V2 égale la V1, l'écart vient
    seulement de sources non lues) ; « anderer Umfang » (Personal comme la V1, l'écart vient d'un domaine que la V1 ne juge pas :
    Fahrzeug, Unterkunft, Material ; ou Schicht « nur V1 »). Sinon « offen – vom Verantwortlichen einzuordnen ». Les 6 motifs : mêmes clés
    que `pilot/plan.js` `MOTIVE`.
  - **Critère 17.3 (phase Comparaison)** : « Alle wichtigen Abweichungen erklärt oder korrigiert » — erfüllt seulement si aucune
    différence importante n'est sans décision.
  - Rien de lu → « nicht gemessen » avec la raison, jamais 0.
- `vergleich/echt.js` `vergleichEcht(lauf, verdikte)` : la semaine réelle ; l'appelant, un lecteur `LAUF_LESER` de l'anschluss
  (BESOIN COMPTE 1 au montage), passe `lauf(stand, { heute })` et `echteVerdikte(stand, { heute })` puis filtre par `vergleichSicht`
  (lecture seule ; le module n'importe pas `anschluss/echt.js`, règle sicht-1218 ④). La V1 n'existe que si l'outil `wochePruefen` est déposé (`anschluss/werkzeugTor.js`) ; sinon « nicht gemessen ».

## Valeurs par défaut posées (§2bis) et leur source
| Valeur | Défaut | Source |
|---|---|---|
| Population | la semaine montrée par la V2, J−1/J+1 lus pour le repos (comme `lauf`) | concept 17.3 « lecture parallèle des résultats actuels et V2 » ; 17.4 « une semaine » |
| Écart important | deux paliers (bereit ↔ nicht möglich) ou Schicht « nur V1 » | concept 17.3 « divergences importantes » ; 18.6 « faux prêts » |
| Motif | proposé seulement si certain (2 règles ci-dessus), sinon offen | concept 17.4 « décision motivée du responsable » : la machine ne tranche pas à sa place |
| Critère de poursuite | 0 écart important sans décision | concept 17.3, ligne « Comparaison » |

## Signal (BESOIN COMPTE 1)
Écart important sans décision > 0 → un type à ajouter dans `src/modules/signale1216/signalPlan.js` (zone du compte 1) :
`v2_vergleich_abweichung` · an: einsatzleiter (Disposition), chefin · kanal: digest · frist: { wt: 1 } · familie: v2_vergleich.

## Déjà là, non refait
- Les 6 indicateurs manquants du 18.6 : `src/modules/v2/messen/indikatoren.js` (C2-NUTZEN, `reprise/c2-nutzen-1219`).
- La fiche d'une différence, les 6 motifs, le comptage, la décision de passage : `src/modules/v2/pilot/plan.js` (C2-PILOT).
- La ligne V1 à côté de chaque verdict : `src/modules/v2/anschluss/gesamtEcht.js` `v1Machbarkeit`, `v1Zeile` (V2-RACCORD LOT 4f).

## Pas encore
Le pilote (17.4, personnes) et l'écran. Le stockage des décisions motivées : rien n'est écrit (dossier de décision = R6, compte 1).
Banc : `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js`. Aucune migration.
