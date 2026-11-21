// ============================================================
//  NUIT 21.11.2026 (M8.material) — DÉFAUT NON CORRIGÉ, BANC SERVEUR (PGlite, toutes les migrations, RLS, vrais clients).
//  « Material übernommen » a UN id par (position × personne). Quand le Mitarbeiter a pris LUI-MÊME la position par QR
//  (MaterialMaBereich → bewegungBuchen, cloche émise par SON compte vers lui-même), la ligne lui appartient. Une sortie
//  du LAGER vers lui sur la même position (souvent « abgelegt », à confirmer) réémet le même id depuis un AUTRE compte :
//  glocke_senden (E1 ②, « pas d'écrasement entre expéditeurs ») la laisse — la cloche du Lager n'arrive jamais.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BS } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8Fremd || (globalThis.__m8Fremd = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8Fremd || (globalThis.__m8Fremd = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);
const PROD = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein",
  "material.ma_bewegungen_eng": "ein" };
const karte = async () => { for (const [k, v] of Object.entries(PROD)) await W.schalter(k, v); return async () => (await import("../../data/backendFlag.js"))._readFromFuerBank(PROD); };
const zeilen = async () => W.admin("select n.quelle_id, n.text, n.gelesen_am, n.daten, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.typ = 'material_ausgegeben' order by n.created_at");
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });
const LEER = () => ({ ...START(), bewegungen: [] });

beforeAll(async () => { await W.aufbauen(LEER()); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("NUIT 21.11 · Material — la cloche du Lager après une Mitnahme par QR du même homme", () => {
  it("Berta prend 2 par QR (sa cloche, lue) ; le Lager lui en dépose 3 : la cloche du Lager doit arriver, non lue", async () => {
    const laden = await karte();
    await W.setzen(LEER());
    const B = await W.berta(); await laden();
    const a = await W.geste(() => B.M.bewegungBuchen({ artikelId: "art-aud", typ: "ausgabe", baustelle: BS, menge: 2,
      wer: "Berta Probe", empfaenger: "Berta Probe", empfaengerId: "ma-berta", clientRequestId: "ruf-qr" }));
    expect(a.fehler).toBeNull();
    await ruhig();
    const eins = await zeilen();
    expect(eins.map((z) => [z.absender, z.text])).toEqual([["mitarbeiter", "Aud-Kegel · 2 Stück · Audit-Stadt — bitte Rückgabe im Blick behalten."]]);
    await W.admin("update public.notifications set gelesen_am = now() where typ = 'material_ausgegeben'");

    const L = await W.mona(); await laden();
    const b = await W.geste(() => L.M.bewegungBuchen({ artikelId: "art-aud", typ: "ausgabe", baustelle: BS, menge: 3,
      wer: "Mona Lager", empfaenger: "Berta Probe", empfaengerId: "ma-berta", uebergabeArt: "depot", clientRequestId: "ruf-lager" }));
    expect(b.fehler).toBeNull();
    await ruhig();
    const zwei = await zeilen();
    expect(zwei).toHaveLength(1);
    expect(zwei[0].text, "la cloche dit la sortie du Lager").toContain("3 Stück");
    expect(zwei[0].gelesen_am, "et elle est non lue").toBeNull();
  }, 300000);
});
