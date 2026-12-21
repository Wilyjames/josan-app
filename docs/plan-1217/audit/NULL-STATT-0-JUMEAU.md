# AUDIT « nicht gelesen / nicht gemessen ≠ 0 » — écrans du jumeau (zwillingMa, zwillingRegler, Mein Zwilling, Netz-Cockpit, Kraftstoff-Leitstand) et pupitre du Planspiel (QUELLEN, 18.12.2026)

Généré par `node scripts/quellen-1218/null-statt-0.mjs --wurzeln src/modules/zwillingMa,src/modules/zwillingRegler,src/modules/planspiel1215/host/pupitre --dateien src/modules/tagesbericht/components/MeinZwilling.jsx,src/modules/tagesbericht/components/NetzCockpit.jsx,src/modules/kraftstoff/components/KraftstoffLeitstand.jsx --ziel docs/plan-1217/audit/NULL-STATT-0-JUMEAU.md --titel "écrans du jumeau (zwillingMa, zwillingRegler, Mein Zwilling, Netz-Cockpit, Kraftstoff-Leitstand) et pupitre du Planspiel"` : chaque composant exporté rendu en SSR SANS AUCUNE source lue, toutes
les clés « an » (sauf paie), pour 16 profils (BUERO + mitarbeiter). 2720 rendus.
Un « 0 » (avec ou sans unité) rendu alors qu'aucune source n'est lue est un DÉFAUT présumé (à relire : un compteur de choses
réellement comptées dans un exemple fixe n'en est pas un) ; « h » au lieu de « Std. » est un défaut d'unité.

| fichier | composant | art | valeur | contexte | profils | propriétaire |
|---|---|---|---|---|---|---|
| `src/modules/zwillingMa/ZwillingMaAnsicht.jsx` | ZwillingMaFiche | 0 ohne Quelle | `0` | 0 beim Mitarbeiter | alle | M3 |
| `src/modules/zwillingMa/ZwillingMaAnsicht.jsx` | ZwillingMaFiche | 0 ohne Quelle | `0` | 0 beim Büro | alle | M3 |
| `src/modules/zwillingMa/ZwillingMaAnsicht.jsx` | ZwillingMaFiche | 0 ohne Quelle | `0` | 0 Kettenbrüche | alle | M3 |
| `src/modules/zwillingMa/ZwillingMaAnsicht.jsx` | ZwillingMaFiche | 0 ohne Quelle | `0` | 0 | alle | M3 |
| `src/modules/zwillingRegler/reglerPremium/index.jsx` | FristenPremium | 0 ohne Quelle | `0` | 0 | alle | HOTFIX 3 |

## Non rendus sans props (35) — à couvrir par leurs bancs

| fichier | composant | raison |
|---|---|---|
| `src/modules/zwillingMa/ZwillingMaAnsicht.jsx` | ZwillingMaDarstellung | Cannot read properties of undefined (reading 'zusammenfassung') |
| `src/modules/zwillingRegler/ablaeufeNeu/AblaeufeNeu.jsx` | ReglerLinks | Cannot read properties of undefined (reading 'karte') |
| `src/modules/zwillingRegler/ablaeufeNeu/AblaeufeNeu.jsx` | NaturKarte | Cannot read properties of undefined (reading 'karten') |
| `src/modules/zwillingRegler/cockpitFuenf/VerbindungZeile.jsx` | VbZeile | Cannot read properties of undefined (reading 'titel') |
| `src/modules/zwillingRegler/components/VerteilungRegler.jsx` | Vertretungen | Cannot read properties of undefined (reading 'filter') |
| `src/modules/zwillingRegler/kettePremium/KettePremium.jsx` | LnStufen | Cannot read properties of undefined (reading 'stufen') |
| `src/modules/zwillingRegler/kettePremium/KettePremium.jsx` | LvBeobachter | Cannot read properties of undefined (reading 'projekte') |
| `src/modules/zwillingRegler/leitstand/Leitstand.jsx` | LeitstandAnsicht | Invalid time value |
| `src/modules/zwillingRegler/leitstand/ReglerF2b.jsx` | VergleichTabelle | Cannot read properties of undefined (reading 'map') |
| `src/modules/zwillingRegler/leitstandPremium/TotzeitKlar.jsx` | TotzeitKlar | Cannot read properties of undefined (reading 'key') |
| `src/modules/zwillingRegler/premium/R36Premium.jsx` | LehrenPremium | Cannot read properties of undefined (reading 'stand') |
| `src/modules/zwillingRegler/premium/R36Premium.jsx` | LueckePremium | Cannot read properties of undefined (reading 'stunden') |
| `src/modules/zwillingRegler/premium/R36Premium.jsx` | VorschlagPremium | Cannot read properties of undefined (reading 'leer') |
| `src/modules/zwillingRegler/premium/R36Premium.jsx` | GerettetPremium | Cannot read properties of undefined (reading 'gemessen') |
| `src/modules/zwillingRegler/premium/R36Premium.jsx` | RadarPremium | Cannot read properties of undefined (reading 'schwaechste') |
| `src/modules/zwillingRegler/premium/VerteilungPremium.jsx` | VerteilungZahlenPremium | Cannot read properties of undefined (reading 'gesamt') |
| `src/modules/zwillingRegler/premium/VerteilungPremium.jsx` | VertretungGruppen | karten is not a function |
| `src/modules/zwillingRegler/premium/bandPremiumReste.jsx` | ZpGehandelt | Cannot read properties of undefined (reading 'text') |
| `src/modules/zwillingRegler/premium/leitstandBausteine.jsx` | Filter | Cannot read properties of undefined (reading 'map') |
| `src/modules/zwillingRegler/q6/HebelRejeu.jsx` | HebelRejeu | Cannot read properties of undefined (reading 'element') |
| `src/modules/zwillingRegler/q6/WirktAuf.jsx` | WirktAuf | Cannot read properties of undefined (reading 'gemessen') |
| `src/modules/zwillingRegler/q6/WirktAufDatiert.jsx` | WirktAufDatiert | Cannot read properties of undefined (reading 'gemessen') |
| `src/modules/zwillingRegler/q6/Zeitregler.jsx` | Zeitregler | Invalid time value |
| `src/modules/zwillingRegler/r36/BilanzGemessen.jsx` | BilanzGemessenKarte | Cannot read properties of undefined (reading 'gemessen') |
| `src/modules/zwillingRegler/reglerPremium/GliederPremium.jsx` | GliedZeile | Cannot read properties of undefined (reading 'verlauf') |
| `src/modules/zwillingRegler/reglerPremium/UebersichtVerlaufPremium.jsx` | UebersichtPremium | Cannot read properties of undefined (reading 'matrix') |
| `src/modules/zwillingRegler/reglerPremium/index.jsx` | ZielePremium | Cannot read properties of undefined (reading 'ziele') |
| `src/modules/zwillingRegler/reglerPremium/index.jsx` | SzenarienPremium | Cannot read properties of undefined (reading 'darf_regeln') |
| `src/modules/zwillingRegler/reglerPremium/index.jsx` | UebersichtPremium | Cannot read properties of undefined (reading 'matrix') |
| `src/modules/zwillingRegler/reglerPremium/index.jsx` | Wahl | Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but  |
| `src/modules/zwillingRegler/reglerPremium/index.jsx` | FehlerHeute | Cannot read properties of undefined (reading 'code') |
| `src/modules/zwillingRegler/reglerPremium/index.jsx` | FehlerPremium | Cannot read properties of undefined (reading 'code') |
| `src/modules/zwillingRegler/verhalten/befundKnoepfe1214.jsx` | ZahlenKnoepfe | Cannot read properties of undefined (reading 'map') |
| `src/modules/planspiel1215/host/pupitre/PultRegler.jsx` | ReglerLeiste | Cannot read properties of undefined (reading 'darf') |
| `src/modules/planspiel1215/host/pupitre/PultRegler.jsx` | StufenKnoepfe | Cannot read properties of undefined (reading 'darf') |
