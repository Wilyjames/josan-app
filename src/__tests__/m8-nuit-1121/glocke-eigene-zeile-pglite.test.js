// ============================================================
//  NUIT 21.11.2026 (M8.material) — DÉFAUT NON CORRIGÉ, BANC SERVEUR (PGlite, toutes les migrations, RLS, vrais clients).
//  « Material übernommen » a UN id par (position × personne). Quand le Mitarbeiter a pris LUI-MÊME la position par QR
//  (MaterialMaBereich → bewegungBuchen, cloche émise par SON compte vers lui-même), la ligne lui appartient. Une sortie
//  du LAGER vers lui sur la même position (souvent « abgelegt », à confirmer) réémet le même id depuis un AUTRE compte :
//  glocke_senden (E1 ②, « pas d'écrasement entre expéditeurs ») la laisse — la cloche du Lager n'arrive jamais.
//  Données inventées.
//  n°76 (M8.projektierung, repris du bus : travail/M8/NUIT-1121/material/bancs-rouges/) — exception à E1 ② sous
//  la clé AUS `glocke:eigene_zeile_ersetzbar_1121` (migration 20261121130000, écrite et jouée au PGlite seulement,
//  jamais posée) : une ligne émise par son DESTINATAIRE vers lui-même se laisse remplacer. Clé éteinte = aujourd'hui ;
//  une ligne émise par un AUTRE que le destinataire reste protégée, clé allumée comme éteinte (banc inverse).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BS, BERTA_U, MONA_U } from "../audit-1111/_material-ma.js";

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
const SCHALTER = "glocke:eigene_zeile_ersetzbar_1121";
const karte = async (eigene) => { for (const [k, v] of Object.entries(PROD)) await W.schalter(k, v); await W.schalter(SCHALTER, eigene === undefined ? null : eigene); return async () => (await import("../../data/backendFlag.js"))._readFromFuerBank(PROD); };
const zeilen = async () => W.admin("select n.quelle_id, n.text, n.gelesen_am, n.daten, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.typ = 'material_ausgegeben' order by n.created_at");
const ruhig = () => new Promise((r) => { setTimeout(r, 400); });
const LEER = () => ({ ...START(), bewegungen: [] });

beforeAll(async () => { await W.aufbauen(LEER()); }, 300000);
afterAll(async () => { await W.abbauen(); });

const lauf = async (eigene) => {
    const laden = await karte(eigene);
    await W.setzen(LEER()); await W.admin("delete from public.notifications where typ = 'material_ausgegeben'");  // chaque cas part de zéro (base PGlite partagée)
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
    return zwei;
};

describe("NUIT 21.11 · Material — la cloche du Lager après une Mitnahme par QR du même homme (n°76)", () => {
  it("clé « an » : Berta prend 2 par QR (sa cloche, lue) ; le Lager lui en dépose 3 : la cloche du Lager arrive, non lue", async () => {
    const zwei = await lauf("an");
    expect(zwei).toHaveLength(1);
    expect(zwei[0].text, "la cloche dit la sortie du Lager").toContain("3 Stück");
    expect(zwei[0].gelesen_am, "et elle est non lue").toBeNull();
    expect(zwei[0].absender, "l'expéditeur est le Lager").toBe("material");
  }, 300000);
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ['"AN"', "AN"]])
    it(`TÉMOIN — clé éteinte (${name}) : E1 ② d'aujourd'hui, la ligne de Berta reste (lue, « 2 Stück »)`, async () => {
      const zwei = await lauf(wert);
      expect(zwei).toHaveLength(1);
      expect(zwei[0].text).toContain("2 Stück");
      expect(zwei[0].gelesen_am).not.toBeNull();
      expect(zwei[0].absender).toBe("mitarbeiter");
    }, 300000);
  for (const wert of ["an", undefined])
    it(`INVERSE (clé ${wert === undefined ? "absente" : "« an »"}) : une ligne émise par le LAGER vers Berta n'est pas remplacée par Berta`, async () => {
      await karte(wert);
      await W.admin("delete from public.notifications where quelle_id = 'n76-inverse'");
      const glocke = (text) => [{ an: "ma:ma-berta", typ: "material_ausgegeben", id: "n76-inverse", titel: "Material", text, prioritaet: "info", ziel: { view: "konto" } }];
      const a = await W.rpc(MONA_U, "glocke_senden", { p_liste: glocke("vom Lager") });
      expect(a.error).toBeNull();
      const b = await W.rpc(BERTA_U, "glocke_senden", { p_liste: glocke("von Berta") });
      expect(b.error).toBeNull();
      expect(JSON.stringify(b.data && b.data.fremder_absender)).toContain("n76-inverse");
      const z = await W.admin("select n.text, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.quelle_id = 'n76-inverse'");
      expect(z.map((x) => [x.absender, x.text])).toEqual([["material", "vom Lager"]]);
    }, 300000);
});
