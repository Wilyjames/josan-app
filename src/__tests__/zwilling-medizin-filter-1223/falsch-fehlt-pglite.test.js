// ============================================================
//  20261223675000 · FALSCHE FAKTEN « Nachweis fehlt » ZU MEDIZINISCHEN TYPEN (PGlite, ganzer Baum). ERFUNDENE DATEN.
//   ① nur die falschen gehen zu : medizinischer Typ, gültiges und geprüftes Dokument, kein Melder mit dem Recht ; ② keine Zeile verschwindet, keine Glocke, sonst ist jede Zeile gleich ;
//   ③ zweimal spielbar ; ④ das nächste echte « fehlt » geht wieder auf ; ⑤ die Umkehr öffnet genau diese, mit ihren Meldern, und nimmt die Tabelle mit.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { pflichtId, PFLICHT_ART } from "../../lib/pflichten/registre.js";
import { entscheidungId } from "../../lib/entscheidungen.js";

const N = "20261223675000_zwilling_faelschlich_fehlt_medizin_1223", J = JSON.stringify, KEY = "state:verwaltung";
const NEU = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), ZURUECK = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const konto = (d) => KONTEN.find((k) => k.drole === d).id;
const tagPlus = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
/** Die Kennung, die die App selbst baut. */
const kennung = (ma, typ, regel = "pflicht_vor_einsatz") => "kompass:" + entscheidungId(regel, pflichtId(PFLICHT_ART.DOKUMENT, { art: "person", id: ma }, typ)).toLowerCase();
let db, vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const alle = () => q("select * from public.zwilling_fakten order by id");
const offen = async () => (await q("select id from public.zwilling_fakten where offen and herkunft in ('pflicht_vor_einsatz', 'nachweis_laeuft_ab') order by id")).map((r) => r.id);
const TL = "teamleiter", EL = "einsatzleiter", VW = "verwaltung";
const LA = "nachweis_laeuft_ab";   // ohne Sperre meldet die App unter dieser Regel, mit dem Stand (gemessen von ABNAHME-3)
//          Person   Typ        Melder    Tag            schließt ?  Regel  Stand
const FAELLE = [
  ["P-Gut", "t-arzt", [TL], tagPlus(5), true], ["p-gut", "t-ohne", [TL, EL], null, true], ["p-frei", "t-arzt", [EL], tagPlus(5), true],
  ["P-Gut", "t-arzt", [TL], tagPlus(5), true, LA, "fehlt"], ["p-frei", "t-arzt", [TL, EL], tagPlus(5), true, LA, "fehlt"],
  ["p-gut", "t-ohne", [TL], tagPlus(0), false, LA, null], ["p-bald", "t-ohne", [TL], tagPlus(5), false, LA, "unbekannt"],   // « läuft ab » und « unbekannt » sind keine Lüge
  ["p-gut2", "t-arzt", [VW], tagPlus(5), false, LA, "fehlt"], ["p-ohne", "t-arzt", [TL], tagPlus(5), false, LA, "fehlt"], ["p-alt", "t-arzt", [TL], tagPlus(5), false, LA, "fehlt"], ["p-bald", "t-arzt", [TL], tagPlus(20), false, LA, "fehlt"],
  ["p-neu", "t-arzt", [TL], tagPlus(5), false, LA, "fehlt"], ["p-schlecht", "t-arzt", [TL], tagPlus(5), false, LA, "fehlt"], ["p-weg", "t-arzt", [TL], tagPlus(5), false, LA, "fehlt"], ["p-gut", "t-fs", [TL], tagPlus(5), false, LA, "fehlt"],
  ["p-gut2", "t-arzt", [TL, VW], tagPlus(5), false],      // die Verwaltung darf das Dokument lesen und meldet es auch
  ["p-ohne", "t-arzt", [TL], tagPlus(5), false],          // kein Dokument : fehlt wirklich
  ["p-alt", "t-arzt", [TL], tagPlus(5), false],           // abgelaufen
  ["p-bald", "t-arzt", [TL], tagPlus(20), false],         // gilt heute, aber nicht mehr am Tag der Schicht
  ["p-neu", "t-arzt", [TL], tagPlus(5), false],           // noch nicht geprüft
  ["p-schlecht", "t-arzt", [TL], tagPlus(5), false],      // als ungültig markiert
  ["p-weg", "t-arzt", [TL], tagPlus(5), false],           // im Papierkorb
  ["p-gut", "t-fs", [TL], tagPlus(5), false],             // Führerschein : kein medizinischer Typ, der Melder liest ihn
];
const gut = { status: "geprueft" }, dok = (ma, typId, ablaufAm, x = {}) => ({ id: `d-${ma}-${typId}`, mitarbeiterId: ma, typId, ablaufAm, pruefung: gut, createdAt: "2026-10-01", ...x });
const VERWALTUNG = { dokumentTypen: [{ id: "t-arzt", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true }, { id: "t-ohne", name: "Tragetest", pflicht: true }, { id: "t-fs", name: "Führerschein", kategorie: "schein", pflicht: true }],
  maDokumente: [dok("P-Gut", "t-arzt", tagPlus(90)), dok("p-gut", "t-ohne", tagPlus(0)), dok("p-frei", "t-arzt", ""), dok("p-gut2", "t-arzt", tagPlus(90)), dok("p-bald", "t-ohne", tagPlus(90)), dok("p-alt", "t-arzt", tagPlus(-1)), dok("p-bald", "t-arzt", tagPlus(10)),
    dok("p-neu", "t-arzt", tagPlus(90), { pruefung: null }), dok("p-schlecht", "t-arzt", tagPlus(90), { pruefung: { status: "ungueltig" } }), dok("p-weg", "t-arzt", tagPlus(90), { deletedAt: "2026-12-01" }), dok("p-gut", "t-fs", tagPlus(90))] };
const ZU = FAELLE.filter((f) => f[4]).map((f) => kennung(f[0], f[1], f[5])).sort();

beforeAll(async () => {
  db = (await weltBauen({ lesetuer: LESETUER_STAGING })).db;
  await db.exec(ZURUECK);   // der Baum hat sie schon gespielt : zurück auf davor
  await db.exec("set session_replication_role = replica");
  await q("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now()) on conflict (key) do update set value = excluded.value", [KEY, J(VERWALTUNG)]);
  for (const [ma, typ, melder, tag, , regel = "pflicht_vor_einsatz", stand] of FAELLE) await q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, schwere, inhaber, melder)
    values ($1, 'kompass', $4, $4, 'Nachweis fehlt vor einer geplanten Schicht', $2, 'rot', '{verwaltung}', $3)`, [kennung(ma, typ, regel), J({ person: "Kim Muster", objekte: ["medizinisch"], ...(tag ? { tag } : {}), ...(stand ? { stand } : {}) }), melder.map(konto), regel]);
  await db.exec("set session_replication_role = origin"); vorher = await alle();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Falsche Fakten « Nachweis fehlt » zu medizinischen Typen", () => {
  it("①②③ genau die falschen gehen zu ; nichts verschwindet, keine Glocke ; zweimal spielbar", async () => {
    const glocken = async () => (await q("select count(*)::int n from public.notifications"))[0].n, g = await glocken();
    expect((await offen()).length).toBe(FAELLE.length); await db.exec(NEU); await db.exec(NEU);
    const nach = await alle(); expect(nach.length).toBe(vorher.length); expect(await glocken()).toBe(g);
    expect(nach.filter((z) => vorher.find((v) => v.id === z.id).offen && !z.offen).map((z) => z.id)).toEqual(ZU);
    const kern = ({ offen: _o, geschlossen_am: _g, melder: _m, ende: _e, ...r }) => r;
    expect(nach.map(kern)).toEqual(vorher.map(kern)); expect(nach.filter((z) => !ZU.includes(z.id))).toEqual(vorher.filter((z) => !ZU.includes(z.id)));
    expect((await q("select fakt_id from public.zwilling_fakt_bereinigt_675 order by 1")).map((r) => r.fakt_id)).toEqual(ZU);
    for (const d of ["chefin", "teamleiter"]) { await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: konto(d), role: "authenticated" })]); await db.exec("set local role authenticated");
      await expect(q("select * from public.zwilling_fakt_bereinigt_675"), d).rejects.toMatchObject({ code: "42501" }); await db.exec("rollback"); }
  });
  it("④⑤ ein neues « fehlt » geht wieder auf und bleibt seinem Melder ; die Umkehr öffnet nur die anderen", async () => {
    await q("update public.zwilling_fakten set offen = true, geschlossen_am = null, ende = null, melder = $2 where id = $1", [ZU[0], [konto(VW)]]);
    await db.exec(ZURUECK); await db.exec(ZURUECK); const nach = await alle();
    expect(nach.find((z) => z.id === ZU[0]).melder).toEqual([konto(VW)]);
    const ohne = (l) => l.filter((z) => z.id !== ZU[0]).map(({ katalog_id: _k, ...z }) => z);   // 20261224014800 : wieder offen = die Katalogzeile wird gefunden
    expect(ohne(nach)).toEqual(ohne(vorher));
    expect((await q("select to_regclass('public.zwilling_fakt_bereinigt_675') t"))[0].t).toBeNull();
  });
});
