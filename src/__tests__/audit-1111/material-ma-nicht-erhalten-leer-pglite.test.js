// ============================================================
//  AUDIT 1111 · MATERIAL A7-leer — banc pglite, sous RLS, VRAI client.
//  Constat M1.ba-05 (navigateur) : sous EIN de read_from["material.ma_nicht_erhalten"]
//  (429305 + 429310), « Material nicht erhalten » (SakraMappe →
//  materialRepository.nichtErhaltenMelden) tombait sur 42501
//  « inventar: neuer Eintrag wird hier nicht angelegt » quand l'article signalé
//  n'est que DÉRIVÉ du catalogue Stammdaten (MATERIAL_STAMMDATEN, logic.js:236).
//
//  CAUSE : CLIENT. `ohneUnberuehrtenKatalog` (repository.js ~l.3053) persistait un
//  article dérivé dès qu'un enregistrement de la geste le RÉFÉRENÇAIT par artikelId,
//  « nichtErhalten » compris. Or R33 : le catalogue dérivé ne s'écrit qu'avec une
//  geste qui le TOUCHE ; un signalement « nicht erhalten » ne modifie aucun article.
//  La règle MA (inventar kein_neu) est juste : un MA ne crée pas d'article.
//  PATCH (express 33a, client, une ligne, l.3056) :
//  -  for (const feld of ["bewegungen", "rueckgaben", "verbrauch", "nichtErhalten"])
//  +  for (const feld of ["bewegungen", "rueckgaben", "verbrauch"])
//
//  Article seulement dérivé (std-erdungsgarnitur, jamais dans inventar ici),
//  ligne state:material PRÉSENTE puis ABSENTE, sous AUS puis sous EIN.
//  Deux mondes, choisis par le dossier des migrations (comme la branche express :
//  `migrationsListe()` joue tout ce qui est dans supabase/migrations) :
//   - A7 (429305 + 429310 présentes, fusion avec m2/zero-a7-express-1111) :
//     AUS refuse PAR nichtErhalten, EIN accepte ; jamais d'article créé ;
//   - prod (migrations absentes) : la règle MA n'a pas de partie nichtErhalten,
//     AUS et EIN refusent — mais PAR nichtErhalten, plus par inventar.
//  ④ le Lager (Mona, drole material) voit toujours le signalement d'un article
//  qui n'existe que dans le catalogue : offeneMeldungen + la source de la file.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { werkbank, START, BS, KEY } from "./_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__auditMatLeer || (globalThis.__auditMatLeer = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { G } = globalThis.__auditMatLeer || (globalThis.__auditMatLeer = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const SCHALTER = "material.ma_nicht_erhalten";
const MIT_A7 = ["20261111429305_m2_material_schalter_form.sql", "20261111429310_m2_material_ma_nicht_erhalten.sql"]
  .every((f) => migrationsListe().includes(f));
const STD = { id: "std-erdungsgarnitur", name: "Erdungsgarnitur" };   // MATERIAL_STAMMDATEN[0], jamais dans inventar ici
const KEIN_NEU = "inventar: neuer Eintrag wird hier nicht angelegt";
const NE_TEIL = "nichtErhalten: dieser Teil wird hier nicht verändert";

const ANTRAG = (artikelId, artikel) => ({ sid: "s-leer", weekTag: "2026-W46", block: 0, tag: 2, datum: "2026-11-11",
  beginn: "07:00", baustelle: BS, artikel, artikelId, menge: 1, person: "Berta Probe", wer: "Berta Probe", rolle: "mitarbeiter" });
const zeile = async () => (await W.admin("select value from public.app_state where key = $1", [KEY]))[0];
/** La ligne state:material remise à `wert` (recréée si un cas l'a retirée). */
const legen = (wert) => W.admin("insert into public.app_state (key, value, version) values ($1, $2, 7) "
  + "on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [KEY, JSON.stringify(wert)]);
const loeschen = async () => { await W.admin("delete from public.app_state where key = $1", [KEY]); expect(await zeile()).toBeUndefined(); };
/** Le geste du client, ligne présente ou non : son erreur, sa valeur, ce que le serveur garde (null : pas de ligne). */
async function melden(artikelId, artikel) {
  const B = await W.berta();
  let fehler = null, wert = null;
  try { wert = await B.M.nichtErhaltenMelden(ANTRAG(artikelId, artikel)); } catch (e) { fehler = String((e && e.message) || e); }
  const z = await zeile();
  return { B, fehler, wert, s: z ? JSON.parse(z.value) : null };
}
const inventarIds = (s) => ((s && s.inventar) || []).map((a) => a.id);

/** Refusé, et refusé PAR la partie nichtErhalten : la geste n'emporte plus l'article dérivé. */
function abgelehntOhneArtikel(g, inventarVorher) {
  expect(g.fehler, "doit être refusé").toContain(NE_TEIL);
  expect(g.fehler).not.toContain(KEIN_NEU);
  expect(g.fehler).not.toContain("inventar");
  expect((g.s && g.s.nichtErhalten) || []).toEqual([]);
  expect(inventarIds(g.s)).toEqual(inventarVorher);
  expect(inventarIds(g.s)).not.toContain(STD.id);
}
/** Accepté, sans créer d'article (le MA ne crée pas d'article, et n'en a pas besoin). */
function angenommenOhneArtikel(g, inventarVorher) {
  expect(g.fehler).toBeNull();
  expect(g.s.nichtErhalten.map((m) => m.id)).toEqual([g.wert && g.wert.id]);
  expect(g.s.nichtErhalten.map((m) => m.artikelId)).toEqual([STD.id]);
  expect(inventarIds(g.s)).toEqual(inventarVorher);
  expect(inventarIds(g.s)).not.toContain(STD.id);
  expect(g.s.audit.some((a) => a.aktion === "material_nicht_erhalten_gemeldet" && a.zielId === g.wert.id)).toBe(true);
  expect(g.B.S.teilAbgelehnteSchreibungen()).toEqual([]);
}
const START_IDS = START().inventar.map((a) => a.id);

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe(`AUDIT-MAT A7-leer ① · AUS (défaut) [${MIT_A7 ? "429305+429310" : "prod"}] : refusé par nichtErhalten, jamais par inventar`, () => {
  beforeAll(async () => { await W.schalter(SCHALTER, null); });

  it("(b) ligne présente, article seulement dérivé des Stammdaten — refusé par nichtErhalten, aucun article créé", async () => {
    await legen(START());
    abgelehntOhneArtikel(await melden(STD.id, STD.name), START_IDS);
  }, 300000);

  it("(a) aucune ligne state:material — refusé par nichtErhalten, aucun article créé", async () => {
    await loeschen();
    const g = await melden(STD.id, STD.name);
    abgelehntOhneArtikel(g, []);
  }, 300000);
});

describe(`AUDIT-MAT A7-leer ② · EIN [${MIT_A7 ? "429305+429310" : "prod"}] : le signalement d'un article DÉRIVÉ ${MIT_A7 ? "passe" : "reste refusé par nichtErhalten (règle absente)"}, sans créer d'article`, () => {
  beforeAll(async () => { await W.schalter(SCHALTER, "ein"); });

  it("(c) témoin : article déjà dans inventar — inventar inchangé", async () => {
    await legen(START());
    const g = await melden("art-aud", "Aud-Kegel");
    if (!MIT_A7) { abgelehntOhneArtikel(g, START_IDS); return; }
    expect(g.fehler).toBeNull();
    expect(g.s.nichtErhalten.map((m) => m.artikelId)).toEqual(["art-aud"]);
    expect(g.s.inventar).toEqual(START().inventar);
    expect(g.B.S.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 300000);

  it("(b) ligne présente, article seulement dérivé des Stammdaten — aucun article créé", async () => {
    await legen(START());
    const g = await melden(STD.id, STD.name);
    if (MIT_A7) angenommenOhneArtikel(g, START_IDS); else abgelehntOhneArtikel(g, START_IDS);
  }, 300000);

  it("(a) aucune ligne state:material — aucun article créé", async () => {
    await loeschen();
    const g = await melden(STD.id, STD.name);
    if (MIT_A7) angenommenOhneArtikel(g, []); else abgelehntOhneArtikel(g, []);
  }, 300000);
});

describe("AUDIT-MAT A7-leer ④ · le Lager voit le signalement d'un article qui n'existe que dans le catalogue", () => {
  const MELDUNG = { id: "ne-leer-1", schluessel: "ne-leer-1", sid: "s-leer", baustelle: BS, datum: "2026-11-11", beginn: "07:00",
    artikel: STD.name, artikelId: STD.id, menge: 1, person: "Berta Probe", gemeldetAm: "2026-11-11T07:00:00.000Z",
    gemeldetVon: "Berta Probe", zurueckgezogen: false };

  async function lagerSieht(erwartetIds) {
    const L = await W.mona();
    const { offeneMeldungen, materialNichtErhaltenQuelle } = await import("../../modules/material/nichterhalten.js");
    const vorher = await zeile();
    const S = await L.M.uebersicht();
    // l'écran Material (MaterialBaustellen) : offeneMeldungen(mat.nichtErhalten, bewegungen, { inventar })
    const offen = offeneMeldungen(S.nichtErhalten, S.bewegungen, { inventar: S.inventar });
    expect(offen.map((m) => [m.id, m.artikelId, m.artikel])).toEqual(erwartetIds.map((id) => [id, STD.id, STD.name]));
    // le catalogue dérivé est LU par le Lager (le juge peut nommer l'article)…
    expect(S.inventar.some((a) => a.id === STD.id && a.name === STD.name)).toBe(true);
    // …la file de la Materialverwaltung porte le nom de l'équipement…
    expect(materialNichtErhaltenQuelle(S.nichtErhalten, S.bewegungen).map((o) => o.title)).toEqual(erwartetIds.map(() => STD.name));
    // …et la lecture n'écrit rien (R33) : l'article n'entre pas dans inventar.
    const nachher = await zeile();
    expect(nachher.value).toBe(vorher.value);
    expect(inventarIds(JSON.parse(nachher.value))).not.toContain(STD.id);
  }

  it("signalement posé dans la ligne (les deux mondes) : offeneMeldungen le compte, la file le nomme", async () => {
    const v = START(); v.nichtErhalten = [MELDUNG];
    await legen(v);
    await lagerSieht([MELDUNG.id]);
  }, 300000);

  it("le Lager signale lui-même (les deux mondes, ligne présente puis absente) : accepté, l'article dérivé n'entre pas dans inventar", async () => {
    for (const [vorher, ids] of [[START(), START_IDS], [null, []]]) {
      if (vorher) await legen(vorher); else await loeschen();
      const L = await W.mona();
      let fehler = null, wert = null;
      try { wert = await L.M.nichtErhaltenMelden({ ...ANTRAG(STD.id, STD.name), wer: "Mona Lager", rolle: "material" }); }
      catch (e) { fehler = String((e && e.message) || e); }
      expect(fehler).toBeNull();
      const s = JSON.parse((await zeile()).value);
      expect(s.nichtErhalten.map((m) => [m.id, m.artikelId])).toEqual([[wert.id, STD.id]]);
      expect(inventarIds(s)).toEqual(ids);
      expect(L.S.teilAbgelehnteSchreibungen()).toEqual([]);
      await lagerSieht([wert.id]);
    }
  }, 300000);

  it(`EIN, vrai geste de Berta sur une ligne présente : ${MIT_A7 ? "le Lager le voit" : "refusé, le Lager ne voit que le signalement déjà posé"}`, async () => {
    await W.schalter(SCHALTER, "ein");
    const v = START(); v.nichtErhalten = [MELDUNG];
    await legen(v);
    const g = await melden(STD.id, STD.name);
    if (!MIT_A7) {
      expect(g.fehler).toContain(NE_TEIL);
      expect(g.fehler).not.toContain("inventar");
      await lagerSieht([MELDUNG.id]);
      return;
    }
    angenommenOhneArtikel({ ...g, s: { ...g.s, nichtErhalten: g.s.nichtErhalten.filter((m) => m.id !== MELDUNG.id) } }, START_IDS);
    expect(g.s.nichtErhalten.map((m) => m.id)).toEqual([MELDUNG.id, g.wert.id]);
    await lagerSieht([MELDUNG.id, g.wert.id]);
  }, 300000);

  it(`EIN, vrai geste de Berta sur une ligne absente : ${MIT_A7 ? "le Lager le voit" : "refusé, le Lager ne voit rien"}`, async () => {
    await W.schalter(SCHALTER, "ein");
    await loeschen();
    const g = await melden(STD.id, STD.name);
    if (!MIT_A7) {
      expect(g.fehler).toContain(NE_TEIL);
      expect(await zeile()).toBeUndefined();
      const L = await W.mona();
      const { offeneMeldungen } = await import("../../modules/material/nichterhalten.js");
      const S = await L.M.uebersicht();
      expect(offeneMeldungen(S.nichtErhalten, S.bewegungen, { inventar: S.inventar })).toEqual([]);
      expect(await zeile()).toBeUndefined();
      return;
    }
    expect(g.fehler).toBeNull();
    await lagerSieht([g.wert.id]);
  }, 300000);
});
