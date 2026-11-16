// Wagon h · AB-11 / AB2-0 (part App) — « mes signalements » : le Mitarbeiter relit SES pannes et SES
// demandes de véhicule (MEIN FAHRZEUG), et SES problèmes de covoiturage (MEINE FAHRGEMEINSCHAFT).
// Lecture seule. Les lectures sont celles de M1.ba-05 (fuhrpark/meineMeldungen.js et
// fahrgemeinschaft/meineMeldungen.js) ; le droit serveur est prouvé par ses bancs pglite.
// Ici : l'hôte les branche sur la MÊME source que l'écran (useFuhrpark = uebersicht ; le dépôt FG),
// avec l'identité du MA (me.id / son nom), et le MA ne voit pas les signalements d'un autre.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { meineMeldungen } from "../../modules/fuhrpark/meineMeldungen.js";
import { meineFgMeldungen } from "../../modules/fahrgemeinschaft/meineMeldungen.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const fn = (name) => { const i = APP.indexOf(`function ${name}(`); expect(i, name).toBeGreaterThan(0); const j = APP.indexOf("\nfunction ", i + 10); return APP.slice(i, j); };
const FZ = fn("MaFahrzeugPanel");
const FG = fn("MaFahrgemeinschaftPanel");

describe("AB2-0 · MEIN FAHRZEUG : mes pannes et mes demandes", () => {
  it("l'hôte lit meineMeldungen sur fp (useFuhrpark), avec l'id et le nom du MA", () => {
    expect(APP).toMatch(/import \{ meineMeldungen \} from "\.\.\/modules\/fuhrpark\/meineMeldungen\.js";/);
    expect(FZ).toMatch(/meineMeldungen\(fp,\{maId:me\?\.id\|\|null,maName:me\?\.name\|\|""\}\)/);
  });
  it("la liste se montre dans la fiche, une fois le Fuhrpark lu, sans aucun bouton d'écriture", () => {
    const i = FZ.indexOf('data-anker="fuhrpark-meine-meldungen-ma"');
    expect(i).toBeGreaterThan(0);
    const bloc = FZ.slice(FZ.lastIndexOf("{!fp.laedt&&!fp.fehler", i), FZ.indexOf("</Sec>}", i));
    expect(bloc).toMatch(/meineMeld\.pannen\.map/);
    expect(bloc).toMatch(/meineMeld\.anfragen\.map/);
    expect(bloc).not.toMatch(/onClick|<button/);
  });
  it("le MA revoit les siens, pas ceux d'un autre (données inventées)", () => {
    const fp = {
      fahrzeuge: [{ id: "f1", kennzeichen: "B-XX 1" }],
      ereignisse: [
        { id: "p1", typ: "panne", fahrzeugId: "f1", beschreibung: "Reifen platt", panneStatus: "geschaetzt", meldungMaId: "m-1", meldungVon: "Anna Probe", createdAt: "2026-11-10T08:00:00Z" },
        { id: "p2", typ: "panne", fahrzeugId: "f1", beschreibung: "Licht defekt", panneStatus: "gemeldet", meldungMaId: "m-2", meldungVon: "Bert Probe", createdAt: "2026-11-11T08:00:00Z" }],
      fahrzeugAnfragen: [
        { id: "a1", maId: "m-1", maName: "Anna Probe", grund: "weit weg", status: "erledigt", antwort: "Caddy ab Montag" },
        { id: "a2", maId: "m-2", maName: "Bert Probe", grund: "fremd", status: "offen" }],
    };
    const me = { id: "m-1", name: "Anna Probe" };
    const r = meineMeldungen(fp, { maId: me?.id || null, maName: me?.name || "" });
    expect(r.pannen.map((p) => p.id)).toEqual(["p1"]);
    expect(r.pannen[0].status).toBe("Kosten geschätzt");
    expect(r.anfragen.map((a) => a.id)).toEqual(["a1"]);
  });
});

describe("AB-11 · MEINE FAHRGEMEINSCHAFT : mes problèmes signalés", () => {
  it("l'hôte lit le dépôt FG sous une clé « fahrgemeinschaft » (rafraîchie après un signalement)", () => {
    expect(APP).toMatch(/import \{ meineFgMeldungen \} from "\.\.\/modules\/fahrgemeinschaft\/meineMeldungen\.js";/);
    expect(FG).toMatch(/useQuery\(\{queryKey:\["fahrgemeinschaft","meine-probleme",name\],queryFn:\(\)=>fgProblemRepository\.liste\(\)/);
    expect(FG).toMatch(/meineFgMeldungen\(fgMeldQ\.data\|\|\[\],\{maName:name\}\)/);
  });
  it("le signalement part sous le NOM du MA (von), celui que la lecture compare", () => {
    expect(FG).toMatch(/fgProblemRepository\.melden\(\{fgId:f\.id,typ,[\s\S]*?\},name\);/);
  });
  it("la liste se montre, lecture seule", () => {
    const i = FG.indexOf('data-anker="fg-meine-meldungen-ma"');
    expect(i).toBeGreaterThan(0);
    const bloc = FG.slice(FG.lastIndexOf("{meineFg.length", i), FG.indexOf("</Sec>", i));
    expect(bloc).toMatch(/meineFg\.map/);
    expect(bloc).not.toMatch(/onClick|<button/);
  });
  it("le MA revoit les siens, pas ceux d'un autre", () => {
    const l = meineFgMeldungen([
      { id: "x1", von: "Anna Probe", typ: "sonstiges", text: "Treffpunkt?", status: "offen", ts: "2026-11-10" },
      { id: "x2", von: "Bert Probe", typ: "sonstiges", text: "fremd", status: "offen", ts: "2026-11-11" },
      { id: "x3", von: "Anna Probe", typ: "fahrzeug_problem", text: "Auto kaputt", status: "erledigt", ts: "2026-11-09" }], { maName: "Anna Probe" });
    expect(l.map((x) => x.id)).toEqual(["x1", "x3"]);
    expect(l[1].status).toBe("geklärt");
  });
});
