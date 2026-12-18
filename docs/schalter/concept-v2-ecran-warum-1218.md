# concept:v2_ecran_warum_1218 — V2 · Dossier : « Warum? », liens profonds et retour (lot C, étude V2·1 §16)

**Clé** : `read_from["concept:v2_ecran_warum_1218"] = "an"` — AUS par défaut (absente). Lue par `src/modules/v2/ansicht/warum/schalter.js` (`v2WarumAn`).
N'agit que là où `concept:v2_ecran_dossier_1217` est AN (et, pour le lien depuis le planning, `concept:v2_ecran_wochenplan_1217`).

**Rückweg** : clé absente ou ≠ "an" → le Dossier et le Wochenplan rendent exactement ce qu'ils rendaient (montage par `warum/hooks.jsx`, lignes existantes complétées seulement : garde ecrans-echt-1218) (relevé à l'octet sur d6d256a42d : `warum/__tests__/warum-aus-1218.test.jsx`), aucun lien n'est lu dans l'adresse, rien n'est gardé dans l'onglet.

## Ce que fait la clé (sur la COPIE 17.2, données inventées, mêmes ids que Lage / Wochenplan / Dossier)
- **6 · Warum?** dans le Dossier, pour la Schicht choisie (A ou B) :
  - la chaîne Bedarf → Einsatz → Schicht und Posten → Team und Reserve → Bedingungen → Ausführung → Leistungsnachweis → Freigabe → Bilanz → Rechnung → Zahlungseingang ; ce qui n'est pas encore arrivé dit « noch nicht », jamais un chiffre ; la réserve vient du Machbarkeitsnachweis, sinon « nicht gemessen » ;
  - les conditions en trois listes **geprüft · offen · unbekannt**, chacune avec « zur Quelle » : le module (Wochenplan → `plan`, Qualifikationen → `stamm`, Abwesenheiten → `abwesenheiten`, Fahrzeuge → `fzteam`, Betten → `unterkunft`) et le contexte Tag · Baustelle · Schicht ; sans porte de navigation (Wochenplan) le bouton est désactivé, jamais un lien mort ; jamais la paie ;
  - **Was hängt davon ab?** : depuis une personne, toutes les Schichten qui en dépendent (`dossier/graph.js wasHaengtAb`, relations datées `dossier/beziehung.js`), avec les MÊMES ids pour chaque service ;
  - le **Machbarkeitsnachweis** pour la Disposition (`szenario/nachweis.js` sur `gesamtPruefen`) : état, certitude, avec qui, réserve, première Frist à risque (heure de Berlin), alternative testée ;
  - **Link zu dieser Schicht kopieren** : `?v2dossier=1&tag=…&baustelle=…&schicht=…&sz=…&y=…&v=<version>` ; l'instantané de cette version est gardé dans l'onglet (sessionStorage, jamais en base).
- **Wochenplan → Dossier → retour** : « Im Dossier ansehen » ouvre le dossier sur la Schicht touchée ; « Dossier schließen » (dans le dossier ou dans la bande) rend la sélection, la position de lecture et le focus. Un lien profond dans l'adresse ouvre directement le dossier sur sa Schicht.
- **Lien périmé** : si la version du lien n'est plus celle du monde, bandeau « Dieser Link zeigt einen älteren Stand » avec le résumé des changements (`anschluss/neuberechnen.js aenderungenErkennen` sur l'instantané) ou « Änderungen nicht gelesen » sans instantané ; « Aktuelle Version öffnen ».
- **Sans droit** (`darf` faux) : aucun nom ni motif, seulement « nicht freigegeben ».

Rien n'est écrit ni envoyé. Paie : rien lu. Aucune migration.

**Pas encore (dit honnêtement)** : les verbes de la MZ qui ouvrent le module (E1-385, 386) attendent que la MZ soit dans la pose ; la tuile de la Lage → dossier + période (E1-155) reste sur l'ouverture en place d'aujourd'hui ; le changement de période pendant un calcul (E1-396) n'a pas de cas sur la copie (calcul synchrone).

**Bancs** : `src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx`, `warum-aus-1218.test.jsx`, `warum-1218-chromium.test.js` (captures `docs/v2-1217/warum/captures`), en `TZ=UTC` et `TZ=Europe/Berlin`.
