// ============================================================
//  ZERO-SMART-ROLLE 11.11 — AUDIT-1111 transverse.md:68 : « bilanzRepository,
//  woerterbuchRepository gardés côté client par le rôle passé en paramètre
//  (le serveur doit garder) ».
//
//  MESURE. Il n'existe AUCUNE fonction edge smart-bilanz ni woerterbuch
//  (supabase/functions : admin-accounts, assistent-ki, backfill, kartenlink,
//  konfig, notify, push-dispatch). Les deux magasins sont des lignes app_state
//  (« state:smart-bilanz », « state:woerterbuch ») écrites par REST ; le
//  serveur juge le compte du JWT (profiles.drole → rolle_aus_drole →
//  role_permissions), jamais un rôle envoyé par le client. Ce banc PROUVE que
//  le rôle « master » envoyé au dépôt client par un compte non habilité ne
//  traverse pas la base : un Mitarbeiter et un profil Dispo restreint
//  (Kraftstoff) qui écrivent la clé sont refusés, les profils légitimes
//  écrivent comme avant. Droits de PRODUCTION. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, setzen, wert, als, rest, KONTEN } from "../kv-droits/_basis.js";

KONTEN.meister = { sub: "00000000-0000-4000-8000-00000611cd20", drole: "master" };
KONTEN.teamleiter = { sub: "00000000-0000-4000-8000-00000611cd21", drole: "teamleiter" };

let db;
const ALT = {
  "state:smart-bilanz": { v: 1, wochen: [{ woche: "2026-W44", montag: "2026-10-26", kw: 44, zeit: "2026-10-26T08:00:00Z", wer: "Erika Beispiel",
    file: [{ id: "e1", regel: "r1", text: "Entscheidung offen", schwere: "hoch", anzahl: 2 }] }] },
  "state:woerterbuch": [{ id: "w1", wort: "Lu", bedeutung: { name: "Ludwigshafen" }, von: "Erika Beispiel", stand: "vorgeschlagen" }],
};
const FALSCH_BILANZ = { v: 1, wochen: [] };
const FALSCH_WB = [{ id: "w1", wort: "Lu", bedeutung: { name: "Ludwigshafen" }, von: "Erika Beispiel", stand: "angenommen", wer: "master" }];

beforeAll(async () => { db = await weltAufbauen(); }, 900000);
afterAll(async () => db && db.close());
const zurueck = () => setzen(db, ALT);
const sichtbar = async (name, key) => als(db, name, async () =>
  (await db.query("select count(*)::int as n from public.app_state where key = $1", [key])).rows[0].n);

describe("ZERO-SMART-ROLLE : le serveur garde la Bilanz et le Wörterbuch par le compte, pas par le paramètre", () => {
  it("BILANZ : un Mitarbeiter (« rolle: master » côté client) ne réécrit pas l'instantané", async () => {
    await zurueck();
    const c = await als(db, "anna", () => rest(db, "state:smart-bilanz", FALSCH_BILANZ));
    expect((await wert(db, "state:smart-bilanz")).wochen.length, `anna → ${c}`).toBe(1);
  });
  it("BILANZ : un profil Dispo restreint (Kraftstoff) ne réécrit pas l'instantané", async () => {
    await zurueck();
    const c = await als(db, "kraftstoff", () => rest(db, "state:smart-bilanz", FALSCH_BILANZ));
    expect((await wert(db, "state:smart-bilanz")).wochen.length, `kraftstoff → ${c}`).toBe(1);
  });
  it("BILANZ LÉGITIME : QM, Teamleiter, Geschäftsführung, Administrator posent l'instantané comme avant", async () => {
    for (const n of ["qm", "teamleiter", "chefin", "meister"]) {
      await zurueck();
      const neu = { v: 1, wochen: [...ALT["state:smart-bilanz"].wochen, { woche: "2026-W45", montag: "2026-11-02", kw: 45, zeit: "2026-11-02T08:00:00Z", wer: n, file: [] }] };
      const c = await als(db, n, () => rest(db, "state:smart-bilanz", neu));
      expect(c, n).toBe("ok");
      expect((await wert(db, "state:smart-bilanz")).wochen.length, n).toBe(2);
    }
  });
  it("BILANZ LECTURE : le Mitarbeiter ne lit pas l'instantané", async () => {
    await zurueck();
    expect(await sichtbar("anna", "state:smart-bilanz")).toBe(0);
  });
  it("BILANZ LECTURE (constat résiduel, documenté) : Kraftstoff LIT l'instantané (ansicht.bilanz) alors que l'écran le réserve à sonder.josan_bilanz", async () => {
    await zurueck();
    expect(await sichtbar("kraftstoff", "state:smart-bilanz")).toBe(1);
    expect(await sichtbar("qm", "state:smart-bilanz")).toBe(1);
  });
  it("WÖRTERBUCH : un Mitarbeiter (« rolle: master » côté client) n'accepte pas un mot", async () => {
    await zurueck();
    const c = await als(db, "anna", () => rest(db, "state:woerterbuch", FALSCH_WB));
    expect((await wert(db, "state:woerterbuch"))[0].stand, `anna → ${c}`).toBe("vorgeschlagen");
  });
  it("WÖRTERBUCH : la Geschäftsführung et Kraftstoff (non-Administrator) n'acceptent pas un mot", async () => {
    for (const n of ["kraftstoff", "chefin", "qm"]) {
      await zurueck();
      const c = await als(db, n, () => rest(db, "state:woerterbuch", FALSCH_WB));
      expect((await wert(db, "state:woerterbuch"))[0].stand, `${n} → ${c}`).toBe("vorgeschlagen");
    }
  });
  it("WÖRTERBUCH LÉGITIME : l'Administrator (drole master, lu dans profiles) accepte comme avant", async () => {
    await zurueck();
    const c = await als(db, "meister", () => rest(db, "state:woerterbuch", FALSCH_WB));
    expect(c).toBe("ok");
    expect((await wert(db, "state:woerterbuch"))[0].stand).toBe("angenommen");
  });
});
