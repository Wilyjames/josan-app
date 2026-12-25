// ============================================================
//  t7 · Q5 (13.12.2026) — tableau final, ligne 349 (+ 137 / Q3 O5) : « une seule échelle d'autonomie par ligne du
//  catalogue, réglée par la propriétaire » — les QUATRE exécutants (Ketten, Daueraufträge, Netz, Josan) lisent-ils le
//  niveau de LA MÊME table (zwilling_autonomie), et en tirent-ils le même verdict à leur seuil ?
//  Le contre-audit Q5 disait « zwilling_autonomie_darf n'est appelé par aucun exécutant hors Ketten et Daueraufträge » ;
//  la ligne 137 disait « retour prouvé pour Josan seulement ». Ce banc tranche, sur l'arbre ENTIER des migrations (PGlite)
//  et les vrais modules client (eineHand.js, vollHandeln.js). DONNÉES INVENTÉES (comptes de banc _welt.js).
//   ① clés AUS : aucun des quatre ne lit le catalogue (Ketten et Dauer : null ; Netz : pas de « hand » ; Josan : le befehl tel quel)
//   ② pour chaque niveau 1, 2, 3, 4 posé dans zwilling_autonomie : les quatre lisent CE niveau, et chacun décide à son seuil
//      (Ketten : oui commun dès 3 ; Josan : « nach Ja ausführen » dès 3 ; Dauerauftrag et Netz « Auto » : dès 4)
//   ③ le plafond de la ligne (zwilling_autonomie_grenze) borne les quatre de la même façon
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { handDeckt, dauerauftragHand, HAND_NOETIG_SAMMEL, HAND_NOETIG_ALLEIN } from "../../lib/ketten/eineHand.js";
import { autonomieVon, autonomieAnwenden, VOLL_HANDELN_SCHALTER, AUFTRAG_ZEILEN } from "../../lib/assistent/wissen/vollHandeln.js";
import { STUFE } from "../../lib/assistent/auftraege.js";

const J = (x) => JSON.stringify(x);
const SERVER_AN = { "zwilling:alle_sinne_1213": "an", "zwilling:regler_1213": "an", "netz:stufen_1201": "an", "netz:motor_1201": "an" };
let W, q, als, ROW;

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  als = async (k, sql, p) => {
    await W.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await W.exec("commit");
      return r;
    } catch (e) { await W.exec("rollback"); return `${e.code}`; }
  };
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(SERVER_AN)]);
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'material_qr', 'alle', 3) on conflict (art, element, aktion) do update set stufe = 3");
  const hand = await als("einsatzleiter", "select public.zwilling_eine_hand_lesen() r");
  ROW = {
    kette: hand.kette["neuer_auftrag#3"].katalog_id,
    dauer: hand.dauerauftrag.katalog_id,
    netz: (await q("select katalog_id from public.zwilling_anker where art = 'modell' and element = 'material_qr'"))[0].katalog_id,
    josan: AUFTRAG_ZEILEN.erinnern.zeile,
  };
}, 600000);
afterAll(async () => { if (W) await W.close(); });
afterEach(() => { _readFromFuerBank({}); });

const setzen = async (stufe) => { for (const id of Object.values(ROW)) await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, $2) on conflict (katalog_id) do update set stufe = $2", [id, stufe]); };
const grenze = async (id) => (await q("select public.zwilling_autonomie_grenze($1) g", [id]))[0].g;
const BEFEHL = { titel: "Erinnern", auftrag: { id: "erinnern", titel: "Erinnern", stufe: STUFE.AUSFUEHREN, schritte: [{ text: "Nachricht senden" }] } };
async function vierLesen() {
  const hand = { ...(await als("einsatzleiter", "select public.zwilling_eine_hand_lesen() r")), an: true };
  const netz = (await q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r;
  const welt = { wissen: { zwillingAutonomie: await als("chefin", "select public.zwilling_autonomie_lesen() r") } };
  _readFromFuerBank({ [VOLL_HANDELN_SCHALTER]: "an" });
  const josan = autonomieAnwenden(BEFEHL, { welt });
  return {
    stufe: { kette: hand.kette["neuer_auftrag#3"].stufe, dauer: hand.dauerauftrag.stufe, netz: netz.hand && netz.hand.stufe, josan: autonomieVon("erinnern", welt).stufe },
    darf: { kette: handDeckt(hand, { code: "neuer_auftrag" }, { nr: 3 }), dauer: dauerauftragHand(hand).darf, netz: !!(netz.hand && netz.hand.darf), josan: josan.autonomie.erlaubt },
    josanGelesen: autonomieVon("erinnern", welt).gelesen,
  };
}

describe("Q5 · ligne 349 (+137) — une seule échelle, quatre exécutants", () => {
  it("les quatre lignes existent au catalogue et ne sont pas plafonnées sous 4 (sinon le banc ne prouverait rien)", async () => {
    expect(Object.values(ROW).every((x) => typeof x === "string" && x.length > 0)).toBe(true);
    for (const [wer, id] of Object.entries(ROW)) expect(await grenze(id), wer).toBe(4);
  });

  it("① clés AUS : aucun des quatre ne lit le catalogue", async () => {
    await q("update public.app_config set value = value - 'zwilling:alle_sinne_1213' where key = 'read_from'");
    expect(await als("einsatzleiter", "select public.zwilling_eine_hand_lesen() r")).toBe("55000");
    expect((await q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r).not.toHaveProperty("hand");
    _readFromFuerBank({});
    expect(autonomieAnwenden(BEFEHL, { welt: null })).toBe(BEFEHL);
    await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(SERVER_AN)]);
  });

  it("② niveau par niveau : les quatre lisent LE MÊME niveau, chacun décide à son seuil", async () => {
    for (const stufe of [1, 2, 3, 4]) {
      await setzen(stufe);
      const r = await vierLesen();
      expect(r.stufe, `niveau ${stufe}`).toEqual({ kette: stufe, dauer: stufe, netz: stufe, josan: stufe });
      expect(r.josanGelesen).toBe(true);
      expect(r.darf, `niveau ${stufe}`).toEqual({
        kette: stufe >= HAND_NOETIG_SAMMEL, josan: stufe >= 3, dauer: stufe >= HAND_NOETIG_ALLEIN, netz: stufe >= HAND_NOETIG_ALLEIN });
    }
  });

  it("③ Regler éteint : la même échelle retombe pour tous (niveau de départ, rien en « Auto »)", async () => {
    await setzen(4);
    await q("update public.app_config set value = value - 'zwilling:regler_1213' where key = 'read_from'");
    const hand = { ...(await als("einsatzleiter", "select public.zwilling_eine_hand_lesen() r")), an: true };
    const netz = (await q("select public.netz_motor_stufe('alle', 'material_qr', null, null) r"))[0].r;
    expect(handDeckt(hand, { code: "neuer_auftrag" }, { nr: 3 })).toBe(false);
    expect(dauerauftragHand(hand).darf).toBe(false);
    expect(netz.hand && netz.hand.darf).toBe(false);
    expect(await als("chefin", "select public.zwilling_autonomie_lesen() r")).toBe("55000");   // Josan ne lit rien : il dit « Startwert »
    _readFromFuerBank({ [VOLL_HANDELN_SCHALTER]: "an" });
    expect(autonomieVon("erinnern", { wissen: {} })).toMatchObject({ stufe: 3, gelesen: false });   // 25.12. (vollHandeln.js, startStufe) : ungelesen heißt « nach deinem Ja », nie « Auto » (4)
    await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(SERVER_AN)]);
  });
});
