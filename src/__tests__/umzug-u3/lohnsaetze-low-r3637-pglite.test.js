// ============================================================
//  r363.7.1 (K1-BAU-U3L, 31.10.2026) — Deploy-Review U3, Abschnitt LOW
//  (#43 6543585902, bestätigt R26 #43 6543799098), bestellt 31.10. 21:55Z :
//   (1) ohne ZEILE_STAND kam ZEILE_BLOB vor `heute()` : die vorgemerkten Sätze
//       gingen weder mit der Zeile noch über lohnsatz_schreiben — nur der Blob,
//       die Tabelle zog über den Spiegel nach (ohne Rechteprüfung der Sätze) ;
//   (2) `geaendert_von` fehlte auf dem Spiegel-Weg kvs_lohnsaetze ;
//   (3) Sperrfolge : lohnsaetze_zeile_setzen sperrte die Satz-Zeilen VOR
//       app_state, ein Blob-Schreiber umgekehrt (trg_95) → 40P01 möglich ;
//       und im Rücksprung-Fenster sperrte ① schon, bevor ② « aus » sagte.
//  FIX : storage.js (Tür ohne Basis → `ohneBasis`), umzugU3Zeilen.js,
//  Migrationen 20261031560100 und 20261031560110.
//  Nachweis (3) in PGlite : eine Sonde auf den Satz-Tabellen zählt (Sequenz,
//  nicht transaktional, übersteht jedes Zurücknehmen), ob die Transaktion die
//  KV-Zeile state:lohnsaetze schon hält, wenn sie eine Satz-Zeile schreibt.
//  Eine Sperrfolge für alle Schreiber = kein Zyklus = kein 40P01.
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { H, KONTO, q, alsKonto, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, messNeu } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const LK = "state:lohnsaetze";
const EIN = { lohn: "tables", "schreib_zeile.lohnsaetze": "ein" };
const AUS = { lohn: "tables" };
const W0 = () => ({ loehne: { m1: { std: 14, VA: 2 }, m2: { std: 15 } }, funktionsZusaetze: { VA: 1 }, zuschlaege: {}, vma: {} });
const laden = () => import("../../lib/lohnsaetze.js");
const von = async (sk) => ((await q("select geaendert_von::text v from public.lohn_stundensaetze where source_key = $1", [sk]))[0] || {}).v ?? null;
const zvon = async (f) => ((await q("select geaendert_von::text v from public.lohn_funktionszusaetze where source_key = $1", [`state:lohnsaetze|funktionsZusaetze|${f}`]))[0] || {}).v ?? null;
const satz = async (sk) => { const z = (await q("select satz from public.lohn_stundensaetze where source_key = $1", [sk]))[0]; return z ? Number(z.satz) : null; };
const M1 = "state:lohnsaetze|loehne|m1|grundlohn", M2 = "state:lohnsaetze|loehne|m2|grundlohn";
const sonde = async () => (await q("select (select case when is_called then last_value else 0 end from public.u3l_sonde_gesamt) g, (select case when is_called then last_value else 0 end from public.u3l_sonde_ohne_kv) o"))[0];

async function frisch(karte, wert = W0()) {
  H.mess = messNeu(); H.antworten.length = 0; H.vorRpc = null; H.teil = null; H.familie = (k) => String(k) === LK;
  await q("delete from public.lohn_stundensaetze");
  await q("delete from public.lohn_funktionszusaetze");
  await q("delete from public.app_state where key = $1", [LK]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [LK, JSON.stringify(wert)]);   // der Spiegel legt die Sätze an (ohne Sitzung : kein Autor)
  try { await q("delete from public.kv_zeilen where schluessel = $1", [LK]); } catch { /* */ }
  await serverKarte(karte);
  await q("select setval('public.u3l_sonde_gesamt', 1, false), setval('public.u3l_sonde_ohne_kv', 1, false)");
}

beforeAll(async () => {
  await aufbauen({ spiegel: { lohnsaetze: "an" } });
  // DIE SONDE (nur in der Bank) : vor jeder Schreibung einer Satz-Zeile — hält DIESE Transaktion die KV-Zeile schon ?
  // (gesperrt : xmax ist eine laufende eigene Transaktion ; geschrieben : xmin ist es)
  await H.db.exec(`create sequence public.u3l_sonde_gesamt; create sequence public.u3l_sonde_ohne_kv;
    create function public.u3l_sonde() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
    declare v boolean;
    begin
      perform nextval('public.u3l_sonde_gesamt');
      select pg_xact_status(a.xmin::text::xid8) = 'in progress'
             or (a.xmax::text <> '0' and pg_xact_status(a.xmax::text::xid8) = 'in progress')
        into v from public.app_state a where a.key = 'state:lohnsaetze';
      if not coalesce(v, false) then perform nextval('public.u3l_sonde_ohne_kv'); end if;
      return coalesce(new, old);
    end $$;
    create trigger zz_u3l_sonde before insert or update or delete on public.lohn_stundensaetze for each row execute function public.u3l_sonde();
    create trigger zz_u3l_sonde before insert or update or delete on public.lohn_funktionszusaetze for each row execute function public.u3l_sonde();`);
});
afterAll(abbauen);

describe("r363.7.1 · Deploy LOW (1)–(3) · lohnsaetze", () => {
  it("(1) EIN, ohne gelesene Basis : keine Zeilen-Schreibung, die Sätze gehen VOR dem Blob über lohnsatz_schreiben", async () => {
    await frisch(EIN);
    const A = await geraet(0, EIN, { laden, lesen: [] });   // dieser Browser hat state:lohnsaetze NICHT gelesen → kein ZEILE_STAND
    const alt = W0(), neu = { ...alt, loehne: { ...alt.loehne, m1: { ...alt.loehne.m1, std: 16 } } };
    const reihe = [];
    const S0 = H.mess;
    const r = await imGeraet(A, async () => {
      const schritt = A.M._lohnZuerstOderMitZeileFuerBank;
      await schritt(alt, neu);
      reihe.push(["vorgemerkt", S0.saetze || 0]);
      await A.S.sSet(LK, neu);
      return "ok";
    });
    expect(r).toBe("ok");
    expect(H.mess.rpc, "keine Tür ohne Basis (KERN v2h)").toBe(0);
    expect(H.mess.saetze || 0, "die Sätze über lohnsatz_schreiben (Rechte, CAS, geaendert_von), wie heute").toBe(1);
    expect(H.mess.setFamilie, "danach der Blob, wie heute").toBe(1);
    expect(reihe[0][1], "beim Vormerken ist noch nichts geschrieben").toBe(0);
    expect(await satz(M1)).toBe(16);
    expect((await serverWert(LK)).loehne.m1.std).toBe(16);
    expect(await von(M1), "Autor aus lohnsatz_schreiben").toBe(KONTO.A);
  });

  it("(1b) EIN, ohne gelesene Basis : die Vormerkung bleibt nicht liegen — die nächste Geste mit Basis geht durch die Tür mit IHREN Sätzen", async () => {
    await frisch(EIN);
    const A = await geraet(0, EIN, { laden, lesen: [] });
    const alt = W0(), neu = { ...alt, loehne: { ...alt.loehne, m1: { ...alt.loehne.m1, std: 16 } } };
    await imGeraet(A, async () => { await A.M._lohnZuerstOderMitZeileFuerBank(alt, neu); await A.S.sSet(LK, neu); });
    const gelesen = await imGeraet(A, () => A.S.sGet(LK, null));
    const neu2 = { ...gelesen, loehne: { ...gelesen.loehne, m2: { std: 19 } } };
    await imGeraet(A, async () => { await A.M._lohnZuerstOderMitZeileFuerBank(gelesen, neu2); await A.S.sSet(LK, neu2); });
    expect(H.mess.mitSaetzen || 0, "jetzt mit Basis : Sätze und Zeile in einer Transaktion").toBe(1);
    expect(await satz(M2)).toBe(19);
    expect(await satz(M1)).toBe(16);
  });

  it("(2) Spiegel-Weg kvs_lohnsaetze : geaendert_von = wer den KV schreibt ; ohne Sitzung bleibt der bisherige Autor", async () => {
    await frisch(AUS);
    const neu = { ...W0(), loehne: { ...W0().loehne, m2: { std: 21 } }, funktionsZusaetze: { VA: 1.5 } };
    await alsKonto(KONTO.B, "update public.app_state set value = $2, version = version + 1 where key = $1", [LK, JSON.stringify(neu)]);
    expect(await satz(M2)).toBe(21);
    expect(await von(M2), "Satz über den Spiegel").toBe(KONTO.B);
    expect(await zvon("VA"), "Funktionszusatz über den Spiegel").toBe(KONTO.B);
    expect(await von(M1), "unveränderter Satz : kein Autor erfunden").toBe(null);
    const neu3 = { ...neu, loehne: { ...neu.loehne, m2: { std: 22 } } };
    await q("update public.app_state set value = $2, version = version + 1 where key = $1", [LK, JSON.stringify(neu3)]);   // ohne Sitzung (service_role, Backfill)
    expect(await satz(M2)).toBe(22);
    expect(await von(M2), "ohne Sitzung : der bisherige Autor bleibt (nichts gelöscht)").toBe(KONTO.B);
    const fehler = await q("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'lohnsaetze' and meldung like 'saetze%'");
    expect(fehler[0].n, "kein Spiegel-Fehler").toBe(0);
  });

  it("(3) EIN : lohnsaetze_zeile_setzen hält die KV-Zeile, BEVOR es eine Satz-Zeile anfasst (wie der Blob-Schreiber)", async () => {
    await frisch(EIN);
    const A = await geraet(0, EIN, { laden, lesen: [[LK, null]] });
    await imGeraet(A, async () => {
      const w = await A.S.sGet(LK, null);
      const neu = { ...w, loehne: { ...w.loehne, m1: { ...w.loehne.m1, std: 17, VA: 3 } } };
      await A.M._lohnZuerstOderMitZeileFuerBank(w, neu); await A.S.sSet(LK, neu);
    });
    expect(H.mess.mitSaetzen || 0).toBe(1);
    expect(H.antworten.at(-1)).toMatchObject({ ok: true });
    const s = await sonde();
    expect(Number(s.g), "Satz-Zeilen wurden geschrieben").toBeGreaterThan(0);
    expect(Number(s.o), "keine Satz-Zeile ohne gehaltene KV-Zeile (Sperrfolge app_state → Sätze)").toBe(0);
    expect(await satz(M1)).toBe(17);
  });

  it("(3b) der Blob-Schreiber (trg_95) : dieselbe Folge — erst app_state, dann die Sätze", async () => {
    await frisch(AUS);
    await alsKonto(KONTO.A, "update public.app_state set value = $2, version = version + 1 where key = $1",
      [LK, JSON.stringify({ ...W0(), loehne: { ...W0().loehne, m1: { std: 18, VA: 2 } } })]);
    const s = await sonde();
    expect(Number(s.g)).toBeGreaterThan(0);
    expect(Number(s.o)).toBe(0);
  });

  it("(3c) Rücksprung-Fenster (Server AUS, Client noch EIN) : « aus » VOR jeder Sperre, keine Satz-Zeile angefasst", async () => {
    await frisch(AUS);
    const r = (await alsKonto(KONTO.A, "select public.lohnsaetze_zeile_setzen($1::jsonb, $2::jsonb, null) r",
      [JSON.stringify([{ ref: "m1", art: "grundlohn", satz: 30, alt: 14 }]), JSON.stringify([{ teil: "loehne", id: "m1", wert: { std: 30, VA: 2 } }])]))[0].r;
    expect(r).toMatchObject({ ok: false, grund: "aus" });
    const s = await sonde();
    expect(Number(s.g), "lohnsatz_schreiben lief nicht (auch nicht zurückgenommen)").toBe(0);
    expect(await satz(M1)).toBe(14);
  });
});
