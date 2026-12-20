// ============================================================
//  M9 (02.12) lexoffice-schluessel-app — le NOYAU de la fonction de bord (kern 2026-12-02.5) et la clé saisie dans l'app.
//  Le passage tel que index.ts le monte : env résolue par schluesselAufloesen (env d'abord, sinon la RPC service_role
//  lexoffice_api_schluessel_lesen), puis lauf. Faux fetch, aucun réseau.
//   ① env vide, RPC rend une clé → mode echt, Authorization: Bearer <clé de l'app> ;
//   ② env présente → l'env gagne, la RPC n'est même pas appelée ;
//   ③ les deux vides (RPC null / "" / blancs) → TROCKEN, zéro appel ;
//   ④ RPC absente (PGRST202 / 42883 : migration pas jouée, ou son inverse) → TROCKEN comme hier ; autre erreur → le
//      passage s'arrête AVANT holen (aucune ligne réclamée) ;
//   ⑤ la clé n'apparaît dans aucun journal ni dans le compte rendu ; version 2026-12-02.5.
//  Clés INVENTÉES (« test-schluessel-… »).
// ============================================================
import { describe, it, expect } from "vitest";
import { lauf, modus, neuerTakt, schluesselAufloesen, FUNKTION_VERSION } from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const APP = "test-schluessel-0000";
const ENVKEY = "test-schluessel-env-9999";
const VID = "0a739052-ce80-4ae6-a276-34524eec43b1";
const pdf = { name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from("%PDF-aaaa").toString("base64") };
const auftrag = { id: 7, beleg_id: "kfb-s-1", voucher_nummer: "TB-0a1b2c3d4e", betrag: "50.00", beleg_datum: "2026-11-30",
  kontakt_name: "Erika Beispiel", lexoffice_voucher_id: null, hochgeladen: {}, versuche: 1, datei_ids: ["d1"] };
function uhr() { let t = 1_000_000; return { jetzt: () => t, warte: async (ms) => { t += ms; } }; }

/** Un passage comme index.ts : résoudre l'env, puis lauf. Rend { zaehler, rufe, journal, geholt }. */
async function passage(envRoh, lesen) {
  const rufe = [];
  const journal = [];
  let geholt = 0;
  const f = async (url, init = {}) => {
    rufe.push({ url, method: init.method, auth: init.headers && init.headers.Authorization });
    return new Response(JSON.stringify(url.endsWith("/v1/vouchers") ? { id: VID } : {}), { status: url.endsWith("/v1/vouchers") ? 201 : 202 });
  };
  const env = await schluesselAufloesen(envRoh, lesen);
  const zaehler = await lauf({ env, fetch: f, takt: neuerTakt(uhr()),
    holen: async () => { geholt += 1; return [{ ...auftrag, _modus: modus(env) }]; },
    ergebnis: async () => {}, laden: async () => pdf, protokoll: (e) => journal.push(JSON.stringify(e)) });
  return { zaehler, rufe, journal, geholt, env };
}

describe("kern 2026-12-02.5 · la clé de l'app", () => {
  it("version", () => {
    expect(FUNKTION_VERSION).toBe("lexoffice-tankbeleg 2026-12-02.5");
  });

  it("① env vide → la clé de l'app (RPC), mode echt, Bearer <clé de l'app>", async () => {
    let gefragt = 0;
    const p = await passage({ LEXOFFICE_API_KEY: "" }, async () => { gefragt += 1; return APP; });
    expect(gefragt).toBe(1);
    expect(p.zaehler).toMatchObject({ geholt: 1, gesendet: 1, modus: "echt" });
    expect(p.rufe.length).toBeGreaterThanOrEqual(2);
    for (const r of p.rufe) expect(r.auth).toBe("Bearer " + APP);
    expect(JSON.stringify(p.zaehler)).not.toContain(APP);
    for (const l of p.journal) expect(l).not.toContain(APP);
  });

  it("① la clé de l'app est rognée ; l'env absente (undefined) vaut vide", async () => {
    const p = await passage({}, async () => "  " + APP + "\n");
    expect(p.zaehler.modus).toBe("echt");
    for (const r of p.rufe) expect(r.auth).toBe("Bearer " + APP);
  });

  it("② env présente → l'env gagne, la RPC n'est pas appelée", async () => {
    let gefragt = 0;
    const p = await passage({ LEXOFFICE_API_KEY: ENVKEY }, async () => { gefragt += 1; return APP; });
    expect(gefragt).toBe(0);
    expect(p.zaehler).toMatchObject({ gesendet: 1, modus: "echt" });
    for (const r of p.rufe) expect(r.auth).toBe("Bearer " + ENVKEY);
  });

  it("③ les deux vides → TROCKEN, zéro appel (null, \"\", blancs, non-texte)", async () => {
    for (const v of [null, undefined, "", "   ", 42, { schluessel: APP }]) {
      const p = await passage({ LEXOFFICE_API_KEY: "  " }, async () => v);
      expect(p.zaehler, String(v)).toMatchObject({ geholt: 1, trocken: 1, gesendet: 0, modus: "trocken" });
      expect(p.rufe).toHaveLength(0);
    }
    // sans lecteur (hier) : l'env telle quelle
    const env = { LEXOFFICE_API_KEY: "" };
    expect(await schluesselAufloesen(env)).toBe(env);
  });

  it("③ LEXOFFICE_MODUS=trocken force le Testlauf même avec la clé de l'app", async () => {
    const p = await passage({ LEXOFFICE_API_KEY: "", LEXOFFICE_MODUS: "trocken" }, async () => APP);
    expect(p.zaehler.modus).toBe("trocken");
    expect(p.rufe).toHaveLength(0);
  });

  it("④ RPC absente (PGRST202, 42883) → TROCKEN comme hier ; autre erreur → arrêt AVANT holen", async () => {
    for (const code of ["PGRST202", "42883"]) {
      const p = await passage({ LEXOFFICE_API_KEY: "" }, async () => { throw Object.assign(new Error("fehlt"), { code }); });
      expect(p.zaehler.modus, code).toBe("trocken");
      expect(p.rufe).toHaveLength(0);
    }
    let geholt = 0;
    const env = schluesselAufloesen({ LEXOFFICE_API_KEY: "" }, async () => { throw Object.assign(new Error("x"), { code: "57014" }); })
      .then(() => { geholt += 1; });
    await expect(env).rejects.toMatchObject({ code: "57014" });
    expect(geholt).toBe(0);
  });

  it("⑤ l'objet env d'origine n'est pas modifié (la clé ne s'écrit nulle part ailleurs)", async () => {
    const roh = { LEXOFFICE_API_KEY: "", LEXOFFICE_CATEGORY_ID: "" };
    const env = await schluesselAufloesen(roh, async () => APP);
    expect(roh.LEXOFFICE_API_KEY).toBe("");
    expect(env.LEXOFFICE_API_KEY).toBe(APP);
  });
});
