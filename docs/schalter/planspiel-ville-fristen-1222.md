# planspiel:ville_fristen_1222 — Planspiel : ce qui expire, dans la ville (compte 4, K11, 22.12.2026)

**Clé** : `read_from["planspiel:ville_fristen_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/plan1222/ville-fristen/schalter.js` (`villeFristenAn`), appelée par `host/spaet.js`
(`fristenAnlegen(app)`) et par `host/plan1222/hand/fenster.js` (la main « Übernehmen » sert aussi avec cette clé seule).

**Standardwerte** : clé absente = AUS. Annahmen de calcul (sur l'appareil seulement) : Freigabe 0 Min., Vorbereitung 30 Min.
(l'exemple du concept 8.4), Fahrt non lue = non déduite et dit, Reserve 0 Min.

**Retour / Rückweg** : « aus » ou absente → `fristenAnlegen` rend `app` tel quel, aucun morceau n'est chargé, la ville et ses
panneaux rendent ce qu'ils rendaient hier. Rien à défaire en base : ce paquet n'a ni table ni migration.

**Dépend de** : `planspiel:baustellen_1218` (les maisons), `concept:v2_echte_daten_1217` (Abwesenheiten et Nachweise déposés).
Aucune des deux : ce qui n'est pas lu est écrit « nicht gelesen ».

## Ce que fait la clé AN

- **Überblick** : « Was abläuft » en tête : chaque solution encore ouverte (Ersatz, Zusage, Bett, Vertrag, Kündigungsfrist,
  Nachweis, TÜV) avec « Entscheiden bis » et, à part, « Losgehen bis » et la Abfahrt ; le temps qui reste ; ce qui arrive après.
- **Fiche d'une Baustelle** : les mêmes options, pour cette Baustelle.
- **Maisons** : le temps qui reste quand une option se perd dans les 24 heures.
- Les gestes sont ceux de l'app (`plan1222/hand/`, « Übernehmen »). La liste elle-même n'écrit rien.

## Empfehlung

**Empfehlung: an** — lecture seule jusqu'au « Ja » ; les gestes passent par les chemins et les droits existants.
