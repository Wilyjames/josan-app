// ============================================================
//  LAUF 4 · ma-erreichbarkeit · lot suivant (2) — « Letzte Erinnerung
//  gesendet am … » dans la liste de l'écran WhatsApp (Plan senden /
//  Bestätigung). La donnée vient de bestaetigung_erinnerungen_woche
//  (20261106150200, banc pglite lot-d4-abwesenheit-letzte).
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };

const EW = await import("../../modules/bestaetigung/erinnerungenWoche.js");
const { default: ErinnerungVermerk } = await import("../../modules/bestaetigung/components/ErinnerungVermerk.jsx");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("Letzte Erinnerung · lecture", () => {
  it("la RPC rend {ma_id, stufe, am} → Map par maId ; appelée avec la semaine affichée", async () => {
    let arg = null;
    const m = await EW.erinnerungenWocheLesen("09.11-15.11.26", { rpc: async (p) => { arg = p;
      return { data: [{ ma_id: "m7", stufe: 2, am: "2026-11-06T07:23:00Z" }, { ma_id: "h1", stufe: 1, am: "2026-11-04T07:23:00Z" }, { ma_id: "", stufe: 1, am: "x" }], error: null }; } });
    expect(arg).toEqual({ p_tag: "09.11-15.11.26" });
    expect([...m.keys()]).toEqual(["m7", "h1"]);
    expect(m.get("m7").stufe).toBe(2);
  });
  it("refus (42501) ou panne : null — rien ne s'affiche", async () => {
    expect(await EW.erinnerungenWocheLesen("t", { rpc: async () => ({ data: null, error: { code: "42501" } }) })).toBeNull();
    expect(await EW.erinnerungenWocheLesen("t", { rpc: async () => { throw new Error("offline"); } })).toBeNull();
  });
  it("le destinataire est trouvé par les maId de SES cellules ; la plus récente gagne", () => {
    const karte = new Map([["m7", { stufe: 1, am: new Date("2026-11-04T07:23:00Z") }], ["m8", { stufe: 2, am: new Date("2026-11-06T07:23:00Z") }]]);
    const eins = [{ name: "John Doe", maId: "m7" }, { name: "John Doe", maId: "m8" }, { name: "Max", maId: "h1" }];
    expect(EW.erinnerungFuer(karte, eins, "John Doe").stufe).toBe(2);
    expect(EW.erinnerungFuer(karte, eins, "Max")).toBeNull();
    expect(EW.erinnerungFuer(null, eins, "John Doe")).toBeNull();
  });
});

describe("Letzte Erinnerung · rendu", () => {
  it("Stufe 2 : « Letzte Erinnerung gesendet am 06.11., 08:23 » (heure de Berlin)", () => {
    const html = renderToStaticMarkup(createElement(ErinnerungVermerk, { eintrag: { stufe: 2, am: new Date("2026-11-06T07:23:00Z") } }));
    expect(html).toContain("Letzte Erinnerung gesendet am 06.11., 08:23");
  });
  it("Stufe 1 : « Erinnerung gesendet am … » ; sans donnée : rien", () => {
    expect(renderToStaticMarkup(createElement(ErinnerungVermerk, { eintrag: { stufe: 1, am: new Date("2026-11-04T07:23:00Z") } })))
      .toMatch(/>🔔 Erinnerung gesendet am 04\.11\., 08:23</);
    expect(renderToStaticMarkup(createElement(ErinnerungVermerk, { eintrag: null }))).toBe("");
  });
  it("la liste de l'écran WhatsApp porte le vermerk, sous le nom", () => {
    expect(APP).toContain("const erinnerungen=useErinnerungenWoche(mae&&week?week.tag:null);");   // D5 (39) : recalé sur la forme sous la clé mae:client (AUS : aucune lecture)
    expect(APP).toContain('<span className="wax-rn">{n}{mae&&<WaZeileHinweis week={week} eins={eins} name={n} stammdaten={data.stammdaten} erinnerungen={erinnerungen}/>}</span>');   // D5 (39) : recalé sur la forme sous la clé mae:client
  });
});
