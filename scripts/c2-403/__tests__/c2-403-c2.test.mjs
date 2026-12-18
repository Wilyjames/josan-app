// ============================================================
//  C2-403-C2 (lot I27, 19.12.2026) — le banc des ajouts de scripts/c2-403/scan.mjs et du verdict sur le front c2.
//  ① `.from(variable)` : un nom de table en littéral compte (geldAuftrag.js) ; Array/Object/storage.from écartés ;
//  ② imports relatifs résolus (.js, .jsx, index) ; une clé d'appel sans ligne (un appel déplacé n'est pas « nouveau ») ;
//  ③ frontNeu sur l'histoire réelle (HEAD contre pose-1217-l @ 975579de5c, ancêtre de HEAD) : les deux RPC du compte 2
//     et l'appel tiré par l'import nouveau (zwillingZustand/laden.js) ; le client src/supabase.js n'est pas suivi ;
//     aucun chemin de paie ;
//  ④ dans le monde PGlite de la branche : zwilling_buero_offen_lesen 403 pour Mitarbeiter et sans profil, le bureau passe
//     (→ garde client, banc zwilling-403-c2-1219) ; zwilling_ereignis_melden AVEC de vrais arguments (`chat_problem`, clé
//     zwilling:chat_ereignis_1219 « an ») : aucun profil du bureau refusé — la garde client existante (useC2Quellen :
//     istProfil + thème « problem ») suffit.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { aufrufeAusText, importeAusText, neueAufrufe, aufrufSchluessel, frontNeu, istLohnPfad, scannen, BUERO, CLIENT } from "../scan.mjs";

const POSE_L = "975579de5c39baf90ad1c221c6c2f04b8c3d49fa";   // origin/reprise/pose-1217-l au 19.12 (ancêtre de cette branche)

describe("C2-403-C2 ① .from(variable)", () => {
  it("littéral de table + opérations du .from(variable) ; Array.from et storage écartés ; sans tabNamen rien", () => {
    const txt = [
      "const sel = async (tabelle, spalten) => { const { data } = await client.from(tabelle).select(spalten); return data; };",
      'const a = await sel("rechnungen", "id");',
      'const b = Array.from(x); const c = "pas_une_table";',
    ].join("\n");
    const t = new Set(["rechnungen"]);
    expect(aufrufeAusText("g.js", txt, null, t).map((a) => [a.art, a.name, a.weg, a.ops.join("+"), a.zeile])).toEqual([["tabelle", "rechnungen", "indirekt", "select", 2]]);
    expect(aufrufeAusText("g.js", txt, null, null)).toEqual([]);
    expect(aufrufeAusText("h.js", 'const x = Array.from(y); "rechnungen";', null, t)).toEqual([]);
  });
});

describe("C2-403-C2 ② imports et clés", () => {
  it("imports relatifs, statiques et dynamiques, résolus", () => {
    const bek = new Set(["src/a/b.js", "src/a/c.jsx", "src/a/d/index.js", "src/supabase.js"]);
    const txt = 'import { x } from "./b.js";\nimport C from "./c";\nimport "./d";\nconst s = await import("../supabase.js");\nimport y from "react";';
    expect([...importeAusText("src/a/z.js", txt, bek)].sort()).toEqual(["src/a/b.js", "src/a/c.jsx", "src/a/d/index.js", "src/supabase.js"]);
  });
  it("un appel déplacé dans son fichier n'est pas nouveau ; un autre fichier, si", () => {
    const a = { art: "rpc", name: "f", datei: "x.js", zeile: 3, weg: "direkt" };
    expect(neueAufrufe([{ ...a, zeile: 9 }], [a])).toEqual([]);
    expect(neueAufrufe([{ ...a, datei: "y.js" }], [a])).toHaveLength(1);
    expect(aufrufSchluessel(a)).toBe("rpc:f:x.js:direkt:");
  });
});

describe("C2-403-C2 ③ le front ajouté, sur l'histoire réelle", () => {
  let f;
  beforeAll(() => { f = frontNeu(process.cwd(), "HEAD", POSE_L, new Set(["zwilling_buero_offen_lesen", "zwilling_ereignis_melden", "zwilling_fakten_lesen"]), new Set(["rechnungen", "nachtraege"])); }, 120000);
  it("les deux RPC du compte 2, et l'appel tiré par l'import nouveau de laden.js", () => {
    const rpc = (n) => f.aufrufe.filter((a) => a.art === "rpc" && a.name === n);
    expect(rpc("zwilling_buero_offen_lesen").map((a) => a.datei).sort()).toEqual(expect.arrayContaining(["src/modules/v2/ansicht/zwilling/BueroEcht.jsx", "src/modules/v2/ansicht/zwilling/ReelModi.jsx", "src/modules/v2/ansicht/zwilling/echt.js"]));
    expect(rpc("zwilling_ereignis_melden").map((a) => a.datei)).toContain("src/modules/v2/kanal/einmal.js");
    expect(f.importe).toContain("src/modules/zwillingZustand/laden.js");
    expect(rpc("zwilling_fakten_lesen").every((a) => a.weg === "import ← src/hooks/useC2Quellen.js")).toBe(true);
    expect(f.aufrufe.filter((a) => a.art === "tabelle").map((a) => a.name)).toEqual(expect.arrayContaining(["rechnungen", "nachtraege"]));
  });
  it("le client réseau n'est pas suivi ; aucun chemin de paie", () => {
    expect([...CLIENT]).toEqual(["src/supabase.js"]);
    expect(f.importe).not.toContain("src/supabase.js");
    expect([...f.dateien, ...f.importe].filter(istLohnPfad)).toEqual([]);
    expect(f.aufrufe.filter((a) => istLohnPfad(a.datei))).toEqual([]);
  });
});

describe("C2-403-C2 ④ le verdict dans le monde PGlite de la branche", () => {
  let res, db, konten;
  beforeAll(async () => {
    const { weltAufbauen, KONTEN } = await import("../../../src/__tests__/m2-s-droits/_welt.js");
    db = await weltAufbauen(); konten = KONTEN;
    res = await scannen({ root: process.cwd(), db, konten: KONTEN, nur: ["zwilling_buero_offen_lesen", "zwilling_ereignis_melden"] });
  }, 240000);
  it("zwilling_buero_offen_lesen : 403 pour Mitarbeiter et sans profil, le bureau passe, anon 401", () => {
    const z = res.ziele.find((e) => e.name === "zwilling_buero_offen_lesen");
    expect(z.urteil.klasse).toBe("nur-buero");
    expect([...z.urteil.abgelehnt].sort()).toEqual(["ma", "ohne"]);
    expect(z.urteil.anon401).toBe(true);
    for (const b of BUERO) expect(z.proKonto[b].http, b).toBe(null);
  });
  it("zwilling_ereignis_melden, vrais arguments chat_problem (clé an) : aucun profil du bureau refusé ; MA et sans profil 403", async () => {
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"zwilling:chat_ereignis_1219":"an"}'::jsonb)
                    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
    const codes = {};
    for (const k of [...BUERO, "ma", "ohne"]) {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: konten[k].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        await db.query("select public.zwilling_ereignis_melden('chat_problem', 'baustelle', '0123456789abcdef', 'Problem im Chat', '2026-12-19'::date)");
        codes[k] = "ok";
      } catch (e) { codes[k] = e.code || String(e.message); }
      finally { await db.exec("rollback"); }
    }
    for (const b of BUERO) expect(codes[b], `${b}: ${codes[b]}`).not.toBe("42501");
    expect(codes.ma).toBe("42501");
    expect(codes.ohne).toBe("42501");
  });
});
