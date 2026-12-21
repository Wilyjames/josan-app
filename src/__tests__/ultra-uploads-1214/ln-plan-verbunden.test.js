// ============================================================
//  ULTRA (14.12.2026) · clé zwilling:uploads_verbunden_1214 — LE LN DÉPOSÉ DEPUIS LE PLAN DU MA REJOINT LE CHEMIN EXISTANT.
//  MaPlan.jsx (upLn, aussi servi par maDesign2/plan/Plan.jsx) écrit state:ln directement : ln_fehlt se ferme déjà (Kompass),
//  mais ni la Glocke « ln_eingereicht » (Draht R03 → ln_anforderung#3) ni la fermeture de l'Anforderung « LN senden »
//  (lnAnforderungSchliessen, son propre interrupteur) ne partaient, contrairement au dépôt par lnRepository.einreichen.
//   ① AUS (clé absente, ou état unique éteint) : rien n'est appelé
//   ② AN : UNE Glocke par dépôt (la clé du premier jour), le nom de la porte existante, puis la fermeture par le fichier
//   ③ un dépôt en file hors ligne, sans fichier ou sans jour : rien ; un échec ne remonte jamais
//   ④ MaPlan.jsx appelle le branchement après un dépôt réussi (pas en file d'attente), sans toucher App.jsx
//  DONNÉES INVENTÉES (erfunden).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { lnPlanVerbinden, uploadsVerbundenAn, UPLOADS_SCHALTER, lnDatumLabel } from "../../modules/zwillingZustand/uploadsVerbunden1214.js";
import * as lnRepo from "../../modules/ln/repository.js";

const META = { st: "hochgeladen", fileId: "file-erfunden-1", fname: "ln.pdf", wer: "MA (erfunden)", quelle: "mitarbeiter",
  baustelle: "Baustelle (erfunden)", anr: "", von: "2026-12-14", bis: "2026-12-16", tage: [0, 1, 2], ts: "2026-12-16T15:00:00.000Z" };
const KEYS = ["2026-W51|0|0", "2026-W51|0|1", "2026-W51|0|2"];

describe("ULTRA · LN déposé depuis le Plan → Glocke + Anforderung", () => {
  it("① AUS : rien", async () => {
    const melde = vi.fn(); const schliessen = vi.fn();
    expect(await lnPlanVerbinden({ keys: KEYS, meta: META, an: false, melde, schliessen })).toBe(null);
    expect(melde).not.toHaveBeenCalled();
    expect(schliessen).not.toHaveBeenCalled();
    expect(uploadsVerbundenAn({})).toBe(false);
    expect(uploadsVerbundenAn({ [UPLOADS_SCHALTER]: "an" }), "sans l'état unique").toBe(false);
    expect(uploadsVerbundenAn({ "zwilling:ein_zustand_1213": "an" }), "sans la clé").toBe(false);
    expect(uploadsVerbundenAn({ [UPLOADS_SCHALTER]: "an", "zwilling:ein_zustand_1213": "an" })).toBe(true);
  });

  it("② AN : une Glocke par la porte existante, puis l'Anforderung se ferme par le fichier", async () => {
    expect(typeof lnRepo.meldeEingereicht, "la porte existante est exportée, pas recopiée").toBe("function");
    const melde = vi.fn(async () => {}); const schliessen = vi.fn(async () => "anf-erfunden-1");
    const vorher = { st: "abgelehnt", anzahlAblehnungen: 1 };
    const r = await lnPlanVerbinden({ keys: KEYS, meta: META, vorher, an: true, melde, schliessen });
    expect(melde).toHaveBeenCalledTimes(1);
    expect(melde.mock.calls[0][0]).toEqual({ key: KEYS[0], wer: META.wer, baustelle: META.baustelle, datumLabel: "14.12.–16.12.2026", fileId: META.fileId });
    expect(melde.mock.calls[0][1], "une correction reste une correction").toBe(vorher);
    expect(melde.mock.calls[0][2]).toBe(META);
    expect(schliessen).toHaveBeenCalledWith({ fileId: META.fileId });
    expect(r).toEqual({ glocke: KEYS[0], anforderungZu: "anf-erfunden-1" });
    expect(lnDatumLabel("2026-12-14", "2026-12-14")).toBe("14.12.2026");
    expect(lnDatumLabel("", "")).toBe("");
  });

  it("③ sans fichier, sans jour : rien ; un échec ne remonte jamais", async () => {
    const melde = vi.fn(async () => {}); const schliessen = vi.fn(async () => null);
    expect(await lnPlanVerbinden({ keys: KEYS, meta: { ...META, fileId: "" }, an: true, melde, schliessen })).toBe(null);
    expect(await lnPlanVerbinden({ keys: [], meta: META, an: true, melde, schliessen })).toBe(null);
    expect(melde).not.toHaveBeenCalled();
    const kaputt = vi.fn(async () => { throw new Error("Netz weg (erfunden)"); });
    await expect(lnPlanVerbinden({ keys: KEYS, meta: META, an: true, melde: kaputt, schliessen })).resolves.toBe(null);
  });

  it("④ MaPlan.jsx : branché après un dépôt réussi (pas en file), App.jsx intouché", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/ma/MaPlan.jsx"), "utf8");
    expect(src).toMatch(/ import \{ lnPlanVerbinden \} from "\.\.\/zwillingZustand\/uploadsVerbunden1214\.js";/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const upLn = src.slice(src.indexOf("const upLn="), src.indexOf("const upLn=") + 4000);
    expect(upLn).toMatch(/if\(lnR\.ok&&!lnR\.wartet\)lnPlanVerbinden\(\{keys:tage\.map\(dd2=>lnKey\(week\.tag,lnForm\.block,dd2\)\),meta,vorher:\(lnState\|\|\{\}\)\[lnKey\(week\.tag,lnForm\.block,tage\[0\]\)\]\|\|null\}\);\/\*[^*]*\*\/if\(lnR\.ok&&lnR\.wartet\)/);
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).not.toMatch(/uploadsVerbunden1214/);
  });
});
