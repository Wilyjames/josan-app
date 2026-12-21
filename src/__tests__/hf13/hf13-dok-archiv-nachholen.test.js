// ============================================================
//  17.11.2026 · HF13 — L'ARCHIVAGE D'UNE VERSION DÉPASSÉE NE RÉESSAYAIT JAMAIS.
//  Constat en prod (lecture seule) : state:dokumente = 7,6 Mo, 846 fiches dont 529 dépassées ARCHIVABLES (4,6 Mo) ;
//  dernier archivage automatique le 11.11 14:13Z, 138 versions neuves depuis. Le geste (ablage.js,
//  `vorgaengerAuslagern`) demande l'archivage UNE fois, juste après l'écriture : à ce moment le blob est « veraltet »
//  (écriture par lignes, rattrapé par le cron de la minute) et la porte répond `nachzug_ausstehend` — un refus doux
//  que la fiche de `dokumente:archiv_ohne_warten` dit « réessayé plus tard par le client ». Rien ne réessayait.
//  Sous `dokumente:archiv_nachholen` = "an" (clé NEUVE, AUS) : après un refus doux, la demande repart plus tard,
//  avec la version relue, au plus trois fois. Le serveur rejuge toujours ; rien d'autre ne change.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { archivNachholen, ARCHIV_NACHHOLEN_SCHALTER, ARCHIV_NACHHOLEN_GRUENDE, ARCHIV_NACHHOLEN_WARTEN_MS } from "../../lib/dokument/versionenArchiv.js";

const ALT = { id: "dok-alt", wurzel: "dok-w", version: 2 };
const basis = (extra) => ({ key: "state:dokumente", alt: ALT, warte: vi.fn(async () => {}), kopf: vi.fn(async () => ({ da: true, v: 41 })), ...extra });

describe("HF13 · un refus doux se rattrape", () => {
  it("les trois refus doux, et eux seuls", () => {
    expect([...ARCHIV_NACHHOLEN_GRUENDE].sort()).toEqual(["beschaeftigt", "kollision", "nachzug_ausstehend"]);
    expect(ARCHIV_NACHHOLEN_WARTEN_MS).toBeGreaterThanOrEqual(65000);   // le cron du rattrapage passe chaque minute
  });
  it("rattrapage en attente, puis accepté : une attente, la version RELUE, puis ok", async () => {
    const rpc = vi.fn(async () => ({ ok: true }));
    const b = basis({ rpc });
    const r = await archivNachholen(b);
    expect(b.warte).toHaveBeenCalledTimes(1); expect(b.warte).toHaveBeenCalledWith(ARCHIV_NACHHOLEN_WARTEN_MS);
    expect(rpc).toHaveBeenCalledWith({ p_key: "state:dokumente", p_id: "dok-alt", p_version: 41 });
    expect(r).toEqual({ ok: true, versuche: 1 });
  });
  it("encore un refus doux : on attend de nouveau ; au plus trois essais", async () => {
    const rpc = vi.fn(async () => ({ ok: false, grund: "nachzug_ausstehend" }));
    const b = basis({ rpc });
    const r = await archivNachholen(b);
    expect(rpc).toHaveBeenCalledTimes(3); expect(b.warte).toHaveBeenCalledTimes(3);
    expect(r).toMatchObject({ ok: false, grund: "nachzug_ausstehend", versuche: 3 });
  });
  it("un refus qui tranche (gehalten, fiche_fehlt, porte…) arrête tout de suite", async () => {
    for (const grund of ["gehalten", "fiche_fehlt", "unlesbare_fiche", "schalter_aus", "porte"]) {
      const rpc = vi.fn(async () => ({ ok: false, grund }));
      const r = await archivNachholen(basis({ rpc }));
      expect(rpc).toHaveBeenCalledTimes(1); expect(r).toMatchObject({ ok: false, grund, versuche: 1 });
    }
  });
  it("la version ne se lit pas : l'essai est compté, la porte n'est pas appelée à l'aveugle", async () => {
    const rpc = vi.fn(async () => ({ ok: true }));
    const r = await archivNachholen(basis({ rpc, kopf: vi.fn(async () => null) }));
    expect(rpc).not.toHaveBeenCalled(); expect(r).toMatchObject({ ok: false, grund: "ohne_version", versuche: 3 });
  });
  it("une fiche sans id : rien", async () => {
    const rpc = vi.fn(); const r = await archivNachholen(basis({ rpc, alt: {} }));
    expect(rpc).not.toHaveBeenCalled(); expect(r).toMatchObject({ ok: false, grund: "ohne_id" });
  });
});

describe("HF13 · le geste ne réessaie que sous la clé", () => {
  const ABLAGE = readFileSync(new URL("../../lib/dokument/ablage.js", import.meta.url), "utf8");
  it("la clé, sa valeur « an », sa fiche", () => {
    expect(ARCHIV_NACHHOLEN_SCHALTER).toBe("dokumente:archiv_nachholen");
    expect(readFileSync(new URL("../../../docs/schalter/dokumente-archiv-nachholen.md", import.meta.url), "utf8")).toContain("dokumente:archiv_nachholen");
  });
  it("ablage.js : le rattrapage part sans être attendu, seulement après un refus doux et sous la clé", () => {
    expect(ABLAGE).toMatch(/ARCHIV_NACHHOLEN_GRUENDE\.includes\(r\.grund\) && schalterAn\(ARCHIV_NACHHOLEN_SCHALTER\)/);
    expect(ABLAGE).toMatch(/archivNachholen\(\{ key: DOKUMENTE_KEY, alt \}\)\.then\(/);
    expect(ABLAGE).not.toMatch(/await archivNachholen\(/);   // un ménage : l'écran n'attend pas
  });
  it("les fichiers gardent leurs lignes (ablage.js 2642, versionenArchiv.js 276)", () => {
    expect(ABLAGE.split("\n").length - 1).toBe(2642);
    expect(readFileSync(new URL("../../lib/dokument/versionenArchiv.js", import.meta.url), "utf8").split("\n").length - 1).toBe(276);
  });
});
