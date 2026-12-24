// S1-FRAGEN · Material : une vraie réponse par question. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt as leereWelt } from "./welt.js";
import { mitMaterial } from "./welt-material.js";

const welt = (o) => mitMaterial(leereWelt(o));
const frag = (t, w = welt(), drole = "chefin") => fragenStellen(t, { drole, person: { name: "Muster Chefin" } }, w);
const kopf = (t, w) => frag(t, w).antwort.kopf;
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Material", () => {
  it("mat-f1: was am Tag hinausgeht", () => {
    const t = text(frag("Was geht heute hinaus?")); expect(t).toContain("1 Position ist geplant, 1 Ausgabe ist gebucht"); expect(t).toContain("Ausgegeben: GSM-R 7, 1 Stück an Beispiel Ben");
    expect(text(frag("Welches Material geht morgen raus?"))).toContain("Absperrband, 8 Rollen, Gleis Beispiel");
  });
  it("mat-f2: überfällige Rückgaben", () => { expect(text(frag("Was ist überfällig zurück?"))).toContain("Warnbake, Altbau Fertig"); });
  it("mat-f3: was einer Baustelle fehlt", () => {
    expect(text(frag("Welches Material fehlt für Gleis Beispiel am Donnerstag?"))).toContain("es fehlen 5 Rollen");   // 24.12 (P1) : les 2 Rollen du mardi sont passées, seul le jeudi manque encore (8 gebraucht, 3 im Lager)
    expect(kopf("Haben wir genug Material für Bahnhof Muster?")).toContain("Das geplante Material ist da");
    expect(kopf("Haben wir genug Material für Bahnhof Muster?", leereWelt())).toContain("Im Plan steht kein Material");
  });
  it("mat-f4: wer ein Gerät hat", () => {
    expect(kopf("Bei wem ist das GSM-R 7?")).toBe("GSM-R 7: Beispiel Ben hat es."); expect(kopf("Wer hat die Warnbake?")).toBe("Warnbake: Max Muster und Anna Musterfrau haben es.");
    expect(frag("Wer hat ein bestimmtes Gerät?").antwort.rueckfrage).toBe(true);
  });
  it("mat-f5: nicht erhalten", () => {
    expect(text(frag("Was wurde als nicht erhalten gemeldet?"))).toContain("Absperrband, 2 Rollen: Gleis Beispiel, Beispiel Ben");
    const w = welt(), M = { ...w.fragen.material.wert, nichtErhalten: null }; w.fragen = { material: { wert: M, stand: w.fragen.material.stand } };
    expect(frag("Was wurde als nicht erhalten gemeldet?", w).antwort.gemessen).toBe(false);
  });
  it("mat-f6: der letzte vergleichbare Auftrag", () => {
    expect(text(frag("Was brauchte der letzte vergleichbare Auftrag für Bahnhof Muster?"))).toContain("Absperrband: 2 Rollen, Dienstag, 08.12.2026");
    expect(kopf("Was brauchte der letzte vergleichbare Auftrag für Gleis Beispiel?")).toContain("derselbe Kunde");
    expect(frag("Was brauchte der letzte vergleichbare Auftrag?").antwort.rueckfrage).toBe(true);
  });
  it("mat-f7: unter dem Mindestbestand, dieselbe Zahl wie der Schirm Material; ohne eingetragenen Mindestbestand keine Null", () => {
    const e = fragenStellen("Welche Artikel liegen unter dem Mindestbestand?", { drole: "chefin", person: { name: "Muster Chefin" } }, welt()); expect(e.frageStand.id).toBe("mat-f7");
    expect(e.antwort.kopf).toBe("Heute im ganzen Lager: 1 Artikel liegt unter dem Mindestbestand."); expect(e.antwort.grenze).toContain("2 Artikel"); expect(e.antwort.zeilen[0].text).toBe("GSM-R 7: 0 von mindestens 2, 2 Stück fehlen zum Mindestbestand");
    const w = welt(), M = w.fragen.material; w.fragen = { material: { ...M, wert: { ...M.wert, inventar: M.wert.inventar.map((a) => ({ ...a, mindest: undefined })) } } };
    expect(fragenStellen("Welche Artikel liegen unter dem Mindestbestand?", { drole: "chefin", person: { name: "Muster Chefin" } }, w).antwort.kopf).toContain("lässt sich so nicht sagen");
  });
});
