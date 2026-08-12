// ============================================================
//  12.08 · DÉFAUT n°98 — L'APP ENTIÈRE ÉTAIT RETOMBÉE SUR LE localStorage.
//
//  Trouvé en ouvrant la famille F05 : le module Unterkunft annonçait
//  « Noch keine Unterkunft angelegt » pendant que Supabase gardait
//  `FINALTEST-UK-01`, sa Zuordnung, 71 Mitarbeiter et deux semaines de plan.
//  L'écran de diagnostic de l'app disait le reste : `Modus: Lokal`,
//  `app_state-Einträge: 2`.
//
//  La cause n'est pas dans le module Unterkunft. `window.storage` est installé
//  par supabase.js, dans le CORPS du chunk d'entrée ; le bundler avait découpé
//  storage.js dans un chunk SÉPARÉ, donc importé — donc évalué AVANT ce corps.
//  La question « le magasin d'équipe est-il là ? » était posée une seule fois,
//  trop tôt, et sa réponse — non — valait pour toute la vie de la page.
//
//  Ce banc rejoue exactement cet ordre. Il ne mesure pas un libellé : il
//  mesure OÙ ATTERRIT UNE ÉCRITURE, parce que c'est cela qui était perdu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

/** Un magasin d'équipe minimal, et un localStorage qu'on surveille. */
function stubWelt() {
  const server = new Map();
  const lager = new Map();
  const localStorageStub = {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, v),
    removeItem: (k) => lager.delete(k),
  };
  const teamSpeicher = {
    async get(k) { return server.has(k) ? { value: server.get(k), version: 1, da: true } : null; },
    async set(k, v) { server.set(k, v); return { version: 2 }; },
    subscribe() { return () => {}; },
  };
  return { server, lager, localStorageStub, teamSpeicher };
}

describe("n°98 · le mode d'équipe se redemande, il ne se fige pas", () => {
  let welt;

  beforeEach(() => {
    welt = stubWelt();
    // L'ORDRE DU DÉFAUT : la page existe, le magasin d'équipe n'est PAS
    // encore installé — c'est l'instant où le chunk storage.js s'évaluait.
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", welt.localStorageStub);
    vi.resetModules();
  });

  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it("① au chargement, sans magasin d'équipe, l'app se dit honnêtement locale", async () => {
    const S = await import("../storage.js");
    expect(S.istTeamModus()).toBe(false);
    expect(S.modus()).toBe("lokal");
  });

  it("② supabase.js arrive APRÈS — et l'app bascule en équipe sans recharger", async () => {
    const S = await import("../storage.js");
    expect(S.modus(), "l'instant du défaut").toBe("lokal");
    // Ce que faisait l'ancien code, textuellement : une constante, ici.
    const eingefroren = typeof window !== "undefined" && !!window.storage;

    window.storage = welt.teamSpeicher;   // ← ce que fait supabase.js

    expect(eingefroren, "l'ancienne constante disait « non » — et pour toujours").toBe(false);
    expect(S.istTeamModus(), "la réponse n'était pas gravée").toBe(true);
    expect(S.modus()).toBe("team");
  });

  it("③ ce qui comptait vraiment : l'écriture part au SERVEUR, pas sur l'appareil", async () => {
    const S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;

    await S.sSet("state:unterkunft", { unterkuenfte: [{ id: "u1", plaetze: 12 }] });

    expect(welt.server.has("state:unterkunft"),
      "le serveur a reçu la saisie").toBe(true);
    expect(welt.lager.has("state:unterkunft"),
      "et elle n'est PAS restée prisonnière du localStorage").toBe(false);
  });

  it("④ la lecture voit ce que le serveur détient — le défaut vu à l'écran", async () => {
    const S = await import("../storage.js");
    S.setDemo(false);
    welt.server.set("state:unterkunft",
      JSON.stringify({ unterkuenfte: [{ id: "u1", name: "FINALTEST-UK-01", plaetze: 12 }] }));

    // Avant l'installation : l'app ne peut que lire le vide local. C'est
    // EXACTEMENT « Noch keine Unterkunft angelegt » sur une base pleine.
    expect(await S.sGet("state:unterkunft", { unterkuenfte: [] }))
      .toEqual({ unterkuenfte: [] });

    window.storage = welt.teamSpeicher;

    const gelesen = await S.sGet("state:unterkunft", { unterkuenfte: [] });
    expect(gelesen.unterkuenfte).toHaveLength(1);
    expect(gelesen.unterkuenfte[0].name).toBe("FINALTEST-UK-01");
  });

  it("⑤ vraiment sans magasin d'équipe, le repli local reste — on ne perd rien", async () => {
    const S = await import("../storage.js");
    S.setDemo(false);
    await S.sSet("state:test", { a: 1 });
    expect(welt.lager.get("state:test"), "pas de serveur : l'appareil garde").toBeTruthy();
    expect(await S.sGet("state:test", null)).toEqual({ a: 1 });
  });

  it("⑥ le mode démo passe avant tout, magasin d'équipe installé ou non", async () => {
    const S = await import("../storage.js");
    window.storage = welt.teamSpeicher;
    S.setDemo(true);
    await S.sSet("state:test", { a: 2 });
    expect(welt.server.size, "la démo ne touche jamais le serveur").toBe(0);
    expect(await S.sGet("state:test", null)).toEqual({ a: 2 });
    S.setDemo(false);
  });
});
