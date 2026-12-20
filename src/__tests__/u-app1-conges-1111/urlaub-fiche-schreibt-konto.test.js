// Lot congés (M2 …3mgg, train 34) — part App.jsx de m2/fix-conges-1111. La saisie « Urlaub/J. » de la fiche
// (App.jsx, onCommit de urlaubTage) écrit la fiche ; sous l'interrupteur verwaltung:urlaub_saisie_fest EIN, elle écrit
// AUSSI le compte Urlaub (urlaubAnspruchAusFiche, module M2). Sous AUS : rien de plus que la fiche.
// Ce banc EXÉCUTE la vraie ligne d'App.jsx avec le vrai module ; la carte et le dépôt sont des doublures. Monde inventé.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { APP, ausfuehren } from "../u-app1-1111/_app.js";
import { zahlWert } from "../../lib/eingabeUrteil.js";

const karte = { wert: {} };
const gespeichert = [];
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => karte.wert }));
vi.mock("../../modules/verwaltung/repository.js", () => ({
  verwaltungRepository: {
    uebersicht: async () => ({ urlaubKonto: { m1: { anspruch: 26, genommen: 4, uebertrag: 2, jahr: 2026 } } }),
    urlaubSpeichern: async (maId, satz) => { gespeichert.push([maId, satz]); return { ok: true }; },
  },
}));
const { urlaubAnspruchAusFiche } = await import("../../modules/verwaltung/urlaubSaisieFest.js");

// gros-1 1304bed6b9 (n°13, stamm:fix_gros1_1208) : la ligne commence par la branche AN (fiche d'abord, compte ensuite) ;
// stammSchalterAn injecté AUS — la suite de la ligne est le chemin d'avant, mot pour mot.
const z = APP.find((l) => l.includes('onCommit={(v)=>{if(stammSchalterAn(FIX_GROS1)){upd(m.id,"urlaubTage",zahlWert(v))') && l.includes('/* gros-1 n°13 : AN = la fiche d abord, le compte ensuite */upd(m.id,"urlaubTage",zahlWert(v));urlaubAnspruchAusFiche(m.id,zahlWert(v)).catch((e)=>console.warn("[urlaub] Konto",e));}}'));
const AUS = { stammSchalterAn: () => false, FIX_GROS1: "stamm:fix_gros1_1208", toast: () => {}, tt: (x) => x };
const onCommit = (() => {
  const s = z.slice(z.indexOf("onCommit={") + 10);
  let t = 0;
  for (let k = 0; k < s.length; k++) { if (s[k] === "{") t++; if (s[k] === "}") { if (t === 0) return s.slice(0, k); t--; } }
  throw new Error("onCommit");
})();

async function eingeben(wert) {
  const fiche = [];
  const f = ausfuehren(`return (${onCommit});`, {
    ...AUS, upd: (id, feld, v) => fiche.push([id, feld, v]), zahlWert, urlaubAnspruchAusFiche, m: { id: "m1" },
    console: { warn: () => {} },
  });
  f(wert);
  await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
  return fiche;
}

beforeEach(() => { gespeichert.length = 0; karte.wert = {}; });

describe("congés — « Urlaub/J. » de la fiche et le compte Urlaub", () => {
  it("l'import est là, sur la ligne 81 (aucune ligne ajoutée)", () => {
    expect(APP[80]).toContain('import { urlaubAnspruchAusFiche, urlaubSaisieFestAn, urlaubAnspruchStandardFest, URLAUB_NICHT_ERFASST } from "../modules/verwaltung/urlaubSaisieFest.js";');
  });
  it("AUS : la fiche s'écrit, le compte NON (rien de plus que la prod)", async () => {
    const fiche = await eingeben("30");
    expect(fiche).toEqual([["m1", "urlaubTage", 30]]);
    expect(gespeichert).toEqual([]);
  });
  it("EIN : la fiche s'écrit ET le compte prend le droit saisi ; genommen et Übertrag ne bougent pas", async () => {
    karte.wert = { "verwaltung:urlaub_saisie_fest": "ein" };
    const fiche = await eingeben("30");
    expect(fiche).toEqual([["m1", "urlaubTage", 30]]);
    expect(gespeichert).toHaveLength(1);
    expect(gespeichert[0][0]).toBe("m1");
    expect(gespeichert[0][1]).toMatchObject({ anspruch: 30, genommen: 4, uebertrag: 2, jahr: 2026, basis: { anspruch: 26, genommen: 4, uebertrag: 2 } });
  });
  it("EIN, refus du compte : la fiche reste écrite, l'erreur ne remonte pas dans le champ", async () => {
    karte.wert = { "verwaltung:urlaub_saisie_fest": "ein" };
    const warn = [];
    const f = ausfuehren(`return (${onCommit});`, {
      ...AUS, upd: () => {}, zahlWert, m: { id: "m1" }, console: { warn: (...a) => warn.push(a) },
      urlaubAnspruchAusFiche: () => Promise.reject(new Error("42501")),
    });
    expect(() => f("30")).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
    expect(warn[0][0]).toBe("[urlaub] Konto");
  });
});
