// ============================================================
//  LOT L · 2 (11.11.2026) — Schicht-Chat : la politique nachrichten_update
//  laissait tout participant réécrire le message d'un autre (texte, auteur),
//  et écrire dans un fil archivé ; la règle « il est à moi » n'existait qu'à
//  l'écran (chat/logic.js darfBearbeiten). 20261111111100 pose la garde au
//  serveur, pour l'écriture directe du client seulement.
//  `LOTL_OHNE=1` : sans la migration, ① ② ④ sont rouges.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code, KONTEN, schalter } from "./_welt.js";

const MIGRATION = "20261111111100_lot_l_nachrichten_nur_eigene_aendern.sql";
const K = "00000000-0000-4000-8000-00001111c001";
let db, mid;
const text = async () => (await db.query("select text, autor_id from public.nachrichten where id = $1", [mid])).rows[0];
const aendern = (wer, set, p = []) => code(als(db, wer, () => db.query(`update public.nachrichten set ${set} where id = $${p.length + 1}`, [...p, mid])));

beforeAll(async () => {
  db = await welt([MIGRATION]);
  await db.query("insert into public.konversationen (id, typ, status) values ($1, 'schicht', 'aktiv')", [K]);
  for (const n of ["anna", "ben"]) await db.query("insert into public.konversation_teilnehmer (konversation_id, profil_id) values ($1, $2)", [K, KONTEN[n].sub]);
  mid = (await als(db, "anna", () => db.query("insert into public.nachrichten (konversation_id, text) values ($1, 'Bin um 6 Uhr am Tor 3') returning id", [K]))).rows[0].id;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 2 · interrupteur AUS (défaut) : rien ne change", () => {
  it("⓪ Ben (participant) écrit encore sur la ligne d'Anna, comme avant", async () => {
    expect(await aendern("ben", "text = text")).toBe("ok");
    expect((await text()).text).toBe("Bin um 6 Uhr am Tor 3");
  });
});

describe("lot L 2 · on ne réécrit pas la parole d'autrui (interrupteur EIN)", () => {
  beforeAll(async () => { await schalter(db, "nachrichten_nur_eigene", true); });
  it("le décor : le serveur a posé Anna comme auteur", async () => {
    expect((await text()).autor_id).toBe(KONTEN.anna.sub);
  });

  it("① Ben (participant) ne change pas le texte d'Anna", async () => {
    expect(await aendern("ben", "text = 'Komme nicht'")).toBe("42501");
    expect((await text()).text).toBe("Bin um 6 Uhr am Tor 3");
  });

  it("② Ben ne retire pas non plus le message d'Anna, et ne s'en fait pas l'auteur", async () => {
    expect(await aendern("ben", "text = null, zurueckgezogen = true, zurueckgezogen_am = now()")).toBe("42501");
    expect(await aendern("ben", "autor_id = $1", [KONTEN.ben.sub])).toBe("42501");
    expect((await text()).autor_id).toBe(KONTEN.anna.sub);
  });

  it("③ rien ne se retire : Anna corrige son message (les colonnes que l'écran écrit)", async () => {
    expect(await aendern("anna", "text = 'Bin um 6:15 am Tor 3', bearbeitet_am = now()")).toBe("ok");
    expect((await text()).text).toBe("Bin um 6:15 am Tor 3");
  });

  it("④ Anna ne déplace pas son message ni n'en change l'identité", async () => {
    expect(await aendern("anna", "created_at = now() - interval '1 day'")).toBe("42501");
    expect(await aendern("anna", "von_name = 'Tom Leiter'")).toBe("42501");
  });

  it("⑤ le serveur (fonction DEFINER, service) n'est pas jugé par cette garde", async () => {
    await db.query("update public.nachrichten set gepinnt = true where id = $1", [mid]);
    expect((await db.query("select gepinnt from public.nachrichten where id = $1", [mid])).rows[0].gepinnt).toBe(true);
  });

  it("⑥ Anna retire son message (le geste « zurücknehmen » de l'écran) ; puis fil archivé = lecture seule", async () => {
    expect(await aendern("anna", "text = null, datei_id = null, datei_name = null, zurueckgezogen = true, zurueckgezogen_am = now()")).toBe("ok");
    await db.query("update public.konversationen set status = 'archiviert' where id = $1", [K]);
    expect(await aendern("anna", "bearbeitet_am = now()")).toBe("42501");
  });
});
