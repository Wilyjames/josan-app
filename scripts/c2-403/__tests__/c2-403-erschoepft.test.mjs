// C2-403-RELANCE-N2 (compte 2, lot I73, 19.12.2026) · l'outil scan.mjs ne doit pas écrire un 54001 d'épuisement du monde PGlite
// comme un verdict. Constat (relance pose n e1a1bffb40 contre 2dabda9b7e) : après ~480 cibles, le monde s'épuise ; les derniers
// comptes d'UNE cible reçoivent 54001 (« stack depth limit exceeded ») SANS que la cible lève : rien ne rebâtissait le monde.
//   2dabda9b7e : tagesbericht_konten_namen (cible 479) material/lnb/qm/ma = 54001 ; e1a1bffb40 : tagesbericht_fristen_woche (cible 479)
//   lnb/qm/ma = 54001 ; seules, sur un monde neuf, ces deux RPC répondent 42501 (garde « Keine Berechtigung »), comme dans la pose m.
// Correction : un 54001 dans proKonto = monde épuisé → monde rebâti, cible rejouée une fois (comme une cible qui lève).
import { describe, it, expect, beforeAll } from "vitest";
import { scannen, erschoepft } from "../scan.mjs";

const NAME = "tagesbericht_fristen_woche";

describe("scan.mjs · 54001 par compte = monde épuisé, pas un verdict", () => {
  it("erschoepft : vrai seulement si un compte a 54001", () => {
    expect(erschoepft({ proKonto: { lnb: { code: "54001" }, qm: { code: "42501" } } })).toBe(true);
    expect(erschoepft({ proKonto: { lnb: { code: "42501" }, ma: { code: "ok" } } })).toBe(false);
    expect(erschoepft({ fehlt: true, proKonto: {} })).toBe(false);
    expect(erschoepft(null)).toBe(false);
  });

  let echt, konten;
  beforeAll(async () => {
    const { weltAufbauen, KONTEN } = await import("../../../src/__tests__/m2-s-droits/_welt.js");
    echt = await weltAufbauen(); konten = KONTEN;
  }, 300000);

  // Un monde « épuisé » : le premier appel de la cible lève 54001 pour UN compte, le reste passe au vrai monde.
  const epuise = () => {
    let fait = false;
    const pieger = (f) => async (sql, ...rest) => {
      if (!fait && typeof sql === "string" && sql.includes(NAME) && !/pg_proc|pg_get_function/.test(sql)) {
        fait = true;
        throw Object.assign(new Error("stack depth limit exceeded"), { code: "54001" });
      }
      return f.call(echt, sql, ...rest);
    };
    return new Proxy(echt, { get: (t, p) => (p === "query" || p === "exec" ? pieger(t[p]) : (typeof t[p] === "function" ? t[p].bind(t) : t[p])) });
  };

  it("monde neuf : la cible répond 42501 pour lnb, qm, Mitarbeiter (référence)", async () => {
    const res = await scannen({ root: process.cwd(), db: echt, konten, nur: [NAME] });
    const z = res.ziele.find((x) => x.name === NAME);
    for (const k of ["lnb", "qm", "ma"]) expect(z.proKonto[k].code).toBe("42501");
  }, 300000);

  it("monde épuisé + welt : rebâti, rejoué, aucun 54001 dans le verdict", async () => {
    const log = [];
    const res = await scannen({ root: process.cwd(), db: epuise(), welt: async () => echt, konten, nur: [NAME], log: (m) => log.push(m) });
    const z = res.ziele.find((x) => x.name === NAME);
    expect(Object.values(z.proKonto).map((v) => v.code)).not.toContain("54001");
    for (const k of ["lnb", "qm", "ma"]) expect(z.proKonto[k].code).toBe("42501");
    expect(log.some((m) => /monde rebâti/.test(m) && m.includes(NAME))).toBe(true);
  }, 300000);
});
