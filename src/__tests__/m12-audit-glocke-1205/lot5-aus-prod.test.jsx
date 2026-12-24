// ============================================================
//  M12 · lot 5 « emoji des composants communs » (05.12) — clé ui:emoji_gemeinsam_1205 : AUS = PROD, au caractère près.
//  ① Chaque composant commun touché, rendu sous AUS dans plusieurs états, donne EXACTEMENT le HTML de la prod
//     (lot5-aus-prod.json, écrit par CE banc sur l'arbre de la prod m3/train25-1205 @9a974c34a3 :
//     LOT5_PROD_SCHREIBEN=1 npx vitest run <ce fichier>). Ce banc n'importe RIEN du lot 5 : il tourne tel quel sur la prod.
//  ② L'inventaire : la liste complète des écrans qui montent chacun de ces composants (directement ou par un
//     composant porteur). Un écran qui s'y ajoute ou s'en retire rougit ici : la liste se tient à jour.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ListenFilter from "../../modules/gemeinsam/ListenFilter.jsx";
import ModulSuche from "../../modules/gemeinsam/ModulSuche.jsx";
import ModulNavigation from "../../modules/gemeinsam/ModulNavigation.jsx";
import { navStart } from "../../modules/gemeinsam/modulNavigation.js";
import FilterSuche from "../../modules/suche/FilterSuche.jsx";
import VerbundenKnopf from "../../modules/smart/components/VerbundenKnopf.jsx";
import { QrCode } from "../../components/QrCode.jsx";

const FIXTURE = path.resolve("src/__tests__/m12-audit-glocke-1205/lot5-aus-prod.json");
const leer = () => {};
const lf = (q, treffer, gesamt) => ({ q, setQ: leer, aktiv: !!q, treffer, gesamt });
const nav = (teil = {}) => { const z = { ...navStart({ gruppe: "baustelle" }), kw: { jahr: 2026, kw: 44 }, ...teil };
  return { modulId: "probe", ...z, schmal: !!teil.schmal, aktiveFilter: 0, setSuche: leer, setFilter: leer, filterLeeren: leer, setGruppe: leer,
    setKw: leer, kwSchritt: leer, kwHeute: leer, setSheetOffen: leer, zuruecksetzen: leer }; };
const NAVP = { suche: "Artikel, Baustelle suchen", filter: [{ id: "art", label: "Buchung", optionen: ["Ausgabe", "Rückgabe"] }],
  gruppen: [{ id: "baustelle", label: "Baustelle" }], kw: true, zaehler: { treffer: 3, gesamt: 9, einheit: "Buchungen" }, leer: "Nichts gefunden." };

/** Les états rendus : [nom, élément]. */
const FAELLE = [
  ["ListenFilter leer", h(ListenFilter, { lf: lf("", 5, 5), label: "Fahrzeuge filtern", platzhalter: "Kennzeichen …" })],
  ["ListenFilter aktiv", h(ListenFilter, { lf: lf("XX", 2, 5), label: "Fahrzeuge filtern" })],
  ["ListenFilter ohne Treffer", h(ListenFilter, { lf: lf("ZZ", 0, 5), label: "Kosten filtern", einheit: ["Posten", "Posten"] })],
  ["ModulSuche", h(ModulSuche, { modulId: "fuhrpark", quellen: [], label: "Fuhrpark durchsuchen", platzhalter: "Kennzeichen suchen", kurz: "Suchen" })],
  ["ModulSuche ohne Tastatur", h(ModulSuche, { modulId: "material", quellen: [], label: "Material durchsuchen", tastatur: false })],
  ["ModulNavigation breit", h(ModulNavigation, { nav: nav(), ...NAVP })],
  ["ModulNavigation schmal", h(ModulNavigation, { nav: nav({ schmal: true }), ...NAVP })],
  ["ModulNavigation ohne Suche", h(ModulNavigation, { nav: nav(), ...NAVP, suche: false })],
  ["FilterSuche leer", h(FilterSuche, { wert: "", setzen: leer, platzhalter: "Suchen …", label: "Suche" })],
  ["FilterSuche Wert", h(FilterSuche, { wert: "Bau", setzen: leer, label: "Suche", inputClass: "inp" })],
  ["VerbundenKnopf", h(VerbundenKnopf, { objekt: { art: "fahrzeug", id: "F-1" }, an: true })],
  ["VerbundenKnopf aus", h(VerbundenKnopf, { objekt: { art: "fahrzeug", id: "F-1" }, an: false })],
  ["QrCode Badge (Sheet)", h(QrCode, { value: "https://example.invalid/fz/F-1", size: 96, label: "XX-AB 101", badge: "🚗" })],
];

describe("lot 5 · ① AUS = prod, au caractère près", () => {
  const ist = Object.fromEntries(FAELLE.map(([n, el]) => [n, renderToStaticMarkup(el)]));
  if (process.env.LOT5_PROD_SCHREIBEN) {
    it("écrit l'empreinte de la prod", () => { fs.writeFileSync(FIXTURE, JSON.stringify(ist, null, 1) + "\n"); expect(Object.keys(ist).length).toBe(FAELLE.length); });
    return;
  }
  const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
  it("les mêmes états qu'à la prod", () => expect(Object.keys(ist)).toEqual(Object.keys(soll)));
  for (const [n] of FAELLE) it(`${n} : même HTML que la prod`, () => expect(ist[n]).toBe(soll[n]));
  it("la loupe 🔍 et « 🔗 Verbunden » de la prod sont bien là sous AUS (le banc voit ce que le lot change)", () => {
    expect(ist["ListenFilter leer"]).toContain('aria-hidden="true">🔍</span>');
    expect(ist["ModulSuche"]).toContain('aria-hidden="true">🔍</span>');
    expect(ist["ModulNavigation breit"]).toContain('aria-hidden="true">🔍</span>');
    expect(ist["FilterSuche leer"]).toContain('aria-hidden="true">🔍</span>');
    expect(ist["VerbundenKnopf"]).toMatch(/🔗 (<!-- -->)?Verbunden/);
    expect(ist["QrCode Badge (Sheet)"]).toContain(">🚗</span>");
  });
});

// ② L'inventaire (05.12, M12) — composant → fichiers qui le montent (hors bancs). Les porteurs (SucheKopf, FuhrparkSuche)
//    montent ModulSuche pour leurs écrans, listés à part.
export const INVENTAR = {
  VerbundenKnopf: ["src/modules/assistent/components/AntwortDimensionen.jsx", "src/modules/fuhrpark/components/FuhrparkBereich.jsx",
    "src/modules/ln/components/LnwTab.jsx", "src/modules/lohn/components/LohnBereich.jsx", "src/modules/smart/components/DossierSchirm.jsx",
    "src/modules/verwaltung/components/VerwaltungBereich.jsx", "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx",
    "src/modules/zwillingRegler/premium/BandFaelle.jsx", "src/modules/ln/components/BoxKarte.jsx", "src/modules/projekte/components/AkteAnsicht.jsx",
    "src/legacy/App.jsx", "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "src/modules/material/components/MaterialVerfolgung.jsx",   // 24.12 : Artikel, Fahrt, Projekt, Unterkunft (même clé ; AUS : rien)
    "src/modules/projekte/components/ProjekteBereich.jsx", "src/modules/unterkunft/components/UnterkunftHaeuser.jsx"],   // S4-VERBUNDEN 23.12 : la LN-Karte et l'Akte (clé josan:zwilling_eins_1223 ; AUS : rien)   // A1 24.12 : les lignes de la bande premium vivent dans BandFaelle.jsx   // Z1 D1 (13.12) : la même bande en premium (clé zwilling:premium_ueberall_1213) monte le même fil « Verbunden »   // Z1 5b (13.12) : la bande Zwilling de l'étape 5 monte le fil « Verbunden » (clé zwilling:modul_band_1213 ; AUS : rien)
  ListenFilter: ["src/modules/fuhrpark/components/FuhrparkBereich.jsx"],
  ModulSuche: ["src/modules/fuhrpark/suche/FuhrparkSuche.jsx", "src/modules/suche/SucheKopf.jsx"],
  SucheKopf: ["src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/antraege/components/SonstigeAntraegeBereich.jsx",
    "src/modules/audit/components/QmUebersicht.jsx", "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx",
    "src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx", "src/modules/koordination/components/Entscheidungsfeld.jsx",
    "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx", "src/modules/ln/components/LnManagementView.jsx",
    "src/modules/material/components/MaterialModulKopf.jsx", "src/modules/projekte/components/ProjekteBereich.jsx",
    "src/modules/statistik/components/StatistikBereich.jsx", "src/modules/unterkunft/components/UnterkunftBereich.jsx",
    "src/modules/verwaltung/components/PersonalSuche.jsx"],
  FuhrparkSuche: ["src/modules/fuhrpark/components/FuhrparkBereich.jsx"],
  ModulNavigation: ["src/modules/kraftstoff/components/KraftstoffNavigationsListe.jsx", "src/modules/ln/components/LnEingangTafel.jsx",
    "src/modules/material/components/MaterialBaustellen.jsx", "src/modules/unterkunft/components/UnterkunftBedarf.jsx",
    "src/modules/unterkunft/components/UnterkunftWoche.jsx",
    // KwSchalter seul (export nommé, sans loupe) : inchangé, listé pour que l'inventaire soit complet
    "src/modules/ln/components/LnZentrale.jsx", "src/modules/gemeinsam/AusgabeRueckgabe.jsx"],
  FilterSuche: ["src/legacy/App.jsx", "src/modules/dateien/components/BaustellenPostfach.jsx", "src/modules/datencenter/components/DatencenterView.jsx",
    "src/modules/datencenter/components/DokumentWaehler.jsx", "src/modules/koordination/components/TeamleiterBereich.jsx",
    "src/modules/material/components/MaterialVerfolgung.jsx"],
  QrCode_Sheet: ["src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx"],
  // QrCode à l'écran avec un badge, HORS lot 5 (décision M3 : seul le sheet du Fuhrpark) — inchangés, listés au rapport
  QrCode_Badge_Ecran: ["src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", "src/modules/material/components/BaustellenQr.jsx",
    "src/modules/material/components/MaterialAktionSheet.jsx", "src/modules/material/components/MaterialMaBereich.jsx",
    "src/modules/material/components/MaterialVerfolgung.jsx"],
};

function alleQuellen(d = "src", aus = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") alleQuellen(p, aus); }
    // `.basis-entlasten-<pid>-…` : copie d'un instant du banc entlasten-1215, pas une source de l'app
    else if (!e.name.startsWith(".basis-entlasten-") && /\.(jsx?|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) aus.push(p.split(path.sep).join("/"));
  }
  return aus;
}
describe("lot 5 · ② l'inventaire des écrans est complet", () => {
  const quellen = alleQuellen().map((p) => [p, fs.readFileSync(p, "utf8")]);
  const monteurs = (name) => quellen.filter(([p, t]) => !p.endsWith("/" + name + ".jsx")
    && (new RegExp(`from ["'][^"']*/${name}(\\.jsx)?["']`).test(t) || new RegExp(`import\\(["'][^"']*/${name}\\.jsx["']\\)`).test(t))).map(([p]) => p).sort();
  for (const k of ["VerbundenKnopf", "ListenFilter", "ModulSuche", "SucheKopf", "FuhrparkSuche", "ModulNavigation", "FilterSuche"])
    it(`${k} : la liste des écrans qui le montent`, () => expect(monteurs(k)).toEqual([...INVENTAR[k]].sort()));
  it("QrCode à l'écran avec un badge : la liste (le lot 5 ne change que le sheet du Fuhrpark ; les étiquettes imprimées passent par druckeQrEtiketten)", () => {
    const treffer = quellen.filter(([, t]) => /<QrCode\b[^>]*\bbadge=/.test(t)).map(([p]) => p).sort();
    expect(treffer).toEqual([...INVENTAR.QrCode_Badge_Ecran].sort());
  });
});
