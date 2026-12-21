// ============================================================
//  UI-TEXTE 1119 (M6.diag, ticket M6 a50h) — le bandeau « vom Server abgelehnt » dit la VRAIE cause.
//  Clé NEUVE AUS `ui:abgelehnt_grund_server_1119`. Vrai chemin de la file (storage.js : sSet refusé 42501 →
//  ausstandSenden → nouvel essai refusé → verweigertBeiseitelegen), monde h2/_file-konten-welt. Données inventées.
//   ① AUS : rien de neuf n'est gardé ; le bandeau dit « keine Berechtigung » (aujourd'hui) ;
//   ② AN, refus « mois clos » : la mise de côté garde le message ; le bandeau dit « Monat … ist abgeschlossen … » ;
//   ③ AN, refus générique (RLS) : le bandeau dit toujours « keine Berechtigung » ;
//   ④ le choix de la cause (mois clos d'abord ; message de garde connu ; générique → rien) ;
//   ⑤ le bandeau (OfflineLeiste) n'emploie la cause que sous AN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { stubWelt, stubLocalStorage, montieren, A } from "../h2/_file-konten-welt.js";

const ZEILEN = [{ rolle: "lohn", permission: "schreiben.lohn" }];
const MONAT = "Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen";
const monatZu = () => Object.assign(new Error(MONAT), { code: "42501", status: 403 });

describe("UI-TEXTE 1119 · la cause du refus serveur, par le vrai chemin de la file", () => {
  let welt, ls, S, G, R;
  beforeEach(async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    welt = stubWelt(); ls = stubLocalStorage();
    S = await montieren(welt, ls);
    G = await import("../../lib/abgelehntGrund.js");
    R = await import("../../lib/rechteSpeicher.js");
    R.setRechteZeilen(ZEILEN);
    welt.anmelden(A);
  });
  afterEach(() => { G.abgelehntGrundSetzen(null); vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  const refuser = (fehler) => { const set = welt.teamSpeicher.set; welt.teamSpeicher.set = async (k, ...r) => { if (k === "state:lohnfreigabe") throw fehler(); return set(k, ...r); }; };
  async function beiseite() {
    await expect(S.sSet("state:lohnfreigabe", { "2026-10": { frei: true } })).rejects.toBeTruthy();
    await S.ausstandSenden();
    return S.beiseiteGelegteSchreibungen().filter((x) => x.key === "state:lohnfreigabe");
  }

  it("① AUS : mise de côté comme aujourd'hui — aucune cause gardée, bandeau « keine Berechtigung »", async () => {
    refuser(monatZu);
    const l = await beiseite();
    expect(l).toHaveLength(1);
    expect("serverGrund" in l[0]).toBe(false);
    expect(ls.getItem("ausstand:papierkorb")).not.toContain("ist abgeschlossen");
    expect(G.abgelehntUrsache(l)).toBeNull();
  });
  it("② AN, mois clos : la cause est gardée et c'est elle que le bandeau dit", async () => {
    G.abgelehntGrundSetzen(true);
    refuser(monatZu);
    const l = await beiseite();
    expect(l).toHaveLength(1);
    expect(l[0].serverGrund).toBe(MONAT);
    expect(G.abgelehntUrsache(l)).toBe(MONAT);
  });
  it("③ AN, refus RLS générique : le bandeau garde « keine Berechtigung »", async () => {
    G.abgelehntGrundSetzen(true);
    welt.rlsSetzen((k) => k === "state:lohnfreigabe");
    const l = await beiseite();
    expect(l).toHaveLength(1);
    expect(l[0].serverGrund).toBe("new row violates row-level security policy");
    expect(G.abgelehntUrsache(l)).toBeNull();
  });
});

describe("UI-TEXTE 1119 · ④ le choix de la cause", () => {
  it("mois clos d'abord ; message de garde connu ensuite ; générique ou vide → rien", async () => {
    const G = await import("../../lib/abgelehntGrund.js");
    expect(G.abgelehntUrsache([{ serverGrund: "Freigabe nur mit Grund" }, { serverGrund: MONAT }])).toBe(MONAT);
    expect(G.abgelehntUrsache([{ serverGrund: "permission denied for table app_state" }, { serverGrund: "Freigabe nur mit Grund" }])).toBe("Freigabe nur mit Grund");
    expect(G.abgelehntUrsache([{ serverGrund: "permission denied for table app_state" }, {}])).toBeNull();
    expect(G.abgelehntUrsache([])).toBeNull();
    expect(G.serverGrundAus({ message: "  a\n  b " })).toBe("a b");
    expect(G.serverGrundAus({ message: "x".repeat(500) })).toHaveLength(200);
    expect(G.serverGrundAus(null)).toBeNull();
    expect(G.ABGELEHNT_GRUND_SCHALTER).toBe("ui:abgelehnt_grund_server_1119");
    expect(G.abgelehntGrundAn()).toBe(false);
  });
});

describe("UI-TEXTE 1119 · ⑤ le bandeau", () => {
  const O = readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8");
  it("la cause n'entre au bandeau que sous AN ; sinon le texte d'aujourd'hui, mot pour mot", () => {
    expect(O).toContain('const u = abgelehntGrundAn() ? abgelehntUrsache(beiseite) : null;');
    expect(O).toContain(': tt("keine Berechtigung. Nicht gespeichert — sie liegt im Papierkorb dieses Geräts."); })()}');
  });
});
