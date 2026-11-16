// ============================================================
//  notif-bout-en-bout × droits-fuites — le critère « cloche de PIÈCE » de
//  push_faellige_beanspruchen (20261107120000) est le MIROIR EXACT de
//  public.glocke_ist_stueck (20261106120500). Ce banc les compare quand les
//  deux vivent dans le même arbre (train 24 et après) ; seul, sans 120500,
//  il le dit au lieu de se taire.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { basisDb } from "./_basis.js";

let db;
beforeAll(async () => { db = await basisDb(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

const PROBEN = [
  ["dokument_ablauf", "x"], ["dokument_geloescht", null], ["dokument_unklar", "a"], ["dokument_ungueltig", "a"],
  ["dokument_angefordert", "a"], ["dokument_wiederhergestellt", "a"], ["dokument", "dok-ablauf-ma:1:2"],
  ["x", "dok-ablauf:1"], ["x", "dok-pruefung:1"], ["x", "dokument-geloescht:1"], ["x", "dokument-angefordert:m:t"],
  ["x", "dokument-zurueck-9"], ["dokument_gesendet", "ln:1"], ["schicht_aenderung", "schicht:1"], [null, null],
  ["x", "dok-ablaufX:1"], ["x", "xdok-ablauf:1"],
];
const MIG = fs.readFileSync("supabase/migrations/20261107120000_notif_gelesen_sonnt_nicht.sql", "utf8");
const miroir = (typ, q) => {
  const t = typ || ""; const id = q || "";
  return ["dokument_ablauf", "dokument_geloescht", "dokument_unklar", "dokument_ungueltig", "dokument_angefordert", "dokument_wiederhergestellt"].includes(t)
    || /^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):/.test(id) || id.startsWith("dokument-zurueck-");
};

describe("droits-fuites · le miroir de glocke_ist_stueck dans la prise du push", () => {
  it("la migration porte le critère, deux fois (titre et texte), à l'identique", () => {
    const n = MIG.split("'^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht|dokument-angefordert):'").length - 1;
    expect(n).toBe(2);
  });
  it("même verdict que glocke_ist_stueck sur chaque échantillon (quand 120500 est dans l'arbre)", async () => {
    const da = (await db.query("select to_regprocedure('public.glocke_ist_stueck(text,text)') is not null as d")).rows[0].d;
    if (!da) { expect(fs.existsSync("supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql"), "120500 absent de cet arbre : rien à comparer").toBe(false); return; }
    for (const [t, q] of PROBEN) {
      const r = (await db.query("select public.glocke_ist_stueck($1, $2) as v", [t, q])).rows[0].v;
      expect(r, `${t} / ${q}`).toBe(miroir(t, q));
    }
  });
});
