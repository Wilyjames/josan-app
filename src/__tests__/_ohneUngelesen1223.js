// A4 23.12.2026 — ce que « une source non lue n'est pas une source vide » ajoute, sur des lignes existantes de FahrzeugBedarf.jsx (lib/quellenGelesen1223.js).
// Les bancs « ligne à ligne contre la prod » le retirent, au caractère près, avant de comparer. Preuve : a4-quellen-ungelesen-1223.test.jsx.
export const UNGELESEN_FAHRZEUGBEDARF = Object.freeze([
  "useUrteilMoeglich } from \"../../../lib/quellenGelesen1223.js\"; import { LeseFehlerHinweis } from \"../../../components/LeseFehler.jsx\"; import PlanNichtGelesen from \"../../gemeinsam/PlanNichtGelesen.jsx\"; import { ",
  " const kann = useUrteilMoeglich(data && data.weeks, mitarbeiter);",
  " if (!kann.plan || !kann.stamm) return <div className=\"kf-lt rf-fuhrpark rf-fuhrpark-bedarf\" data-anker=\"fzbedarf\"><section className=\"sec\"><div className=\"sec-h\"><span className=\"sec-n\">{secIkone(\"🚗\")}</span><span className=\"sec-t\">{tt(\"Fahrzeugbedarf aus dem Wochenplan\")}</span></div><div className=\"sec-b\">{kann.plan ? <LeseFehlerHinweis quelle=\"app:stammdaten\" className=\"hint\" /> : <PlanNichtGelesen weeks={(data && data.weeks) || []} className=\"hint\" />}</div></section></div>;   // A4 23.12 : non lu ≠ « 0/0 gedeckt »",
]);
/** 24.12 : la semaine du Rückblick défile dans la boîte commune — une classe sur une ligne existante, rien d'autre. */
const BOX_1224 = '<div className="sec-b lange-liste">';
export const ohneUngelesen = (s) => UNGELESEN_FAHRZEUGBEDARF.reduce((t, k) => t.split(k).join(""), s).replace(BOX_1224, '<div className="sec-b">');
/** SonstigeAntraegeBereich.jsx (24.12) : un identifiant nu devient « Name nicht gelesen » tant que la liste du personnel n'est pas lue. */
export const ohneUngelesenAntraege = (s) => s.replace(' import { namenUngelesen } from "../../verwaltung/nameUngelesen1223.js";', "")
  .replace('fb || (id && namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : id) || "—";', 'fb || id || "—";');
