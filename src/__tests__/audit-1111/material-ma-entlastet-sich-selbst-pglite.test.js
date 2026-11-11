// ============================================================
//  AUDIT 1111 · MATERIAL C1 (BLOQUANTE) — banc serveur, pglite, sous RLS.
//  Repris du banc rouge de l'audit (origin/m2/audit-material-1111 @0e4b2095da,
//  material-ma-entlastet-sich-selbst-pglite.rouge.test.js) ; correctif
//  20261111429300 (M2.chef-serveur-2), interrupteur
//  read_from["material.ma_bewegungen_eng"] (fiche docs/schalter/material-ma-bewegungen-eng.md).
//  Faute : la règle MA de state:material.bewegungen n'a ni nur_neu ni contrôle de
//  typ/menge — le salarié écrit une `rueckgabe` neuve à son nom, ou met sa propre
//  sortie à 0 : il se décharge seul, sans Prüfung ni photo.
//  ① AUS (défaut) : l'état d'aujourd'hui, documenté — les deux écritures PASSENT.
//  ② EIN : refusées (42501), rien n'est écrit ; les variantes aussi.
//  ③ EIN, témoins du vrai client : Mitnahme, Rückgabe par sa porte, le Lager.
//  ④ EIN, réponse à une Übergabe : seulement par la porte étroite (428700,
//     simulée ici par son écriture exacte, greffée par 429300 ④) ; AUS : le chemin
//     d'aujourd'hui (blob) passe.
//  ⑤ rejouable, ROLLBACK (AUS).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { werkbank, START, BERTA_U, MONA_U, KEY, BS } from "./_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__auditMatSelbst || (globalThis.__auditMatSelbst = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { G } = globalThis.__auditMatSelbst || (globalThis.__auditMatSelbst = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const SCHALTER = "material.ma_bewegungen_eng";
const MIG = "20261111429300_m2_material_ma_bewegungen_eng.sql";

const neu = async () => W.setzen(START());
const rueckSelbst = () => { const v = START(); v.bewegungen.push({ id: "b-selbst", artikelId: "art-aud", typ: "rueckgabe", menge: 5, baustelle: BS,
  wer: "Berta Probe", zustand: "einsatzbereit", ts: "2026-11-11T08:00:00.000Z" }); return v; };
const nullSelbst = () => { const v = START(); v.bewegungen[0].menge = 0; return v; };
const mitnahme = (x = {}) => ({ id: "b-mit", artikelId: "art-aud", typ: "ausgabe", menge: 2, baustelle: BS, wer: "Berta Probe",
  empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "direkt", zustand: "einsatzbereit", notiz: null,
  einheitNr: null, fotoId: null, fotoName: null, geplantFuer: null, empfaengerGeplant: null, abweichungGrund: null, ts: "2026-11-11T09:00:00.000Z", ...x });
const mit = (x) => { const v = START(); v.bewegungen.push(mitnahme(x)); return v; };

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("AUDIT-MAT C1 ① · AUS (défaut) : l'état d'aujourd'hui, documenté", () => {
  beforeAll(async () => { await W.schalter(SCHALTER, null); });
  it("une `rueckgabe` neuve à son nom PASSE (la faute de l'audit, inchangée à AUS)", async () => {
    await neu();
    const x = await W.breit(rueckSelbst());
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.nachher.bewegungen.some((b) => b.id === "b-selbst")).toBe(true);
  }, 300000);
  it("sa propre sortie mise à 0 PASSE (la faute de l'audit, inchangée à AUS)", async () => {
    await neu();
    const x = await W.breit(nullSelbst());
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.nachher.bewegungen.find((b) => b.id === "b-berta").menge).toBe(0);
  }, 300000);
});

describe("AUDIT-MAT C1 ② · EIN : le salarié ne se décharge pas seul par la porte large (sous RLS)", () => {
  beforeAll(async () => { await W.schalter(SCHALTER, "ein"); });
  it("une ligne `rueckgabe` neuve à son nom dans bewegungen est refusée", async () => {
    await neu();
    const x = await W.breit(rueckSelbst());
    expect(x.error && x.error.code, JSON.stringify(x.error || x.data)).toBe("42501");
    expect(x.nachher.bewegungen.some((b) => b.id === "b-selbst"), JSON.stringify(x.error || x.data)).toBe(false);
    expect(x.version[1]).toBe(x.version[0]);
  }, 300000);

  it("baisser la menge de sa propre sortie à 0 est refusé", async () => {
    await neu();
    const x = await W.breit(nullSelbst());
    expect(x.error && x.error.code, JSON.stringify(x.error || x.data)).toBe("42501");
    expect(x.nachher.bewegungen.find((b) => b.id === "b-berta").menge, JSON.stringify(x.error || x.data)).toBe(5);
  }, 300000);

  it.each([
    ["une sortie au nom d'une autre (wer = elle, empfaenger = Dora)", { empfaenger: "Dora Probe", empfaengerId: "ma-dora" }],
    ["une demi-pièce sur un article en Stück", { menge: 0.5 }],
    ["plus que le bestand de l'article (11 > 10)", { menge: 11 }],
    ["une menge en texte", { menge: "2" }],
    ["une menge nulle", { menge: 0 }],
    ["un article inconnu", { artikelId: "art-fantome" }],
    ["une ligne qui se dit Storno d'une autre", { stornoVon: "b-berta" }],
    ["une ligne qui se dit reliquat d'une Übergabe", { annahmeVon: "b-berta" }],
    ["une contre-sortie de transfert", { quelle: "transfer_strittig" }],
    ["une ligne `rueckgabe` sans nom de quelle", { typ: "rueckgabe", empfaenger: null, empfaengerId: null }],
  ])("refusé à EIN : %s", async (_t, x) => {
    await neu();
    const r = await W.breit(mit(x));
    expect(r.error && r.error.code, JSON.stringify(r.error || r.data)).toBe("42501");
    expect(r.nachher.bewegungen.some((b) => b.id === "b-mit")).toBe(false);
  }, 300000);

  it("retirer sa propre sortie reste refusé (kein_weg, comme à AUS)", async () => {
    await neu();
    const v = START(); v.bewegungen = [];
    const r = await W.breit(v);
    expect(r.error && r.error.code).toBe("42501");
  }, 300000);

  it("témoin porte large : une Mitnahme bornée passe (2 Stück ; 2,5 m d'un article au mètre)", async () => {
    await neu();
    let r = await W.breit(mit({}));
    expect(r.error, JSON.stringify(r.error)).toBeNull();
    expect(r.nachher.bewegungen.find((b) => b.id === "b-mit").menge).toBe(2);
    await neu();
    r = await W.breit(mit({ id: "b-mit", artikelId: "art-kabel", menge: 2.5 }));
    expect(r.error, JSON.stringify(r.error)).toBeNull();
    expect(r.nachher.bewegungen.find((b) => b.id === "b-mit").menge).toBe(2.5);
  }, 300000);
});

describe("AUDIT-MAT C1 ③ · EIN : les gestes légitimes du vrai client passent", () => {
  beforeAll(async () => { await W.schalter(SCHALTER, "ein"); await neu(); });

  it("Mitnahme (MaterialMaBereich → bewegungBuchen) : la sortie est au serveur", async () => {
    const B = await W.berta();
    const g = await W.geste(() => B.M.bewegungBuchen({ artikelId: "art-aud", typ: "ausgabe", baustelle: BS, menge: 2,
      wer: "Berta Probe", empfaenger: "Berta Probe", empfaengerId: "ma-berta", zustand: "einsatzbereit", notiz: null }));
    expect(g.fehler).toBeNull();
    const b = g.s.bewegungen.find((x) => x.id === (g.wert && g.wert.id));
    expect(b && { typ: b.typ, menge: b.menge, empfaengerId: b.empfaengerId }, JSON.stringify(g.wert)).toEqual({ typ: "ausgabe", menge: 2, empfaengerId: "ma-berta" });
    expect(B.S.teilAbgelehnteSchreibungen(), "rien de refusé ni de parqué").toEqual([]);
  }, 300000);

  it("Rückgabe par sa porte (rueckgabeEinreichen → material_rueckgabe_einreichen) : en Prüfung", async () => {
    const B = await W.berta();
    const g = await W.geste(() => B.M.rueckgabeEinreichen({ artikelId: "art-aud", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Probe",
      fotoId: "file:aud-r1", fotoName: "r.jpg", zustand: "einsatzbereit" }));
    expect(g.fehler).toBeNull();
    const r = g.s.rueckgaben.find((x) => x.id === (g.wert && g.wert.id));
    expect(r && r.status).toBe("pruefung");
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 300000);

  it("le Lager (session Dispo) n'est pas jugé par la règle MA : sortie à Berta puis Freigabe de sa Rückgabe", async () => {
    const M = await W.mona();
    let g = await W.geste(() => M.M.bewegungBuchen({ artikelId: "art-aud", typ: "ausgabe", baustelle: BS, menge: 1,
      wer: "Mona Lager", empfaenger: "Berta Probe", empfaengerId: "ma-berta", zustand: "einsatzbereit" }));
    expect(g.fehler).toBeNull();
    expect(g.s.bewegungen.some((x) => x.id === g.wert.id)).toBe(true);
    const offen = g.s.rueckgaben.find((x) => x.status === "pruefung");
    g = await W.geste(() => M.M.rueckgabeEntscheiden({ id: offen.id, status: "akzeptiert", wer: "Mona Lager", notiz: "geprüft", rolle: "material" }));
    expect(g.fehler).toBeNull();
    expect(g.s.rueckgaben.find((x) => x.id === offen.id).status).toBe("akzeptiert");
  }, 300000);
});

// La porte 428700 (m2/zero-p004-02-1111) n'est pas dans cet arbre : on pose une fonction du MÊME nom
// dont l'écriture finale est mot pour mot la sienne, puis on rejoue 429300 (④ la greffe).
const TUER_STUB = `
create or replace function public.material_uebergabe_beantworten(p_id text, p_neu jsonb, p_dazu jsonb default '[]'::jsonb, p_audit jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_row  record;
  v_voll jsonb;
  v_bew  jsonb;
begin
  select a.value, a.version into v_row from public.app_state a where a.key = 'state:material' for update;
  v_voll := v_row.value::jsonb;
  select coalesce(jsonb_agg(case when x ->> 'id' = p_id then x || p_neu else x end), '[]'::jsonb) into v_bew
    from jsonb_array_elements(v_voll -> 'bewegungen') x;
  v_voll := v_voll || jsonb_build_object('bewegungen', v_bew || coalesce(p_dazu, '[]'::jsonb));

  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:material';
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb) to authenticated;`;
const DEPOT = () => { const v = START(); v.bewegungen.push({ id: "b-depot", artikelId: "art-aud", typ: "ausgabe", menge: 3, baustelle: BS,
  wer: "Mona Lager", empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "depot", ts: "2026-11-10T08:00:00.000Z" }); return v; };
const ANTWORT = { annahme: "abgelehnt", mengeErhalten: 0, empfangBestaetigt: false, empfangBestaetigtVon: "Berta Probe",
  empfangZustand: "einsatzbereit", empfangNotiz: "nicht da", empfangBestaetigtTs: "2026-11-11T10:00:00.000Z" };
const RELIQUAT = [{ id: "b-reliquat", artikelId: "art-aud", typ: "rueckgabe", menge: 3, baustelle: BS, wer: "Berta Probe",
  zustand: "einsatzbereit", quelle: "annahme_abgelehnt", annahmeVon: "b-depot", ts: "2026-11-11T10:00:00.000Z" }];

describe("AUDIT-MAT C1 ④ · la réponse à une Übergabe", () => {
  it("AUS : le chemin d'aujourd'hui (uebergabeBestaetigen, blob) passe", async () => {
    await W.schalter(SCHALTER, null);
    await W.setzen(DEPOT());
    const B = await W.berta();
    const g = await W.geste(() => B.M.uebergabeBestaetigen("b-depot", "Berta Probe", { annahme: "abgelehnt", notiz: "nicht da", zustand: "einsatzbereit" }));
    expect(g.fehler).toBeNull();
    expect(g.s.bewegungen.find((x) => x.id === "b-depot").annahme).toBe("abgelehnt");
    expect(g.s.bewegungen.some((x) => x.annahmeVon === "b-depot" && x.typ === "rueckgabe")).toBe(true);
  }, 300000);

  it("EIN : la porte SANS la greffe 429300 ④ est refusée (42501) ; greffée, elle passe ; le blob, lui, ne passe plus", async () => {
    await W.schalter(SCHALTER, "ein");
    await W.admin("select 1"); await G.db.exec(TUER_STUB);
    await W.setzen(DEPOT());
    let r = await W.rpc(BERTA_U, "material_uebergabe_beantworten", { p_id: "b-depot", p_neu: ANTWORT, p_dazu: RELIQUAT, p_audit: null });
    expect(r.error && r.error.code, JSON.stringify(r.error)).toBe("42501");
    // 429300 rejouée : ④ greffe la porte (marque josan.material_tuer autour de SON écriture)
    await W.admin("reset role"); await spielen(G.db, MIG);
    const def = (await W.admin("select pg_get_functiondef('public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)'::regprocedure) d"))[0].d;
    expect(def).toContain("20261111429300 C1");
    r = await W.rpc(BERTA_U, "material_uebergabe_beantworten", { p_id: "b-depot", p_neu: ANTWORT, p_dazu: RELIQUAT, p_audit: null });
    expect(r.error, JSON.stringify(r.error)).toBeNull();
    let s = await W.server();
    expect(s.bewegungen.find((x) => x.id === "b-depot").annahme).toBe("abgelehnt");
    expect(s.bewegungen.some((x) => x.id === "b-reliquat")).toBe(true);
    // la marque ne survit pas à l'écriture de la porte : un MA ne s'en sert pas ensuite
    const x = await W.breit(rueckSelbst());
    expect(x.error && x.error.code).toBe("42501");
    // le chemin du blob (client à AUS de material:uebergabe_tuer) : refusé à EIN — d'où le prérequis de la fiche
    await W.setzen(DEPOT());
    const B = await W.berta();
    const g = await W.geste(() => B.M.uebergabeBestaetigen("b-depot", "Berta Probe", { annahme: "abgelehnt", notiz: "nicht da", zustand: "einsatzbereit" }));
    s = g.s;
    expect(s.bewegungen.find((y) => y.id === "b-depot").annahme, "le blob ne pose pas la réponse à EIN").toBeUndefined();
    await W.admin("drop function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)");
  }, 300000);
});

describe("AUDIT-MAT C1 ⑤ · rejouable, ROLLBACK", () => {
  it("429300 rejouée : règle et fonctions identiques ; AUS rend l'état d'aujourd'hui", async () => {
    const lire = async () => (await W.admin(`select (select regel::text from public.app_state_ma_schreibregel where muster = 'state:material') r,
      pg_get_functiondef('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)'::regprocedure) p,
      pg_get_functiondef('public.app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb)'::regprocedure) e`))[0];
    const a = await lire();
    await spielen(G.db, MIG);
    expect(await lire()).toEqual(a);
    expect(JSON.parse(a.r).teile.bewegungen.aus).toEqual({ form: "liste", kein_weg: true,
      eigen: ["id:empfaengerId||ohne:empfaengerId||name:wer", "id:empfaengerId||name:empfaenger||name:wer"] });
    await W.schalter(SCHALTER, "ein");
    await neu();
    expect((await W.breit(nullSelbst())).error.code).toBe("42501");
    await W.schalter(SCHALTER, null);
    await neu();
    const x = await W.breit(nullSelbst());
    expect(x.error).toBeNull();
    expect(x.nachher.bewegungen.find((b) => b.id === "b-berta").menge).toBe(0);
  }, 300000);
});
void MONA_U; void KEY;
