// rev-chat-1111 · D3 — migration 20261111208000 (NON posée) : après la duplication d'un Kasten,
// réactions, Umfragen, Termine et Sprachnachrichten suivent leur fil (von → nach). Monde inventé.
//  ① interrupteur AUS (défaut) : rien ne bouge, la réponse le dit
//  ② EIN : les quatre tables suivent, l'ordre décroissant ne fait pas de collision ; demo: gardé
//  ③ une réaction déjà présente sous la cible reste en place — aucune ligne supprimée
//  ④ droits : MA (sans plan.write) et anon refusés ; paire invalide → 22023
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";

let db;
const K = (id, pre = "") => `${pre}chat:konv:${id}`;
const zaehlen = async () => (await db.query(`select 'r' t, schluessel from public.team_reaktionen union all select 'u', schluessel from public.ma_chat_umfragen
  union all select 't', schluessel from public.ma_chat_termine union all select 's', schluessel from public.ma_chat_sprachnachrichten order by 1, 2`)).rows.map((r) => r.t + ":" + r.schluessel);
const rufen = (name, paare) => als(db, name, async () => { try { return (await db.query("select public.chat_faeden_nebendaten_verschieben($1::jsonb) as r", [JSON.stringify(paare)])).rows[0].r; } catch (e) { return e.code || String(e.message); } });

beforeAll(async () => {
  db = await weltAufbauen();
  const anna = KONTEN.anna.sub, ben = KONTEN.ben.sub;
  for (const [s, pre] of [["b_w45_b1", ""], ["b_w45_b2", ""], ["b_w45_b1", "demo:"]]) {
    await db.query("insert into public.team_reaktionen (schluessel, nachricht_id, profil, emoji) values ($1, 'n1', $2, '👍')", [K(s, pre), anna]);
  }
  await db.query("insert into public.team_reaktionen (schluessel, nachricht_id, profil, emoji) values ($1, 'n1', $2, '❤️')", [K("b_w45_b3"), anna]);   // ③ déjà sous la cible de b2
  await db.query("insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, von) values ('umfr01', $1, 'Pizza?', '{ja,nein}', $2)", [K("b_w45_b1"), ben]);
  await db.query("insert into public.ma_chat_termine (id, schluessel, titel, beginn, von) values ('term01', $1, 'Treffen', now(), $2)", [K("b_w45_b2"), ben]);
  await db.query("insert into public.ma_chat_sprachnachrichten (id, schluessel, von, mime, dauer_ms, groesse, daten, archiviert_am) values ('spr001', $1, $2, 'audio/webm', 1000, 10, null, now())", [K("b_w45_b1"), ben]);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

const PAARE = [{ von: "b_w45_b2", nach: "b_w45_b3" }, { von: "b_w45_b1", nach: "b_w45_b2" }];   // décroissant, comme le client

describe("D3 · les données d'à côté suivent le fil", () => {
  it("④ MA et anon refusés ; paire invalide refusée", async () => {
    expect(await rufen("anna", PAARE)).toBe("42501");
    expect(await rufen(null, PAARE)).toBe("42501");
    expect(await rufen("eva", [{ von: "x y", nach: "b_1" }])).toBe("22023");
  });
  it("① interrupteur AUS : rien ne bouge", async () => {
    const vorher = await zaehlen();
    expect(await rufen("eva", PAARE)).toEqual({ aus: true, verschoben: 0 });
    expect(await zaehlen()).toEqual(vorher);
  });
  it("② ③ EIN : chaque donnée suit son fil, rien n'est supprimé", async () => {
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"chat_nebendaten": "ein"}')
      on conflict (key) do update set value = public.app_config.value || '{"chat_nebendaten": "ein"}'::jsonb`);
    const vorher = (await zaehlen()).length;
    const r = await rufen("eva", PAARE);
    expect(r.aus).toBe(false);
    const nach = await zaehlen();
    expect(nach.length).toBe(vorher);
    expect(nach).toEqual([
      "r:chat:konv:b_w45_b1", "r:chat:konv:b_w45_b2", "r:chat:konv:b_w45_b3", "r:demo:chat:konv:b_w45_b2",
      "s:chat:konv:b_w45_b2", "t:chat:konv:b_w45_b3", "u:chat:konv:b_w45_b2",
    ]);
    // ③ : (anna, n1) existait déjà sous b3 : celle de b2 reste sous b2, et celle de b1, qui la heurterait, reste sous b1.
    // Aucune ligne perdue, aucune réaction d'autrui écrasée ; la ❤️ de b3 est intacte.
    const b3 = (await db.query("select emoji from public.team_reaktionen where schluessel = $1", [K("b_w45_b3")])).rows.map((x) => x.emoji);
    expect(b3).toEqual(["❤️"]);
    expect(r.verschoben).toBe(4);   // demo-b1 → b2, Umfrage, Termin, Sprachnachricht
  });
});
