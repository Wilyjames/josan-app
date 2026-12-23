// C2-EINSTELLEN 8 (23.12.2026) — « Einstellungen: was fehlt » : les lignes, l'ordre, les droits, la clé. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD_SCHALTER, STANDARDWERTE, standardSatz } from "../katalog.js";
import { WAS_FEHLT_SCHALTER, ordnen, telefonLesen, wasFehlt, wasFehltAn } from "../wasFehltRein.js";
import WasFehlt from "../WasFehlt.jsx";

const LEER = { regeln: { kandidatAbKm: 5000, kandidatAbMinuten: 3000, kandidatVerknuepfung: "und" }, material: { inventar: [{ id: "a", name: "Eimer" }, { id: "b", name: "Box", preis: 45, mindest: 2 }] },
  fuhrpark: { fahrzeuge: [{ id: "f1", verbrauch: null }, { id: "f2" }] }, projekte: [{ id: "p", preise: {}, budget: {} }, { id: "alt", geloescht: true }], mail: { absender: [{ aktiv: true, testmail_status: "ok" }] }, ziele: [] };
const VOLL = { regeln: { kandidatAbKm: 400, kandidatAbMinuten: 180, kandidatVerknuepfung: "oder" }, material: { inventar: [{ id: "b", preis: 45, mindest: 0 }] }, fuhrpark: { fahrzeuge: [{ id: "f", verbrauch: 7.2 }] },
  projekte: [{ id: "p", preise: { 100: 40 }, budget: { gesamt: 10 } }], mail: { absender: [{ testmail_status: "ok" }, { testmail_status: "ok" }] }, ziele: [{ profil: "lnb" }] };
const SD = { chefTel: "+49 170 0000000", preis: 1.8, fuelBudget: 900, baustellenAdr: { Nord: "Musterweg 1, 10115 Berlin" }, mitarbeiter: [{ id: "m", name: "Test Eins", start: "Berlin" }] };
const eigen = { darf: true, satz: standardSatz(STANDARDWERTE.map((d) => ({ schluessel: d.key, wert: 7 }))) };
const von = (l) => Object.fromEntries(l.map((x) => [x.key, x.stand]));
beforeEach(() => schalterLeserSetzen(() => ({ [STANDARD_SCHALTER]: "an", [WAS_FEHLT_SCHALTER]: "an" })));
afterEach(() => schalterLeserSetzen(null));

describe("les lignes", () => {
  it("tout vide : chaque manque a son état, son effet, et un geste", () => {
    const l = wasFehlt({ sd: {}, standard: { darf: true, satz: standardSatz() }, orte: ["Nord", "Süd"], ...LEER });
    expect(von(l)).toEqual({ chefTel: "fehlt", bett: "abweichung", "sw:nacht": "standard", "sw:kilometer": "standard", "sw:fahrzeug": "standard", "sw:material": "standard", "sw:mindest": "standard", matPreis: "standard", matMindest: "standard",
      fzVerbrauch: "standard", liter: "fehlt", fuelBudget: "standard", pjPreis: "fehlt", pjBudget: "fehlt", adressen: "fehlt", mailAbsender: "fehlt", ziele: "fehlt" });
    for (const x of l) { expect(x.wirkung.length).toBeGreaterThan(15); expect([x.key, x.gesten.length]).toEqual([x.key, 1]); }
    expect(l.find((x) => x.key === "matPreis").jetzt).toBe("1 von 2 ohne Preis"); expect(l.find((x) => x.key === "adressen").jetzt).toBe("2 von 2 ohne Adresse");
  });
  it("tout rempli : rien d'ouvert, aucun geste sauf « zurück » des valeurs propres ; Mindestbestand 0 est une valeur", () => {
    const l = wasFehlt({ sd: SD, standard: eigen, orte: ["nord"], ...VOLL }); expect(ordnen(l).offen).toEqual([]);
    expect(l.filter((x) => x.gesten.length).map((x) => x.key)).toEqual(STANDARDWERTE.map((d) => `sw:${d.key}`));
  });
  it("une source en panne : « nicht gelesen », jamais « fehlt » ; une lecture en cours : pas de ligne", () => {
    const l = wasFehlt({ sd: SD, standard: eigen, orte: ["Nord"], regeln: null, material: null, fuhrpark: null, projekte: null, mail: null, ziele: null });
    expect(ordnen(l).n("ungelesen")).toBe(6); expect(ordnen(l).n("fehlt")).toBe(0); expect(wasFehlt({ sd: SD, standard: eigen }).every((x) => x.stand === "ok")).toBe(true);
  });
  it("clé des Standardwerte éteinte : la page dit « fehlt » et que l'app ne calcule pas encore avec eux", () => {
    schalterLeserSetzen(() => ({ [WAS_FEHLT_SCHALTER]: "an" })); const x = wasFehlt({ sd: {}, standard: null }).find((y) => y.key === "sw:nacht");
    expect(x).toMatchObject({ stand: "fehlt", jetzt: "leer", gesten: [] }); expect(x.wirkung).toContain("noch nicht mit Standardwerten");
  });
  it("téléphone", () => { expect(telefonLesen(" +49 170 / 123-45 ")).toBe("+49 170 / 123-45"); for (const t of ["", "12345", "Anna", "+49 abc 1234567"]) expect(telefonLesen(t)).toBe(null); });
});

describe("l'écran", () => {
  const html = (p) => renderToStaticMarkup(createElement(WasFehlt, { sd: {}, setStammdaten: () => {}, startDaten: LEER, ...p }));
  it("ce qui bloque d'abord ; sans droit, aucun bouton qui écrit", () => {
    const mit = html({ darf: true }), ohne = html({ darf: false }), st = [...mit.matchAll(/data-stand="(\w+)"/g)].map((m) => m[1]);
    expect(st).toEqual([...st].sort((a, b) => ["fehlt", "abweichung", "standard"].indexOf(a) - ["fehlt", "abweichung", "standard"].indexOf(b)));
    expect(mit).toContain("Standard übernehmen"); expect(mit).toContain('aria-label="Telefon der Geschäftsführung"');
    expect(ohne).not.toContain("Standard übernehmen"); expect(ohne).not.toContain("<input"); expect(ohne).toContain("Material öffnen"); expect(mit).not.toContain("<select");
  });
  it("clé éteinte : le Stammdaten ne monte rien, et n'importe le bloc qu'à la demande", () => {
    schalterLeserSetzen(() => ({})); expect(wasFehltAn()).toBe(false);
    const q = fs.readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8"); expect(q.match(/<WasFehlt /g)).toHaveLength(1); expect(q).toMatch(/wasFehltAn\(\)&&<Sec [^\n]*<WasFehlt /); expect(q).not.toMatch(/import WasFehlt from/);
  });
});
