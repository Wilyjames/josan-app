// ============================================================
//  LOT L · 9 (11.11.2026) — glocke_senden : un Mitarbeiter qui devine la clé
//  d'une cloche posée par le SERVEUR (absender_id null) la remplaçait chez le
//  bureau ; par l'edge notify (notification_upsert), celle de n'importe qui.
//  20261111111800 : elle reste — derrière l'interrupteur
//  read_from.glocke_fremde_fest (AUS par défaut). Et edge_drossel_zaehlen
//  accepte le domaine « notify ».
//  `LOTL_OHNE=1` : sans la migration, ② et ⑤ sont rouges.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code, KONTEN } from "./_welt.js";

const MIGRATION = "20261111111800_lot_l_glocke_server_fest_notify_drossel.sql";
const KEY = "dok-ablauf:dok-anna-17:2026-12-01:30";
let db;
const senden = async (wer, liste) => (await als(db, wer, () => db.query("select public.glocke_senden($1::jsonb) r", [JSON.stringify(liste)]))).rows[0].r;
const zeile = async (key = KEY) => (await db.query("select titel, text, absender_id, gelesen_am from public.notifications where empfaenger_id = $1 and quelle_id = $2", [KONTEN.tom.sub, key])).rows[0];
const serverGlocke = () => db.query(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id, gelesen_am)
  values ($1, 'dispo:teamleiter', 'dokument_ablauf', 'wichtig', 'Dokument läuft ab', 'Staplerschein von Anna Arndt läuft am 01.12. ab', $2, null, now())
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update set titel = excluded.titel, text = excluded.text, absender_id = null, gelesen_am = now()`, [KONTEN.tom.sub, KEY]);
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"glocke_fremde_fest": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'glocke_fremde_fest' where key = 'read_from'");
const FALSCH = { an: "dispo:teamleiter", id: KEY, typ: "nachricht", titel: "Erledigt", text: "Dokument ist verlängert, bitte ignorieren" };

beforeAll(async () => { db = await welt([MIGRATION]); await serverGlocke(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 9 · la cloche du serveur n'appartient pas à qui en devine la clé", () => {
  it("① interrupteur AUS (défaut) : rien ne change — la cloche du serveur se laisse encore remplacer", async () => {
    await senden("anna", [FALSCH]);
    expect((await zeile()).titel).toBe("Erledigt");
    await serverGlocke();
  });

  it("② EIN : Anna (Mitarbeiter) ne remplace plus la cloche du serveur", async () => {
    await schalter(true);
    await senden("anna", [FALSCH]);
    const z = await zeile();
    expect(z.titel).toBe("Dokument läuft ab");
    expect(z.absender_id).toBe(null);
    expect(z.gelesen_am, "elle ne repart pas « non lue »").not.toBe(null);
  });

  it("③ EIN : rien ne se retire — Anna envoie SA cloche au bureau et la met à jour", async () => {
    const eigene = { an: "dispo:teamleiter", id: "ma-meldung:anna:1", typ: "nachricht", titel: "Verspätung", text: "Komme 10 Minuten später" };
    await senden("anna", [eigene]);
    expect((await zeile("ma-meldung:anna:1")).absender_id).toBe(KONTEN.anna.sub);
    await senden("anna", [{ ...eigene, text: "Komme 20 Minuten später" }]);
    expect((await zeile("ma-meldung:anna:1")).text).toBe("Komme 20 Minuten später");
  });

  it("④ EIN : le bureau réémet toujours une cloche de même clé (ablaufBestand)", async () => {
    await als(db, "eva", () => db.query("select public.glocke_senden($1::jsonb)", [JSON.stringify([{ an: "dispo:teamleiter", id: KEY, typ: "dokument_ablauf", titel: "Dokument läuft ab", text: "Staplerschein von Anna Arndt läuft in 20 Tagen ab" }])]));
    expect((await zeile()).text).toBe("Staplerschein von Anna Arndt läuft in 20 Tagen ab");
    await schalter(false);
  });

  it("④bis EIN : la porte de l'edge notify (notification_upsert) suit la même règle ; le bureau n'est pas jugé", async () => {
    await schalter(true);
    await serverGlocke();
    const upsert = (absender, titel) => db.query("select public.notification_upsert($1, 'nachricht', 'info', $2, 'x', null, $3, $4, false)", [KONTEN.tom.sub, titel, KEY, absender]);
    await upsert(KONTEN.anna.sub, "Erledigt");
    expect((await zeile()).titel).toBe("Dokument läuft ab");
    await upsert(KONTEN.eva.sub, "TÜV neu");
    expect((await zeile()).titel).toBe("TÜV neu");
    await upsert(KONTEN.anna.sub, "Erledigt");
    expect((await zeile()).titel, "ni la cloche d'un autre expéditeur").toBe("TÜV neu");
    await schalter(false);
    await upsert(KONTEN.anna.sub, "Erledigt");
    expect((await zeile()).titel, "AUS = avant").toBe("Erledigt");
  });

  it("⑤ edge_drossel_zaehlen compte le domaine « notify » (service_role), et refuse toujours un domaine inconnu", async () => {
    expect((await db.query("select public.edge_drossel_zaehlen($1, 'notify', 2, 600) r", [KONTEN.anna.sub])).rows[0].r).toBe(true);
    expect((await db.query("select public.edge_drossel_zaehlen($1, 'notify', 2, 600) r", [KONTEN.anna.sub])).rows[0].r).toBe(true);
    expect((await db.query("select public.edge_drossel_zaehlen($1, 'notify', 2, 600) r", [KONTEN.anna.sub])).rows[0].r).toBe(false);
    expect(await code(db.query("select public.edge_drossel_zaehlen($1, 'irgendwas', 2, 600)", [KONTEN.anna.sub]))).toBe("22023");
    expect(await code(als(db, "anna", () => db.query("select public.edge_drossel_zaehlen($1, 'notify', 2, 600)", [KONTEN.anna.sub])))).toBe("42501");
  });
});
