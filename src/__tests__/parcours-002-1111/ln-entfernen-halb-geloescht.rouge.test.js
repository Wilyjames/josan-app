// ROUGE VOULU : « entfernen » d'un LN que le Mitarbeiter vient de déposer efface le FICHIER (file:<id> → null) puis échoue sur la ligne de state:fileindex (refus serveur 42501 « bestehende Einträge werden nicht entfernt ») ; l'entrée state:ln reste « hochgeladen ✓ » et pointe sur un fichier vide, sans retour possible (ni « hochladen » ni « entfernen ») — à verdir par la correction dans src/lib/files.js (dateiEntfernen, l. 174-195 : un refus d'écriture de l'index ne doit pas faire échouer l'effacement — `zeile:false`, comme l'en-tête le prévoit) ou dans src/modules/maDesign2/plan/planGesten.js (lnEntfernen, l. 118-121)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Leistungsnachweis, 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc) : Schicht du 20.10 → LN
//  « hochladen » (PDF) → « hochgeladen ✓ » → « entfernen » → mot LÖSCHEN →
//  « Ja, löschen ». Requêtes : PATCH file:<id> = null → 200, puis
//  app_state_eigen_schreiben(state:fileindex) → 403 « Keine Berechtigung —
//  das Mitarbeiterkonto ändert nur eigene Einträge (state:fileindex:
//  bestehende Einträge werden nicht entfernt) ». À l'écran : ce texte en
//  toast, la ligne dit toujours « hochgeladen ✓ ». En base : file:<id> =
//  null, fileindex garde l'id, state:ln garde l'entrée avec son fileId.
//  Le LN-Management ouvrira un fichier vide ; le salarié ne peut plus
//  redéposer (« hochladen » n'apparaît que sans entrée ou après refus).
//
//  Le banc rejoue le VRAI geste (planGesten.lnEntfernen → files.dateiEntfernen)
//  sur le magasin en mémoire, avec le refus serveur de l'index simulé tel
//  qu'il revient (code 42501). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => true }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  const sSet = async (k, v, ...rest) => {
    if (k === "state:fileindex" && globalThis.__p002IndexRefus) {
      const e = new Error("Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fileindex: bestehende Einträge werden nicht entfernt)");
      e.code = "42501"; e.status = 403; throw e;
    }
    return echt.sSet(k, v, ...rest);
  };
  return { ...echt, sSet };
});

const { MEM, setDemo, sGet, sSet } = await import("../../lib/storage.js");
const { lnEntfernen } = await import("../../modules/maDesign2/plan/planGesten.js");

const ID = "p002-ln-datei";
const KEY = "19.10-25.10.26|0|1";
const REC = { st: "hochgeladen", wer: "Parcours Zwei Person", fileId: ID, fname: "ln.pdf", quelle: "mitarbeiter", tage: [1] };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  globalThis.__p002IndexRefus = false;
  await sSet("file:" + ID, { name: "ln.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" });
  await sSet("state:fileindex", [ID]);
  globalThis.__p002IndexRefus = true;   // le serveur refuse au Mitarbeiter de retirer une ligne de l'index
});
afterEach(() => { globalThis.__p002IndexRefus = false; setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("Parcours 002 · « LN entfernen » ne laisse pas un Nachweis à moitié effacé", () => {
  it("après le geste, l'entrée LN et son fichier vont ENSEMBLE (les deux partis, ou les deux restés)", async () => {
    let lnState = { [KEY]: REC };
    const toasts = [];
    await lnEntfernen({ e: { baustelle: "P002-BAUSTELLE" }, d: 1, dd: new Date(2026, 9, 20), key: KEY, rec: REC, lnState,
      setLnState: (f) => { lnState = typeof f === "function" ? f(lnState) : f; }, name: "Parcours Zwei Person", toast: (t, art) => toasts.push([t, art]) });
    const datei = await sGet("file:" + ID, null);
    const dateiDa = !!(datei && datei.data);
    const eintragDa = !!lnState[KEY];
    expect({ dateiDa, eintragDa, toasts },
      "fichier effacé mais entrée « hochgeladen ✓ » restée : le LN-Management ouvre un fichier vide").not.toEqual(expect.objectContaining({ dateiDa: false, eintragDa: true }));
    expect(dateiDa === eintragDa, `fichier ${dateiDa ? "présent" : "effacé"}, entrée ${eintragDa ? "présente" : "retirée"} — ${JSON.stringify(toasts)}`).toBe(true);
  });
});
