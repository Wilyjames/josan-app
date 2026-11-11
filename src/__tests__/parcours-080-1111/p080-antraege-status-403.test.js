// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) — F-080-8 : statusLesen regarde le droit du profil connecté avant la RPC (checkinStatus.js:68) ; complète P015-F5 (7aff8b7675).
// Banc repris sans .rouge, assertions inchangées. En-tête d'origine : ROUGE VOULU : le QM qui ouvre « Anträge » déclenche rpc/ma_status_lesen → 403 (« keine Berechtigung ») et une erreur console à chaque ouverture — à verdir par la correction dans src/modules/antraege/checkinStatus.js (l.67-75)
// ============================================================
//  PARCOURS 080 — F-080-8 (vu en ouvrant Anträge, parcours 075 concerné).
//  Joué au navigateur (build local, QM, monde de banc) : HTTP 403 POST
//  /rest/v1/rpc/ma_status_lesen {"code":"42501"} + « Failed to load resource »
//  en console, à chaque ouverture. Le commentaire du composant
//  (SonstigeAntraegeBereich.jsx l.447) promet « Rien sans droit » : le rien
//  s'affiche, mais la requête part quand même. statusLesen ne regarde pas le
//  droit (`schreiben.plan`, celui que la RPC exige).
//  Correction proposée, checkinStatus.js l.67-69, sans ligne de plus :
//    `export async function statusLesen(seit = null) { if (DEMO) return null; const d = (verlaufAkteur() || {}).drole; if (d && !darfSchreiben("plan", d, schreibRechteAktuell())) return null;`
//  (imports : verlaufAkteur de lib/verlauf.js, darfSchreiben/schreibRechteAktuell de lib/roles.js, sur la ligne d'import existante.)
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const rpc = vi.fn(async () => ({ data: null, error: { code: "42501", message: "keine Berechtigung" } }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc } }));

import { setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { statusLesen } from "../../modules/antraege/checkinStatus.js";

afterEach(() => { setVerlaufAkteur(null); setDemo(false); rpc.mockClear(); });

describe("P080 · F-080-8 — pas de requête refusée d'avance", () => {
  it("le QM (sans schreiben.plan) ne demande pas ma_status_lesen", async () => {
    setDemo(false);
    setVerlaufAkteur({ name: "Test QM", rolle: "qm", drole: "qm" });
    expect(await statusLesen()).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("garde-fou : l'Administrator la demande toujours", async () => {
    setDemo(false);
    setVerlaufAkteur({ name: "Test Admin", rolle: "master", drole: "master" });
    await statusLesen();
    expect(rpc).toHaveBeenCalledWith("ma_status_lesen", { p_seit: null });
  });
});
