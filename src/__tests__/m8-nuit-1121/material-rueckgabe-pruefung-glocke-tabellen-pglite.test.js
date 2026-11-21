// ============================================================
//  NUIT 21.11.2026 (M8.material, pour le lot n°80, clé G1c) — « MATERIAL-RÜCKGABE PRÜFEN » TOMBE À LA DÉCISION,
//  SUR LE CHEMIN TABLES (celui de la prod), EN QUATRE PARTIES.
//
//  La cloche `dispo:material` « Material-Rückgabe prüfen » est émise par le compte du MITARBEITER qui rend (Berta).
//  Sous la clé `material:rueckgabe_pruefung_glocke_1121` elle porte l'id de SA Rückgabe (`mat-rg-pruefung:<id>`), et
//  la décision du Lager la retire. Ce banc prouve, dans la forme demandée par CTRL (modèle fffd933392) :
//   (a) le retrait part de la VRAIE session du rôle qui décide (Mona, Lager), par le vrai materialRepository, et pose
//       `zurueckgezogen_am` sur la ligne de CETTE Rückgabe ;
//   (b) contre-cas : l'autre Rückgabe du même Mitarbeiter, et celle d'un AUTRE Mitarbeiter (Dora), restent vivantes ;
//   (c) témoins, clé éteinte (absente, "", "aus", "ein", true, "AN") : la porte des cloches n'est pas appelée à la
//       décision, la ligne reste vivante ;
//   (d) la morsure : le cas (a) avec la carte à « aus » rend un rouge (joué hors commit, dit dans le RENDU).
//  PGlite, TOUTES les migrations, RLS par compte, clients réels (storage.js, materialRepository, notificationsRepository
//  non simulé). Harnais : audit-1111/_material-ma.js. BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8RgTab || (globalThis.__m8RgTab = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8RgTab || (globalThis.__m8RgTab = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const KLE = "material:rueckgabe_pruefung_glocke_1121";
// la carte de la prod pour les cloches (cartes 1121T0003Z), comme le banc voisin material-rueckgabe-pruefung-glocke-pglite
const PROD = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein",
  "material.ma_bewegungen_eng": "ein" };
/** Pose la carte au serveur (valeur JSON telle quelle : `true` reste un booléen) ; `undefined` = clé absente. */
const karte = async (wert) => {
  for (const [k, v] of Object.entries(PROD)) await W.schalter(k, v);
  await W.schalter(KLE, null);
  if (wert !== undefined) await W.admin("update public.app_config set value = value || jsonb_build_object($1::text, $2::jsonb) where key = 'read_from'", [KLE, JSON.stringify(wert)]);
  const K = { ...PROD, ...(wert !== undefined ? { [KLE]: wert } : {}) };
  return async () => (await import("../../data/backendFlag.js"))._readFromFuerBank(K);
};
const zeilen = async () => W.admin("select n.quelle_id, n.an, n.titel, n.zurueckgezogen_am from public.notifications n where n.typ = 'material_rueckgabe_pruefung' order by n.created_at");
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });
const BERTA = { maId: "ma-berta", maName: "Berta Probe" }, DORA = { maId: "ma-dora", maName: "Dora Probe" };
const rueckgabe = (wer, menge, foto) => ({ artikelId: "art-aud", baustelle: BS, menge, ...wer, fotoId: "foto-rg-" + foto });
/** START, plus une sortie de matériel pour Dora (un autre Mitarbeiter, sans compte : sa Rückgabe se saisit au Lager). */
const WELT = () => { const s = START(); s.bewegungen = [...s.bewegungen, { id: "b-dora", artikelId: "art-aud", typ: "ausgabe", menge: 3, baustelle: BS, wer: "Lager Test",
  empfaenger: DORA.maName, empfaengerId: DORA.maId, uebergabeArt: "direkt", ts: "2026-11-02T08:30:00.000Z" }]; return s; };
const neueRg = (vorher, s) => s.rueckgaben.filter((r) => r.status === "pruefung" && !vorher.includes(r.id));

beforeAll(async () => { await W.aufbauen(START()); }, 300000);
afterAll(async () => { await W.abbauen(); });

/** Trois Rückgaben en Prüfung : Berta ×2 (sa session), Dora ×1 (session du Lager). Rend leurs ids et la session de Mona. */
async function dreiRueckgaben(laden) {
  await W.setzen(WELT());
  await W.admin("delete from public.notifications where typ = 'material_rueckgabe_pruefung'");
  const B = await W.berta(); await laden();
  const g1 = await W.geste(() => B.M.rueckgabeEinreichen(rueckgabe(BERTA, 2, "b1")));
  expect(g1.fehler).toBeNull();
  const [rg1] = neueRg([], g1.s).map((r) => r.id);
  const g2 = await W.geste(() => B.M.rueckgabeEinreichen(rueckgabe(BERTA, 1, "b2")));
  expect(g2.fehler).toBeNull();
  const [rg2] = neueRg([rg1], g2.s).map((r) => r.id);
  const L = await W.mona(); await laden();
  const g3 = await W.geste(() => L.M.rueckgabeEinreichen(rueckgabe(DORA, 1, "d1")));
  expect(g3.fehler, "la Rückgabe de Dora, saisie au Lager").toBeNull();
  const [rg3] = neueRg([rg1, rg2], g3.s).map((r) => r.id);
  await ruhig();
  return { rg1, rg2, rg3, L };
}
const entscheiden = (L, id) => W.geste(() => L.M.rueckgabeEntscheiden({ id, status: "akzeptiert", wer: "Mona Lager", rolle: "material" }));

describe("NUIT 21.11 · lot n°80, chemin TABLES — « Material-Rückgabe prüfen » tombe à la décision du Lager", () => {
  it("clé « an » : (a) la décision de Mona retire la ligne de CETTE Rückgabe ; (b) l'autre Rückgabe de Berta et celle de Dora restent", async () => {
    const laden = await karte("an");
    const { rg1, rg2, rg3, L } = await dreiRueckgaben(laden);
    const an = (await import("../../data/backendFlag.js")).schalterAn(KLE);
    const vor = await zeilen();
    const e = await entscheiden(L, rg1);
    await ruhig();
    const nach = Object.fromEntries((await zeilen()).map((z) => [z.quelle_id, z.zurueckgezogen_am]));
    expect(an, "la clé est lue allumée").toBe(true);
    // trois cloches, chacune à l'id de SA Rückgabe, vivantes, chez le Lager
    expect(vor.map((z) => z.quelle_id).sort()).toEqual([rg1, rg2, rg3].map((id) => "mat-rg-pruefung:" + id).sort());
    expect(vor.every((z) => z.an === "dispo:material" && z.titel === "Material-Rückgabe prüfen" && z.zurueckgezogen_am == null)).toBe(true);
    // (a)
    expect(e.fehler).toBeNull();
    expect(e.s.rueckgaben.find((r) => r.id === rg1).status).toBe("akzeptiert");
    expect(nach["mat-rg-pruefung:" + rg1], "zurueckgezogen_am posé par la session du Lager").not.toBeNull();
    // (b)
    expect(nach["mat-rg-pruefung:" + rg2], "l'autre Rückgabe du même Mitarbeiter reste").toBeNull();
    expect(nach["mat-rg-pruefung:" + rg3], "la Rückgabe d'un autre Mitarbeiter reste").toBeNull();
    expect(Object.keys(nach)).toHaveLength(3);
  }, 300000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la décision n'appelle pas la porte des cloches, la cloche reste vivante — l'app d'hier`, async () => {
      const laden = await karte(wert);
      const { rg1, L } = await dreiRueckgaben(laden);
      const BF = await import("../../data/backendFlag.js");
      const N = await import("../../modules/notifications/repository.js");
      const tuer = vi.spyOn(N.notificationsRepository, "zurueckziehen");
      const tuerAlle = vi.spyOn(N.notificationsRepository, "zurueckziehenAlle");
      const e = await entscheiden(L, rg1);
      await ruhig();
      const rufe = [...tuer.mock.calls, ...tuerAlle.mock.calls].map((c) => JSON.stringify(c[0])).filter((x) => x.includes("mat-rg-pruefung"));
      tuer.mockRestore(); tuerAlle.mockRestore();
      const z = await zeilen();
      expect(BF.schalterAn(KLE)).toBe(false);
      expect(e.fehler).toBeNull();
      expect(e.s.rueckgaben.find((r) => r.id === rg1).status).toBe("akzeptiert");
      expect(rufe, "la porte n'est pas appelée").toEqual([]);
      expect(z.some((x) => String(x.quelle_id || "").includes("mat-rg-pruefung")), "pas d'id propre clé éteinte").toBe(false);
      expect(z.length, "les trois cloches sont là").toBe(3);
      expect(z.every((x) => x.zurueckgezogen_am == null), "aucune n'est retirée").toBe(true);
    }, 300000);
});
