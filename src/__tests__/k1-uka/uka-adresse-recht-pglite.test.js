// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — die Baustellen-Adresse hat ein Recht,
//  und der Server fragt es (Migration 20261031146100).
//
//  Inhaber 30.10 ~22:55 : « il doit aussi pouvoir de son module mettre les
//  adresses des Baustellen ». Gemessen OHNE die Migration : baustellenAdr fällt
//  in die Gruppe stamm (plan, verwaltung, stammdaten_import) — der
//  Unterkunft-Verantwortliche wird abgewiesen (das Rot). MIT ihr : wer heute
//  schreibt, schreibt weiter, die Unterkunft kommt dazu, sonst niemand ; ein
//  anderes Feld bleibt beim alten Recht ; ein Wiederlauf legt Entzogenes nicht an.
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../w4/_r32.js";

const MIGRATION = "20261031146100_k1_baustellen_adresse_recht.sql";
const SQL = fs.readFileSync(path.resolve(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");
const SD = () => ({
  firma: "Josan", schreibrechte: {}, kunden: ["Kunde A"], chefTel: "49170000",
  mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", tel: "1" }], austritte: {},
  baustellenAdr: { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer" },
});
const neueAdresse = (s) => ({ ...s,
  baustellenAdr: { ...s.baustellenAdr, "Hbf Speyer": "Bahnhofplatz 2, 67346 Speyer", "Gleis Nord": "Nordweg 3, 67346 Speyer" },
  baustellenAdrFelder: { "Gleis Nord": { strasse: "Nordweg 3", plz: "67346", ort: "Speyer", land: "Deutschland" } } });
const HALTEN = ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung", "unterkunft"];

let vorher, nachher;
beforeAll(async () => {
  vorher = await r32Base({ ohne: [MIGRATION] });
  nachher = await r32Base();
}, 600000);
afterAll(async () => { if (vorher) await vorher.close(); if (nachher) await nachher.close(); });

describe("K1 · baustellen.adresse_bearbeiten — der Server fragt das Recht", () => {
  it("① das Rot von vorher: die Unterkunft wird abgewiesen, die Einsatzleitung nicht", async () => {
    await setzen(vorher, "app:stammdaten", SD());
    abgewiesen(await aendern(vorher, "unterkunft", "app:stammdaten", neueAdresse), "unterkunft");
    await setzen(vorher, "app:stammdaten", SD());
    ok(await aendern(vorher, "einsatzleiter", "app:stammdaten", neueAdresse), "einsatzleiter");
  });

  for (const p of PROFILE) {
    const soll = HALTEN.includes(p);
    it(`② ${p} · Baustellen-Adresse setzen → ${soll ? "passe" : "refusé"}`, async () => {
      await setzen(nachher, "app:stammdaten", SD());
      const r = await aendern(nachher, p, "app:stammdaten", neueAdresse);
      if (!soll) { abgewiesen(r, p); expect((await lesen(nachher, "app:stammdaten")).value).toEqual(SD()); return; }
      ok(r, p);
      expect((await lesen(nachher, "app:stammdaten")).value).toEqual(neueAdresse(SD()));
    });
  }

  it("③ die Unterkunft öffnet nur ihre Gruppe: ein anderes Stammdaten-Feld zieht nicht mit (die Projektion begrenzt sie)", async () => {
    await setzen(nachher, "app:stammdaten", SD());
    ok(await aendern(nachher, "unterkunft", "app:stammdaten", (s) => ({ ...neueAdresse(s), chefTel: "4917199" })), "unterkunft");
    expect((await lesen(nachher, "app:stammdaten")).value).toEqual(neueAdresse(SD()));   // chefTel bleibt 49170000
    await setzen(nachher, "app:stammdaten", SD());
    abgewiesen(await aendern(nachher, "unterkunft", "app:stammdaten", (s) => ({ ...s, chefTel: "4917199" })), "unterkunft");
  });

  it("④ Katalog + Standard-Zeilen ; die Feldgruppe erbt die Bereiche von stamm", async () => {
    const k = await nachher.query("select standard from public.rechte_katalog where recht = 'baustellen.adresse_bearbeiten'");
    expect([...k.rows[0].standard].sort()).toEqual([...HALTEN].sort());
    const z = await nachher.query("select rolle::text as r from public.role_permissions where permission = 'baustellen.adresse_bearbeiten' order by 1");
    expect(z.rows.map((x) => x.r)).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung", "teamleiter", "unterkunft", "verwaltung"]);
    const g = await nachher.query("select bereiche, rechte, oeffnet from public.app_state_feldgruppe where grundschluessel = 'app:stammdaten' and gruppe in ('stamm', 'baustellen_adresse') order by gruppe");
    expect(g.rows[0].bereiche).toEqual(g.rows[1].bereiche);
    expect(g.rows[0]).toMatchObject({ rechte: ["baustellen.adresse_bearbeiten"], oeffnet: true });
  });

  it("⑤ Wiederlauf: ein entzogenes Recht kommt nicht zurück, nichts doppelt", async () => {
    await nachher.query("delete from public.role_permissions where permission = 'baustellen.adresse_bearbeiten' and rolle = 'einsatzleiter'");
    await nachher.exec(SQL);
    const z = await nachher.query("select count(*)::int as n from public.role_permissions where permission = 'baustellen.adresse_bearbeiten'");
    expect(z.rows[0].n).toBe(5);
    await setzen(nachher, "app:stammdaten", SD());
    ok(await aendern(nachher, "unterkunft", "app:stammdaten", neueAdresse), "unterkunft");
  });
});
