// ============================================================
//  LAUF 4 · K9 · LA GARDE RÉSEAU DU JEU À BLANC (Wortlaut 540, Wortlaut 541).
//
//  Mesure du lot M3, le 12.10.2026, sur la machine de Wilfrid : le jeu à blanc
//  ne cliquait rien et le staging recevait trois écritures à la première
//  passe, parce que l'APP les rejoue d'elle-même en se chargeant. Ce banc
//  garde la porte fermée, et garde surtout qu'elle ne se ferme pas sur les
//  LECTURES faites en POST : `rpc/plan_woche_lesen` est une lecture, et la
//  bloquer viderait les écrans qu'on vient vérifier.
// ============================================================
import { describe, it, expect } from "vitest";
import { darfDurch, gardeSetzen, istBasisHost, GEMESSENE_SCHREIBPFADE, LESEN_MUSTER } from "../../../scripts/v10/lauf4/ecran/netz.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BASE = "https://sbiwnyrmfroabvnbjslj.supabase.co";

describe("LAUF 4 · K9 · la garde réseau du jeu à blanc", () => {
  it("① les cinq chemins d'écriture mesurés par M3 sont fermés", () => {
    for (const pfad of GEMESSENE_SCHREIBPFADE) {
      for (const m of ["POST", "PATCH", "PUT", "DELETE"]) {
        const d = darfDurch(m, `${BASE}${pfad}`);
        expect(d.durch, `${m} ${pfad}`).toBe(false);
        expect(d.grund).toMatch(/arrêtée par la garde/);
      }
    }
  });

  it("② une lecture passe, quelle que soit sa méthode : jamais un tri par la méthode seule", () => {
    expect(darfDurch("POST", `${BASE}/rest/v1/rpc/plan_woche_lesen`).durch).toBe(true);
    expect(darfDurch("POST", `${BASE}/rest/v1/rpc/lohn_monat_lesen_alle`).durch).toBe(true);
    expect(darfDurch("POST", `${BASE}/rest/v1/rpc/stammdaten_laden`).durch).toBe(true);
    expect(darfDurch("GET", `${BASE}/rest/v1/app_state?select=*`).durch).toBe(true);
    expect(darfDurch("HEAD", `${BASE}/rest/v1/app_state`).durch).toBe(true);
    expect(darfDurch("OPTIONS", `${BASE}/rest/v1/app_state`).durch).toBe(true);
    // la porte des sessions reste ouverte : sans elle, le jeton ne se rafraîchit plus
    expect(darfDurch("POST", `${BASE}/auth/v1/token?grant_type=refresh_token`).durch).toBe(true);
    expect(LESEN_MUSTER.some((r) => r.test("plan_woche_lesen"))).toBe(true);
    expect(LESEN_MUSTER.some((r) => r.test("glocke_senden"))).toBe(false);
  });

  it("③ la garde ne juge que la base, et ne juge pas ce qu'elle ne sait pas lire", () => {
    expect(istBasisHost("sbiwnyrmfroabvnbjslj.supabase.co")).toBe(true);
    expect(istBasisHost("supabase.co")).toBe(true);
    expect(istBasisHost("josan-app-staging.josan-cockpit.workers.dev")).toBe(false);
    expect(istBasisHost("")).toBe(false);
    expect(darfDurch("POST", "https://nominatim.openstreetmap.org/search").durch).toBe(true);
    expect(darfDurch("POST", "http://lauf4.staging.localhost:4609/x").durch).toBe(true);
    expect(darfDurch("POST", "pas une adresse").durch).toBe(true);
  });

  it("③ bis à blanc, les service workers sont bloqués : Playwright ne route pas leurs requêtes", async () => {
    // L'app enregistre un service worker en build de production (src/main.jsx:137-141),
    // donc sur la copie figée ; `context.route` ne voit QUE le trafic des pages.
    const { Spieler } = await import("../../../scripts/v10/lauf4/ecran/spielen.mjs");
    const { KontextPool } = await import("../../../scripts/v10/lauf4/ecran/konten.mjs");
    const basis = "http://lauf4.staging.localhost:4609";
    const bauen = (trocken) => {
      const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene() } });
      const fs = fakeStateFs({ "p-rolle-lohn": fakeState("p-rolle-lohn") });
      const spieler = new Spieler({ browser, basis, dir: "/tmp/s", trocken, timeoutMs: 200, haltenMs: 0, log: () => {} });
      spieler.pool = new KontextPool({ browser, basisUrl: basis, dir: "/tmp/s", fs, kontextOpts: spieler.kontextOpts, einrichten: (c, k) => spieler.einrichten(c, k) });
      return { browser, spieler };
    };
    const t = bauen(true);
    await t.spieler.pool.fuer("p-rolle-lohn");
    expect(t.browser.kontexte[0].opts).toMatchObject({ serviceWorkers: "block" });
    expect(t.browser.kontexte[0].initScripts.some((x) => x.includes("getRegistrations"))).toBe(true);
    await t.spieler.pool.alleSchliessen();
    // au jeu réel, le service worker fait partie de l'app qu'on mesure : rien n'est bloqué
    const j = bauen(false);
    await j.spieler.pool.fuer("p-rolle-lohn");
    expect(j.browser.kontexte[0].opts.serviceWorkers).toBe(undefined);
    expect(j.browser.kontexte[0].routen).toEqual([]);
    await j.spieler.pool.alleSchliessen();
  });

  it("④ posée sur un contexte, elle abandonne l'écriture, laisse passer la lecture, et compte chaque refus", async () => {
    const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene() } });
    const ctx = await browser.newContext({ storageState: fakeState("p-rolle-lohn") });
    const gezaehlt = [];
    expect(await gardeSetzen(ctx, (x) => gezaehlt.push(x))).toBe(true);
    expect(await ctx.anfrageSpielen("PATCH", `${BASE}/rest/v1/app_state?key=eq.state:lohn`)).toBe("abort");
    expect(await ctx.anfrageSpielen("POST", `${BASE}/rest/v1/rpc/glocke_senden`)).toBe("abort");
    expect(await ctx.anfrageSpielen("POST", `${BASE}/rest/v1/rpc/plan_woche_lesen`)).toBe("continue");
    expect(await ctx.anfrageSpielen("GET", `${BASE}/rest/v1/app_state?select=*`)).toBe("continue");
    expect(await ctx.anfrageSpielen("POST", "https://nominatim.openstreetmap.org/search")).toBe("sans-garde");
    expect(gezaehlt).toEqual([
      { methode: "PATCH", pfad: "/rest/v1/app_state", grund: expect.stringMatching(/arrêtée/), blockiert: true },
      { methode: "POST", pfad: "/rest/v1/rpc/glocke_senden", grund: expect.stringMatching(/arrêtée/), blockiert: true },
    ]);
    // un contexte sans `route` le DIT, au lieu de laisser croire à une garde
    expect(await gardeSetzen({ konto: "x" }, () => {})).toBe(false);
  });
});
