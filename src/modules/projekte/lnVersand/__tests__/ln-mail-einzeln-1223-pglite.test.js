// S5 · 23.12.2026 — décidé : les LN en ordre partent, même si un autre de la semaine n'a pas de numéro ou pas de signature (clé ln:mail_einzeln_1223, AUS).
// Vraie fonction de bord ln-mail, PGlite, Microsoft simulé, données inventées (@example.com).
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import { weltAufbauen, PF, W51 } from "./offenbach-mail-1204-welt.js";
import { projektLage } from "../lnMailLage.js";

let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { await w.ende(); });
const schalten = (werte) => w.q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(werte)]);
const NR = { "ln:mail_nummer_pflicht_1204": "an" }, SIG = { "ln:mail_signatur_pflicht_1204": "an" }, EINZELN = { "ln:mail_einzeln_1223": "an" };
const docs = async () => JSON.parse((await w.q("select value from public.app_state where key = 'state:dokumente'"))[0].value);
const aendern = async (ids, f) => w.setzen("state:dokumente", (await docs()).map((d) => (ids.includes(d.id) ? f(d) : d)));
const ohneNummer = () => aendern(["lnf2"], (d) => ({ ...d, lnNummer: null })), mitNummer = () => aendern(["lnf2"], (d) => ({ ...d, lnNummer: "F-2026-0002" }));
const signieren = (ids) => aendern(ids, (d) => ({ ...d, unterschriften: [...(d.unterschriften || []), { zone: "ln_management", name: "LN-Büro (erfunden)", am: "2026-12-18T10:00:00Z" }] }));
const senden = (aktion = "senden", mehr = {}) => w.ruf(aktion, { projekt_key: PF.id, tag: W51, ...mehr }), stuecke = () => w.graph.postfach.map((x) => x.message.attachments.map((a) => a.name));

describe("un LN en défaut ne retient plus les autres", () => {
  it("AUS (absente, « aus », « true ») : toute la semaine attend, comme hier", async () => {
    for (const wert of [null, "aus", "true"]) {
      await schalten({ ...NR, ...(wert ? { "ln:mail_einzeln_1223": wert } : {}) }); await ohneNummer();
      expect(await senden()).toMatchObject({ ok: false, grund: "ohne_nummer" }); expect(w.graph.postfach).toHaveLength(0);
      await w.ende(); await w.beginn();
    }
  });
  it("sans numéro : l'autre part, celui-ci attend et la cloche le dit ; le numéro posé, il part seul, une fois, et la cloche s'éteint", async () => {
    await schalten({ ...NR, ...EINZELN }); await ohneNummer();
    expect(await senden()).toMatchObject({ ok: true, lns: 1 }); expect(stuecke()).toEqual([["F-2026-0001.pdf"]]);
    const gl = (await w.glocken("fehler")).filter((g) => g.titel === "LN ohne Nummer — wartet noch");
    expect(gl.length).toBeGreaterThan(0); expect(gl[0].text).toContain("1 freigegebener LN wartet noch: ihm fehlt die Nummer (F/K/L/M). Die anderen LN dieses Zeitraums sind gesendet.");
    expect(await senden()).toMatchObject({ ok: false, grund: "ohne_nummer" }); expect(w.graph.postfach).toHaveLength(1);   // rien de plus tant qu'il manque
    await mitNummer();
    expect(await senden()).toMatchObject({ ok: true, lns: 1 }); expect(stuecke()).toEqual([["F-2026-0001.pdf"], ["F-2026-0002.pdf"]]);
    expect(await senden()).toMatchObject({ ok: false }); expect(w.graph.postfach).toHaveLength(2);
  });
  it("sans signature du bureau : pareil ; aucun signé, rien ne part", async () => {
    await schalten({ ...SIG, ...EINZELN });
    expect(await senden()).toMatchObject({ ok: false, grund: "ohne_signatur" }); expect(w.graph.postfach).toHaveLength(0);
    await signieren(["lnf1"]);
    expect(await senden()).toMatchObject({ ok: true, lns: 1 }); expect(stuecke()).toEqual([["F-2026-0001.pdf"]]);
    expect((await w.glocken("fehler")).some((g) => g.titel === "LN ohne Unterschrift — wartet noch" && g.text.includes("die Unterschrift des LN-Managements"))).toBe(true);
  });
  it("la Vorschau complète montre la même chose que l'envoi : une pièce part, l'autre est nommée avec sa raison", async () => {
    await schalten({ ...NR, ...EINZELN, "ln:versand_vorschau_voll_1212": "an" }); await ohneNummer();
    const v = await senden("vorschau"); expect(v.vorschau.anhaenge.map((a) => a.name)).toEqual(["F-2026-0001.pdf"]);
    expect(v.nicht_gesendet.filter((x) => x.grund === "ohne_nummer").map((x) => x.id)).toEqual(["lnf2"]);
  });
  it("la carte « Stand des Versands » : le défaut ne bloque plus et le dit ; AUS, la phrase d'hier", () => {
    const lns = [{ id: "a", version: 1, nummer: "F-2026-0001", freigegeben: true, tag: "2026-12-15" }, { id: "b", version: 1, nummer: null, freigegeben: true, tag: "2026-12-16" }];
    const m = (einzeln) => projektLage({ projekt: { key: "P", name: "P", lnBuchstabe: "F", einstellungen: { aktiv: true } }, regeln: { nummerPflicht: true, ...(einzeln ? { einzeln } : {}) }, jetzt: new Date("2026-12-23T10:00:00Z"),
      perioden: [{ periode: { schluessel: "s", von: "2026-12-14" }, marke: "gelaufen", lns }] }).maengel.find((x) => x.code === "ohne_nummer");
    expect([m(true).text, m(true).sperrt]).toEqual(["1 freigegebener LN hat keine Nummer. Er wartet, die anderen gehen raus.", false]);
    expect([m(false).text, m(false).sperrt]).toEqual(["1 freigegebener LN hat keine Nummer. Bis dahin wartet sein ganzer Zeitraum.", true]);
  });
});
