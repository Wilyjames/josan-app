// FONCTIONS-1, 24.12.2026 — la saisie en liste sous « In diesen Kosten fehlt … » : par les vraies portes, magasin en mémoire, et jusqu'à la somme de la Statistik. Monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
const LAGER = new Map(), kopie = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async (k, d) => kopie(LAGER.get(k)) ?? d, sGetStand: async (k, d) => ({ wert: kopie(LAGER.get(k)) ?? d, gefallen: LAGER.get("fällt") === k }), sSet: async (k, v) => { LAGER.set(k, kopie(v)); return true; } }));
const { betragLesen, zeilePruefen, zeileSpeichern, felderVon, hatFeld, kostenListeZeigen, kostenListeNehmen } = await import("../../modules/statistik/kostenEintragen1224.js");
const { kostenFehlenLesen } = await import("../../modules/statistik/kostenFehlenLesen1224.js"), { statistikDatenLaden } = await import("../../modules/statistik/hooks.js");
const { KostenSaisieAnsicht } = await import("../../modules/statistik/components/KostenFehlenZeile.jsx");
const WER = { drole: "master" }, JETZT = new Date("2026-12-24T09:00:00Z");
const lesen = async () => Object.fromEntries((await kostenFehlenLesen({ drole: "chefin", jetzt: JETZT })).map((m) => [m.key, m]));
const { queryClient } = await import("../../data/queryClient.js");
const summe = async (kategorie) => { queryClient.clear(); return Math.round((await statistikDatenLaden()).alleKosten.filter((p) => p.kategorie === kategorie || p.quelle === kategorie).reduce((s, p) => s + (+p.betrag || 0), 0) * 100) / 100; };
const roh = (k, f) => LAGER.get(`state:${k}`)[f];
beforeEach(() => { LAGER.clear();
  LAGER.set("state:material", { inventar: [{ id: "i1", name: "Warnweste", bestand: 40, einheit: "Stück", preis: 0 }, { id: "i2", name: "Handschuhe", bestand: 9, einheit: "Paar", preis: 0 }, { id: "i3", name: "Leuchte", bestand: 2, einheit: "Stück", preis: 20 }], bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "i1", menge: 4, baustelle: "Hanau", ts: "2026-12-01T08:00:00Z" }], rueckgaben: [], verbrauch: [] });
  LAGER.set("state:fuhrpark", { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101", name: "Bus 6" }, { id: "f2", kennzeichen: "XX-UE 103", name: "Bus 8" }], zuordnungen: [], protokolle: [], kfzKosten: [], fahrzeugAnfragen: [], einstellungen: {}, ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "f2", datum: "2026-12-03", panneStatus: "erledigt", beschreibung: "Reifen" }], versicherungen: [{ id: "v1", fahrzeugId: "f2", versicherungsnummer: "UE-77", von: "2026-12-01", bis: "2026-12-31", beitrag: 0, status: "aktiv" }] });
  LAGER.set("state:unterkunft", { unterkuenfte: [{ id: "u1", name: "Haus Eins", belegungen: [], zahlungen: [] }, { id: "u2", name: "Haus Zwei", belegungen: [], zahlungen: [] }] });
  LAGER.set("state:unterkunft_vertraege", { vertraege: [{ id: "uv", unterkunftId: "u2", von: "2026-01-01", bis: "", betrag: 0, status: "Aktiv" }] });
  LAGER.set("state:verwaltung", { schulungen: [{ id: "s1", thema: "Ersthelfer", von: "2026-12-02", bis: "2026-12-02", datum: "2026-12-02", kosten: 0 }], psaBestellungen: [{ id: "p1", artikelName: "Helm", menge: 2, datum: "2026-12-04", betrag: 0, status: "offen" }, { id: "p2", artikelName: "Brille", menge: 2, datum: "2026-12-04", betrag: 0, status: "geliefert" }] }); });

it("liest einen Betrag, wie man ihn schreibt, und rät nie", () => { expect(["12,50", "1.234,5", "12.5", "7 €", "", "2-3", "1e3", "-4"].map(betragLesen)).toEqual([12.5, 1234.5, 12.5, 7, null, NaN, NaN, NaN]); });
it("leer bleibt leer ; ein fehlender Tag wird verlangt, nicht erfunden", () => {
  expect(zeilePruefen({ art: "preis" }, {})).toBeNull(); expect(zeilePruefen({ art: "preis" }, { betrag: "0" }).text).toContain("größer als 0"); expect(zeilePruefen({ art: "preis" }, { betrag: "2" })).toBe("");
  expect(zeilePruefen({ art: "fahrzeug" }, { betrag: "340", wofuer: "reparatur" })).toEqual({ k: "datum", text: "Datum der Rechnung fehlt noch." }); expect(zeilePruefen({ art: "neu:psa" }, { name: "Helm", datum: "2026-12-01", betrag: "5" }).k).toBe("menge");
});
it("Preis : die Ausgabe zählt damit in der Statistik, der Artikel fehlt nicht mehr ; Rückgängig stellt alles her", async () => {
  const vorher = kopie(LAGER.get("state:material")), e = (await lesen()).material.eintraege; expect(e.map((x) => x.id)).toEqual(["i1", "i2"]); expect(await summe("material")).toBe(0);
  const zurueck = await zeileSpeichern(e[0], { betrag: "12,50" }, WER); expect(await summe("material")).toBe(50); expect((await lesen()).material.eintraege.map((x) => x.id)).toEqual(["i2"]);
  await zurueck(); expect(await summe("material")).toBe(0); expect(roh("material", "inventar")[0].preis).toBe(0); expect(roh("material", "bewegungen")).toEqual(vorher.bewegungen);
});
it("inzwischen von anderen geändert : weder überschrieben noch zurückgenommen", async () => {
  const zurueck = await zeileSpeichern({ art: "preis", id: "i1" }, { betrag: "12" }, WER); roh("material", "inventar")[0].preis = 14; await expect(zurueck()).rejects.toThrow("inzwischen ein anderer"); expect(roh("material", "inventar")[0].preis).toBe(14);
  await expect(zeileSpeichern({ art: "preis", id: "i3" }, { betrag: "9" }, WER)).rejects.toThrow("schon ein Betrag"); LAGER.set("fällt", "state:material"); await expect(zeileSpeichern({ art: "preis", id: "i2" }, { betrag: "9" }, WER)).rejects.toThrow("nichts gespeichert"); expect(roh("material", "inventar")[1].preis).toBe(0);
});
it("Fuhrpark : Rechnung, Beitrag, Reparatur, jede einmal, jede zurücknehmbar", async () => {
  const F = await summe("fuhrpark_kosten"); expect(F).toBe(0); const E = (await lesen()).fuhrpark.eintraege; expect(E.map((x) => x.art)).toEqual(["fahrzeug", "fahrzeug", "versicherung", "panne"]);
  const w = { wofuer: "reparatur", datum: "2026-12-10", betrag: "340" }, z1 = await zeileSpeichern(E[0], w, { ...WER, ruf: "r1" }); await zeileSpeichern(E[0], w, { ...WER, ruf: "r1" }); expect(roh("fuhrpark", "kfzKosten")).toHaveLength(1); expect(await summe("fuhrpark_kosten")).toBe(340); await z1(); expect(roh("fuhrpark", "kfzKosten")).toHaveLength(0);
  const z2 = await zeileSpeichern(E[2], { betrag: "480" }, WER); expect(roh("fuhrpark", "versicherungen")[0]).toMatchObject({ beitrag: 480, versicherungsnummer: "UE-77", bis: "2026-12-31" }); expect(await summe("fuhrpark_versicherung")).toBe(480); await z2(); expect(roh("fuhrpark", "versicherungen")[0].beitrag).toBe(0);
  const z3 = await zeileSpeichern(E[3], { betrag: "90" }, WER); expect(roh("fuhrpark", "ereignisse")[0]).toMatchObject({ kosten: 90, panneStatus: "erledigt", beschreibung: "Reifen" }); await z3(); expect(roh("fuhrpark", "ereignisse")[0].kosten).toBe(0);
});
it("ohne Recht : die Tür des Fuhrparks sagt nein, nichts ist geschrieben", async () => { await expect(zeileSpeichern({ art: "fahrzeug", id: "f1" }, { wofuer: "leasing", datum: "2026-12-10", betrag: "5" }, { drole: "teamleiter" })).rejects.toThrow(); expect(roh("fuhrpark", "kfzKosten")).toHaveLength(0); });
it("Unterkunft : am Haus ohne Vertrag ab dem genannten Tag, sonst im laufenden Vertrag ; ein neues Haus", async () => {
  const E = (await lesen()).unterkunft.eintraege; expect(E).toMatchObject([{ id: "u1", ohneBeginn: true }, { id: "u2", vertragId: "uv" }]); expect(felderVon(E[0]).map((f) => f.k)).toEqual(["datum", "betrag"]); expect(felderVon(E[1]).map((f) => f.k)).toEqual(["betrag"]);
  const z1 = await zeileSpeichern(E[0], { datum: "2026-12-01", betrag: "600" }, WER), z2 = await zeileSpeichern(E[1], { betrag: "700" }, WER); expect((await lesen()).unterkunft.eintraege).toEqual([]); expect(roh("unterkunft", "unterkuenfte")[0]).toMatchObject({ kostenMonat: 600, vertragsBeginn: "2026-12-01" }); expect(roh("unterkunft_vertraege", "vertraege")[0].betrag).toBe(700);
  await z1(); await z2(); expect((await lesen()).unterkunft.eintraege).toHaveLength(2); expect(roh("unterkunft", "unterkuenfte")[0].vertragsBeginn).toBe("");
  const z3 = await zeileSpeichern({ art: "neu:unterkunft", id: "n0" }, { name: "Haus Drei", datum: "2026-12-01", betrag: "450" }, WER); expect(roh("unterkunft", "unterkuenfte")).toHaveLength(3); await expect(zeileSpeichern({ art: "neu:unterkunft" }, { name: "haus drei", datum: "2026-12-01", betrag: "1" }, WER)).rejects.toThrow("gibt es schon"); await z3(); expect(roh("unterkunft", "unterkuenfte")).toHaveLength(2);
});
it("Unterkunft : die eingetragene Miete kommt in der Statistik an", async () => { LAGER.set("state:unterkunft", { unterkuenfte: [] }); LAGER.set("state:unterkunft_vertraege", { vertraege: [] }); expect(await summe("unterkunft")).toBe(0); const z = await zeileSpeichern({ art: "neu:unterkunft" }, { name: "Haus Drei", datum: "2026-12-01", betrag: "450" }, WER); expect(await summe("unterkunft")).toBeGreaterThan(0); await z(); expect(await summe("unterkunft")).toBe(0); });
it("Schulung und PSA : ergänzen und neu, bis in die Statistik ; eine gelieferte Bestellung ohne Betrag nimmt ihn an", async () => {
  const M = await lesen(); expect(M.psa.eintraege.map(hatFeld)).toEqual([true, true]);
  const z = [await zeileSpeichern(M.schulungen.eintraege[0], { betrag: "80" }, WER), await zeileSpeichern(M.psa.eintraege[0], { betrag: "25" }, WER), await zeileSpeichern({ art: "neu:schulungen" }, { name: "Stapler", datum: "2026-12-05", betrag: "200" }, WER), await zeileSpeichern({ art: "neu:psa" }, { name: "Schuhe", menge: "3", datum: "2026-12-05", betrag: "150" }, WER)];
  expect(roh("verwaltung", "schulungen").map((x) => x.kosten)).toEqual([80, 200]); expect(roh("verwaltung", "psaBestellungen").map((x) => x.betrag)).toEqual([25, 0, 150]); expect(await summe("ausbildung")).toBe(280);
  for (const f of z) await f(); expect(roh("verwaltung", "schulungen").map((x) => x.kosten)).toEqual([0]); expect(roh("verwaltung", "psaBestellungen").map((x) => x.betrag)).toEqual([0, 0]);
});
it("Schirm : jedes Wort öffnet die Liste, ein Feld je Artikel ; ohne den Bereich im Menü bleibt es Text", async () => {
  const module = await kostenFehlenLesen({ drole: "chefin", jetzt: JETZT }), html = (p) => renderToStaticMarkup(<KostenSaisieAnsicht module={module} fehlt={{ liste: [{ key: "lohn", wort: "Lohn", grund: "Stand", view: "lohnauto" }] }} goto={() => {}} drole="chefin" {...p} />);
  const h = html({ offenAmAnfang: "material:preis" }); expect(h.match(/<input/g)).toHaveLength(2); expect(h).toContain('aria-label="Preis, Warnweste"'); expect(h).toContain("4 Stück schon ausgegeben"); expect(h).toContain("<h3>2 Artikel ohne Preis</h3>"); expect(h).toMatch(/data-ziel="material"[^>]*aria-expanded="true"/);
  const f = html({ offenAmAnfang: "fuhrpark:fahrzeug" }); expect(f).toContain("Neue Fahrzeugrechnung"); expect(f).toContain("XX-UE 103, Bus 8"); const nur = html({ drole: "statistiker", offenAmAnfang: "material:preis" }); expect(nur).toContain("Warnweste"); expect(nur).not.toContain("<input");
  const leer = html({ module: [{ key: "psa", name: "PSA", view: "psakleidung", stand: "leer", eintraege: [], teile: [] }], offenAmAnfang: "psa:neu" }); expect(leer).toContain(">nichts erfasst</button>"); expect(leer).toContain("Neue PSA-Bestellung");
});
it("aus der Lage : das Ziel gilt einmal und öffnet die richtige Liste ; ein fremdes Ziel öffnet nichts", async () => {
  kostenListeZeigen("fuhrpark"); expect([kostenListeNehmen(), kostenListeNehmen()]).toEqual(["fuhrpark", null]); const module = await kostenFehlenLesen({ drole: "chefin", jetzt: JETZT }), html = (ziel, drole = "chefin") => renderToStaticMarkup(<KostenSaisieAnsicht module={module} fehlt={{ liste: [] }} goto={() => {}} drole={drole} ziel={ziel} />);
  expect(html("fuhrpark")).toContain("Neue Fahrzeugrechnung"); expect(html("material").match(/data-art="preis"/g)).toHaveLength(2); expect(html("lohn")).not.toContain("kosten-eintragen\""); expect(html("material", "statistiker")).not.toContain("<input");
});
it("PSA schon geliefert, ohne Betrag : er steht danach in der Bestellung und in ihrer Kostenposition, zählt am Tag der Bestellung, und geht zurück", async () => {
  const e = (await lesen()).psa.eintraege[1]; expect(e).toMatchObject({ id: "p2", geliefert: true }); expect(await summe("psa_kleidung")).toBe(0);
  const zurueck = await zeileSpeichern(e, { betrag: "31,40" }, WER); expect(await summe("psa_kleidung")).toBe(31.4); const [k] = roh("verwaltung", "kostenPositionen"), b = roh("verwaltung", "psaBestellungen")[1];
  expect(k).toMatchObject({ betrag: 31.4, datum: "2026-12-04", quelle: "psa_bestellung", quelleId: "p2" }); expect(b).toMatchObject({ betrag: 31.4, status: "geliefert", kostenId: k.id }); expect((await lesen()).psa.eintraege.map((x) => x.id)).toEqual(["p1"]);
  await zurueck(); expect(await summe("psa_kleidung")).toBe(0); expect(roh("verwaltung", "psaBestellungen")[1]).toMatchObject({ betrag: 0, status: "geliefert" });
  await zeileSpeichern(e, { betrag: "12" }, WER); expect(roh("verwaltung", "kostenPositionen")).toHaveLength(1); expect(await summe("psa_kleidung")).toBe(12);   // dieselbe Position, nicht zwei
});
it("die Statistik zeigt den Betrag sofort : zuerst neu geladen, liest sie trotzdem nicht das alte Fuhrpark und nicht die alte Verwaltung", async () => {
  queryClient.clear(); const laden = () => queryClient.fetchQuery({ queryKey: ["statistik", "uebersicht"], queryFn: statistikDatenLaden }), betrag = (d) => d.alleKosten.reduce((s, p) => s + (+p.betrag || 0), 0), vorher = betrag(await laden());
  await zeileSpeichern({ art: "schulung", id: "s1" }, { betrag: "80" }, WER); await zeileSpeichern({ art: "fahrzeug", id: "f1" }, { wofuer: "reparatur", datum: "2026-12-10", betrag: "340" }, WER);
  queryClient.invalidateQueries({ queryKey: ["statistik"] }); const neu = laden(); for (const k of ["verwaltung", "fuhrpark"]) queryClient.invalidateQueries({ queryKey: [k] });   // die Reihenfolge von useStatistik#refresh
  expect(Math.round((betrag(await neu) - vorher) * 100) / 100).toBe(420);
});
