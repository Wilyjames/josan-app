// ============================================================
//  K4-QR-NEU · 30.10.2026 (Koordinator #43, Meldung 5) — « Die App muss bei
//  Kollisionen einen neuen QR-Code erzeugen können. »
//   ① Logik : eine neue Kennung ist frei, der alte QR gilt nicht mehr, die
//     Kollision (M-MAGNET) ist aufgelöst ; der Zug ist begrenzt ;
//   ② Porte (inventarSpeichern, qrNeu) : Knopf → neue Kennung ; ein zweiter
//     Klick mit derselben Ausgangs-Kennung zieht KEINE zweite ; Recht nötig ;
//     die Formularfelder eines veralteten Schirms werden nicht geschrieben ;
//   ③ Server (20261031110300) : trg_18 zählt den Code, den das Etikett trägt ;
//     eine Kennung, die einen vergebenen Code wiederholt, wird verweigert ;
//     ROT ohne die Migration.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { matDeepLink } from "../../../lib/qr.js";
import { materialRepository } from "../repository.js";
import * as L from "../logic.js";

const { matArtikelCode, scanArtikel, scanArtikelId, matCodeMehrdeutig } = L;
const art = (id, name, x = {}) => ({ id, name, kategorie: "signalmittel", einheit: "Stück", bestand: 1, ...x });
const FA = art("std-fa-magnet", "FA Magnet");
const GLEIS = art("std-gleismagnet", "Gleismagnet bis 1000 Hz");
const BASE = "https://josan-cockpit.de";
const link = (a, nr = null) => matDeepLink(a.id, BASE, nr, L.matQrKennung(a));
// ein Zufall, der immer denselben Code zieht
const fest = (wert) => () => wert;

describe("K4-QR-NEU ① · Logik", () => {
  it("die Kollision M-MAGNET wird durch einen neuen QR aufgelöst ; der alte QR gilt nicht mehr", () => {
    expect(typeof L.matQrNeu).toBe("function");
    const inv = [FA, GLEIS];
    expect(matCodeMehrdeutig(GLEIS, inv)).toEqual(["FA Magnet"]);
    const alterLink = link(GLEIS);
    const neu = L.matQrNeu(GLEIS, inv);
    expect(neu.qrKennung).toMatch(/^[A-Z0-9]{6}$/);
    const inv2 = [FA, neu];
    expect(matArtikelCode(neu)).toBe("M-" + neu.qrKennung);
    expect(matCodeMehrdeutig(neu, inv2), "keine Kollision mehr").toEqual([]);
    // der alte gedruckte Code trifft nur noch FA Magnet, der neue nur den Gleismagnet
    expect(scanArtikelId("M-MAGNET", inv2)).toBe(FA.id);
    expect(scanArtikelId(matArtikelCode(neu), inv2)).toBe(GLEIS.id);
    // der neue QR öffnet, der alte wird genannt « ersetzt » und öffnet nichts
    expect(scanArtikelId(link(neu), inv2)).toBe(GLEIS.id);
    const alt = scanArtikel(alterLink, inv2);
    expect(alt.artikelId).toBe(null);
    expect(alt.ersetzt).toEqual(["Gleismagnet bis 1000 Hz"]);
    // Einzel-QR folgt
    expect(scanArtikel(link(neu, 3), inv2)).toMatchObject({ artikelId: GLEIS.id, einheitNr: 3 });
    expect(scanArtikel(matDeepLink(GLEIS.id, BASE, 3), inv2).artikelId).toBe(null);
  });

  it("ein zweites Erneuern macht auch den ersten neuen QR ungültig — nie zwei gültige", () => {
    const n1 = L.matQrNeu(GLEIS, [FA, GLEIS]);
    const n2 = L.matQrNeu(n1, [FA, n1]);
    expect(n2.qrKennung).not.toBe(n1.qrKennung);
    expect(n2.qrKennungAlt).toEqual(expect.arrayContaining([n1.qrKennung]));
    const inv = [FA, n2];
    expect(scanArtikelId(link(n2), inv)).toBe(GLEIS.id);
    expect(scanArtikelId(link(n1), inv)).toBe(null);
    expect(scanArtikelId("M-" + n1.qrKennung, inv)).toBe(null);
    expect(L.matDeepZiel(`${GLEIS.id}~${n1.qrKennung}`, inv)).toEqual({ artikel: null, ersetzt: true });
    expect(L.matDeepZiel(`${GLEIS.id}~${n2.qrKennung}`, inv).artikel.id).toBe(GLEIS.id);
    expect(L.matDeepZiel(GLEIS.id, inv)).toEqual({ artikel: null, ersetzt: true });
    expect(L.matDeepZiel(FA.id, inv).artikel.id, "unberührter Artikel : alter Link gilt").toBe(FA.id);
  });

  it("der Zug meidet belegte Codes und ist begrenzt (keine Endlosschleife)", () => {
    // « AAAAAA » ist schon an einem anderen Artikel : der feste Zufall trifft immer ihn
    const inv = [art("x1", "X", { qrKennung: "AAAAAA" }), GLEIS];
    expect(L.matQrKennungNeu(GLEIS, inv, fest(0), 50)).toBe("");
    expect(L.matQrNeu(GLEIS, inv, { zufall: fest(0) })).toBe(null);
    // sonst frei
    expect(L.matQrKennungNeu(GLEIS, [GLEIS], fest(0))).toBe("AAAAAA");
  });

  it("ohne Kennung bleibt alles wie vorher (Links, Codes)", () => {
    expect(matDeepLink("art-1", BASE)).toBe(`${BASE}/?mat=art-1`);
    expect(matArtikelCode(GLEIS)).toBe("M-MAGNET");
    expect(scanArtikelId(matDeepLink(FA.id, BASE), [FA])).toBe(FA.id);
  });
});

describe("K4-QR-NEU ② · Porte inventarSpeichern { qrNeu }", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

  it("Knopf → neue Kennung gespeichert ; derselbe Klick zweimal zieht keine zweite", async () => {
    await sSet("state:material", { inventar: [FA, GLEIS] });
    const klick = { ...GLEIS, rolle: "material", qrNeu: true, qrErsetzt: "" };
    const a = await materialRepository.inventarSpeichern(klick);
    expect(a.qrKennung).toMatch(/^[A-Z0-9]{6}$/);
    const b = await materialRepository.inventarSpeichern(klick);   // Doppelklick / zweites Gerät
    expect(b.qrKennung, "kein Doppel-Token").toBe(a.qrKennung);
    const S = await sGet("state:material", null);
    const g = S.inventar.find((x) => x.id === GLEIS.id);
    expect(g.qrKennung).toBe(a.qrKennung);
    expect((S.audit || []).filter((x) => x.aktion === "material_qr_neu")).toHaveLength(1);
    expect(L.matCodeKollisionen(S.inventar).size).toBe(0);
  });

  it("ein veralteter Schirm schreibt nur die Kennung, nie seine alten Felder", async () => {
    await sSet("state:material", { inventar: [FA, { ...GLEIS, bestand: 9 }] });
    const a = await materialRepository.inventarSpeichern({ ...GLEIS, bestand: 1, rolle: "material", qrNeu: true, qrErsetzt: "" });
    expect(a.bestand).toBe(9);
  });

  it("ohne Schreibrecht : verweigert, nichts geschrieben", async () => {
    await sSet("state:material", { inventar: [FA, GLEIS] });
    await expect(materialRepository.inventarSpeichern({ ...GLEIS, rolle: "mitarbeiter", qrNeu: true, qrErsetzt: "" })).rejects.toThrow();
    const S = await sGet("state:material", null);
    expect(S.inventar.find((x) => x.id === GLEIS.id).qrKennung).toBeUndefined();
  });

  it("eine normale Änderung behält die Kennung", async () => {
    await sSet("state:material", { inventar: [FA, GLEIS] });
    const a = await materialRepository.inventarSpeichern({ ...GLEIS, rolle: "material", qrNeu: true, qrErsetzt: "" });
    const g = await materialRepository.inventarSpeichern({ ...a, rolle: "material", bestand: 4 });
    expect(g.qrKennung).toBe(a.qrKennung);
    expect(g.bestand).toBe(4);
  });
});

const MIGRATION = "20261031110300_k4_material_qr_kennung.sql";
async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== MIGRATION) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  return db;
}
const schreiben = (db, inventar) => db.query(
  "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
  ["state:material", JSON.stringify({ inventar })]);
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message); } };

describe("K4-QR-NEU ③ · Server (trg_18 zählt die Kennung)", () => {
  let A, OHNE;
  beforeAll(async () => { [A, OHNE] = await Promise.all([bauen(true), bauen(false)]); }, 600000);
  afterAll(async () => { if (A) await A.close(); if (OHNE) await OHNE.close(); });

  it("die Migration liegt vor", () => {
    expect(migrationsListe()).toContain(MIGRATION);
  });

  it("eine Kennung, die einen vergebenen Code wiederholt : verweigert", async () => {
    await schreiben(A, [art("u-aaa111", "A"), art("u-bbb222", "B")]);
    const f = await fehler(schreiben(A, [art("u-aaa111", "A"), art("u-bbb222", "B", { qrKennung: "AAA111" })]));
    expect(f).toMatch(/Artikel-Code M-AAA111 ist schon vergeben/);
  });

  it("eine freie Kennung löst eine alte Dublette auf und geht durch", async () => {
    await A.exec("alter table public.app_state disable trigger trg_18_app_state_material_code");
    await schreiben(A, [art("u-xsignal", "Signal alt"), art("u-ysignal", "Signal neu")]);
    await A.exec("alter table public.app_state enable trigger trg_18_app_state_material_code");
    expect(await fehler(schreiben(A, [art("u-xsignal", "Signal alt"), art("u-ysignal", "Signal neu", { qrKennung: "K7P2QX" })]))).toBeNull();
    const r = await A.query("select code, n from public.material_code_zaehlung($1::jsonb) order by code",
      [JSON.stringify([art("u-xsignal", "a"), art("u-ysignal", "b", { qrKennung: "K7P2QX" })])]);
    expect(r.rows).toEqual([{ code: "M-K7P2QX", n: 1 }, { code: "M-SIGNAL", n: 1 }]);
  });

  it("ROT OHNE DIE MIGRATION : die doppelte Kennung geht durch", async () => {
    await schreiben(OHNE, [art("u-aaa111", "A"), art("u-bbb222", "B")]);
    expect(await fehler(schreiben(OHNE, [art("u-aaa111", "A"), art("u-bbb222", "B", { qrKennung: "AAA111" })]))).toBeNull();
  });
});
