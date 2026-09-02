// ============================================================
//  LA FILE D'ATTENTE HORS LIGNE — P8
//
//  Sur un chantier, le réseau tombe. Avant ce correctif, une saisie faite
//  hors ligne vivait uniquement en mémoire : l'écran disait « enregistré », et
//  au rechargement il n'y avait plus rien. On mentait à l'utilisateur — et
//  quand on ment à quelqu'un deux fois, il arrête de saisir.
//
//  Ces tests montent un faux `window.storage` qu'on peut couper à volonté,
//  puis rechargent le module : c'est le vrai chemin d'écriture qui est
//  éprouvé, pas une imitation.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

/** Un environnement « mode équipe » qu'on peut débrancher. */
function umgebung() {
  const lager = new Map();
  const server = new Map();
  const zustand = { offline: false };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(k) {
        if (zustand.offline) throw new Error("kein Netz");
        return server.has(k) ? { value: server.get(k) } : null;
      },
      async set(k, v) {
        if (zustand.offline) throw new Error("kein Netz");
        server.set(k, v);
      },
    },
  });
  return { lager, server, zustand };
}

let U;
beforeEach(() => { U = umgebung(); vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const laden = async () => import("../storage.js");

describe("Écrire quand le réseau est là", () => {
  it("part tout de suite, et la file reste vide", async () => {
    const S = await laden();
    await S.sSet("state:plan", { woche: "KW30" });
    expect(U.server.get("state:plan"), "① arrivé au serveur").toContain("KW30");
    expect(S.ausstehendeSchreibungen(), "② rien en attente").toEqual([]);
  });
});

describe("Écrire quand le réseau est tombé", () => {
  it("la saisie n'est PAS perdue : elle attend", async () => {
    const S = await laden();
    U.zustand.offline = true;
    await S.sSet("state:plan", { woche: "KW31" });

    expect(U.server.has("state:plan"), "① rien n'est parti").toBe(false);
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "② mais c'est en attente, nommément").toEqual(["state:plan"]);
    expect((await S.sGet("state:plan", null)).woche,
      "③ et l'écran montre ce que l'utilisateur vient de saisir").toBe("KW31");
  });

  it("elle survit au RECHARGEMENT de la page — c'est tout l'intérêt", async () => {
    // Sans persistance, un simple rechargement dans le tunnel effaçait la
    // saisie. C'est le cas qui a motivé cette file.
    const S1 = await laden();
    U.zustand.offline = true;
    await S1.sSet("state:plan", { woche: "KW32" });

    vi.resetModules();                   // la page se recharge : la mémoire part
    const S2 = await laden();
    expect(S2.ausstehendeSchreibungen().map((x) => x.key),
      "l'attente a survécu").toEqual(["state:plan"]);
  });

  it("dix écritures sur la MÊME clé n'en laissent qu'une — la dernière", async () => {
    // C'est l'ÉTAT qu'on veut rétablir, pas l'historique. Rejouer dix fois
    // donnerait le même résultat, en dix fois plus long.
    const S = await laden();
    U.zustand.offline = true;
    for (let i = 1; i <= 10; i++) await S.sSet("state:plan", { woche: "KW" + i });
    expect(S.ausstehendeSchreibungen(), "une seule entrée").toHaveLength(1);

    U.zustand.offline = false;
    await S.ausstandSenden();
    expect(U.server.get("state:plan"), "et c'est la DERNIÈRE valeur").toContain("KW10");
  });

  it("les binaires n'entrent pas dans la file", async () => {
    // Un PDF de 4 Mo ferait sauter le quota et emporterait avec lui TOUT ce
    // qui attendait — y compris les saisies des autres écrans.
    const S = await laden();
    U.zustand.offline = true;
    // n°416 (02.09) : un binaire qui ne peut pas attendre ne fait plus semblant —
    // il JETTE, et il n entre toujours pas dans la file.
    await expect(S.sSet("file:foto-1", { data: "x".repeat(500) })).rejects.toThrow();
    await S.sSet("state:plan", { woche: "KW33" });
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "seul l'état métier attend").toEqual(["state:plan"]);
  });
});

describe("Le retour du réseau", () => {
  it("tout repart, et la file se vide", async () => {
    const S = await laden();
    U.zustand.offline = true;
    await S.sSet("state:plan", { woche: "KW34" });
    await S.sSet("state:ln", { a: 1 });
    expect(S.ausstehendeSchreibungen()).toHaveLength(2);

    U.zustand.offline = false;
    const r = await S.ausstandSenden();
    expect(r.gesendet, "① les deux sont parties").toBe(2);
    expect(r.offen, "② plus rien n'attend").toBe(0);
    expect(U.server.get("state:plan"), "③ arrivées au serveur").toContain("KW34");
    expect(U.server.get("state:ln")).toContain('"a":1');
  });

  it("si le réseau retombe pendant l'envoi, RIEN n'est perdu", async () => {
    const S = await laden();
    U.zustand.offline = true;
    await S.sSet("state:plan", { woche: "KW35" });
    // Toujours coupé : l'envoi échoue, mais la file tient bon.
    const r = await S.ausstandSenden();
    expect(r.gesendet, "rien n'est parti").toBe(0);
    expect(S.ausstehendeSchreibungen(), "…et rien n'est perdu non plus").toHaveLength(1);
  });

  it("une clé renvoyée AVEC succès sort de la file", async () => {
    const S = await laden();
    U.zustand.offline = true;
    await S.sSet("state:plan", { woche: "KW36" });
    U.zustand.offline = false;
    // Une écriture normale sur la même clé doit aussi solder l'attente.
    await S.sSet("state:plan", { woche: "KW37" });
    expect(S.ausstehendeSchreibungen(), "la file est propre").toEqual([]);
  });

  it("envoyer une file vide ne fait rien, et ne casse rien", async () => {
    const S = await laden();
    expect(await S.ausstandSenden()).toEqual({ gesendet: 0, offen: 0 });
  });
});
