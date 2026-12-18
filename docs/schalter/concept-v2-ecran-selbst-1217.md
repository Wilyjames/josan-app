# concept:v2_ecran_selbst_1217 — V2 · écran « Selbstständigkeit » : par domaine, et un Stopp par domaine (plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ecran_selbst_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/schalter.js` (`v2SelbstAn`) ; montée dans `src/modules/zwillingRegler/etape7/ReglerSeite.jsx`
(onglet « Selbstständigkeit », sous les cinq choix d'aujourd'hui, ligne existante complétée ; en Übung : lecture seule).

**Profil** : Geschäftsführung — Stopp je Bereich nur durch die Geschäftsführung (Entscheidung der Koordination 17.12) ; Seite in der Zwilling-Steuerung.

**Rückweg** : clé absente ou ≠ "an" → `V2Selbst` rend `null` sans rien lire : l'onglet est identique à l'octet. Un Stopp
posé se défait par « Wieder starten » (la valeur d'avant) ou par les choix de domaine d'aujourd'hui.

## Ce que fait la clé (concept 14.6–14.7 ; maquette `#selbst`)
- Par domaine (Planung, Mitarbeiter & Baustelle, Leistungsnachweise, Projekte, Ressourcen, Verwaltung & Nachweise,
  Kommunikation, Abläufe & Netz, Zentrale) : le niveau en vigueur ; « losgeschickt » = les exécutions du jour de la trace
  existante (`netz_automatik_heute`, `zwilling_automatik_alle_heute`) ; « beantwortet » et « mit Nachweis geschlossen » :
  aucune source dans l'app → « nicht gemessen », jamais 0.
- **Stopp** : le niveau du domaine passe à 1 « Ich informiere » par la porte EXISTANTE `zwilling_selbststaendigkeit_setzen`
  (`selbst/selbst.js` `selbstPorten`) — plus de nouveaux départs, ce qui est parti reste vérifiable. **Geschäftsführung
  seule** (décision 3 de la coordination ; la porte serveur le vérifie aussi). Aucun geste nouveau, aucune migration.
- Lohn (toujours Stufe 1) et Geld · Lexoffice (jamais automatique) : « ausgeschlossen », sans Stopp.

Paie : rien lu, rien écrit.
