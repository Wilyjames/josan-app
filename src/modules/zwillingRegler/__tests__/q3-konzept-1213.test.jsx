// ============================================================
//  Z1 · Q3 (13.12.2026) — le reste du concept, ch. 7 et 8, sous zwilling:q3_konzept_1213.  DONNÉES INVENTÉES.
//   ① AUS (absente / « aus » / « AN ») : les écrans d'hier, au caractère près ;
//   ② l'onglet actif du Planungs-Assistent lisible en sombre (constat Q3 : 1,03:1 → 12,6:1, mesuré dans la scène).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const Q3 = "zwilling:q3_konzept_1213";
const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const PANEL = { kandidaten: ["Testperson A"], ctx: { sd: { mitarbeiter: [] } }, baustelle: "Baustelle Nord", sektionStart: "kandidaten", onEinplanen: () => {} };
const panel = async (karte) => {
  await lade(karte);
  const { default: AssistentPanel } = await import("../../einsatzsteuerung/components/AssistentPanel.jsx");
  return r(h(AssistentPanel, PANEL));
};

describe("① AUS = hier", () => {
  it("la clé est éteinte par défaut et ne s'allume que sur « an »", async () => {
    for (const karte of [{}, { [Q3]: "aus" }, { [Q3]: "AN" }, { [Q3]: "1" }]) {
      await lade(karte);
      const { q3An } = await import("../q3/schalter.js");
      expect(q3An(), JSON.stringify(karte)).toBe(false);
    }
    await lade({ [Q3]: "an" });
    expect((await import("../q3/schalter.js")).q3An()).toBe(true);
  });
  it("Planungs-Assistent : AUS rend le même texte que sans clé, sans feuille ajoutée", async () => {
    const ohne = await panel({});
    for (const karte of [{ [Q3]: "aus" }, { [Q3]: "AN" }]) expect(await panel(karte)).toBe(ohne);
    expect(ohne).not.toContain("q3-tab-stil");
  });
});

describe("② l'onglet actif lisible en sombre", () => {
  it("AN : la feuille du panneau rend le texte de l'onglet actif blanc, dans ce panneau seulement", async () => {
    const html = await panel({ [Q3]: "an" });
    expect(html).toContain('data-anker="q3-tab-stil"');
    const { Q3_TAB_CSS } = await import("../q3/stil.js");
    expect(Q3_TAB_CSS).toBe('[data-theme="dark"] .w4a-seg.seg button.chip-pick.on{color:#fff}');
    // l'ajout tient sur une ligne existante de l'hôte
    expect(lies("src/modules/einsatzsteuerung/components/AssistentPanel.jsx"))
      .toContain('{q3An() ? <style data-anker="q3-tab-stil">{Q3_TAB_CSS}</style> : null}<div className="w4a-seg seg" data-anker="w4-assistent-sektionen" role="tablist">');
  });
  it("le contraste : blanc sur le point le plus clair du bleu nuit (#233350) ≥ 4,5:1", () => {
    const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const k = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    expect(k("#FFFFFF", "#233350")).toBeGreaterThan(4.5);
    expect(k("#1A1206", "#233350")).toBeLessThan(1.5);   // l'état d'avant : illisible
  });
});

describe("③ G5 — le plan envoyé tire Unterkunft, Material, Fahrgemeinschaft, Fuhrpark et Projekte ensemble", () => {
  const WELT = {
    unterkunftFehlt: [{ baustelle: "Baustelle Nord", sid: "s1" }, { baustelle: "Baustelle Süd", sid: "s2" }],
    fahrtNachPlanaenderung: [],
    lvAlarm: [{ id: "p1", name: "Baustelle Nord Los 2" }],
    // materialNichtBereit absente : la source n'a pas répondu
  };
  const EINS = [{ name: "Testperson A", baustelle: "Baustelle Nord" }, { name: "Testperson B", baustelle: "baustelle nord" }, { name: "Testperson C", baustelle: "Baustelle Ost" }];
  it("pur : chaque module dit offen / frei / nicht gemessen, jamais un zéro inventé", async () => {
    await lade({});
    const { mitziehen, baustellenDerSendung, MITZIEHEN } = await import("../q3/mitziehen.js");
    expect(MITZIEHEN.map((m) => m.modul)).toEqual(["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projekte"]);
    const orte = baustellenDerSendung(EINS);
    expect(orte).toEqual(["Baustelle Nord", "Baustelle Ost"]);
    const z = Object.fromEntries(mitziehen(WELT, orte).map((x) => [x.modul, x]));
    expect(z.unterkunft).toMatchObject({ stand: "offen", zahl: 1 });            // Nord oui, Ost non ; Süd n'est pas dans l'envoi
    expect(z.fahrgemeinschaft).toMatchObject({ stand: "frei", zahl: 0 });
    expect(z.material).toMatchObject({ stand: "ungemessen", zahl: null });
    expect(z.fuhrpark).toMatchObject({ stand: "ungemessen", zahl: null });
    expect(z.fuhrpark.text).toContain("nicht gemessen");
    expect(z.projekte.stand).toBe("offen");                                     // Nord Los 2 ; Ost : Los non rattachable → le tout « offen », reste dit
    expect(mitziehen(null, orte).every((x) => x.stand === "ungemessen" && x.zahl === null)).toBe(true);
    expect(mitziehen(WELT, []).every((x) => x.stand === "ungemessen")).toBe(true);
  });
  it("AUS : rien n'est déposé à l'envoi, la carte ne rend rien", async () => {
    await lade({});
    const { sendungMelden, sendungJetzt } = await import("../q3/mitgezogenStand.js");
    expect(sendungMelden({ tag: "KW51" }, EINS)).toBe(false);
    expect(sendungJetzt()).toBeNull();
    const { default: Mitgezogen } = await import("../q3/Mitgezogen.jsx");
    expect(r(h(Mitgezogen, { weekTag: "KW51" }))).toBe("");
  });
  it("AN : après l'envoi de la semaine, la carte la dit — pas pour une autre semaine, aucun nom de personne", async () => {
    await lade({ [Q3]: "an" });
    const { zwillingMelden } = await import("../etape5/zwillingStand.js");
    zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });
    const { sendungMelden } = await import("../q3/mitgezogenStand.js");
    const { default: Mitgezogen } = await import("../q3/Mitgezogen.jsx");
    expect(r(h(Mitgezogen, { weekTag: "KW51" }))).toBe("");                     // rien envoyé encore
    expect(sendungMelden({ tag: "KW51" }, EINS, new Date("2026-12-13T08:00:00Z"))).toBe(true);
    const html = r(h(Mitgezogen, { weekTag: "KW51" }));
    expect(html).toContain('data-anker="zwilling.q3.mitgezogen"');
    expect(html).toContain("Mit dem Plan mitgezogen");
    expect(html).toContain("Gesendet für: Baustelle Nord, Baustelle Ost");
    expect(html).toMatch(/data-modul="unterkunft" data-stand="offen"/);
    expect(html).toMatch(/data-modul="fuhrpark" data-stand="ungemessen"/);
    expect(html).not.toContain("Testperson");
    expect(html).not.toMatch(/<select|type="date"/);
    expect(r(h(Mitgezogen, { weekTag: "KW52" }))).toBe("");
  });
  it("l'hôte : deux lignes existantes de « Plan senden », l'envoi réussi seulement", () => {
    const k = lies("src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
    expect(k).toContain(".then((ok) => { if (ok === true) sendungMelden(week, lage.einsaetze); return ok; }).then((ok) => { if (ok === true) planGesendetMelden(week, lage.zuSenden); return ok; }).catch(");
    expect(k).toContain('{n > 0 && <ImpaktVorschau geste="plan_senden" lage={lage} />}<Mitgezogen weekTag={week.tag} />');
  });
});
