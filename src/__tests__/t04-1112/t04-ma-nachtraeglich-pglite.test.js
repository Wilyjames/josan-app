// ============================================================
//  T04 (12.11.2026, M1.ba-12) — banc SERVEUR, PGlite avec TOUTES les migrations, sous RLS (règle MA trg_15).
//  Migration T04 : state:fuelreq.anfragen sous la forme « schalter », interrupteur
//  read_from["kraftstoff:ma_nachtraeglich"] (fiche docs/schalter/kraftstoff-ma-nachtraeglich.md).
//  ① sans la migration (ou AUS) : corriger, retirer, déclarer « Beleg verloren » → 42501 (aujourd'hui) ;
//  ② EIN : sa demande non traitée se corrige et se retire ; une demande TRAITÉE (angenommen, refusée par le
//    bureau, rouverte) ne se retire pas ni ne se corrige — même écran contourné ; rien d'autre ne bouge ;
//  ③ « Beleg verloren » : le MA déclare ; le Belegverlust (règle bureau) lui reste fermé ; le bureau écrit comme avant ;
//  ④ rejouable, ROLLBACK.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const MIG = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).find((f) => /_t04_ma_nachtraeglich\.sql$/.test(f));
// HOTFIX TANK (M4.hotfix-tank, 13.11) : 432670 enveloppe state:fuelreq.anfragen dans un 2e « schalter » (AUS = cette règle mot pour mot) ;
// ce banc juge la forme posée par T04 seule : 432670 sort de ses deux mondes (son propre banc : hotfix-tank-1113).
const HOTFIX_TANK = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /_hotfix_tank_anfrage_korrektur\.sql$/.test(f));
const KEY = "state:fuelreq";
const SCHALTER = "kraftstoff:ma_nachtraeglich";
const A = (id, x = {}) => ({ id, maId: "anna-a", name: "Anna Arndt", status: "eingereicht", betragVorschlag: 20, grund: "", createdAt: "2026-11-10T07:00:00Z", besonderheit: true, schichtId: null, ...x });
const START = () => ({
  anfragen: [
    A("t04-offen"),
    A("t04-angenommen", { status: "angenommen", betragFreigegeben: 20, bearbeiter: "Kraftstoff-Manager" }),
    A("t04-abgelehnt", { status: "abgelehnt", ablehnungsgrund: "Fahrgemeinschaft", bearbeiter: "Kraftstoff-Manager" }),
    A("t04-wieder", { status: "eingereicht", bearbeiter: "Kraftstoff-Manager", ablehnungsgrund: null }),
    A("t04-ausgezahlt", { status: "ausgezahlt", betragFreigegeben: 20, bearbeiter: "Kraftstoff-Manager" }),
    { id: "t04-fremd", maId: "bert-b", name: "Bert", status: "eingereicht", betragVorschlag: 9, createdAt: "2026-11-10T07:00:00Z" },
  ],
  transaktionen: [{ id: "tx-aus", anfrageId: "t04-ausgezahlt", maId: "anna-a", betrag: 20, gesendetAm: "2026-11-01T08:00:00Z" }],
  belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(START())]);
  return db;
}
const schalter = (db, w) => (w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)", [SCHALTER, w]));
const setzen = (db) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(START())]);
const voll = async (db) => JSON.parse((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
const anf = async (db, id) => (await voll(db)).anfragen.find((x) => x.id === id);
/** Le Mitarbeiter écrit par sa porte (comme l'app) : il lit sa part, la change, la renvoie. */
async function ma(db, umbauen) {
  return code(als(db, "ma", async () => {
    const t = (await db.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w;
    const w = JSON.parse(t.value);
    umbauen(w);
    const r = (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r", [KEY, JSON.stringify(w), t.version])).rows[0].r;
    if (r && r.unveraendert) { const e = new Error("unveraendert"); e.code = "unveraendert"; throw e; }
  }));
}
const an = (id, f) => (w) => { const a = w.anfragen.find((x) => x.id === id); if (!a) throw Object.assign(new Error("nicht lesbar " + id), { code: "nicht_lesbar" }); f(a, w); };
const korrigieren = (id) => an(id, (a) => { a.betragVorschlag = 12.5; a.grund = "kürzer"; });
const zurueckziehen = (id) => an(id, (a) => { a.status = "abgelehnt"; a.zurueckgezogen = { am: "2026-11-12T08:00:00Z", grund: "doch nicht" }; });
const verlorenMelden = (id) => an(id, (a) => { a.belegVerlustGemeldet = { am: "2026-11-12T08:00:00Z", grund: "im Regen" }; });

describe("T04 · serveur : corriger, retirer, « Beleg verloren » (règle MA de state:fuelreq)", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(MIG, "la migration T04 est dans supabase/migrations").toBeTruthy();
    ohne = await welt([MIG, ...HOTFIX_TANK]); mit = await welt([...HOTFIX_TANK]);
  }, 300000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① sans la migration, même interrupteur EIN : les trois gestes sont refusés (la faute d'aujourd'hui)", async () => {
    await schalter(ohne, "ein");
    for (const g of [korrigieren("t04-offen"), zurueckziehen("t04-offen"), verlorenMelden("t04-ausgezahlt")]) {
      await setzen(ohne);
      expect(await ma(ohne, g)).toBe("42501");
    }
    expect(await voll(ohne)).toEqual(START());
  }, 120000);

  it("① avec la migration, AUS (absent, « an », « aus ») : refusés comme aujourd'hui", async () => {
    for (const w of [null, "an", "aus"]) {
      await schalter(mit, w);
      for (const g of [korrigieren("t04-offen"), zurueckziehen("t04-offen"), verlorenMelden("t04-ausgezahlt")]) {
        await setzen(mit);
        expect(await ma(mit, g), String(w)).toBe("42501");
      }
    }
    // et le dépôt d'une demande neuve passe toujours (la Notfall-Tankung n'a besoin de rien d'autre)
    await setzen(mit);
    expect(await ma(mit, (w) => { w.anfragen.push(A("t04-notfall", { nachtraeglich: { betrag: 41.3, liter: 23.4, grund: "zu", dateiIds: ["d1"] } })); })).toBe("ok");
    expect((await anf(mit, "t04-notfall")).nachtraeglich.liter).toBe(23.4);
  }, 120000);

  describe("② EIN", () => {
    beforeAll(async () => { await schalter(mit, "ein"); });

    it("sa demande non traitée : corrigée, puis retirée (archivée : elle reste dans la liste)", async () => {
      await setzen(mit);
      expect(await ma(mit, korrigieren("t04-offen"))).toBe("ok");
      expect(await anf(mit, "t04-offen")).toMatchObject({ betragVorschlag: 12.5, grund: "kürzer", status: "eingereicht" });
      expect(await ma(mit, zurueckziehen("t04-offen"))).toBe("ok");
      expect(await anf(mit, "t04-offen")).toMatchObject({ status: "abgelehnt", zurueckgezogen: { grund: "doch nicht" } });
      // retirée : elle ne se corrige plus, et ne revient pas à « eingereicht »
      const retire = await anf(mit, "t04-offen");
      expect(await ma(mit, an("t04-offen", (a) => { a.betragVorschlag = 99; }))).toBe("42501");
      expect(await ma(mit, an("t04-offen", (a) => { a.status = "eingereicht"; delete a.zurueckgezogen; }))).toBe("42501");
      expect(await anf(mit, "t04-offen")).toEqual(retire);
    }, 120000);

    it("retrait d'une demande DÉJÀ TRAITÉE refusé côté serveur (angenommen, ausgezahlt, refusée, rouverte)", async () => {
      for (const id of ["t04-angenommen", "t04-ausgezahlt", "t04-abgelehnt", "t04-wieder"]) {
        await setzen(mit);
        const vorher = await voll(mit);
        expect(await ma(mit, zurueckziehen(id)), "retirer " + id).toBe("42501");
        expect(await ma(mit, korrigieren(id)), "corriger " + id).toBe("42501");
        expect(await voll(mit)).toEqual(vorher);
      }
    }, 120000);

    it("corriger ne touche que montant / remarque / bloc Notfall ; ni effacer, ni la demande d'un autre", async () => {
      for (const g of [
        an("t04-offen", (a) => { a.schichtId = "s-andere"; }),
        an("t04-offen", (a) => { a.betragFreigegeben = 20; }),
        an("t04-offen", (a) => { a.status = "angenommen"; }),
        an("t04-offen", (a) => { a.maId = "bert-b"; }),
        (w) => { w.anfragen = w.anfragen.filter((x) => x.id !== "t04-offen"); },
      ]) {
        await setzen(mit);
        expect(await ma(mit, g), g.toString()).toMatch(/^(42501|unveraendert)$/);
        expect(await voll(mit)).toEqual(START());
      }
      // la demande de Bert : Anna ne la lit pas, ne l'écrit pas
      await setzen(mit);
      expect(await ma(mit, zurueckziehen("t04-fremd"))).toMatch(/^(nicht_lesbar|42501)$/);
      expect(await voll(mit)).toEqual(START());
    }, 120000);
  });

  describe("③ « Beleg verloren » : le MA déclare, le bureau décide (règle bureau inchangée)", () => {
    beforeAll(async () => { await schalter(mit, "ein"); });

    it("la déclaration passe ; poser le Belegverlust lui-même reste refusé au MA", async () => {
      await setzen(mit);
      expect(await ma(mit, verlorenMelden("t04-ausgezahlt"))).toBe("ok");
      expect((await anf(mit, "t04-ausgezahlt")).belegVerlustGemeldet.grund).toBe("im Regen");
      expect(await ma(mit, an("t04-ausgezahlt", (a) => { a.belegVerlust = true; }))).toBe("42501");
      // la liste des Belegverluste : la porte du MA n'y écrit rien (refus, ou « unveraendert » : sa part n'en a pas)
      expect(await ma(mit, (w) => { w.belegverluste = [...(w.belegverluste || []), { id: "bv1", maId: "anna-a", monat: "2026-11", transaktionId: "tx-aus", grund: "x" }]; }))
        .toMatch(/^(42501|unveraendert)$/);
      expect((await voll(mit)).belegverluste).toEqual([]);
    }, 120000);

    it("le Tank-Manager écrit comme avant (l'enregistrement du Belegverlust)", async () => {
      const w = await voll(mit);
      w.belegverluste = [{ id: "bv1", maId: "anna-a", monat: "2026-11", transaktionId: "tx-aus", grund: "im Regen", akteur: "Kraftstoff-Manager" }];
      w.anfragen = w.anfragen.map((x) => (x.id === "t04-ausgezahlt" ? { ...x, belegVerlust: true } : x));
      expect(await code(als(mit, "kraftstoff", () => mit.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(w)])))).toBe("ok");
      expect((await anf(mit, "t04-ausgezahlt")).belegVerlust).toBe(true);
    }, 120000);
  });

  it("④ rejouée : règle identique ; ROLLBACK : la partie d'avant revient, mot pour mot", async () => {
    const lire = async () => (await mit.query("select regel from public.app_state_ma_schreibregel where muster = 'state:fuelreq'")).rows[0].regel;
    const r1 = await lire();
    expect(r1.teile.anfragen.form).toBe("schalter");
    const avant = (await ohne.query("select regel from public.app_state_ma_schreibregel where muster = 'state:fuelreq'")).rows[0].regel;
    expect(r1.teile.anfragen.aus, "AUS = la partie d'aujourd'hui").toEqual(avant.teile.anfragen);
    await mit.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")));
    expect(await lire()).toEqual(r1);
    await mit.exec("update public.app_state_ma_schreibregel set regel = jsonb_set(regel, '{teile,anfragen}', regel #> '{teile,anfragen,aus}') where muster = 'state:fuelreq' and regel #>> '{teile,anfragen,schalter}' = 'kraftstoff:ma_nachtraeglich'");
    expect(await lire()).toEqual(avant);
  }, 120000);
});
