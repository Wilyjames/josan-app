// ============================================================
//  M3 · nuit 22.11.2026 — G15 « Teil-Ablage », suite : LE WIRTSCHAFTSBUCH.
//  La passe finale `lohnkostenFehlenAusSumme` (statistik/lohnkosten.js) sort
//  des totaux Gewinn/Marge la ligne d'un chantier absent de l'agrégat déposé
//  — à l'écran Statistik, dans firmenkosten.js#ergebnisAusGeld, au Cockpit.
//  Le Wirtschaftsbuch de la Dokumentation (repository.js → buecher/statistik.js)
//  n'y passait pas : il imprimait `euro(z.gewinn || 0)` (0,00 € pour la ligne
//  marquée), recalculait sa Marge sur tout l'Erlös et, sous Fokus, refaisait
//  Erlös − Kosten — sous AN, des totaux gonflés et différents de l'écran.
//  Attendu sous read_from["statistik:teil_ablage_ehrlich_1122"] = "an" :
//  la ligne dit « — Lohnkosten fehlen » (Marge « — »), les totaux du livre
//  l'excluent et valent ceux de l'écran. AUS : sortie d'aujourd'hui, octet
//  pour octet (empreintes prises sur la tête 6660f4f097, avant correctif).
//  DONNÉES INVENTÉES (aucun chantier, aucune personne, aucun montant réel).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as L from "../../modules/statistik/lohnkosten.js";
import { wirtschaftsbuch } from "../../modules/dokumentation/buecher/statistik.js";

const KLE = "statistik:teil_ablage_ehrlich_1122";
const NOV = { art: "monat", von: "2031-03-01", bis: "2031-03-31" };
const JETZT = new Date("2031-03-20T10:00:00");
const fin = () => (typeof L.lohnkostenFehlenAusSumme === "function" ? L.lohnkostenFehlenAusSumme : (r) => r);

const zeile = (baustelle, erloes, kosten) => ({
  baustelle, kunde: "Kunde X", erloes, lohn: 0, kraftstoff: kosten, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0,
  kosten, gewinn: erloes - kosten, marge: Math.round(((erloes - kosten) / erloes) * 1000) / 10, defizit: false, erloesFehlt: false,
  _ct: { erloes: erloes * 100, lohn: 0, kosten: kosten * 100, gewinn: (erloes - kosten) * 100 } });
const res = () => ({ ankerKey: "2031-03", zeilen: [zeile("Bst-A", 1000, 200), zeile("Bst-B", 2000, 300), zeile("Bst-C", 500, 100)],
  summe: { erloes: 3500, lohn: 0, kraftstoff: 600, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0, kosten: 600, gewinn: 2900, marge: 82.9, defizitaer: 0, erloesFehlt: 0, seaue: [] } });
const TEIL = { "Bst-A": 30000, "Bst-C": 10000 };                    // Bst-B n'a pas de Lohn déposé
const VOLL = { "Bst-A": 30000, "Bst-B": 190000, "Bst-C": 10000 };
const stellung = (w) => _readFromFuerBank(w === undefined ? {} : { [KLE]: w });
/** Ce que le lecteur du livre assemble : agrégat, puis la passe finale (comme l'écran). */
const rentAus = (agregat) => fin()(L.mitLohnkosten(res(), agregat).res);
const buchAus = (rent, o = {}) => wirtschaftsbuch({ rent, kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln: o.regeln || {}, rechnungen: [] }, { spanne: NOV, jetzt: JETZT, fokus: o.fokus || "" }).buch;
const kz = (buch) => Object.fromEntries(buch.kennzahlen.map((x) => [x.label, x.wert]));
const posten = (buch, bs) => Object.fromEntries(buch.objekte.find((o) => o.id === bs).bloecke[0].zeilen.map((z) => [z[0], z[1]]));
const sha = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex");

afterEach(() => { _readFromFuerBank(null); });

describe("G15 Teil-Ablage · Wirtschaftsbuch — témoins AUS (octet pour octet)", () => {
  // Empreintes de JSON.stringify(sortie de wirtschaftsbuch) prises sur 6660f4f097 (avant correctif).
  const EMPREINTE = {
    tout: "5562ba947c0e8a64492cbc1034bf5d9a6999c81a68cce894ce41d5517fa66a0f",
    fokus: "293df79868c40ab7307382c95b2360619874aafaf4c5720e48a97c02a1c9f9f6",
    ziel: "cfc8586c5167afd0ab252e9edea142e65ceb8917c143698a83585ce82c3c7bdf",
  };
  it("clé AUS (absente, « aus », « AN », « ein », true) : la sortie du livre est celle d'aujourd'hui", () => {
    for (const w of [undefined, "aus", "AN", "ein", true]) {
      stellung(w);
      expect(sha(buchAus(rentAus(TEIL))), String(w)).toBe(EMPREINTE.tout);
      expect(sha(buchAus(rentAus(TEIL), { fokus: "Bst-B" })), String(w)).toBe(EMPREINTE.fokus);
      expect(sha(buchAus(rentAus(TEIL), { regeln: { zielMarge: 60 } })), String(w)).toBe(EMPREINTE.ziel);
    }
  });

  it("clé AN, agrégat COMPLET : le livre est celui de la clé AUS", () => {
    stellung("aus"); const aus = buchAus(rentAus(VOLL), { regeln: { zielMarge: 60 } });
    stellung("an"); const an = buchAus(rentAus(VOLL), { regeln: { zielMarge: 60 } });
    expect(sha(an)).toBe(sha(aus));
  });
});

describe("G15 Teil-Ablage · Wirtschaftsbuch — le défaut (rouge avant correctif)", () => {
  it("clé AN : la ligne du chantier absent dit « — Lohnkosten fehlen » (Gewinn) et « — » (Marge), pas 0,00 €", () => {
    stellung("an");
    const buch = buchAus(rentAus(TEIL));
    const p = posten(buch, "Bst-B");
    expect(p.Gewinn).toBe("— " + L.LOHNKOSTEN_FEHLEN_WORT);
    expect(p.Marge).toBe("—");
    expect(buch.objekte.find((o) => o.id === "Bst-B").untertitel).toContain("Gewinn — Lohnkosten fehlen · Marge —");
    expect(posten(buch, "Bst-A").Gewinn).toBe("500,00 €");   // un chantier présent garde son chiffre
  });

  it("clé AN : Gewinn et Marge du livre = ceux de l'écran (summe de la passe finale), la ligne exclue", () => {
    stellung("an");
    const rent = rentAus(TEIL);
    expect(rent.summe).toMatchObject({ gewinn: 800, marge: 53.3 });   // ce que montrent l'écran Statistik et le Cockpit
    const k = kz(buchAus(rent));
    expect(k.Gewinn).toBe("800,00 €");
    expect(k.Marge).toBe("53,3 %");
    expect(k["Erlös"]).toBe("3.500,00 €");                // Erlös et Kosten de la maison inchangés, comme l'écran
    expect(k["Baustellen im Minus"]).toBe(0);
  });

  it("clé AN, sous Fokus : les totaux refaits sur les lignes retenues excluent aussi la ligne", () => {
    stellung("an");
    const k = kz(buchAus(rentAus(TEIL), { fokus: "Bst" }));
    expect([k.Gewinn, k.Marge]).toEqual(["800,00 €", "53,3 %"]);
    const nurB = kz(buchAus(rentAus(TEIL), { fokus: "Bst-B" }));
    expect([nurB.Gewinn, nurB.Marge]).toEqual(["— " + L.LOHNKOSTEN_FEHLEN_WORT, "—"]);
  });

  it("clé AN : ni « Marge unter Ziel » ni Defizit-Analyse pour la ligne ; elle est nommée « Lohnkosten fehlen »", () => {
    stellung("an");
    const buch = buchAus(rentAus(TEIL), { regeln: { zielMarge: 60 } });
    const fuerB = buch.auffaelligkeiten.filter((a) => a.objekt === "Bst-B");
    expect(fuerB.map((a) => a.regel)).toEqual([L.LOHNKOSTEN_FEHLEN_WORT]);
    expect(fuerB[0].text).toContain("nicht in Gewinn und Marge der Summe");
    expect(buch.objekte.find((o) => o.id === "Bst-B").bloecke.length).toBe(1);
  });

  it("le lecteur du livre passe par la passe finale, après la marge sur factures (comme ergebnisAusGeld)", () => {
    const repo = readFileSync(join(process.cwd(), "src/modules/dokumentation/repository.js"), "utf8");
    expect(repo).toMatch(/rent = lohnkostenFehlenAusSumme\(margeRechnungAnwenden\(rent, geld/);
  });
});
