// P002-5 (11.11.2026) — banc repris de a/parcours-002-1111 @c1b97df843 (ln-entfernen-halb-geloescht.rouge), VERT depuis la correction de lib/files.js (dateiEntfernen : un refus de droit sur la ligne de l'index se dit, il ne jette plus). Deux essais ajoutés en fin de fichier.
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
    if (k === "state:fileindex" && globalThis.__p002IndexRefus === "netz") throw new TypeError("Failed to fetch");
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

describe("P002-5 · dateiEntfernen face au refus de la ligne d'index", () => {
  it("refus de DROIT (42501) : le contenu est effacé, la ligne reste et c'est DIT (zeile:false), rien n'est jeté", async () => {
    const { dateiEntfernen } = await import("../../lib/files.js");
    const r = await dateiEntfernen(ID);
    expect(r).toEqual({ datei: true, zeile: false });
    const datei = await sGet("file:" + ID, null);
    expect(!!(datei && datei.data), "le contenu a disparu").toBe(false);
    expect(await sGet("state:fileindex", []), "la ligne que le compte n'a pas le droit de retirer est toujours là, visible").toEqual([ID]);
  });
  it("le geste entier : l'entrée LN part, le fichier aussi, et l'écran dit « LN entfernt » — le salarié peut redéposer", async () => {
    let lnState = { [KEY]: REC };
    const toasts = [];
    await lnEntfernen({ e: { baustelle: "P002-BAUSTELLE" }, d: 1, dd: new Date(2026, 9, 20), key: KEY, rec: REC, lnState,
      setLnState: (f) => { lnState = typeof f === "function" ? f(lnState) : f; }, name: "Parcours Zwei Person", toast: (t, art) => toasts.push([t, art]) });
    expect(lnState[KEY]).toBeUndefined();
    expect(toasts.some(([t, art]) => /LN entfernt/.test(t) && art !== "err"), JSON.stringify(toasts)).toBe(true);
    expect(toasts.some(([, art]) => art === "err"), "plus de message d'erreur pour un geste abouti").toBe(false);
  });
  // RÉÉCRITURE DÉCLARÉE (A.chef-lib, 11.11.2026, verdict lot-c × 32g …xcv3) : la prod garde L-REFUS-2 (fa908118c4) —
  // toute erreur sur la ligne d'index (droit OU réseau) rend zeile:false sans jeter, car le binaire est déjà parti ;
  // jeter laisserait l'entrée « hochgeladen ✓ » sur un fichier vide. L'assertion est gardée dans son sens neuf :
  // une AUTRE erreur sur l'index n'est plus avalée en silence — elle se DIT (zeile:false), le contenu est parti, la ligne reste.
  it("une AUTRE erreur sur l'index (pas un refus de droit) se dit (zeile:false) sans faire échouer l'effacement", async () => {
    const { dateiEntfernen } = await import("../../lib/files.js");
    globalThis.__p002IndexRefus = "netz";
    await expect(dateiEntfernen(ID)).resolves.toEqual({ datei: true, zeile: false });
    const datei = await sGet("file:" + ID, null);
    expect(!!(datei && datei.data), "le contenu a disparu").toBe(false);
    expect(await sGet("state:fileindex", []), "la ligne restée seule est visible (fileindexZeilenPruefen la répare)").toEqual([ID]);
  });
});
