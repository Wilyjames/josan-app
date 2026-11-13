// ============================================================
//  HOTFIX TANK (13.11.2026, M4.hotfix-tank) — banc SERVEUR, PGlite avec TOUTES les migrations, sous RLS (règle MA trg_15).
//  Migration 20261113432670 : interrupteur read_from["kraftstoff:anfrage_korrektur"] (fiche docs/schalter/kraftstoff-anfrage-korrektur.md).
//  ① sans la migration, ou AUS (absent, « an », « aus ») : aujourd'hui — une 2e demande pour une Schicht offen passe,
//    corriger les champs de saisie est refusé (42501) ;
//  ② EIN, (A)(B) : 2e demande pour une Schicht offen ou genehmigt (principale, Baustelle, jour d'une période) → 22023 ;
//    pour une Schicht refusée ou retirée → passe ; même Schicht, autre Mitarbeiter → passe ;
//  ③ EIN, (C) : sa demande offen se corrige sur les seuls champs listés ; un autre champ, ou une demande traitée → 42501 ;
//  ④ anon : la garde ne s'exécute pas (42501) ; rejouée : identique ; AUS = la règle d'avant, mot pour mot ; ROLLBACK.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const MIG = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).find((f) => /_hotfix_tank_anfrage_korrektur\.sql$/.test(f));
const KEY = "state:fuelreq";
const SCHALTER = "kraftstoff:anfrage_korrektur";
const A = (id, sid, x = {}) => ({ id, maId: "anna-a", name: "Anna Arndt", status: "eingereicht", schichtId: sid, besonderheit: false,
  betragVorschlag: 20, startAdresse: "Hauptstraße 1, 30159 Hannover", zielAdresse: "Baustelle 2, 31134 Hildesheim", createdAt: "2026-11-10T07:00:00Z", ...x });
const START = () => ({
  anfragen: [
    A("k-offen", "s1"),
    A("k-gen", "s2", { status: "angenommen", betragFreigegeben: 20, bearbeiter: "Kraftstoff-Manager" }),
    A("k-abg", "s3", { status: "abgelehnt", ablehnungsgrund: "Fahrgemeinschaft", bearbeiter: "Kraftstoff-Manager" }),
    A("k-zurueck", "s5", { status: "abgelehnt", zurueckgezogen: { am: "2026-11-11T07:00:00Z", grund: "doch nicht" } }),
    A("k-fahrten", "s6", { fahrten: [{ schichtId: "s6", wege: 1 }, { schichtId: "s7", wege: 1 }] }),
    A("k-wieder", "s8", { bearbeiter: "Kraftstoff-Manager" }),
    { id: "k-fremd", maId: "bert-b", name: "Bert", status: "eingereicht", schichtId: "s4", besonderheit: false, betragVorschlag: 9, createdAt: "2026-11-10T07:00:00Z" },
  ],
  transaktionen: [], belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(START())]);
  return db;
}
const schalter = (db, w, key = SCHALTER) => (w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [key])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)", [key, w]));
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
const neu = (id, sid, x = {}) => (w) => { w.anfragen.push(A(id, sid, { createdAt: "2026-11-13T07:00:00Z", ...x })); };
const an = (id, f) => (w) => { const a = w.anfragen.find((x) => x.id === id); if (!a) throw Object.assign(new Error("nicht lesbar " + id), { code: "nicht_lesbar" }); f(a, w); };
const korrigieren = (id) => an(id, (a) => {
  a.startAdresse = "Bahnhofstraße 5, 30159 Hannover"; a.fahrzeugId = "fz-2"; a.betragVorschlag = 14.4; a.kmBerechnet = 36;
  a.umwege = [{ adresse: "Lager 1, 30159 Hannover", grund: "Material", km: 3 }]; a.grund = "falsche Adresse";
  a.korrektur = { am: "2026-11-13T08:00:00Z", anzahl: 1, felder: ["startAdresse"] };
});

describe("HOTFIX TANK · serveur : une Schicht = une demande vivante ; corriger sa demande offen", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(MIG, "la migration 432670 est dans supabase/migrations").toBeTruthy();
    ohne = await welt([MIG]); mit = await welt([]);
  }, 300000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① sans la migration, interrupteur EIN : 2e demande pour une Schicht offen PASSE, la correction élargie est REFUSÉE (la faute d'aujourd'hui)", async () => {
    await schalter(ohne, "ein");
    await setzen(ohne);
    expect(await ma(ohne, neu("k-neu", "s1"))).toBe("ok");
    await setzen(ohne);
    expect(await ma(ohne, korrigieren("k-offen"))).toBe("42501");
    expect(await voll(ohne)).toEqual(START());
  }, 120000);

  it("① avec la migration, AUS (absent, « an », « aus ») : comme aujourd'hui", async () => {
    for (const w of [null, "an", "aus"]) {
      await schalter(mit, w);
      await setzen(mit);
      expect(await ma(mit, neu("k-neu", "s1")), String(w)).toBe("ok");
      await setzen(mit);
      expect(await ma(mit, korrigieren("k-offen")), String(w)).toBe("42501");
      expect(await voll(mit)).toEqual(START());
    }
  }, 120000);

  describe("② EIN — (A)(B) une nouvelle demande", () => {
    beforeAll(async () => { await schalter(mit, "ein"); });

    it("Schicht offen ou genehmigt (principale, Baustelle servie, jour d'une période) → 22023, rien n'est écrit", async () => {
      for (const g of [
        neu("k-neu", "s1"), neu("k-neu", "s2"), neu("k-neu", "s7"),
        neu("k-neu", "s9", { baustellen: [{ schichtId: "s9", primaer: true }, { schichtId: "s1" }] }),
        neu("k-neu", "s9", { fahrten: [{ schichtId: "s9", wege: 1 }, { schichtId: "s6", wege: 1 }] }),
        neu("k-neu", "s8"),
      ]) {
        await setzen(mit);
        expect(await ma(mit, g), g.toString()).toBe("22023");
        expect(await voll(mit)).toEqual(START());
      }
    }, 120000);

    it("le message est en allemand et clair", async () => {
      await setzen(mit);
      const e = await als(mit, "ma", async () => {
        const t = (await mit.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w;
        const w = JSON.parse(t.value); neu("k-neu", "s1")(w);
        try { await mit.query("select public.app_state_eigen_schreiben($1, $2, $3) r", [KEY, JSON.stringify(w), t.version]); return ""; } catch (x) { return String(x.message); }
      });
      expect(e).toMatch(/^Für diese Schicht gibt es schon eine Kraftstoff-Anfrage \(offen oder genehmigt\)\. Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde/);
    }, 120000);

    it("(A) Schicht REFUSÉE ou retirée → la nouvelle demande passe ; autre Mitarbeiter, Besonderheit, Schicht libre → passe", async () => {
      for (const [id, g] of [["n-abg", neu("n-abg", "s3")], ["n-zur", neu("n-zur", "s5")], ["n-bert", neu("n-bert", "s4")],
        ["n-frei", neu("n-frei", "s9")], ["n-bes", neu("n-bes", null, { besonderheit: true, besonderheitGrund: "Werkstatt", motiv: "werkstatt" })]]) {
        await setzen(mit);
        expect(await ma(mit, g), id).toBe("ok");
        expect((await anf(mit, id)).status).toBe("eingereicht");
      }
    }, 120000);

    it("après le refus de la 2e, une 3e sur la même Schicht refusée de nouveau → passe (une seule vivante à la fois)", async () => {
      await setzen(mit);
      expect(await ma(mit, neu("n-1", "s3"))).toBe("ok");
      expect(await ma(mit, neu("n-2", "s3"))).toBe("22023");
      const w = await voll(mit);   // le bureau refuse n-1
      w.anfragen = w.anfragen.map((x) => (x.id === "n-1" ? { ...x, status: "abgelehnt", ablehnungsgrund: "km zu hoch", bearbeiter: "Kraftstoff-Manager" } : x));
      expect(await code(als(mit, "kraftstoff", () => mit.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(w)])))).toBe("ok");
      expect(await ma(mit, neu("n-2", "s3"))).toBe("ok");
    }, 120000);

    it("le bureau écrit comme avant (statut, refus) ; une demande déjà là n'est jamais jugée", async () => {
      await setzen(mit);
      const w = await voll(mit);
      w.anfragen = w.anfragen.map((x) => (x.id === "k-offen" ? { ...x, status: "angenommen", betragFreigegeben: 20, bearbeiter: "Kraftstoff-Manager" } : x));
      expect(await code(als(mit, "kraftstoff", () => mit.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(w)])))).toBe("ok");
      expect((await anf(mit, "k-offen")).status).toBe("angenommen");
    }, 120000);
  });

  describe("③ EIN — (C) corriger sa demande", () => {
    beforeAll(async () => { await schalter(mit, "ein"); });

    it("sa demande offen : les champs de saisie changent, le contrôleur lit la fassung corrigée", async () => {
      await setzen(mit);
      expect(await ma(mit, korrigieren("k-offen"))).toBe("ok");
      expect(await anf(mit, "k-offen")).toMatchObject({ status: "eingereicht", schichtId: "s1", startAdresse: "Bahnhofstraße 5, 30159 Hannover",
        fahrzeugId: "fz-2", betragVorschlag: 14.4, kmBerechnet: 36, grund: "falsche Adresse", korrektur: { anzahl: 1 } });
      // une 2e correction passe aussi (toujours offen)
      expect(await ma(mit, an("k-offen", (a) => { a.zielAdresse = "Baustelle 3, 31134 Hildesheim"; a.korrektur = { am: "x", anzahl: 2 }; }))).toBe("ok");
      expect((await anf(mit, "k-offen")).zielAdresse).toBe("Baustelle 3, 31134 Hildesheim");
    }, 120000);

    it("un autre champ (Schicht, statut, montant accordé, identité) → refusé, rien ne bouge", async () => {
      for (const g of [
        an("k-offen", (a) => { a.schichtId = "s9"; }),
        an("k-offen", (a) => { a.status = "angenommen"; }),
        an("k-offen", (a) => { a.betragFreigegeben = 20; }),
        an("k-offen", (a) => { a.bearbeiter = "ich"; }),
        an("k-offen", (a) => { a.createdAt = "2026-01-01T00:00:00Z"; }),
        an("k-offen", (a) => { a.startAdresse = "x"; a.besonderheit = true; }),
      ]) {
        await setzen(mit);
        expect(await ma(mit, g), g.toString()).toMatch(/^(42501|unveraendert)$/);
        expect(await voll(mit)).toEqual(START());
      }
    }, 120000);

    it("une demande acceptée, refusée, retirée ou rouverte par le bureau ne se corrige plus (écran contourné)", async () => {
      for (const id of ["k-gen", "k-abg", "k-zurueck", "k-wieder"]) {
        await setzen(mit);
        expect(await ma(mit, korrigieren(id)), id).toBe("42501");
        expect(await voll(mit)).toEqual(START());
      }
      await setzen(mit);
      expect(await ma(mit, korrigieren("k-fremd"))).toMatch(/^(nicht_lesbar|42501)$/);
    }, 120000);

    it("avec T04 allumé aussi : sa correction (montant) passe toujours", async () => {
      await schalter(mit, "ein", "kraftstoff:ma_nachtraeglich");
      await setzen(mit);
      expect(await ma(mit, an("k-offen", (a) => { a.betragVorschlag = 11; }))).toBe("ok");
      expect(await ma(mit, korrigieren("k-offen"))).toBe("ok");
      await schalter(mit, null, "kraftstoff:ma_nachtraeglich");
    }, 120000);
  });

  it("⑤ interrupteurs emboîtés : AVANT, anfragen est DÉJÀ le schalter kraftstoff:ma_nachtraeglich (T04) ; les 4 combinaisons", async () => {
    const T04 = "kraftstoff:ma_nachtraeglich";
    const lire = async (db) => (await db.query("select regel from public.app_state_ma_schreibregel where muster = 'state:fuelreq'")).rows[0].regel;
    expect((await lire(ohne)).teile.anfragen, "état d'AVANT (staging, prod)").toMatchObject({ form: "schalter", schalter: T04 });
    const r = await lire(mit);
    expect(r.teile.anfragen).toMatchObject({ form: "schalter", schalter: SCHALTER, aus: { form: "schalter", schalter: T04 } });
    expect(r.teile.anfragen.ein.regeln[0]).toMatchObject({ form: "schalter", schalter: T04 });
    const montant = an("k-offen", (a) => { a.betragVorschlag = 11; });
    //  [korrektur, T04, montant seul, correction élargie, 2e demande même Schicht]
    for (const [k, t, mOk, kOk, nOk] of [
      [null, null, "42501", "42501", "ok"],
      [null, "ein", "ok", "42501", "ok"],
      ["ein", null, "ok", "ok", "22023"],
      ["ein", "ein", "ok", "ok", "22023"],
    ]) {
      await schalter(mit, k); await schalter(mit, t, T04);
      const nom = `korrektur=${k} T04=${t}`;
      await setzen(mit); expect(await ma(mit, montant), nom + " montant").toBe(mOk);
      await setzen(mit); expect(await ma(mit, korrigieren("k-offen")), nom + " correction").toBe(kOk);
      await setzen(mit); expect(await ma(mit, neu("k-neu", "s1")), nom + " 2e demande").toBe(nOk);
    }
    await schalter(mit, "ein"); await schalter(mit, null, T04); await setzen(mit);
  }, 180000);

  it("④ demo:state:fuelreq : même garde (EIN : 2e demande même Schicht → 22023 ; AUS : passe)", async () => {
    const DEMO = "demo:state:fuelreq";
    await mit.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now()) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [DEMO, JSON.stringify(START())]);
    const zweite = async () => {
      const w = START(); neu("d-neu", "s1")(w);
      return code(als(mit, "kraftstoff", () => mit.query("update public.app_state set value = $2, version = version + 1 where key = $1", [DEMO, JSON.stringify(w)])));
    };
    await schalter(mit, "ein");
    expect(await zweite()).toBe("22023");
    expect(JSON.parse((await mit.query("select value from public.app_state where key = $1", [DEMO])).rows[0].value)).toEqual(START());
    await schalter(mit, null);
    expect(await zweite()).toBe("ok");
    await schalter(mit, "ein");
  }, 120000);

  it("④ anon : la garde ne s'exécute pas (42501)", async () => {
    const c = await code((async () => {
      await mit.exec("set role anon");
      try { await mit.query("select public.kraftstoff_schicht_neu_garde()"); } finally { await mit.exec("reset role"); }
    })());
    expect(c).toBe("42501");
  }, 60000);

  it("④ rejouée : identique ; AUS = la règle d'avant, mot pour mot ; ROLLBACK : la partie d'avant revient", async () => {
    const lire = async (db) => (await db.query("select regel from public.app_state_ma_schreibregel where muster = 'state:fuelreq'")).rows[0].regel;
    const r1 = await lire(mit);
    expect(r1.teile.anfragen).toMatchObject({ form: "schalter", schalter: SCHALTER });
    const avant = await lire(ohne);
    expect(r1.teile.anfragen.aus, "AUS = la partie d'aujourd'hui").toEqual(avant.teile.anfragen);
    expect(r1.teile.anfragen.ein.regeln[0]).toEqual(avant.teile.anfragen);
    const nTrg = async () => +(await mit.query("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal")).rows[0].n;
    const n1 = await nTrg();
    await mit.exec(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8"));
    expect(await lire(mit)).toEqual(r1);
    expect(await nTrg()).toBe(n1);
    await mit.exec("update public.app_state_ma_schreibregel set regel = jsonb_set(regel, '{teile,anfragen}', regel #> '{teile,anfragen,aus}') where muster = 'state:fuelreq' and regel #>> '{teile,anfragen,schalter}' = 'kraftstoff:anfrage_korrektur'");
    expect(await lire(mit)).toEqual(avant);
  }, 120000);
});
