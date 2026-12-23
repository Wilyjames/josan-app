// ============================================================
//  AUDIT 18 · K3-FIX-ABWESENHEIT-REST (30.10.2026), repris au train 41
//  (couloir LU, P1 P38) derrière `urlaub:kontojahr_anzeige` (AUS par défaut).
//
//  18-K1 · Dans le compte de congés, la colonne « Übertrag verfällt » devenait
//          en édition un champ ANNÉE (`entwurf.jahr`) sans le dire : qui
//          attendait une date changeait l'année du compte.
//  18-M5 · « Genommen » se réécrit à la main à côté du registre
//          `gebuchteAntraege`. Ce qui se fait sans rien réécrire : en édition,
//          le champ dit ce que le REGISTRE compte pour l'année du compte.
//  (02-M5/02-M6 : lignes App.jsx, livrées par travail/M4/lignes ; 02-M6 = P3 P67, M3.ma-a.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { LU_SCHALTER } from "../luSchalter.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const VERW = lies("../../verwaltung/components/VerwaltungBereich.jsx");

describe("18-K1 · le champ de l'année du compte dit son nom (clé AN)", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.jahr}")) || "";
  const an = zeile.split(" : <td data-lbl")[0];

  it("la clé est `urlaub:kontojahr_anzeige`, lue à l'affichage", () => {
    expect(LU_SCHALTER.KONTOJAHR_ANZEIGE).toBe("urlaub:kontojahr_anzeige");
    expect(zeile).toMatch(/\{luAn\(LU_SCHALTER\.KONTOJAHR_ANZEIGE\) \? <td data-lbl=\{tt\("Kontojahr"\)\}>/);
  });
  it("AN : la cellule d'édition s'appelle « Kontojahr », pas « Übertrag verfällt »", () => {
    expect(an).toMatch(/data-lbl=\{tt\("Kontojahr"\)\}/);
    expect(an).toMatch(/aria-label=\{tt\("Kontojahr"\)\}/);
    expect(an).not.toMatch(/data-lbl=\{tt\("Übertrag verfällt"\)\}/);
  });
  it("AN : à côté du champ, la date de déchéance qui découle de l'année saisie", () => {
    expect(an).toMatch(/uebertragVerfaelltAm\(entwurf\.jahr/);
  });
  // A3 23.12 (R12) : le même champ ; changer l'année montre aussitôt les valeurs de cette année (kontoJahrFormular.js)
  it("AUS : la cellule d'aujourd'hui, à l'identique", () => {
    expect(zeile).toContain(' : <td data-lbl={tt("Übertrag verfällt")}><input className="inp cell w-menge" type="number" value={entwurf.jahr} onChange={(e) => setEntwurf(kontoJahrWaehlen(entwurf, vw.urlaubKonto[m.id], e.target.value, kontoOpts(m.id)))} />{luAn(LU_SCHALTER.JAHRESWECHSEL) && <>');   // P1 P37 : le champ « Hinweis » ne s'ajoute que clé urlaub:jahreswechsel_18h AN
  });
});

describe("18-M5 · le champ « Genommen » montre le registre à côté (clé AN)", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.genommen}")) || "";
  it("le registre de l'année du compte est lu par `gebuchteUrlaubstage`, seulement clé AN", () => {
    expect(VERW).toMatch(/gebuchteTageImJahr,/);
    expect(zeile).toMatch(/\{luAn\(LU_SCHALTER\.KONTOJAHR_ANZEIGE\) && \(\(\) => \{ const reg = gebuchteTageImJahr\(vw\.urlaubKonto\[m\.id\], entwurf\.jahr\)/);
  });
  it("un écart entre saisie et registre est NOMMÉ, pas caché", () => {
    expect(zeile).toMatch(/laut Register/);
    expect(zeile).toMatch(/" orange"/);
  });
  it("AUS : le champ libre est celui d'aujourd'hui (même input)", () => {
    // MOBIL-B (30.11.2026) · P2-7 : le MÊME champ libre, en ZahlFeld (la virgule d'un iPhone ne tombe plus) ; même
    // gestionnaire, même valeur posée pour une même saisie (banc src/__tests__/mobil-b/zahlfeld-urlaub.test.js).
    expect(zeile).toContain('<ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} min={urlaubMinNull((entwurf.basis || {}).genommen)} value={entwurf.genommen} vorherExakt={urlaubNichtNegativAn() || undefined} onChange={(e) => setEntwurf({ ...entwurf, genommen: e.target.value })} />{luAn(');   // M9 (01.12) : + la borne de urlaub:nicht_negativ_1201, undefined sous AUS (hier : sans min) ; M9 (01.12) R2 : + vorherExakt, undefined sous AUS (hier : sans)
  });
});

// ============================================================
//  18-K4 · La déchéance du report (01.04) ne se bookait — marque et ligne de
//          Verlauf — qu'à l'ouverture de l'écran « Urlaub ». Une sentinelle de
//          la coquille Dispo la pose dès que le cache Verwaltung est lu
//          (même requête TanStack que les autres écrans : aucune lecture de
//          plus). Une année qu'un humain vient de démentir (marque vue puis
//          retirée) n'est pas rebookée dans la session.
// ============================================================
describe("18-K4 · la déchéance du report se booke sans écran ouvert", () => {
  it("la règle pure : après le 01.04, sans marque, jamais vue → booker", async () => {
    const { verfallJetztBuchen } = await import("../../verwaltung/uebertragVerfall.js");
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-03-31", marken: {}, gesehen: false })).toBe(false);
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-04-01", marken: {}, gesehen: false })).toBe(true);
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-04-02", marken: { 2027: "x" }, gesehen: true })).toBe(false);
    // démentie dans la session : vue, puis retirée → on ne rebooke pas
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-04-02", marken: {}, gesehen: true })).toBe(false);
  });

  it("les concernés : report > 0 et plus valable", async () => {
    const { verfallBetroffene } = await import("../../verwaltung/uebertragVerfall.js");
    const ma = [{ id: "a", name: "MA A" }, { id: "b", name: "MA B" }, { id: "c", name: "MA C" }];
    const konten = { a: { uebertrag: 3, jahr: 2027 }, b: { uebertrag: 0, jahr: 2027 }, c: { uebertrag: 2, jahr: 2028 } };
    expect(verfallBetroffene(ma, konten, new Date("2027-04-02T10:00:00"))).toEqual(["MA A (3)"]);
  });

  it("même filtre et même montant que l'écran (R5) : seule la part NON consommée tombe", async () => {
    const { verfallBetroffene } = await import("../../verwaltung/uebertragVerfall.js");
    const ma = [{ id: "a", name: "MA A" }, { id: "b", name: "MA B" }];
    const tage = (l) => ({ "A-1": { tage: l.length, tageListe: l, von: l[0], bis: l[l.length - 1] } });
    const konten = {
      a: { jahr: 2027, uebertrag: 3, genommen: 3, gebuchteAntraege: tage(["2027-02-01", "2027-02-02", "2027-02-03"]) },   // tout pris avant le 01.04
      b: { jahr: 2027, uebertrag: 5, genommen: 2, gebuchteAntraege: tage(["2027-02-01", "2027-02-02"]) },                    // 2 consommés, 3 tombent
    };
    expect(verfallBetroffene(ma, konten, new Date("2027-04-02T10:00:00"))).toEqual(["MA B (3)"]);
    const VB = lies("../../verwaltung/components/VerwaltungBereich.jsx");
    expect(VB).toContain("+k.uebertrag - uebertragWirksam(k, now) > 0");
  });

  it("P1 P39 : la sentinelle ne fait RIEN clé AUS (urlaub:uebertrag_verfall_waechter)", () => {
    const W = lies("../../verwaltung/components/UebertragVerfallWaechter.jsx");
    expect(LU_SCHALTER.UEBERTRAG_VERFALL_WAECHTER).toBe("urlaub:uebertrag_verfall_waechter");
    expect(W).toMatch(/if \(!luAn\(LU_SCHALTER\.UEBERTRAG_VERFALL_WAECHTER\) \|\| vw\.laedt \|\| !vw\.uebertragVerfallBuchen\) return;/);
  });
});

// ============================================================
//  18-K5 · Le code dit « gilt bis 31.03. » (`uebertragVerfaelltAm` → 01.04),
//          des commentaires disaient encore « 30 MARS ».
// ============================================================
describe("18-K5 · les commentaires disent la date de la règle", () => {
  const LOGIC = lies("../../verwaltung/logic.js");
  const REPO = lies("../../verwaltung/repository.js");
  it("la doc de `uebertragVerfaelltAm` dit 01.04 / 31.03, plus « 30 MARS »", () => {
    const i = LOGIC.indexOf("export function uebertragVerfaelltAm");
    const doc = LOGIC.slice(LOGIC.lastIndexOf("/**", i), i);
    expect(doc).not.toMatch(/30 MARS|30 mars|jusqu'au 29/);
    expect(doc).toMatch(/01\.04/);
    expect(doc).toMatch(/31\.03/);
  });
  it("aucune phrase « mort au 30.03 » ne survit dans la logique", () => {
    expect(LOGIC).not.toMatch(/mort (du report )?au 30\.03/);
  });
  it("la porte `uebertragVerfallBuchen` documente le 01.04", () => {
    const i = REPO.indexOf("async uebertragVerfallBuchen(");
    expect(REPO.slice(i - 400, i)).toMatch(/remise à zéro du reliquat au 01\.04/);
  });
});

// (18-K4 « la sentinelle lit le cache que Dispo charge déjà » et le montage dans Dispo : ces
//  assertions lisent App.jsx ; elles sont livrées avec les lignes App.jsx de P1 P39 dans
//  travail/M4/lignes/T41/P1-P39.txt, à ajouter par l'assembleuse avec ces lignes.)
describe("18-K4 · la sentinelle n'ajoute aucune lecture", () => {
  const HOOKS = lies("../../verwaltung/hooks.js");
  const WAECHTER = lies("../../verwaltung/components/UebertragVerfallWaechter.jsx");
  it("même hook, même clé : aucune requête de plus", () => {
    expect(WAECHTER).toMatch(/const vw = useVerwaltung\(\);/);
    expect(HOOKS).toMatch(/queryKey: \["verwaltung", "uebersicht"\]/);
    expect((WAECHTER.match(/useQuery|sGet\(|uebersicht\(/g) || [])).toHaveLength(0);
  });
});
