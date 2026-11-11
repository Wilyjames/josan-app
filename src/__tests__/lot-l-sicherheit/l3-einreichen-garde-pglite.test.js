// ============================================================
//  LOT L · 3 (11.11.2026) — ln_einreichen / tankbeleg_einreichen : la garde
//  « c'est à moi » sautait dès que le JWT ne portait pas `user_role`
//  (« jwt_rolle() null = le serveur ») : un compte CONNECTÉ sans rôle déposait
//  le Tankbeleg d'un autre (et lui faisait porter une dette) ou son LN.
//  20261111111200 : « le serveur » = aucun utilisateur. Et, derrière
//  l'interrupteur read_from.ln_einreichen_streng (AUS par défaut), un compte
//  sans fiche n'est plus pris pour le propriétaire d'un LN sans Sakra.
//  `LOTL_OHNE=1` : sans la migration, ① ② ⑥ sont rouges.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code, KONTEN, MA, schalter } from "./_welt.js";

const MIGRATION = "20261111111200_lot_l_einreichen_garde_ohne_claim.sql";
const u = (n) => `00000000-0000-4000-8000-00001111d0${String(n).padStart(2, "0")}`;
const LN = { ben: u(1), ben2: u(2), frei1: u(3), frei2: u(4), ben3: u(5) };
const ANF = u(10), TX = u(11), TX2 = u(13), ANF2 = u(14), ANF3 = u(15), TX3 = u(16);
let db;
const ln = (wer, id, opt) => code(als(db, wer, () => db.query("select public.ln_einreichen($1, null, null)", [id]), opt));
const beleg = (wer, tx, betrag, opt) => code(als(db, wer, () => db.query("select public.tankbeleg_einreichen($1, $2, $3)", [tx, u(99), betrag]), opt));
const lnStatus = async (id) => (await db.query("select status::text s from public.leistungsnachweise where id = $1", [id])).rows[0].s;
const schulden = async () => (await db.query("select coalesce(sum(betrag), 0)::float8 n from public.ma_konto_bewegungen where mitarbeiter_id = $1", [MA.ben])).rows[0].n;

beforeAll(async () => {
  db = await welt([MIGRATION]);
  // Eva : un compte de bureau dont le drole ne correspond à aucun rôle → aucun
  // droit, et son JWT ne porte pas `user_role` (custom_access_token_hook).
  await db.query("update public.profiles set drole = 'gast', droles = '{}' where id = $1", [KONTEN.eva.sub]);
  await db.query("update public.profiles set rolle = null where id = $1", [KONTEN.eva.sub]);
  for (const [k, id] of Object.entries(LN)) {
    await db.query("insert into public.leistungsnachweise (id, status, sakra_mitarbeiter_id) values ($1, 'angefordert', $2)", [id, k.startsWith("ben") ? MA.ben : null]);
  }
  for (const n of [98, 99]) await db.query("insert into public.dateien (id, bucket, pfad) values ($1, 'bank', $2)", [u(n), "bank/beleg-" + n]);
  for (const [a, t] of [[ANF, TX], [ANF2, TX2]]) {
    await db.query("insert into public.kraftstoff_anfragen (id, mitarbeiter_id, besonderheit, besonderheit_grund) values ($1, $2, true, 'Bank')", [a, MA.ben]);
    await db.query("insert into public.kraftstoff_transaktionen (id, anfrage_id, betrag) values ($1, $2, 50)", [t, a]);
    await db.query("insert into public.tankbelege (transaktion_id, betrag_gesendet, status) values ($1, 50, 'fehlt') on conflict do nothing", [t]);
  }
  // ⓪ (AUS) : une Anfrage d'Anna, pour ne pas toucher au compte de Ben
  await db.query("insert into public.kraftstoff_anfragen (id, mitarbeiter_id, besonderheit, besonderheit_grund) values ($1, $2, true, 'Bank')", [ANF3, MA.anna]);
  await db.query("insert into public.kraftstoff_transaktionen (id, anfrage_id, betrag) values ($1, $2, 50)", [TX3, ANF3]);
  await db.query("insert into public.tankbelege (transaktion_id, betrag_gesendet, status) values ($1, 50, 'fehlt') on conflict do nothing", [TX3]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 3 · interrupteur AUS (défaut) : rien ne change", () => {
  it("⓪ Eva (sans claim) passe encore pour le serveur, comme avant (LN et Tankbeleg d'autrui)", async () => {
    expect(await ln("eva", LN.ben3, { ohneClaim: true })).toBe("ok");
    expect(await lnStatus(LN.ben3)).toBe("eingereicht");
    expect(await beleg("eva", TX3, 50, { ohneClaim: true })).toBe("ok");
  });
});

describe("lot L 3 · un compte sans rôle n'est pas « le serveur » (interrupteur EIN)", () => {
  beforeAll(async () => { await schalter(db, "einreichen_garde_ohne_claim", true); });
  it("le décor : Eva n'a plus aucun rôle", async () => {
    expect((await db.query("select public.rollen_von($1) r", [KONTEN.eva.sub])).rows[0].r).toEqual([]);
  });

  it("① Eva (sans claim) ne dépose pas le Tankbeleg de Ben : pas de dette portée à son compte", async () => {
    const vor = await schulden();
    expect(await beleg("eva", TX, 0, { ohneClaim: true })).toBe("42501");
    expect(await schulden()).toBe(vor);
    expect((await db.query("select status::text s from public.tankbelege where transaktion_id = $1", [TX])).rows[0].s).toBe("fehlt");
  });

  it("② Eva (sans claim) ne passe pas le LN de Ben à « eingereicht »", async () => {
    expect(await ln("eva", LN.ben, { ohneClaim: true })).toBe("42501");
    expect(await lnStatus(LN.ben)).toBe("angefordert");
  });

  it("③ témoin : Anna (Mitarbeiter, claim présent) était déjà refusée", async () => {
    expect(await ln("anna", LN.ben)).toBe("42501");
    expect(await beleg("anna", TX, 0)).toBe("42501");
  });

  it("④ rien ne se retire : Ben dépose SON LN et SON Tankbeleg", async () => {
    expect(await ln("ben", LN.ben)).toBe("ok");
    expect(await lnStatus(LN.ben)).toBe("eingereicht");
    expect(await beleg("ben", TX, 50)).toBe("ok");
    expect(await schulden()).toBe(0);
  });

  it("⑤ le serveur (aucun utilisateur) passe toujours", async () => {
    expect(await code(db.query("select public.ln_einreichen($1, null, null)", [LN.ben2]))).toBe("ok");
    expect(await code(db.query("select public.tankbeleg_einreichen($1, $2, 50)", [TX2, u(98)]))).toBe("ok");
  });

  it("⑥ interrupteur AUS (défaut) : un compte de bureau sans fiche dépose encore un LN sans Sakra — comme aujourd'hui ; EIN : refusé", async () => {
    expect(await ln("probe", LN.frei1), "AUS = le comportement d'avant").toBe("ok");
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"ln_einreichen_streng": "ein"}')
                    on conflict (key) do update set value = public.app_config.value || excluded.value`);
    expect(await ln("probe", LN.frei2)).toBe("42501");
    expect(await lnStatus(LN.frei2)).toBe("angefordert");
    await db.query("update public.app_config set value = value - 'ln_einreichen_streng' where key = 'read_from'");
    expect(await ln("probe", LN.frei2), "bascule arrière : AUS rend le geste").toBe("ok");
  });
});
