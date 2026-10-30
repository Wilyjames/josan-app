// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LES 16 RÔLES, TOUS RÉGLÉS.
//
//  Inhaber (via coordination) : « Nachweis, dass ALLE 16 Rollen in der
//  Rechte-Einheit vollständig eingerichtet sind ». Après 030000–030400 :
//  ① l'enum `rolle` = les 16 rôles de la matrice ; ② chaque droit du
//  catalogue a une décision par rôle (ligne ou pas de ligne, jamais null),
//  et chaque rôle a des lignes — mitarbeiter excepté, NOMMÉ : il ne garde
//  aucun droit nommé depuis l'Inhaber-Entscheid ② (verdienst_eigen) ;
//  ③ hat_recht (serveur) = hatRecht (écran) pour chaque rôle × chaque droit ;
//  ④ menu = droit par rôle ; ⑤ rechte_setzen vise chaque rôle (Administrator
//  seul appelant) et KOPPLUNG_NIE tient ; ⑥ la table de la doc = la base.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { w4Datenbank, tabelleAusDb, tabelleAusDoc, modulTabelle, modulTabelleAusDoc, ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { setRechteZeilen, ROLLE_ZU_DROLE, DROLE_ZU_ROLLE, ANSICHT_BRAUCHT, KOPPLUNG_NIE } from "../../lib/rechteSpeicher.js";
import { hatRecht } from "../../lib/rechte.js";
import { ansichtenVon, darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import fs from "node:fs";

const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000051${String(i).padStart(2, "0")}`;
const ADMIN = uid(0);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const setzen = (sub, rolle, liste) => als(rolle, sub, () =>
  q("select public.rechte_setzen($1::jsonb) as r", [JSON.stringify(liste)]));
const zeilen = () => q("select rolle::text as rolle, permission from public.role_permissions");
let katalog = [];

beforeAll(async () => {
  db = await w4Datenbank();
  await supabaseTischrechte(db);   // comme Supabase : les privilèges par défaut de `authenticated`
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}.w4r@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)",
      [uid(i), `${r}.w4r@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  katalog = (await q("select recht from public.rechte_katalog order by 1")).map((x) => x.recht);
}, 120000);
afterAll(() => setRechteZeilen([]));

describe("W4 — alle 16 Rollen vollständig eingerichtet", () => {
  it("① das Enum rolle sind genau die 16 Rollen der Matrix, und jedes Konto trägt seine", async () => {
    const e = (await q("select unnest(enum_range(null::public.rolle))::text as r")).map((x) => x.r);
    // MESURÉ 27.10.2026 : l'enum porte une 17e valeur, `einsatzplaner` (rôle v1,
    // 20260717000001), sans profil d'écran (drole_aus_rolle → null) — signalé à
    // la coordination, pas rangé parmi les 16.
    expect([...e].sort()).toEqual([...ROLLEN, "einsatzplaner"].sort());
    expect((await q("select public.drole_aus_rolle('einsatzplaner') as d"))[0].d).toBe(null);
    for (const [i, r] of ROLLEN.entries())
      expect((await als(r, uid(i), () => q("select public.aktuelle_rollen() as a")))[0].a, r).toEqual([r]);
  });

  it("② jedes Katalog-Recht hat je Rolle eine Entscheidung; jede Rolle hat Zeilen (mitarbeiter benannt)", async () => {
    const rows = await zeilen();
    expect(katalog.length).toBeGreaterThan(250);
    const ohneKatalog = [...new Set(rows.map((x) => x.permission))].filter((p) => !katalog.includes(p));
    expect(ohneKatalog).toEqual([]);
    const leer = ROLLEN.filter((r) => !rows.some((x) => x.rolle === r));
    // Inhaber 27.10.2026 (Entscheid ②) : « Mitarbeiter sieht keine eigenen € » — son
    // seul droit nommé est parti ; ses lignes à lui passent par auth.uid() (RLS).
    expect(leer).toEqual(["mitarbeiter"]);
    for (const [i, r] of ROLLEN.entries()) {
      const u = await als(r, uid(i), () =>
        q("select k.recht, public.hat_recht(k.recht) as v from public.rechte_katalog k"));
      expect(u.length).toBe(katalog.length);
      expect(u.filter((x) => typeof x.v !== "boolean").map((x) => x.recht), `${r}: null`).toEqual([]);
    }
  });

  it("③ hat_recht (Server) = hatRecht (Bildschirm), je Rolle × je Recht", async () => {
    const rows = await zeilen();
    setRechteZeilen(rows);
    const abw = [];
    for (const [i, r] of ROLLEN.entries()) {
      const u = await als(r, uid(i), () =>
        q("select k.recht, public.hat_recht(k.recht) as v from public.rechte_katalog k"));
      for (const x of u) if (hatRecht(x.recht, ROLLE_ZU_DROLE[r]) !== x.v) abw.push(`${r} ${x.recht}: Server ${x.v}`);
    }
    setRechteZeilen([]);
    expect(abw).toEqual([]);
  });

  it("④ Menü = Recht je Rolle (Tabelle und Bildschirm)", async () => {
    const rows = await zeilen();
    const hat = (r, p) => rows.some((x) => x.rolle === r && x.permission === p);
    const luecken = [];
    for (const r of ROLLEN)
      for (const [v, ps] of Object.entries(ANSICHT_BRAUCHT))
        if (hat(r, "ansicht." + v)) for (const p of ps) if (!hat(r, p)) luecken.push(`${r}: ${v} ohne ${p}`);
    setRechteZeilen(rows);
    for (const r of ROLLEN.filter((x) => x !== "mitarbeiter"))
      for (const v of ansichtenVon(ROLLE_ZU_DROLE[r]))
        for (const p of ANSICHT_BRAUCHT[v] || []) if (!hat(r, p)) luecken.push(`${r} sieht ${v} ohne ${p}`);
    setRechteZeilen([]);
    expect(luecken).toEqual([]);
  });

  it("⑤ rechte_setzen trifft jede Rolle — nur der Administrator ruft; KOPPLUNG_NIE hält", async () => {
    const TL = uid(ROLLEN.indexOf("teamleiter"));
    const PROBE = "sonder.werksreset";
    for (const [i, r] of ROLLEN.entries()) {
      expect(await fehler(setzen(TL, "teamleiter", [{ rolle: r, recht: PROBE, an: true }])), r).toMatch(/Rechte ändern/);
      if (r === "administrator") {
        expect(await fehler(setzen(ADMIN, "administrator", [{ rolle: r, recht: PROBE, an: false }]))).toMatch(/behält jedes Recht/);
        continue;
      }
      if (r === "mitarbeiter") {   // K1-MA-SCHUTZ · QCM S1/S1.b : Spalte gesperrt, außer den für Mitarbeiter vorgesehenen Rechten (Katalog)
        expect(await fehler(setzen(ADMIN, "administrator", [{ rolle: r, recht: PROBE, an: true }])), r).toMatch(/Spalte „Mitarbeiter“ ist gesperrt/);
        const MA_PROBE = "sonder.verdienst_eigen";
        const vorherMa = (await zeilen()).some((x) => x.rolle === r && x.permission === MA_PROBE);
        await setzen(ADMIN, "administrator", [{ rolle: r, recht: MA_PROBE, an: !vorherMa }]);
        expect((await als(r, uid(i), () => q("select public.hat_recht($1) as v", [MA_PROBE])))[0].v, r).toBe(!vorherMa);
        await setzen(ADMIN, "administrator", [{ rolle: r, recht: MA_PROBE, an: vorherMa }]);
        expect((await als(r, uid(i), () => q("select public.hat_recht($1) as v", [MA_PROBE])))[0].v, r).toBe(vorherMa);
        continue;
      }
      const vorher = (await zeilen()).some((x) => x.rolle === r && x.permission === PROBE);
      await setzen(ADMIN, "administrator", [{ rolle: r, recht: PROBE, an: !vorher }]);
      expect((await als(r, uid(i), () => q("select public.hat_recht($1) as v", [PROBE])))[0].v, r).toBe(!vorher);
      await setzen(ADMIN, "administrator", [{ rolle: r, recht: PROBE, an: vorher }]);
      expect((await als(r, uid(i), () => q("select public.hat_recht($1) as v", [PROBE])))[0].v, r).toBe(vorher);
      // un menu de paie / médical donné n'emporte jamais un droit KOPPLUNG_NIE
      const geschuetzt = async () => (await zeilen()).filter((x) => x.rolle === r && KOPPLUNG_NIE.includes(x.permission)).map((x) => x.permission).sort();
      const g0 = await geschuetzt();
      const menues = ["ansicht.lohn", "ansicht.loehne", "ansicht.lohnmonat", "ansicht.medizinisch"];
      const hatte = (await zeilen()).filter((x) => x.rolle === r && menues.includes(x.permission)).map((x) => x.permission);
      await setzen(ADMIN, "administrator", menues.map((m) => ({ rolle: r, recht: m, an: true })));
      expect(await geschuetzt(), r).toEqual(g0);
      const weg = menues.filter((m) => !hatte.includes(m));
      if (weg.length) await setzen(ADMIN, "administrator", weg.map((m) => ({ rolle: r, recht: m, an: false })));
    }
    for (const p of KOPPLUNG_NIE)
      expect(await fehler(db.query("insert into public.ansicht_rechte (ansicht, permission) values ('lohn', $1)", [p])), p)
        .toMatch(/kopplung_nie/);
  });

  it("⑥ die Tabelle Rolle × Recht in der Doku ist die Datenbank", async () => {
    expect(tabelleAusDoc()).toBe(await tabelleAusDb(db));
    expect(modulTabelleAusDoc(), "die Modul-Karte in der Doku").toBe(modulTabelle());
  });

  // Inhaber 27.10.2026 : « Administrator: es darf ihm NICHTS verweigert werden –
  // alle Rechte, sieht alles, weiß alles ».
  it("⑦ Administrator: jedes Recht, jede Tabelle ohne Fehler, jede Zeile", async () => {
    const tabs = (await q(`select c.relname as t, c.relrowsecurity as rls,
        (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)::int as pol
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('r', 'p') order by 1`));
    const voll = {};
    for (const { t } of tabs) voll[t] = Number((await q(`select count(*) as n from public."${t}"`))[0].n);
    const abw = await als("administrator", ADMIN, async () => {
      const a = [];
      for (const { t } of tabs) {
        try { const n = Number((await q(`select count(*) as n from public."${t}"`))[0].n); if (n !== voll[t]) a.push(t); }
        catch (e) { a.push(t + ": " + String(e.message).slice(0, 40)); }
      }
      return a;
    });
    // Tables techniques (RLS sans aucune policy : lues seulement par les
    // fonctions SECURITY DEFINER) — personne ne les lit en direct, pas un refus.
    const technisch = new Set(tabs.filter((x) => x.rls && x.pol === 0).map((x) => x.t));
    // MESURÉ 27.10.2026 (aussi sur Staging) : `profiles` (self read seul) et la
    // récursion interne_post ↔ interne_post_empfaenger — corrigés par 030400.
    expect(abw.filter((t) => !technisch.has(t))).toEqual([]);
    const k = await als("administrator", ADMIN, () =>
      q("select count(*) filter (where not public.hat_recht(recht))::int as n from public.rechte_katalog"));
    expect(k[0].n).toBe(0);
  });

  // Inhaber 27.10.2026 : « Verwaltung: darf Mitarbeiter anlegen UND Einladungen verschicken ».
  it("⑧ Verwaltung: Stammdaten öffnen, Mitarbeiter anlegen, einladen", async () => {
    const V = uid(ROLLEN.indexOf("verwaltung"));
    const r = await als("verwaltung", V, () => q(`select public.hat_recht('mitarbeiter.write') as mw,
      public.hat_recht('sonder.mitarbeiter_einladen') as ein, public.hat_recht('schreiben.verwaltung') as sv,
      public.hat_recht('ansicht.stamm') as menue, public.app_state_schreibbar('app:stammdaten') as stamm`));
    expect(r[0]).toEqual({ mw: true, ein: true, sv: true, menue: true, stamm: true });
    expect(await fehler(als("verwaltung", V, () => q("select public.stammdaten_fichen_lesen() as f")))).toBe(null);
    setRechteZeilen(await zeilen());
    expect(ansichtenVon("verwaltung")).toContain("stamm");
    setRechteZeilen([]);
  });

  // Inhaber 27.10.2026 : « QM: sieht ALLE Menüs, aber nur LESEND … Beträge € je
  // Person und Gesundheitsdateien bleiben für qm … maskiert ».
  it("⑨ QM: jedes Menü (System-Health lesend), jedes Leserecht außer Beträgen, Sätzen und Gesundheit", async () => {
    const rows = await zeilen();
    const qm = new Set(rows.filter((x) => x.rolle === "qualitaetsmanagement").map((x) => x.permission));
    const kat = await q("select recht, art from public.rechte_katalog");
    // A5 (coordination 27.10.2026) : « QM nur lesend ohne € » — ni taux ni montants.
    // 27.10.2026 A12 : personalkosten.select rendu à QM (state:lohnkosten, agrégat sans personne)
    const MASKE = ["lohn.betraege_lesen", "personal.gesundheit_lesen",
      "dokumente.medizinisch.select", "lesen.thema.lohn", "sonder.verdienst_je_person",
      "lohnsatz.select", "lohn.saetze_lesen",   // dateien.select : rendu le 27.10.2026 (040790 + 040800)
      // 27.10.2026 (r32) Inhaber : Personalakte « LESEN, aber OHNE € und OHNE Gesundheit » — la ligne entière, non.
      "personal.select",
      // 27.10.2026 (coordination) : « die personenbezogenen Ganz-Zeilen-Rechte (personal.select, lohn.*, gesundheit) für QM ausnehmen »
      "lohn.select"];
    // « QM: auch System-Health/Diagnose lesend geben » — chaque menu, sans exception.
    expect(kat.filter((e) => e.art === "ansicht" && !qm.has(e.recht)).map((e) => e.recht)).toEqual([]);
    expect(kat.filter((e) => e.art === "lesen" && !qm.has(e.recht)).map((e) => e.recht).sort())
      .toEqual(MASKE.filter((m) => m !== "sonder.verdienst_je_person").sort());
    expect(MASKE.filter((m) => qm.has(m))).toEqual([]);
    // la Personalakte projetée (sans €, sans santé — RLS-Lesen 040820), pas la ligne entière (030800)
    expect(qm.has("personal.akte_lesen"), "QM liest die Akte als Projektion").toBe(true);
    setRechteZeilen(rows);
    const alle = [...new Set(kat.filter((e) => e.art === "ansicht").map((e) => e.recht.slice(8)))];
    expect(alle.filter((v) => !ansichtenVon("qm").includes(v))).toEqual([]);
    setRechteZeilen([]);
    expect(rows.some((x) => x.rolle === "einsatzleiter" && x.permission === "lohn.saetze_lesen"), "A5 : EL sans taux").toBe(false);
    // Inhaber 27.10.2026 : « QM behält seine eigenen QM-Schreibgesten laut Wortlaut 287 … Schreiben NUR diese QM-Bereiche ».
    expect([...qm].filter((p) => p.startsWith("schreiben.")).sort()).toEqual([
      // 27.10.2026 R3.3 Inhaber-Entscheid : QM verliert schreiben.akte (Migration 20261029144000).
      "schreiben.audit_mappe", "schreiben.berichte_lesen", "schreiben.checkliste_abzeichnen", "schreiben.dokumentation",
      "schreiben.koordination", "schreiben.lesequittung",   // 27.10.2026 : gardés (Audit-Probe, Nachfassen, rapport qualité)
      "schreiben.meldungen", "schreiben.nachfassen", "schreiben.nachrichten", "schreiben.nichtkonformitaet",
      "schreiben.nichtkonformitaet_massnahme", "schreiben.nichtkonformitaet_melden", "schreiben.qm_freigabe"]);
    const QM = uid(ROLLEN.indexOf("qualitaetsmanagement"));
    const s = (await als("qualitaetsmanagement", QM, () => q(`select public.hat_recht('schreiben.qm_freigabe') as freigabe,
      public.hat_recht('schreiben.nichtkonformitaet') as nk, public.hat_recht('schreiben.plan') as plan,
      public.hat_recht('schreiben.verwaltung') as verwaltung, public.hat_recht('schreiben.koordination') as koord`)))[0];
    expect(s).toEqual({ freigabe: true, nk: true, plan: false, verwaltung: false, koord: true });   // koordination gardé (27.10.2026)
  });

  // Inhaber 27.10.2026 (coordination) : « QM behält Baustellenkontrollen, QM bekommt NICHT durchfuehrung ».
  // La Baustellenkontrolle (Wortlaut 236/250 ⑤, écran Phase C de l'Akte) s'écrit par `akte` — QM l'a ;
  // `kontrolleRepository` (state:elkontrolle, durchfuehrung) est la Präsenzkontrolle de l'Einsatzleiter.
  it("⑨b Baustellenkontrolle: QM schreibt über die Akte, ohne durchfuehrung", async () => {
    const urteil = async (r) => (await als(r, uid(ROLLEN.indexOf(r)), () => q(`select public.hat_recht('schreiben.akte') as a,
      public.hat_recht('schreiben.durchfuehrung') as d`)))[0];
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 1) : QM verliert schreiben.akte. Ce qu il garde
    // de « ses Kontrollen » : abzeichnen (checkliste_abzeichnen, ⑨d) et la Freigabe ;
    // le Kontrollbogen lui-meme se prepare sous `dateien` (PhaseCSchirme), que QM n a pas.
    expect(await urteil("qualitaetsmanagement")).toEqual({ a: false, d: false });
    expect(await urteil("teamleiter")).toEqual({ a: true, d: true });
    expect(fs.readFileSync("src/modules/durchfuehrung/kontrolle.js", "utf8")).toMatch(/wache: torWache\("durchfuehrung"\)/);
  });

  // A14 (coordination 27.10.2026) : « QM behält seine Kontrollen » + Note 29 « wer kontrolliert hat,
  // zeichnet ab » → domaine étroit checkliste_abzeichnen = porteurs de projekte + QM (030900).
  it("⑨d Checkliste abzeichnen: QM ja, Kraftstoff nein, projekte-Halter weiter ja", async () => {
    const rows = await zeilen();
    const halter = (p) => rows.filter((x) => x.permission === p).map((x) => x.rolle).sort();
    expect(halter("schreiben.checkliste_abzeichnen")).toEqual([...new Set([...halter("schreiben.projekte"), "qualitaetsmanagement", "einsatzleiter", "materialwirtschaft"])].sort()); // R34 : Note 29, Inhaber 27.10 — Einsatzleitung und Lagerist zeichnen ab
    const urteil = async (r) => (await als(r, uid(ROLLEN.indexOf(r)), () => q("select public.hat_recht('schreiben.checkliste_abzeichnen') as a, public.hat_recht('schreiben.projekte') as p")))[0];
    expect(await urteil("qualitaetsmanagement")).toEqual({ a: true, p: false });
    expect(await urteil("kraftstoff")).toEqual({ a: false, p: false }); expect(await urteil("einsatzleiter")).toEqual({ a: true, p: false }); expect(await urteil("materialwirtschaft")).toEqual({ a: true, p: false });
    expect(await urteil("projektmanager")).toEqual({ a: true, p: true });
    expect((await q("select bereich from public.app_state_schreibmatrix where grundschluessel = 'state:akten' order by 1")).map((x) => x.bereich))
      .toEqual(["akte", "checkliste_abzeichnen", "projekte"]);   // 27.10.2026 R35 (Koordinator, Variante 1) : + akte, nur neue Einträge (20261029170100)
    expect(fs.readFileSync("src/modules/projekte/repository.js", "utf8")).toMatch(/darfSchreiben\("checkliste_abzeichnen"/);
    setRechteZeilen(rows);
    expect(["qm", "projektmanager", "kraftstoff", "teamleiter"].map((d) => darfSchreiben("checkliste_abzeichnen", d, schreibRechteAktuell())))
      .toEqual([true, true, false, false]);
    setRechteZeilen([]);
  });

  // A7 (Rollen-Prüfung, 27.10.2026) : « qm sieht Menü todosall ohne Leserecht ». todos.uebersicht écrit
  // aussi (UPDATE) : le droit de LECTURE pur todos.alle_lesen (030700) suit le menu, QM n'écrit rien de plus.
  it("⑨c Alle Aufgaben: wer das Menü hat, liest alle Aufgaben; QM ändert keine fremde", async () => {
    const rows = await zeilen();
    const menue = rows.filter((x) => x.permission === "ansicht.todosall").map((x) => x.rolle).sort();
    const lesen = rows.filter((x) => x.permission === "todos.alle_lesen").map((x) => x.rolle).sort();
    expect(lesen).toEqual(menue);
    expect(menue).toContain("qualitaetsmanagement");
    const TL = uid(ROLLEN.indexOf("teamleiter")), QM = uid(ROLLEN.indexOf("qualitaetsmanagement"));
    await q("insert into public.todos (id, besitzer_id, titel) values ('00000000-0000-4000-8000-00000000a700', $1, 'A7 fremd') on conflict do nothing", [TL]);
    const gelesen = await als("qualitaetsmanagement", QM, () => q("select titel from public.todos where id = '00000000-0000-4000-8000-00000000a700'"));
    expect(gelesen.map((x) => x.titel)).toEqual(["A7 fremd"]);
    await als("qualitaetsmanagement", QM, () => q("update public.todos set titel = 'QM' where id = '00000000-0000-4000-8000-00000000a700'"));
    expect((await q("select titel from public.todos where id = '00000000-0000-4000-8000-00000000a700'"))[0].titel).toBe("A7 fremd");
    expect((await als("qualitaetsmanagement", QM, () => q("select public.hat_recht('todos.uebersicht') as u")))[0].u).toBe(false);
  });

  // Smoke Staging 16 Rollen (Deploy-Agent, 106cb2bac) : « Menüpunkt sichtbar,
  // Ansicht sagt Keine Berechtigung ». Les 17 paires : menu ET droits de la vue
  // sur la même table ; les écritures de fond : w4-hintergrund-schreibt-still.
  it("⑩ die 17 Paare: Menü sichtbar ⇔ Recht, und die Leserechte der Ansicht sind da", async () => {
    const PAARE = [["master", "verlauf"], ["chefin", "verlauf"], ["verwaltung", "stamm"],
      ["teamleiter", "fuel"], ["teamleiter", "verlauf"], ["lohn", "fuel"],
      ...["projektmanager", "material", "fahrgemeinschaft", "unterkunft", "statistiker"].map((d) => [d, "postfach"]),
      ...["postfach", "dokumente", "schulungen", "psakleidung", "loehne", "verlauf"].map((v) => ["qm", v])];
    expect(PAARE.length).toBe(17);
    const rows = await zeilen();
    setRechteZeilen(rows);
    const fehlt = [];
    for (const [d, v] of PAARE) {
      const r = DROLE_ZU_ROLLE[d];
      if (!hatRecht("ansicht." + v, d) || !ansichtenVon(d).includes(v)) fehlt.push(`${d} ${v}: Menü`);
      for (const p of ANSICHT_BRAUCHT[v] || []) if (!rows.some((x) => x.rolle === r && x.permission === p)) fehlt.push(`${d} ${v}: ${p}`);
    }
    setRechteZeilen([]);
    expect(fehlt).toEqual([]);
  });
});
