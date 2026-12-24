// C2-EINSTELLEN 8 (23.12.2026) — « Einstellungen: was fehlt » : les lignes, l'ordre, les droits, la clé. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD_SCHALTER, STANDARDWERTE, standardSatz } from "../katalog.js";
import { WAS_FEHLT_SCHALTER, ordnen, telefonLesen, wasFehlt, wasFehltAn } from "../wasFehltRein.js";
import WasFehlt from "../WasFehlt.jsx";
import { WER } from "../wasFehltRein.js";
import { bettenStand, nachweisStand, postenOhnePreis, vertragStand } from "../fehlZaehlen.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { DROLE_ZU_ROLLE } from "../../../lib/rechteSpeicher.js";

const LEER = { regeln: { kandidatAbKm: 5000, kandidatAbMinuten: 3000, kandidatVerknuepfung: "und" }, material: { inventar: [{ id: "a", name: "Eimer" }, { id: "b", name: "Box", preis: 45, mindest: 2 }] },
  fuhrpark: { fahrzeuge: [{ id: "f1", verbrauch: null }, { id: "f2" }] }, projekte: [{ id: "p", preise: {}, budget: {} }, { id: "alt", geloescht: true }], mail: { absender: [{ aktiv: true, testmail_status: "ok" }] }, ziele: [] };
const VOLL = { regeln: { kandidatAbKm: 400, kandidatAbMinuten: 180, kandidatVerknuepfung: "oder" }, material: { inventar: [{ id: "b", preis: 45, mindest: 0 }] }, fuhrpark: { fahrzeuge: [{ id: "f", verbrauch: 7.2, tuevBis: "2027-05-01" }] },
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
      fzVerbrauch: "standard", tuev: "fehlt", liter: "fehlt", fuelBudget: "standard", pjPreis: "fehlt", pjBudget: "fehlt", adressen: "fehlt", mailAbsender: "fehlt", ziele: "fehlt" });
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
    const q = fs.readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8"); expect(q.match(/<WasFehlt /g)).toHaveLength(1); expect(q).toMatch(/wasFehltAn\(\)&&<(?:Sec|StammUnten) [^\n]*<WasFehlt /); expect(q).not.toMatch(/import WasFehlt from/);
  });
});

describe("les données de base absentes, comptées", () => {
  const JETZT = new Date(2026, 11, 23, 12), MA = [{ id: "a", name: "Test Eins", vertrag: "vollzeit" }, { id: "b", name: "Test Zwei" }, { id: "c", name: "Test Weg", austritt: "2026-11-30" }, { id: "d", name: "Test Bald", austritt: "2027-01-31" }];
  it("lits : une maison sans lit est nommée ; aucune maison", () => {
    expect(bettenStand([{ name: "Haus A", plaetze: 4 }, { name: "Haus B" }, { name: "Alt", geloescht: true }])).toEqual({ betten: 4, von: 2, namen: ["Haus B"] }); expect(bettenStand([])).toEqual({ betten: 0, von: 0, namen: [] });
  });
  it("heures de contrat : réglées ou par la Vertragsart ; une personne partie ne compte pas, une sortie à venir compte", () => {
    const sd = { mitarbeiter: MA.map((m) => ({ ...m, vertrag: undefined })), vertragsWochenstunden: { a: [{ ab: "2026-01-01", stunden: 38 }] } };
    expect(vertragStand(sd, JETZT)).toEqual({ n: 2, von: 3, namen: ["Test Bald", "Test Zwei"] });
  });
  it("Nachweise : seule la pièce la plus récente d'un type compte ; le type n'est jamais nommé", () => {
    const d = (x) => ({ id: x.join(), mitarbeiterId: x[0], typId: x[1], ablaufAm: x[2], ...(x[3] || {}) });
    const vw = { maDokumente: [d(["a", "t1", "2026-01-01"]), d(["a", "t1", "2027-01-01"]), d(["b", "t1", "2026-12-22"]), d(["b", "t2", null]), d(["c", "t1", "2020-01-01"]), d(["d", "t1", "2020-01-01", { deletedAt: "x" }])] };
    expect(nachweisStand(vw, { mitarbeiter: MA }, JETZT)).toEqual({ n: 1, von: 3, namen: ["Test Zwei"] });
  });
  const pers = (funktion, name, maId) => ({ perDay: [{ funktion, gemeldet: name, maId }] });
  const woche = (tag, monday) => ({ tag, monday, blocks: [{ titles: ["Nord"], days: [{ uhrzeit: "07:00-15:30", kunde: "K" }], pers: [pers("100 SI", "Test Eins", "a"), pers("150 SA", "Test Zwei", "b")], mat: [] }] });
  it("postes sans prix : dès le mois courant ; projet, puis catalogue du client ; sans projet, dit tel quel", () => {
    const weeks = [woche("KW51", "2026-12-14T00:00:00.000Z"), woche("KW40", "2026-09-28T00:00:00.000Z")], p = { id: "p", name: "Projekt X", kunde: "K", baustellen: ["Nord"], preise: { 100: 40 } };
    const z = (projekte, kataloge) => postenOhnePreis({ weeks, projekte, kataloge, jetzt: JETZT }), a = z([p], {});
    expect(a).toEqual({ n: 1, von: 2, namen: ["Projekt X: Funktion 150 (1)"] });
    expect(z([p], { K: { 150: 50 } }).n).toBe(0); expect(z([], {})).toEqual({ n: 2, von: 2, namen: ["Nord: kein Projekt (2)"] });
  });
  it("dans la page : le nombre, l'effet, la liste ; source en panne « nicht gelesen »", () => {
    const l = wasFehlt({ sd: SD, standard: eigen, ...VOLL, betten: { betten: 0, von: 0, namen: [] }, vertrag: { n: 48, von: 60, namen: ["Test Zwei"] }, nachweise: null, posten: { n: 59, von: 440, namen: [] } }), x = (k) => l.find((y) => y.key === k);
    expect(x("betten")).toMatchObject({ stand: "fehlt", jetzt: "keine Unterkunft angelegt" }); expect(x("vertrag")).toMatchObject({ stand: "fehlt", jetzt: "48 von 60 Mitarbeitern ohne Vertragsstunden", wer: "lohn", namen: ["Test Zwei"] });
    expect(x("nachweise").stand).toBe("ungelesen"); expect(x("posten").jetzt).toBe("59 von 440 Schichten ab diesem Monat ohne Preis");
  });
});

describe("qui saisit, et où mène le bouton", () => {
  const PROD = JSON.parse(fs.readFileSync("supabase/baseline/rollenrechte-produktion.json", "utf8")).zeilen, hat = (drole, recht) => PROD.some(([r, p]) => r === DROLE_ZU_ROLLE[drole] && p === recht);
  const ALLES = { sd: { mitarbeiter: [{ id: "m", name: "T" }] }, standard: { darf: true, satz: standardSatz() }, orte: ["Nord"], ...LEER, betten: { betten: 0, von: 0, namen: [] }, vertrag: { n: 1, von: 1, namen: ["T"] }, nachweise: { n: 1, von: 1, namen: ["T"] }, posten: { n: 1, von: 1, namen: ["X"] } };
  it("chaque profil nommé a le droit d'écrire sa donnée, selon les droits de production", () => {
    const RECHT = { unterkunft: "unterkunft.write", material: "material.katalog.write", fuhrpark: "fuhrpark.write", kraftstoff: "kraftstoff.bearbeiten", projektmanager: "projekte.write", lohn: "lohn.vertragsstunden_pflegen", verwaltung: "dokumente.write", chefin: "sonder.vollzugriff" };
    for (const [k, w] of Object.entries(WER)) { expect(DROLE_LABEL[w], k).toBeTruthy(); expect([k, w, hat(w, RECHT[w])]).toEqual([k, w, true]); } expect(hat("verwaltung", "schreiben.verwaltung")).toBe(true);
  });
  it("chaque bouton ouvre un écran qui existe, et le profil qui saisit l'a", () => {
    const ansichten = new Set(PROD.map(([, p]) => p).filter((p) => p.startsWith("ansicht.")).map((p) => p.slice(8))); let n = 0;
    for (const x of wasFehlt(ALLES)) for (const g of x.gesten) if (g.art === "ziel" && !g.view.startsWith("#") && g.view !== "zwilling_regler") { n++; expect([x.key, g.view, ansichten.has(g.view), hat(x.wer, `ansicht.${g.view}`)]).toEqual([x.key, g.view, true, true]); }
    expect(n).toBeGreaterThan(9);
  });
  it("sans l'écran, pas de bouton mort ; la ligne dit qui saisit", () => {
    const html = (drole) => renderToStaticMarkup(createElement(WasFehlt, { sd: {}, setStammdaten: () => {}, startDaten: { ...LEER, haeuser: [], verwaltung: {}, kataloge: {} }, drole }));
    expect(html("chefin")).toContain("Fahrzeugliste öffnen"); expect(html("verwaltung")).not.toContain("Material öffnen"); expect(html("verwaltung")).toContain("Trägt ein: ");
  });
});
