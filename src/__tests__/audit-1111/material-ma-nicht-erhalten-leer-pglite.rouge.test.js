// ============================================================
//  AUDIT 1111 · MATERIAL A7-leer — banc pglite, sous RLS, VRAI client.
//  Constat M1.ba-05 (navigateur) : sous EIN de read_from["material.ma_nicht_erhalten"]
//  (429305 + 429310), « Material nicht erhalten » (SakraMappe →
//  materialRepository.nichtErhaltenMelden) tombe sur 42501
//  « inventar: neuer Eintrag wird hier nicht angelegt » quand l'article signalé
//  n'est que DÉRIVÉ du catalogue Stammdaten (MATERIAL_STAMMDATEN, logic.js:236).
//  (a) aucune ligne state:material (nouveau tenant) ;
//  (b) ligne présente, article seulement dérivé (cas prod réel) ;
//  (c) témoin : article déjà dans inventar — passe.
//
//  CAUSE : CLIENT. `ohneUnberuehrtenKatalog` (repository.js ~l.3053) persiste un
//  article dérivé dès qu'un enregistrement de la geste le RÉFÉRENCE par artikelId,
//  « nichtErhalten » compris. Or R33 : le catalogue dérivé ne s'écrit qu'avec une
//  geste qui le TOUCHE ; un signalement « nicht erhalten » ne modifie aucun article
//  (le juge lit l'article par artikelId OU par nom, avec le catalogue dérivé au
//  besoin). La règle MA (inventar kein_neu) est juste : un MA ne crée pas d'article.
//
//  PATCH CLIENT ATTENDU (src/modules/material/repository.js, ohneUnberuehrtenKatalog) :
//  -  for (const feld of ["bewegungen", "rueckgaben", "verbrauch", "nichtErhalten"])
//  +  for (const feld of ["bewegungen", "rueckgaben", "verbrauch"])
//  (nichtErhalten ne « touche » pas l'article : il ne l'emporte pas dans inventar.)
//  Rouge sur la prod tant que ce patch n'est pas posé. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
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
const STD = { id: "std-erdungsgarnitur", name: "Erdungsgarnitur" };   // MATERIAL_STAMMDATEN[0], jamais dans inventar ici

const melden = (B, artikelId, artikel) => W.geste(() => B.M.nichtErhaltenMelden({ sid: "s-leer", weekTag: "2026-W46", block: 0, tag: 2,
  datum: "2026-11-11", beginn: "07:00", baustelle: BS, artikel, artikelId, menge: 1, person: "Berta Probe",
  wer: "Berta Probe", rolle: "mitarbeiter" }));
const zeile = async () => (await W.admin("select value from public.app_state where key = $1", [KEY]))[0];

beforeAll(async () => { await W.aufbauen(START()); await W.schalter(SCHALTER, "ein"); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("AUDIT-MAT A7-leer · EIN : le signalement d'un article DÉRIVÉ passe, sans créer d'article", () => {
  it("(c) témoin : article déjà dans inventar — accepté, inventar inchangé", async () => {
    await W.setzen(START());
    const B = await W.berta();
    const g = await melden(B, "art-aud", "Aud-Kegel");
    expect(g.fehler).toBeNull();
    expect(g.s.nichtErhalten.map((m) => m.artikelId)).toEqual(["art-aud"]);
    expect(g.s.inventar).toEqual(START().inventar);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 300000);

  it("(b) ligne présente, article seulement dérivé des Stammdaten — accepté, aucun article créé", async () => {
    await W.setzen(START());
    const B = await W.berta();
    const g = await melden(B, STD.id, STD.name);
    expect(g.fehler).toBeNull();
    expect(g.s.nichtErhalten.map((m) => m.artikelId)).toEqual([STD.id]);
    expect(g.s.inventar).toEqual(START().inventar);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 300000);

  it("(a) aucune ligne state:material — accepté, aucun article créé", async () => {
    await W.admin("delete from public.app_state where key = $1", [KEY]);
    expect(await zeile()).toBeUndefined();
    const B = await W.berta();
    let fehler = null, wert = null;
    try { wert = await B.M.nichtErhaltenMelden({ sid: "s-leer", weekTag: "2026-W46", block: 0, tag: 2, datum: "2026-11-11",
      beginn: "07:00", baustelle: BS, artikel: STD.name, artikelId: STD.id, menge: 1, person: "Berta Probe",
      wer: "Berta Probe", rolle: "mitarbeiter" }); } catch (e) { fehler = String((e && e.message) || e); }
    const z = await zeile();
    const s = z && JSON.parse(z.value);
    expect(fehler).toBeNull();
    expect(s && s.nichtErhalten.map((m) => m.id)).toEqual([wert && wert.id]);
    expect(s.inventar || []).toEqual([]);
    expect(B.S.teilAbgelehnteSchreibungen()).toEqual([]);
  }, 300000);
});
