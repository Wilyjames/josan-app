// ============================================================
//  A.l-revue-d (11.11.2026) — la part D de a/rev-lib-1111 / a/mod-lib-1111.
//  Les commits de l'audit touchaient plusieurs parts à la fois ; ce banc ne
//  reprend QUE les cas des fichiers de la part D (racine s–z de src/lib) :
//   G7    tarifZahl.js           « 19.125 » émis par punktText réaffiché « 19125 »
//   T10   treffpunkt.js          parenthèse orpheline, « ! » dans le lien
//   K2    zahlEingabe.js         « -0 » à l'écran
//   P091-4 schichtSpuren.js      « 25:00-99:00 », durée nulle : pas de Schicht jusqu'au lendemain
//   M4    schichtVollstaendig.js « 25:00-99:99 » n'est pas une heure
//   L3    versionsWache.js       la pastille « App aktualisiert » après le rechargement de la garde
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { kommaText, punktText } from "../../lib/tarifZahl.js";
import { treffpunktTeile } from "../../lib/treffpunkt.js";
import { zahlAnzeige } from "../../lib/zahlEingabe.js";
import { ueberMitternacht } from "../../lib/schichtSpuren.js";
import { schichtLuecken } from "../../lib/schichtVollstaendig.js";
import { installiereVersionswache } from "../../lib/versionsWache.js";
import { UPDATE_HINWEIS_KEY } from "../../modules/pwa/updateHinweis.js";
import { emptyBlock } from "../../lib/woche.js";

describe("G7 · kommaText relit ce que punktText a émis", () => {
  it("« 19,125 » → \"19.125\" → « 19,125 »", () => {
    expect(punktText("19,125")).toBe("19.125");
    expect(kommaText("19.125")).toBe("19,125");
    expect(kommaText("1.234")).toBe("1,234");
  });
  it("aller-retour : ce que le champ émet se réaffiche et se réémet à l'identique", () => {
    for (const t of ["19,125", "0,005", "1234,5", "7"]) expect(punktText(kommaText(punktText(t)))).toBe(punktText(t));
  });
  it("le reste ne bouge pas", () => {
    expect(kommaText(19.5)).toBe("19,5");
    expect(kommaText("19,5")).toBe("19,5");
    expect(kommaText("")).toBe("");
    expect(kommaText(null)).toBe("");
    expect(kommaText("abc")).toBe("abc");
  });
});

describe("T10 · le Treffpunkt avec un lien entre parenthèses", () => {
  it("pas de parenthèse orpheline", () => {
    const t = treffpunktTeile("Treffen am Tor (https://maps.example.org/x).");
    expect(t.url).toBe("https://maps.example.org/x");
    expect(t.text).toBe("Treffen am Tor");
  });
  it("un « ! » collé n'entre pas dans le lien", () => {
    expect(treffpunktTeile("Hier: https://maps.example.org/x!").url).toBe("https://maps.example.org/x");
  });
  it("le cas ordinaire ne bouge pas", () => {
    expect(treffpunktTeile("Tor 3, https://maps.example.org/x")).toMatchObject({ text: "Tor 3", url: "https://maps.example.org/x" });
    expect(treffpunktTeile("Tor 3")).toMatchObject({ text: "Tor 3", url: null });
  });
});

describe("K2 · pas de zéro négatif à l'écran (zahlAnzeige)", () => {
  it("« -0 » ne s'affiche jamais ; un vrai négatif reste négatif", () => {
    expect(zahlAnzeige(-0.001)).toBe("0");
    expect(zahlAnzeige(-0.001, { geld: true })).toBe("0,00");
    expect(zahlAnzeige(-0.5)).toBe("-0,5");
    expect(zahlAnzeige(-0.01, { geld: true })).toBe("-0,01");
    expect(zahlAnzeige(1234.5)).toBe("1.234,5");
  });
});

describe("P091-4 · la carte n'annonce pas une Schicht jusqu'au lendemain que la paie ne compte pas", () => {
  for (const u of ["25:00-99:00", "07:00-07:00", "07:60-15:00", "24:00-00:00"])
    it(`« ${u} » → aucune plage`, () => { expect(ueberMitternacht(u, 0)).toBeNull(); });
  it("témoins : « 22:00-06:00 » passe minuit ; « 07:00-15:00 » non", () => {
    expect(ueberMitternacht("22:00-06:00", 0)).toEqual({ tag: 1, bis: "06:00" });
    expect(ueberMitternacht("07:00-15:00", 0)).toBeNull();
  });
});

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function kasten(zeiten, name = "Max Muster") {
  const b = emptyBlock(); b.titles[0] = "Köln Süd"; b.pers = [mkPers()];
  for (const [t, uhr] of Object.entries(zeiten)) {
    b.days[t] = { ...b.days[t], uhrzeit: uhr, kunde: "DB Netz" };
    b.pers[0].perDay[t] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" };
  }
  return b;
}
describe("M4 · schichtLuecken — une heure impossible n'est pas une heure", () => {
  const codes = (uhr) => schichtLuecken(kasten({ 0: uhr }), 0).map((l) => l.code);
  for (const uhr of ["25:00-99:99", "06:00-14:75", "24:30-06:00"])
    it(`« ${uhr} » → uhrzeit_format`, () => { expect(codes(uhr)).toContain("uhrzeit_format"); });
  for (const uhr of ["06:00-14:00", "22:00 - 06:00", "00:00-24:00", "7.30-15.00"])
    it(`« ${uhr} » reste complète`, () => { expect(codes(uhr)).not.toContain("uhrzeit_format"); expect(codes(uhr)).not.toContain("uhrzeit"); });
});

describe("L3 · Versionswache — le rechargement laisse la pastille « App aktualisiert »", () => {
  const fenster = (serverBuendel) => {
    const lager = new Map();
    const reload = vi.fn();
    return {
      reload, lager,
      fetch: async () => ({ ok: true, text: async () => `<script src="${serverBuendel}"></script>` }),
      document: { querySelectorAll: () => [{ getAttribute: () => "/assets/index-ALT.js" }], visibilityState: "visible", addEventListener() {}, removeEventListener() {} },
      sessionStorage: { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k) },
      setInterval: () => 1, clearInterval() {}, setTimeout: (f) => { f(); return 1; },
      location: { reload }, navigator: {},
    };
  };
  it("serveur sur un autre bundle → la marque est posée AVANT le rechargement", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const f = fenster("/assets/index-NEU.js");
    let markeBeimReload = null;
    f.reload.mockImplementation(() => { markeBeimReload = f.lager.get(UPDATE_HINWEIS_KEY) ?? null; });
    const stop = installiereVersionswache({ fenster: f });
    await vi.waitFor(() => expect(f.reload).toHaveBeenCalled(), { timeout: 4000 });
    expect(markeBeimReload).toBe("/assets/index-NEU.js");
    stop(); info.mockRestore();
  });
  it("VW1 · la garde arrêtée pendant une saisie ne recharge plus la page après coup", async () => {
    vi.resetModules();
    let saisie = true;
    vi.doMock("../../modules/pwa/neue-version.js", async (orig) => ({ ...(await orig()), saisieLaeuftIrgendwo: () => saisie }));
    const { installiereVersionswache: installiere } = await import("../../lib/versionsWache.js");
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const f = fenster("/assets/index-NEU.js");
    const stop = installiere({ fenster: f });
    await vi.waitFor(() => expect(info).toHaveBeenCalled(), { timeout: 4000 });   // la garde ATTEND la fin de la saisie
    expect(f.reload).not.toHaveBeenCalled();
    stop(); saisie = false;
    await new Promise((r) => setTimeout(r, 2600));   // un tic de l'attente (2 s) serait passé
    expect(f.reload).not.toHaveBeenCalled();
    vi.doUnmock("../../modules/pwa/neue-version.js"); info.mockRestore();
  });
  it("même bundle → ni marque ni rechargement", async () => {
    const f = fenster("/assets/index-ALT.js");
    const stop = installiereVersionswache({ fenster: f });
    await new Promise((r) => setTimeout(r, 50));
    expect(f.reload).not.toHaveBeenCalled();
    expect(f.lager.has(UPDATE_HINWEIS_KEY)).toBe(false);
    stop();
  });
});
