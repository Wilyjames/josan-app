# concept:v2_ecran_lage_voll_1218 — V2 · la Lage complète (maquette du poste de direction, concept 10.2 ; plan 1217, V2-TERRAIN LOT 3)

**Clé** : `read_from["concept:v2_ecran_lage_voll_1218"] = "an"` — AUS par défaut. Effective seulement avec `concept:v2_ecran_lage_1217`.
Lue par `src/modules/v2/ansicht/lage/schalter.js` (`lageVollAn`) ; montée par `src/modules/v2/ansicht/V2LageKopf.jsx`
(ligne `return …` complétée : à la place du haut de Lage). Leitstand.jsx reste à l'octet.

**Rückweg** : clé absente ou ≠ "an" → V2LageKopf rend le haut de Lage de la fenêtre V2, tel quel.

**Profil** : Geschäftsführung und Administrator — wie die Lage, über der die Zeile steht (Profile chefin und master, `src/modules/smart/components/Lage.jsx:432`), nur mit den Rechten des Profils gefiltert (`src/modules/v2/anschluss/lageTor.js`).

## Ce que fait la clé (étude V2-1 §16 Lot B ; E1-040, 050, 079, 080, 201, 218–224, 229, 362, 364, 365, 366, 400)
- En-tête : Stand (date de lecture), état des sources (QuellenBand en réel, bandeau Kopie sinon), **Umfang ▾** (Unternehmen / une Baustelle :
  filtre APRÈS le calcul), bascule **Festgestellt | Prognose | Simulation** (Simulation = copie avec renfort fictif, bandeau permanent
  « Simulation · keine Änderungen am Einsatzplan »).
- Bloc « 69 Std. noch zu klären » (lageKopf, R51) + « davon fällig » (zeit/zahlen `planBestaetigung`) ; trois gestes : **Schichten prüfen**
  (vue Unbestätigt existante), **Offene Schichten** et **Überfällige** (liste V2 par Schicht, depuis `einsaetze` de la Lage). Les stornos
  ne sont pas dans cette chaîne : dit à l'écran.
- **Einsätze** blockiert / fragil / bereit, compteurs, ordre expliqué (`reihenfolge`) ; volet **Ausgewählte Entscheidung** (site, plage,
  rôle en défaut, temps jusqu'au début, titulaire et relais « nicht gelesen » : aucune source, Reihenfolge, Warum?, sources, Varianten öffnen
  = Dossier 17.2 si sa clé est AN). Grand écran : liste et volet côte à côte, la sélection ne perd pas la liste.
- **Kennzahlen** : Bedarfsdeckung (« Basis Plan »), Einsatzbereitschaft (Teilteams, Quelle unbekannt), Dokumentdeckung.
- **Kette der Stunde** : 7 maillons, « nicht gemessen » jamais 0, le 6 (Freigegeben) jamais lu ; maillon 2 : Posten offen, Teams vollständig.
- **Zeitleiste** : Historie, Jetzt, 24 Std., 7 Tage, 30 Tage, 90 Tage ; au-delà de la semaine lue : « nicht gelesen ».
- **Experte** : version / rechnungsId, fenêtre, stand, règles appliquées, sources, objets de la rechnung.

Données : `datenWahl` (concept:v2_echte_daten_1217) — copie 17.2 (lue « Mo 14.12.2026, 18:00 ») ou `v2Lage` réel.
Rien n'est écrit, envoyé ni affecté. Aucune migration. Paie : rien lu.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Allumage-Reihenfolge der V2-Bildschirme; Voraussetzung: concept:v2_ecran_lage_1217 AN.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
