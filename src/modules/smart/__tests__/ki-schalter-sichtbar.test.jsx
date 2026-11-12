// ============================================================
//  SMART · 12.11.2026 (train 36) — LE BOUTON « ASSISTENT KI » À L'ÉCRAN.
//  Banc SANS navigateur (rendu React côté serveur, comme ziele-44) ; aucun réseau.
//   ① EIN (read_from["smart.ki_knopf"] = "ein") : dans l'écran du Josan-Assistent,
//     le bouton se montre aux DEUX seuls profils du standard (Administrator,
//     Geschäftsführung) ; aux 14 autres, rien ;
//   ② AUS (défaut) : pour les 16 profils, aucun bouton, et le DOM est celui
//     d'aujourd'hui (seul le bloc du bouton distingue EIN de AUS) ;
//   ③ le droit est LU : la table du serveur passe avant le standard ;
//   ④ le geste passe par la RPC smart_ki_setzen ; l'état affiché suit la carte
//     rendue ; un refus rend `null` et ne change rien ;
//   ⑤ le champ posé dans un écran hôte (sans `gross`) ne montre jamais le bouton.
//  Monde inventé.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ROLLEN_16 } from "../../../../scripts/w4/rollen-tabelle.mjs";

const KARTE = vi.hoisted(() => ({ wert: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => ({ ...KARTE.wert }) }));

const { default: AssistentFrage } = await import("../../assistent/components/AssistentFrage.jsx");
const { default: KiSchalter } = await import("../components/KiSchalter.jsx");
const { kiSetzen, kiIstAn, kiSchalterSichtbar, KI_RECHT } = await import("../kiSchalter.js");
const { ROLLE_ZU_DROLE, setRechteZeilen, setRechteKatalog } = await import("../../../lib/rechteSpeicher.js");

const PROFILE = ROLLEN_16.map(([r]) => ({ rolle: r, drole: ROLLE_ZU_DROLE[r] }));
const SCHREIBER = ["master", "chefin"];
const JETZT = new Date("2026-11-12T08:00:00.000Z");
const KNOPF = 'data-anker="assistent.ki-schalter"';
const BLOCK = /<div class="ja-ki-schalter" data-anker="assistent\.ki-schalter">.*?<\/div>/;

const seite = (drole, { gross = true } = {}) => renderToStaticMarkup(createElement(AssistentFrage, {
  kontext: { drole, person: { name: "Erika Beispiel" } }, gross, speicher: null, jetzt: JETZT,
}));
afterEach(() => { KARTE.wert = {}; setRechteZeilen(null); setRechteKatalog(null); });

describe("SMART · bouton Assistent KI — seize profils", () => {
  it("les seize profils sont là", () => {
    expect(PROFILE).toHaveLength(16);
    expect(PROFILE.every((p) => p.drole)).toBe(true);
  });

  it("① EIN : visible pour Administrator et Geschäftsführung seulement", () => {
    KARTE.wert = { "smart.ki_knopf": "ein" };
    const sichtbar = PROFILE.filter((p) => seite(p.drole).includes(KNOPF)).map((p) => p.drole);
    expect(sichtbar).toEqual(SCHREIBER);
    expect(seite("chefin")).toContain("Assistent KI: an");
    KARTE.wert = { "smart.ki_knopf": "ein", "smart.kein_modell": "ein" };
    expect(seite("master")).toContain("Assistent KI: aus");
  });

  it("② AUS : aucun bouton pour personne ; le DOM est celui d'aujourd'hui", () => {
    for (const aus of [{}, { "smart.ki_knopf": "aus" }, { "smart.kein_modell": "ein" }]) {
      KARTE.wert = aus;
      for (const p of PROFILE) expect([p.drole, seite(p.drole).includes(KNOPF)]).toEqual([p.drole, false]);
    }
    for (const d of SCHREIBER) {
      KARTE.wert = {};
      const heute = seite(d);
      KARTE.wert = { "smart.ki_knopf": "ein" };
      const ein = seite(d);
      expect(ein).toMatch(BLOCK);
      expect(ein.replace(BLOCK, "")).toBe(heute);
    }
  });

  it("③ le droit est LU : la table du serveur passe avant le standard", () => {
    KARTE.wert = { "smart.ki_knopf": "ein" };
    setRechteKatalog([KI_RECHT]);
    setRechteZeilen([{ rolle: "teamleiter", permission: KI_RECHT }, { rolle: "administrator", permission: "rechte.write" }]);
    const sichtbar = PROFILE.filter((p) => seite(p.drole).includes(KNOPF)).map((p) => p.drole);
    expect(sichtbar).toEqual(["teamleiter"]);
  });

  it("④ le geste passe par smart_ki_setzen ; un refus ne change rien", async () => {
    const aufrufe = [];
    const rpc = async (name, args) => { aufrufe.push([name, args]); return { "smart.ki_knopf": "ein", ...(args.p_an ? {} : { "smart.kein_modell": "ein" }) }; };
    const k1 = await kiSetzen(false, { rpc });
    expect(kiIstAn(k1)).toBe(false);
    const k2 = await kiSetzen(true, { rpc });
    expect(kiIstAn(k2)).toBe(true);
    expect(aufrufe).toEqual([["smart_ki_setzen", { p_an: false }], ["smart_ki_setzen", { p_an: true }]]);
    const refus = async () => { const e = new Error("Keine Berechtigung"); e.code = "42501"; throw e; };
    expect(await kiSetzen(false, { rpc: refus })).toBeNull();
    expect(await kiSetzen(false, { rpc: async () => null })).toBeNull();
  });

  it("⑤ le champ d'un écran hôte (sans gross) ne montre jamais le bouton", () => {
    KARTE.wert = { "smart.ki_knopf": "ein" };
    for (const d of SCHREIBER) expect(seite(d, { gross: false }).includes(KNOPF)).toBe(false);
  });

  it("le composant seul : AUS → rien ; EIN sans droit → rien ; EIN avec droit → le bouton", () => {
    const html = (drole, karte) => renderToStaticMarkup(createElement(KiSchalter, { drole, karte }));
    expect(html("chefin", {})).toBe("");
    expect(html("einsatzleiter", { "smart.ki_knopf": "ein" })).toBe("");
    expect(html("chefin", { "smart.ki_knopf": "ein" })).toContain('aria-pressed="true"');
    expect(kiSchalterSichtbar("mitarbeiter", { "smart.ki_knopf": "ein" })).toBe(false);
    expect(kiSchalterSichtbar(null, { "smart.ki_knopf": "ein" })).toBe(false);
  });
});
