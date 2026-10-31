// ============================================================
//  r35 M1 (27.10.2026, Écran-Tester) — DER ARTIKEL-CODE IST EINDEUTIG.
//  Gemessen : M-MAGNET = FA Magnet UND Gleismagnet, M-SIGNAL zweimal ; die
//  App warnte « Code nicht eindeutig », der Scan öffnete das falsche Artikel.
//   ① Client : ein Artikel mit vergebenem Code wird beim Anlegen verweigert,
//     mit Motiv ; eine selbst gezogene id wird neu gezogen ; Ändern bleibt frei ;
//   ② Server (20261029180200, trg_18) : eine Schreibung, die eine NEUE
//     Dublette erzeugt, wird verweigert ; alte Dubletten blockieren nichts ;
//     das Nachsäen der mitgelieferten Stammdaten (bekannte M-MAGNET-Dublette)
//     geht durch ; ROT ohne die Migration ;
//   ③ Bericht : scripts/material-code-dubletten.mjs listet, benennt nichts um.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { matCodeVergebenFehler, matArtikelCode } from "../logic.js";

const MIGRATION = "20261029180200_r35_material_code_eindeutig.sql";
const RECHT = { rolle: "material" };
const art = (id, name, x = {}) => ({ id, name, kategorie: "signalmittel", einheit: "Stück", bestand: 1, ...x });

describe("r35 M1 ① · Client", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

  it("Anlegen mit einer id, deren Code schon vergeben ist : verweigert, mit Motiv", async () => {
    await sSet("state:material", { inventar: [art("std-fa-magnet", "FA Magnet")] });
    await expect(materialRepository.inventarSpeichern({ ...RECHT, id: "x-gleis-magnet", name: "Gleismagnet" }))
      .rejects.toThrow(/Artikel-Code M-MAGNET ist schon vergeben \(FA Magnet/);
    const S = await sGet("state:material", null);
    expect(S.inventar.map((a) => a.name)).not.toContain("Gleismagnet");
  });

  it("Anlegen ohne id : neuer, eindeutiger Code ; Ändern eines Artikels bleibt frei", async () => {
    const a = await materialRepository.inventarSpeichern({ ...RECHT, name: "Bake" });
    const S = await sGet("state:material", null);
    expect(matCodeVergebenFehler(a, S.inventar)).toBe("");
    // eine alte Dublette blockiert das Ändern nicht (der Code hängt an der id)
    await sSet("state:material", { ...S, inventar: [...S.inventar, art("std-el6-signal", "EL6 Signal"), art("u-xsignal", "Signal alt")] });
    const g = await materialRepository.inventarSpeichern({ ...RECHT, id: "u-xsignal", name: "Signal alt", bestand: 7 });
    expect(g.bestand).toBe(7);
  });

  it("Altbestand (Wiederaufnahme mit fester id) nur ausdrücklich : { altbestand: true }", async () => {
    await sSet("state:material", { inventar: [art("std-el6-signal", "EL6 Signal")] });
    await expect(materialRepository.inventarSpeichern({ ...RECHT, id: "vt-art-signal", name: "Signal" })).rejects.toThrow(/M-SIGNAL/);
    const a = await materialRepository.inventarSpeichern({ ...RECHT, id: "vt-art-signal", name: "Signal" }, { altbestand: true });
    expect(a.id).toBe("vt-art-signal");
  });

  it("das Motiv nennt Code und Träger ; ein eindeutiger Artikel hat keins", () => {
    const inv = [art("std-fa-magnet", "FA Magnet"), art("std-box", "Box")];
    expect(matArtikelCode({ id: "std-gleismagnet" })).toBe("M-MAGNET");
    expect(matCodeVergebenFehler({ id: "std-gleismagnet" }, inv)).toMatch(/M-MAGNET .*FA Magnet/);
    expect(matCodeVergebenFehler({ id: "neu-123456" }, inv)).toBe("");
  });
});

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || (f !== MIGRATION && !f.startsWith("20261031110300"))) await spielen(db, f);   // K4-QR-NEU : 110300 baut auf 180200 auf
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  return db;
}
const schreiben = (db, inventar, key = "state:material") => db.query(
  "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
  [key, JSON.stringify({ inventar })]);
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message); } };

describe("r35 M1 ② · Server (trg_18)", () => {
  let A, OHNE;
  beforeAll(async () => { [A, OHNE] = await Promise.all([bauen(true), bauen(false)]); }, 600000);
  afterAll(async () => { if (A) await A.close(); if (OHNE) await OHNE.close(); });

  it("eine neue Dublette mit einem eigenen Artikel : verweigert, mit Code im Motiv (auch demo:)", async () => {
    await schreiben(A, [art("std-fa-magnet", "FA Magnet", { stammdatum: true })]);
    const f = await fehler(schreiben(A, [art("std-fa-magnet", "FA Magnet", { stammdatum: true }), art("u-zmagnet", "Magnet eigen")]));
    expect(f).toMatch(/Artikel-Code M-MAGNET ist schon vergeben/);
    expect(await fehler(schreiben(A, [art("a-1signal", "A"), art("b-2signal", "B")], "demo:state:material"))).toMatch(/M-SIGNAL/);
  });

  it("die mitgelieferten Stammdaten (bekannte M-MAGNET-Dublette) dürfen nachgesät werden", async () => {
    await schreiben(A, [art("std-fa-magnet", "FA Magnet", { stammdatum: true })]);
    expect(await fehler(schreiben(A, [art("std-fa-magnet", "FA Magnet", { stammdatum: true }),
      art("std-gleismagnet", "Gleismagnet bis 1000 Hz", { stammdatum: true })]))).toBeNull();
  });

  it("eine ALTE Dublette blockiert keine andere Schreibung (Bestand ändern, Artikel dazu)", async () => {
    await A.exec("alter table public.app_state disable trigger trg_18_app_state_material_code");
    const vorher = await fehler(schreiben(A, [art("std-el6-signal", "EL6 Signal", { stammdatum: true }), art("u-xsignal", "Signal alt")]));
    expect(vorher, "die Altlast entsteht vor der Regel").toBeNull();
    await A.exec("alter table public.app_state enable trigger trg_18_app_state_material_code");
    expect(await fehler(schreiben(A, [art("std-el6-signal", "EL6 Signal", { stammdatum: true, bestand: 5 }),
      art("u-xsignal", "Signal alt"), art("neu-bake01", "Bake")]))).toBeNull();
  });

  it("das Nachsäen eines Stammdatums neben einem EIGENEN Artikel mit gleichem Code sperrt nichts", async () => {
    // Sonst sperrte trg_18 jede Material-Schreibung, sobald ein eigener « …signal »
    // existiert und das Stammdatum std-el6-signal (wieder) nachgesät wird.
    await A.exec("alter table public.app_state disable trigger trg_18_app_state_material_code");
    await schreiben(A, [art("u-xsignal", "Signal alt")]);
    await A.exec("alter table public.app_state enable trigger trg_18_app_state_material_code");
    expect(await fehler(schreiben(A, [art("u-xsignal", "Signal alt"), art("std-el6-signal", "EL6 Signal", { stammdatum: true })]))).toBeNull();
  });

  it("ROT OHNE DIE MIGRATION : die neue Dublette geht durch", async () => {
    await schreiben(OHNE, [art("std-fa-magnet", "FA Magnet", { stammdatum: true })]);
    expect(await fehler(schreiben(OHNE, [art("std-fa-magnet", "FA Magnet", { stammdatum: true }), art("u-zmagnet", "Magnet eigen")]))).toBeNull();
  });
});

describe("r35 M1 ③ · Bericht (nur lesen)", () => {
  it("listet die Dubletten, ändert die Datei nicht", () => {
    const d = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "m1-")), "material.json");
    const inhalt = JSON.stringify({ inventar: [art("std-fa-magnet", "FA Magnet", { stammdatum: true }),
      art("std-gleismagnet", "Gleismagnet", { stammdatum: true }), art("std-box", "Box")] });
    fs.writeFileSync(d, inhalt);
    let out, code = 0;
    try { out = execFileSync("node", [path.resolve("scripts/material-code-dubletten.mjs"), d], { encoding: "utf8" }); }
    catch (e) { out = e.stdout; code = e.status; }
    expect(code).toBe(1);
    expect(out).toMatch(/M-MAGNET/);
    expect(out).toMatch(/std-fa-magnet {2}FA Magnet {2}\(Stammdatum\)/);
    expect(out).not.toMatch(/M-STDBOX/);
    expect(fs.readFileSync(d, "utf8")).toBe(inhalt);
  });
});
