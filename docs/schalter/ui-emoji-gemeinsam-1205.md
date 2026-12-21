# Clé `ui:emoji_gemeinsam_1205` — lot 5 « emoji des composants communs » (M12, 05.12.2026)

État livré : **AUS** (clé absente de `read_from`). Clé **client** seule : aucune migration.
Base : `m3/train25-1205` @9a974c34a3 (contient le lot 4). Indépendante des clés des lots 3 et 4.

| Composant commun | Sous la clé AN | AUS |
|---|---|---|
| `gemeinsam/ListenFilter.jsx`, `gemeinsam/ModulSuche.jsx`, `gemeinsam/ModulNavigation.jsx`, `suche/FilterSuche.jsx` : la loupe `.fsearch-ic` | icône `suche` (LinienIcon) | 🔍, au caractère près |
| `smart/components/VerbundenKnopf.jsx` : « 🔗 Verbunden » | icône `link` puis « Verbunden » | « 🔗 Verbunden » |
| Badge du QR **à l'écran** du sheet de protocole (`fuhrpark/components/FahrzeugProtokollSheet.jsx`, appelant de `QrCode`) | icône `auto` | 🚗 |

**Inchangés** : `src/components/QrCode.jsx` et les étiquettes **imprimées** (`druckeQrEtiketten`, badge 🚗 du Fuhrpark, 🏗 et icônes de catégorie du Material) ; les badges QR à l'écran du Material (hors lot) ; App.jsx, styles.js, roles.js, AuthGate.jsx, CSS communs, lohn.js.

## Écrans qui montent ces composants
Liste tenue par le banc `lot5-aus-prod` (② l'inventaire ; un écran qui s'ajoute le rougit) :
- **VerbundenKnopf** : assistent/AntwortDimensionen, fuhrpark/FuhrparkBereich, ln/LnwTab, lohn/LohnBereich, smart/DossierSchirm, verwaltung/VerwaltungBereich.
- **ListenFilter** : fuhrpark/FuhrparkBereich.
- **ModulSuche** : fuhrpark/suche/FuhrparkSuche (→ FuhrparkBereich), suche/SucheKopf (→ abwesenheit/AbwesenheitenView, antraege/SonstigeAntraegeBereich, audit/QmUebersicht, bestaetigung/UnbestaetigtBoard, durchfuehrung/DurchfuehrungBoard, koordination/Entscheidungsfeld, kraftstoff/KraftstoffLeitstand, ln/LnManagementView, material/MaterialModulKopf, projekte/ProjekteBereich, statistik/StatistikBereich, unterkunft/UnterkunftBereich, verwaltung/PersonalSuche).
- **ModulNavigation** (la loupe) : kraftstoff/KraftstoffNavigationsListe, ln/LnEingangTafel, material/MaterialBaustellen, unterkunft/UnterkunftBedarf, unterkunft/UnterkunftWoche ; `KwSchalter` seul (sans loupe, inchangé) : ln/LnZentrale, gemeinsam/AusgabeRueckgabe.
- **FilterSuche** : legacy/App.jsx, dateien/BaustellenPostfach, datencenter/DatencenterView, datencenter/DokumentWaehler, koordination/TeamleiterBereich, material/MaterialVerfolgung.

## Gestes (M3)
1. Front : après le train25. Aucune migration.
2. Allumer `read_from["ui:emoji_gemeinsam_1205"] = "an"` (staging, puis prod) au GO.

## Retour arrière
Éteindre la clé : AUS = la prod au caractère près.

Bancs : `src/__tests__/m12-audit-glocke-1205/` (lot5-aus-prod + lot5-aus-prod.json, lot5-an).
