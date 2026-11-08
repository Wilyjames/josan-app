// ============================================================
//  AUDIT 05.11.2026 · LOT E7 · AUD-BACK-G6-013 — une Zuordnung de Tankbeleg
//  s'écrit TOUJOURS avec un statut de la liste fermée (vorschlag | freigegeben).
//  Prod : 7 lignes sur 15 de kraftstoff_kv_eintraege sans status. Les
//  écrivains sans statut : le dépôt du Mitarbeiter (belegEinreichen, avec
//  Baustellen), tankbelegZuordnen et tankbelegMehrfachZuordnen (LN-Management).
//   ① chaque écrivain pose « freigegeben » (geste humain, il compte tout de suite) ;
//   ② la règle (zuordnungMitStatus) : le statut posé = ce que
//     istZuordnungFreigegeben lisait déjà — aucun calcul ne change ;
//   ③ ce qui ne s'écrit pas (null / undefined) passe tel quel.
//  Rouge avant le correctif : ① (status undefined). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import * as logic from "../logic.js";
import { lnManagementRepository, TANKBELEG_ZUORDNUNG_KEY } from "../../ln/managementRepository.js";

const LISTE = ["vorschlag", "freigegeben"];
const TAG = "02.11-08.11.26";
const SCHICHT = `${TAG}_0_2`;
const MA = "P-E7-KS-MA";

const welt = async () => {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a-e7", status: "angenommen", maId: MA, name: "Erna Probe", schichtId: SCHICHT,
      schichtInfo: { baustelle: "E7-Probe" }, betragFreigegeben: 80, createdAt: "2026-11-04T05:40:00.000Z" }],
    transaktionen: [{ id: "tx-e7", anfrageId: "a-e7", maId: MA, betrag: 80 }],
    belege: [{ id: "b-e7", transaktionId: "tx-e7", dateiId: null, belegBetrag: null, betragGesendet: 80,
      status: "fehlt", erinnerungsStufe: 1, verbuchtDifferenz: 0 }],
    bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  });
};
const karte = async () => (await sGet(TANKBELEG_ZUORDNUNG_KEY, {})) || {};

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("AUD-BACK-G6-013 · Zuordnung — ① chaque écrivain pose un statut de la liste", () => {
  it("le dépôt du Mitarbeiter (belegEinreichen, Baustellen cochées) → « freigegeben »", async () => {
    await welt();
    await kraftstoffRepository.belegEinreichen({ maId: MA, transaktionId: "tx-e7", dateiId: "f-e7", belegBetrag: 79.9,
      baustellen: [{ schichtId: SCHICHT, baustelle: "E7-Probe" }] });
    const z = await karte();
    const recs = Object.values(z);
    expect(recs.length, JSON.stringify(z)).toBe(1);
    expect(recs[0].status).toBe("freigegeben");
    expect(recs[0].automatisch).toBeFalsy();
    expect(logic.istZuordnungFreigegeben(recs[0])).toBe(true);   // compte comme avant
  });

  it("le LN-Management : tankbelegZuordnen et tankbelegMehrfachZuordnen → « freigegeben »", async () => {
    await welt();
    await lnManagementRepository.tankbelegZuordnen({ belegId: "b-e7", baustelleKey: `${TAG}|0`, baustelle: "E7-Probe", note: "Materialfahrt", akteur: "LN" });
    expect((await karte())["b-e7"].status).toBe("freigegeben");
    await lnManagementRepository.tankbelegMehrfachZuordnen({ belegId: "b-e7",
      ziele: [{ baustelleKey: `${TAG}|0`, baustelle: "E7-Probe" }, { baustelleKey: `${TAG}|1`, baustelle: "E7-Zwei" }],
      note: "zwei", modus: "zeitraum", akteur: "LN" });
    expect((await karte())["b-e7"].status).toBe("freigegeben");
  });

  it("tout ce que ces écrivains laissent dans la carte porte un statut de la liste", async () => {
    await welt();
    await kraftstoffRepository.belegEinreichen({ maId: MA, transaktionId: "tx-e7", dateiId: "f-e7", belegBetrag: 79.9,
      baustellen: [{ schichtId: SCHICHT, baustelle: "E7-Probe" }] });
    await lnManagementRepository.tankbelegZuordnen({ belegId: "b-autre", baustelleKey: `${TAG}|0`, baustelle: "E7-Probe", note: "", akteur: "LN" });
    for (const [id, rec] of Object.entries(await karte())) expect(LISTE, id).toContain(rec.status);
  });
});

describe("AUD-BACK-G6-013 · ② la règle zuordnungMitStatus", () => {
  it("existe, liste fermée = vorschlag | freigegeben", () => {
    expect(typeof logic.zuordnungMitStatus).toBe("function");
    expect([...logic.ZUORDNUNG_STATUS]).toEqual(LISTE);
  });
  it("le statut posé = la lecture d'istZuordnungFreigegeben (aucun calcul ne change)", () => {
    const f = logic.zuordnungMitStatus;
    const faelle = [
      { baustelleKey: "k|0", von: "LN" },                                   // geste humain sans statut
      { ziele: [{ baustelleKey: "k|0" }], modus: "manuell", von: "Erna" }, // dépôt du MA
      { baustelleKey: "k|0", automatisch: true },                           // proposition sans statut
      { baustelleKey: "k|0", automatisch: true, status: "vorschlag" },
      { baustelleKey: "k|0", automatisch: true, status: "freigegeben" },
      { baustelleKey: "k|0", status: "" },                                  // vide
      { baustelleKey: "k|0", automatisch: true, status: "unbekannt" },      // hors liste
    ];
    for (const r of faelle) {
      const n = f(r);
      expect(LISTE, JSON.stringify(r)).toContain(n.status);
      expect(logic.istZuordnungFreigegeben(n), JSON.stringify(r)).toBe(logic.istZuordnungFreigegeben(r));
      expect(logic.zuordnungZieleFreigegeben(n)).toEqual(logic.zuordnungZieleFreigegeben(r));
    }
    // une valeur déjà dans la liste n'est pas touchée (même objet)
    const ok = { baustelleKey: "k|0", automatisch: true, status: "vorschlag" };
    expect(f(ok)).toBe(ok);
  });
  it("③ null / undefined (retirer, ne rien écrire) passent tels quels", () => {
    expect(logic.zuordnungMitStatus(null)).toBe(null);
    expect(logic.zuordnungMitStatus(undefined)).toBe(undefined);
  });
});

describe("AUD-BACK-G6-013 · ④ scripts/kraftstoff-status-leer-trocken.mjs (lecture seule, compte)", () => {
  const ZEILEN = [
    { quelle: "state:tankbelegzuordnung", teil: "", eintrag_id: "b1", status: null },
    { quelle: "state:tankbelegzuordnung", teil: "", eintrag_id: "b2", status: "vorschlag" },
    { quelle: "state:tankbelegzuordnung", teil: "", eintrag_id: "b3", status: "" },
    { quelle: "state:fuelreq", teil: "anfragen", eintrag_id: "a1", status: "eingereicht" },
    { quelle: "state:fuelreq", teil: "anfragen", eintrag_id: "a2", status: "irgendwas" },
    { quelle: "state:fuelreq", teil: "transaktionen", eintrag_id: "t1", status: null },
  ];
  it("le SQL ne fait que lire (une transaction read only, un SELECT, rollback) et compte comme le JS", async () => {
    const { trockenSql, zaehlen } = await import("../../../../scripts/kraftstoff-status-leer-trocken.mjs");
    const sql = trockenSql();
    expect(sql.startsWith("begin transaction read only;")).toBe(true);
    expect(sql.trim().endsWith("rollback;")).toBe(true);
    expect(sql).not.toMatch(/\b(insert|update|delete|alter|drop|create|truncate|grant|revoke)\b/i);
    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite();
    try {
      await db.exec("create table public.kraftstoff_kv_eintraege (quelle text, teil text, eintrag_id text, status text)");
      for (const z of ZEILEN) await db.query("insert into public.kraftstoff_kv_eintraege values ($1, $2, $3, $4)", [z.quelle, z.teil, z.eintrag_id, z.status]);
      const res = await db.exec(sql);
      const rows = res.find((r) => r.rows && r.rows.length).rows;
      const js = zaehlen(ZEILEN);
      expect(js.fehler).toBe(3);   // 2 vides (zuordnung) + 1 hors liste (anfrage) ; transaktionen sans modèle
      expect(rows.map((r) => [r.quelle, r.teil, r.zeilen, r.statut_leer, r.statut_ungueltig, r.ohne_statusmodell]))
        .toEqual(js.familien.map((f) => [f.quelle, f.teil, f.zeilen, f.statut_leer, f.statut_ungueltig, f.ohne_statusmodell]));
      const nach = (await db.query("select count(*)::int n from public.kraftstoff_kv_eintraege where status is null or status = ''")).rows[0].n;
      expect(nach).toBe(3);   // rien n'a été réécrit
    } finally { await db.close(); }
  });
});
