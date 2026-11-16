// ============================================================
//  H7 (train 42) · K3 audit 04-11 / 04-12 — LE PROFIL DU SALARIÉ RELISAIT
//  SES DEUX LISTES À CHAQUE PASSAGE.
//
//  Le registre demande « Lohnabrechnungen et Unterweisungen gardées 5 min ».
//  Ce banc dit COMMENT, et surtout ce que le silence ne doit pas devenir :
//
//   ① AUS = le comportement d'aujourd'hui, au bit près. L'interrupteur
//      `perf:profil_merken_5min` est AUS tant que personne ne l'allume.
//   ② Les Unterweisungen n'étaient gardées NULLE PART : elles passent par
//      `geteiltLesen` (LOT M, 11.11), le mécanisme de la maison, qui oublie
//      tout au changement de compte et quand la cloche reçoit du neuf
//      (data/queryClient.js fait les deux branchements). Je n'écris pas une
//      mémoire à moi : une mémoire à moi n'oublierait ni l'un ni l'autre,
//      et montrerait les listes du compte d'avant.
//   ③ Les bulletins SONT déjà gardés 30 s par LOT M. Il n'y a donc qu'une
//      durée à changer, pas un cache à écrire.
//   ④ « Je n'ai pas pu regarder » ne se garde JAMAIS, ni 30 s ni 5 min :
//      `ok:false` pour les Unterweisungen, `null` pour les bulletins. Sinon
//      l'app tiendrait son ignorance pour une réponse pendant cinq minutes.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

const { ABLAGE, TABELLE, UW, RPC } = vi.hoisted(() => ({
  ABLAGE: { lectures: 0 },
  TABELLE: { ok: true },
  UW: { zeilen: [] },
  RPC: { appels: 0, data: [], error: null },
}));

vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, DEMO: false, istGlobalDemo: () => false, istTeamModus: () => true,
    sGet: async () => { ABLAGE.lectures += 1; return {}; } };
});
vi.mock("../../lib/unterweisung-zeilen.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    unterweisungenAusAblage: () => ({ ok: TABELLE.ok, zeilen: UW.zeilen, grund: TABELLE.ok ? "" : "ablage" }) };
});
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async () => { RPC.appels += 1; return { data: RPC.data, error: RPC.error }; } },
}));

const LESEN = () => ABLAGE.lectures;

describe("H7 · les deux lectures du Profil", () => {
  let uw, lohn, geteilt, schalter, an;
  beforeEach(async () => {
    vi.resetModules();
    ABLAGE.lectures = 0; TABELLE.ok = true; RPC.appels = 0; RPC.data = []; RPC.error = null;
    an = false;
    geteilt = await import("../../data/leseGeteilt.js");
    geteilt.geteiltVergessen();
    uw = await import("../../lib/eigene-unterweisungen.js");
    lohn = await import("../../modules/lohn/meineAbrechnungen.js");
    // LE LECTEUR SE POSE EN DERNIER, et c'est une leçon payée : sur le train 42, la
    // ligne du bus T41/H4 est POSÉE, donc data/backendFlag.js appelle lui aussi
    // `perfStartLeserSetzen` au chargement — avec le VRAI lecteur, qui lit read_from.
    // Si le banc pose le sien AVANT d'importer les modules (qui tirent backendFlag
    // par la chaîne du magasin), le vrai lecteur écrase celui du banc et la clé reste
    // AUS : c'est exactement ce qui a fait rougir ce banc chez ASM-41-42, sur une
    // base où la ligne existait. Le code n'y était pour rien.
    schalter = await import("../../lib/imLeerlauf.js");
    schalter.perfStartLeserSetzen(() => an);
  });

  it("⓪ le lecteur du banc est bien celui qui parle (sinon tout ce fichier ne prouve rien)", () => {
    an = true;
    expect(schalter.perfSchalterAn("perf:profil_merken_5min"),
      "un autre lecteur a été posé après le nôtre : voir le commentaire du beforeEach").toBe(true);
    an = false;
    expect(schalter.perfSchalterAn("perf:profil_merken_5min")).toBe(false);
  });

  it("① AUS : les Unterweisungen se relisent à chaque passage, comme aujourd'hui", async () => {
    await uw.eigeneUnterweisungen("m01");
    await uw.eigeneUnterweisungen("m01");
    expect(LESEN(), "AUS ne garde rien : deux passages, deux lectures").toBe(2);
  });

  it("② AN : le second passage dans les 5 min ne relit pas", async () => {
    an = true;
    await uw.eigeneUnterweisungen("m01");
    await uw.eigeneUnterweisungen("m01");
    expect(LESEN()).toBe(1);
  });

  it("③ AN : « je n'ai pas pu regarder » (ok:false) ne se garde pas", async () => {
    an = true; TABELLE.ok = false;
    const r = await uw.eigeneUnterweisungen("m01");
    expect(r.ok, "la lecture est tombée").toBe(false);
    await uw.eigeneUnterweisungen("m01");
    expect(LESEN(), "une ignorance gardée 5 min serait un mensonge").toBe(2);
  });

  it("④ AN : une autre fiche est une autre lecture", async () => {
    an = true;
    await uw.eigeneUnterweisungen("m01");
    await uw.eigeneUnterweisungen("m02");
    expect(LESEN()).toBe(2);
  });

  it("⑤ AN : passé 5 min, on relit", async () => {
    an = true;
    await uw.eigeneUnterweisungen("m01");
    const zurueck = Date.now;
    try {
      Date.now = () => zurueck() + 5 * 60 * 1000 + 1;
      await uw.eigeneUnterweisungen("m01");
    } finally { Date.now = zurueck; }
    expect(LESEN()).toBe(2);
  });

  it("⑥ AN : les Unterweisungen passent par geteiltLesen, pas par une mémoire à moi", () => {
    const S = lire("src/lib/eigene-unterweisungen.js");
    expect(S, "le mécanisme de la maison oublie au changement de compte et à la cloche").toMatch(/geteiltLesen/);
    expect(S, "aucune mémoire de mon cru : elle ne saurait pas oublier").not.toMatch(/new Map\(/);
  });

  it("⑦ les bulletins : AUS garde les 30 s de la maison, AN monte à 5 min", async () => {
    const S = lire("src/modules/lohn/meineAbrechnungen.js");
    expect(S, "LOT M garde déjà cette lecture : il n'y a qu'une durée à changer").toMatch(/geteiltLesen/);
    expect(S, "AUS = LESE_FRISCH_MS, la durée de la maison").toMatch(/LESE_FRISCH_MS/);
    expect(S, "AN = la durée de 5 min, nommée une seule fois (imLeerlauf.js)").toMatch(/PERF_PROFIL_MERKEN_MS/);
    expect(S, "et aucune mémoire de mon cru").not.toMatch(/new Map\(/);
  });

  it("⑧ les bulletins : un « je ne sais pas » (null) ne se garde pas, même AN", async () => {
    an = true; RPC.data = null;
    const a = await lohn.meineLohnabrechnungen();
    expect(a, "data non-tableau = je ne sais pas").toBe(null);
    RPC.data = [{ id: "a1", monat: "2026-10", fname: "f.pdf", datei_id: "d1", ts: "t" }];
    const b = await lohn.meineLohnabrechnungen();
    expect(RPC.appels, "l'ignorance n'est pas une réponse : on redemande").toBe(2);
    expect(Array.isArray(b) && b.length, "et la vraie réponse arrive").toBe(1);
  });

  it("⑨ les deux clés sont des clés CLIENT, AUS, avec leur fiche", () => {
    const f = "docs/schalter/perf-profil-merken-5min.md";
    expect(fs.existsSync(path.resolve(process.cwd(), f)), f + " manque").toBe(true);
    const t = lire(f);
    expect(t).toMatch(/perf:profil_merken_5min/);
    expect(t, "AUS = le comportement d'aujourd'hui").toMatch(/AUS/);
  });
});
