// A4, 25.12.2026 — die neuen Karten (Projektdaten, Unterkunft ändern, Problem mit einer Fahrt), ein Satz mit zwei Teilen, und ein neuer Auftrag nach einer offenen Karte.
import { expect, it, vi } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { welt, JETZT } from "./a4-welt-1225.js";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
const { A4B_HAUS_GESTEN, a4bHausTueren } = await import("../../modules/assistent/voll1224/haus-a4b.js"), { hausEins } = await import("../../modules/assistent/voll1224/hausEins1225.js"), { neuerAuftragHaus } = await import("../../modules/assistent/voll1224/neuerAuftragHaus1225.js"), { tafelSatz } = await import("../../modules/assistent/voll1224/auftragTafel1225.js"), { HAUS_WIDERRUF } = await import("../../lib/assistent/widerruf1224/haus.js"), { hausTueren } = await import("../../modules/assistent/voll1224/haus.js");
const P = [{ id: "p1", pnr: "P-9001", titel: "Projekt Übung Eins", anrs: ["A-9001"], erloes: 1000 }, { id: "p2", pnr: "P-9002", titel: "Projekt Übung Zwei" }], U = [{ id: "u1", name: "Haus Muster", adresse: "Altweg 1, 12345 Testdorf" }, { id: "u2", name: "Pension Probe" }];
const lies = (id, satz) => A4B_HAUS_GESTEN.find((g) => g.id === id).lesen({ satz, welt, jetzt: JETZT, kontext: { drole: "projektmanager" }, lesen: { pjProjekte: async () => P, unterkuenfte: async () => U } }), t = (q, drole) => tafelSatz(q, { welt, jetzt: JETZT, kontext: { drole, person: { name: "Eva Probe" } } });
it("Projektdaten : vorher und nachher stehen auf der Karte, das Zurück kennt den alten Wert", async () => {
  const r = await lies("pj_daten", "Änder beim Projekt Übung 1 den Namen auf Hanau Nord"); expect(r.schritt.args).toMatchObject({ id: "p1", alt: { titel: "Projekt Übung Eins" }, neu: { titel: "Hanau Nord" } }); expect(HAUS_WIDERRUF[r.schritt.porte]).toBeTruthy();
  expect((await lies("pj_daten", "Änder beim Projekt P-9001 die Auftragssumme auf 120.000 Euro")).schritt.args.neu).toEqual({ erloes: 120000 });
  expect((await lies("pj_daten", "Änder beim Projekt P-9001 die Projekt-Nummer auf P-9002")).halt).toMatch(/gehört schon/u); expect((await lies("pj_daten", "Änder beim Projekt P-9001 den Namen")).halt).toMatch(/neue Wert/u);
  const f = await lies("pj_daten", "Änder beim Projekt den Namen auf Hanau Nord"); expect(JSON.stringify(f.antwort)).toContain("Änder beim Projekt P-9002 den Namen auf Hanau Nord");
});
it("Unterkunft ändern : Adresse, Kontakt, Baustelle ; ein unbekannter Ort wird nicht geschrieben", async () => {
  expect((await lies("uk_daten", "Änder bei der Unterkunft Haus Muster die Adresse auf Gleisweg 7, 12345 Testdorf")).schritt.args).toMatchObject({ id: "u1", neu: { adresse: "Gleisweg 7, 12345 Testdorf" } });
  expect((await lies("uk_daten", "Änder bei der Unterkunft Pension Probe die Baustelle auf Nirgendwo")).halt).toMatch(/steht nicht im Plan/u); expect((await lies("uk_daten", "Änder bei der Unterkunft Pension Probe den Namen auf Haus Muster")).halt).toMatch(/gibt es schon/u);
});
it("Problem mit einer Fahrt : ohne Text fragt die Karte ; jede Tür hat ihr Zurück und ist angeschlossen", async () => {
  expect((await lies("fg_problem", "Melde ein Problem mit der Fahrt nach Hanau")).halt).toMatch(/Was ist das Problem/u); const r = await lies("fg_problem", "Melde ein Problem mit der Fahrt nach Hanau: Anhänger fehlt"); expect(r.schritt.args.text).toBe("Fahrt nach Hanau: Anhänger fehlt");
  const T = hausTueren({}); for (const k of Object.keys(a4bHausTueren()).filter((x) => !x.endsWith("Zurueck"))) { expect(HAUS_WIDERRUF[k].porte in T).toBe(true); expect(k in T).toBe(true); }
  expect((await a4bHausTueren().fahrtProblemMelden1225({ text: "Anhänger fehlt", profil: "lohn" })).ok).toBe(false);
});
it("Ein Satz, ein Auftrag : der zweite Teil gehört zum ersten ; zwei verschiedene Aufträge bleiben zwei", () => {
  const o = (drole) => ({ welt, jetzt: JETZT, kontext: { drole, person: { name: "Eva Probe" } } }), eins = (l, r, d, und = false) => hausEins(`${l}${und ? " und " : ", "}${r}`, l, r, und, o(d));
  expect(eins("Das Warmwasser kommt wieder", "streich die Meldung", "unterkunft")).toBe(true); expect(eins("neue Unterkunft Ferienhaus Linde anlegen", "4 Betten", "unterkunft")).toBe(true); expect(eins("abfahrt hanau ne halbe stunde früher", "sag allen bescheid", "fahrgemeinschaft", true)).toBe(true);
  expect(eins("Im Haus Muster ist die Heizung kaputt", "pack Sverre in die Pension Probe", "unterkunft")).toBe(false); expect(eins("a", "b", "chefin")).toBe(false);
});
it("Nach einer offenen Karte ist ein neuer Auftrag kein fehlender Wert", () => {
  const n = (q, drole, id) => neuerAuftragHaus(q, { welt, kontext: { drole, person: { name: "Eva Probe" } }, jetzt: JETZT, ordre: () => true, offen: { buero: { id } } });
  expect(n("P-9003 schließen bitte", "projektmanager", "pj_notiz")).toBe(true); expect(n("dusche im Haus Muster is hee", "unterkunft", "uk_bewohner")).toBe(true); expect(n("Übung Drei", "projektmanager", "pj_notiz")).toBe(false); expect(n("dusche im Haus Muster is hee", "chefin", "uk_bewohner")).toBe(false);
});
it("Was gesagt ist, wird nicht umgedreht", () => {
  expect(t("bei Joris ist noch Platz, der Linus steigt mit ein", "fahrgemeinschaft").satz).toBe("Setz Linus Tannreich ins Auto von Joris Fernbach"); expect(t("ab nächste Woche alle an der Aral, nicht mehr am Lager, mach das für alle", "fahrgemeinschaft").satz).toBe("Setz den Treffpunkt für alle ab 28.12.2026 auf Aral");
  expect(t("Tour nach Testdorf am Montag war wie geplant unterwegs, erledigt", "fahrgemeinschaft").satz).not.toMatch(/28\.12/u); expect(t("moment, kein Auszug, Sverre wohnt weiterhin in der Pension Probe", "unterkunft").id).toBe("uk_noch_da"); expect((t("Wir zahlen für Haus Muster ab Februar 100 Euro mehr", "unterkunft") || { w: { wer: "" } }).w.wer || "").toBe("");
  expect((t("Pension Probe 2 Betten KW 3", "unterkunft") || {}).id).not.toBe("uk_betten"); expect((t("Nimm den Sverre in meine Fahrgemeinschaft auf", "fahrgemeinschaft") || {}).id).not.toBe("fg_weg");
});
