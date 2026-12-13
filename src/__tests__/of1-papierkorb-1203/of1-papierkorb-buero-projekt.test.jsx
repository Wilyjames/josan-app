// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — Papierkorb : un Büro-Projekt (ln_modus / unterschrift_vor_freigabe)
//  ne revient que par la Leitung (garde trg_18d, 20261203000700). L'écran le dit en clair :
//  « Nur die Leitung kann ein Büro-Projekt (Offenbach) wiederherstellen » — avant l'appel (profil hors Leitung,
//  ligne qui porte un des champs) et après un refus 42501 de la garde. Projet normal, autre domaine : comme hier.
//  Monde inventé.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientContext } from "@tanstack/react-query";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { papierkorbBueroProjekt, papierkorbBueroGesperrt, papierkorbBueroVerweigert, PAPIERKORB_BUERO_PROJEKT_SATZ } from "../../modules/papierkorb/logic.js";
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import { PAPIERKORB_QK } from "../../modules/papierkorb/repository.js";
import { flach, alle } from "../../modules/projekte/__tests__/rev-projekte-1111-flach.js";

const SATZ = "Nur die Leitung kann ein Büro-Projekt (Offenbach) wiederherstellen";
const Z = (id, o = {}) => ({ id, domaene: "projekte", eintrag_id: "pr-" + id, titel: "Projekt " + id, entfernt_am: "2026-12-03T09:00:00Z",
  rolle: "geschaeftsfuehrung", quelle: "eintraege_entfernen", wiederhergestellt_am: null, lnModus: null, lnUnterschrift: null, ...o });
const BUERO = Z("b1", { lnModus: "infrago_buero" });
const BUERO_U = Z("b2", { lnUnterschrift: "false" });
const NORMAL = Z("n1");
const DOK = { id: "d1", domaene: "dokumente", eintrag_id: "dok-1", vorlage: "V", akte: "A", entfernt_am: "2026-12-03T08:00:00Z", rolle: "verwaltung", quelle: "loeschgeste", wiederhergestellt_am: null };
afterEach(() => setRechteZeilen([]));

/** Clique « Wiederherstellen » sur la ligne `id` (vue rendue superficiellement), rend les toasts et les appels. */
async function klick(drole, zeilen, id, wiederherstellen) {
  const qc = new QueryClient(); qc.setQueryData(PAPIERKORB_QK, zeilen);
  const toasts = [], rufe = [];
  const baum = flach(PapierkorbAnsicht, { drole, toast: (t, art) => toasts.push([t, art || null]), lesen: async () => zeilen,
    wiederherstellen: async (x) => { rufe.push(x); return wiederherstellen(x); } }, { kontexte: new Map([[QueryClientContext, qc]]) });
  const zeile = alle(baum, (r) => r.props && r.props["data-testid"] === "papierkorb-zeile" && r.props["data-id"] === "pr-" + id)[0];
  expect(zeile, "ligne " + id + " : " + JSON.stringify(alle(baum, (r) => r.props && r.props["data-testid"]).map((r) => r.props["data-testid"]))).toBeTruthy();
  const knopf = alle(zeile, (n) => n.props && n.props["data-testid"] === "papierkorb-wiederherstellen")[0];
  expect(knopf, "bouton de " + id).toBeTruthy();
  await knopf.props.onClick();
  return { toasts, rufe };
}

describe("les juges (logic.js)", () => {
  it("Büro-Projekt = domaine projekte ET ln_modus ou unterschrift_vor_freigabe non nul", () => {
    expect(PAPIERKORB_BUERO_PROJEKT_SATZ).toBe(SATZ);
    expect([BUERO, BUERO_U, NORMAL, DOK, { ...DOK, lnModus: "infrago_buero" }].map(papierkorbBueroProjekt)).toEqual([true, true, false, false, false]);
  });
  it("hors Leitung (projektmanager, lnb, einsatzleiter, verwaltung) : un Büro-Projekt est refusé AVANT l'appel ; la Leitung non ; un projet normal jamais", () => {
    for (const d of ["projektmanager", "lnb", "einsatzleiter", "verwaltung"]) {
      expect(papierkorbBueroGesperrt(BUERO, d), d).toBe(true);
      expect(papierkorbBueroGesperrt(BUERO_U, d), d).toBe(true);
      expect(papierkorbBueroGesperrt(NORMAL, d), d).toBe(false);
      expect(papierkorbBueroGesperrt(DOK, d), d).toBe(false);
    }
    for (const d of ["master", "chefin"]) expect(papierkorbBueroGesperrt(BUERO, d), d).toBe(false);
  });
  it("le refus de la garde se reconnaît (indice ou message), pas un autre 42501", () => {
    expect(papierkorbBueroVerweigert({ code: "42501", hint: "ln:projekt_buero_1203", message: "x" })).toBe(true);
    expect(papierkorbBueroVerweigert({ code: "42501", message: "ln_projekt_buero_verweigert: Nur die Leitung … (b1)" })).toBe(true);
    expect(papierkorbBueroVerweigert({ code: "42501", message: "Papierkorb: Wiederherstellen nur für Administrator/Geschäftsführung" })).toBe(false);
    expect(papierkorbBueroVerweigert(null)).toBe(false);
  });
});

describe("l'écran Papierkorb", () => {
  it("source : le refus avant l'appel est sur la ligne du verrou (aucune ligne ne se décale), avant `sperren` et l'appel", () => {
    const src = readFileSync(new URL("../../modules/papierkorb/components/PapierkorbAnsicht.jsx", import.meta.url), "utf8");
    const z = src.split("\n").find((l) => l.includes("papierkorbBueroGesperrt("));
    expect(z.trim().startsWith("if (papierkorbBueroGesperrt(")).toBe(true);
    expect(z.indexOf("papierkorbBueroGesperrt(")).toBeLessThan(z.indexOf("sperren(z.id)"));
  });
  it("hors Leitung (projektmanager) : le handler même refuse un Büro-Projekt avec la phrase claire, sans appel ; un projet normal continue", async () => {
    // Le bouton (darfPapierkorbWiederherstellen) et ce juge partagent sonder.vollzugriff : aujourd'hui un profil hors
    // Leitung n'a pas le bouton. Le refus avant l'appel est donc jugé sur le corps du handler, tel qu'écrit dans la source.
    const src = readFileSync(new URL("../../modules/papierkorb/components/PapierkorbAnsicht.jsx", import.meta.url), "utf8");
    const i = src.indexOf("async function zurueck(z) {");
    const koerper = src.slice(i, src.indexOf("if (!sperren(z.id)) return;", i));
    const toasts = [];
    const f = new Function("papierkorbBueroGesperrt", "q", "drole", "toast", "tt", "PAPIERKORB_BUERO_PROJEKT_SATZ",
      koerper + " return \"weiter\"; } return zurueck;")(papierkorbBueroGesperrt, { data: [BUERO, NORMAL] }, "projektmanager", (t, a) => toasts.push([t, a]), (x) => x, PAPIERKORB_BUERO_PROJEKT_SATZ);
    expect(await f({ id: "b1" })).toBeUndefined();
    expect(toasts).toEqual([[SATZ, "err"]]);
    expect(await f({ id: "n1" })).toBe("weiter");   // projet normal : le chemin d'hier continue
    expect(toasts).toHaveLength(1);
  });
  it("Leitung (chefin) : un Büro-Projekt se restaure — l'appel part, « Wiederhergestellt »", async () => {
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "sonder.vollzugriff" }, { rolle: "geschaeftsfuehrung", permission: "schreiben.dateien" }]);
    const r = await klick("chefin", [BUERO, NORMAL], "b1", async () => ({ ok: true }));
    expect(r.rufe).toEqual(["b1"]);
    expect(r.toasts[0]).toEqual(["Wiederhergestellt: Projekt b1 · pr-b1", null]);
  });
  it("refus 42501 de la garde quand même (serveur) : la phrase claire, pas le message SQL", async () => {
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "sonder.vollzugriff" }, { rolle: "geschaeftsfuehrung", permission: "schreiben.dateien" }]);
    const r = await klick("chefin", [BUERO, NORMAL], "b1", async () => { throw Object.assign(new Error("ln_projekt_buero_verweigert: Nur die Leitung stellt den LN-Modus eines Projekts ein (b1)"), { code: "42501", hint: "ln:projekt_buero_1203" }); });
    expect(r.toasts).toEqual([[SATZ, "err"]]);
  });
  it("projet normal : comme hier — succès, et un autre refus revient en clair (fehlerKlartext)", async () => {
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "sonder.vollzugriff" }, { rolle: "geschaeftsfuehrung", permission: "schreiben.dateien" }]);
    const ok = await klick("chefin", [BUERO, NORMAL], "n1", async () => ({ ok: true }));
    expect(ok.rufe).toEqual(["n1"]);
    expect(ok.toasts[0]).toEqual(["Wiederhergestellt: Projekt n1 · pr-n1", null]);
    const fehler = Object.assign(new Error("Papierkorb: anderer Grund"), { code: "42501" });
    const nein = await klick("chefin", [BUERO, NORMAL], "n1", async () => { throw fehler; });
    // Z1 audit-fix 13.12 (audit C) : un autre refus passe par fehlerKlartext (plus de texte brut à l'écran)
    const { fehlerKlartext } = await import("../../lib/fehlerKlartext.js");
    expect(nein.toasts).toEqual([[fehlerKlartext(fehler), "err"]]);
  });
});
