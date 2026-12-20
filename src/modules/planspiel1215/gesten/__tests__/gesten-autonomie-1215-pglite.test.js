// ============================================================
//  Planspiel 1215 · H2 — banc PGlite du geste « Wie selbstständig bei diesem Signal » (REPRISE 16.12., Chefin) :
//  le geste de la ville (gesten/autonomie.js) → reglerPorten().autonomieSetzen → zwilling_autonomie_setzen, sur l'arbre ENTIER
//  des migrations (monde src/__tests__/m2-s-droits/_welt.js, comme etape7/__tests__/regler-1213-pglite.test.js).
//   ① régler → lire (zwilling_autonomie_lesen) → la Stufe a changé, le Verlauf du serveur a sa ligne (art autonomie)
//   ② les refus du VRAI serveur, dits en allemand : Administrator 42501, ligne de paie au-dessus de sa Grenze 23514
//  DONNÉES INVENTÉES (comptes de banc) ; aucune personne réelle, aucune donnée de paie lue.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

vi.mock("../../../../lib/verlauf.js", () => ({ logEreignis: async () => {}, verlaufAkteur: () => null }));   // le Verlauf de l'app : hors base ici

import { reglerPorten, REFUS } from "../../../zwillingRegler/etape7/stand.js";
import * as autonomie from "../autonomie.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:regler_1213";
let W;

/** Le rpc de supabase-js, joué dans PGlite sous le compte `k` (arguments nommés, erreur → e.code). */
const rpcAls = (k) => async (name, args = {}) => {
  const n = Object.keys(args);
  if (!/^[a-z_]+$/.test(name) || n.some((x) => !/^p_[a-z_]+$/.test(x))) throw Object.assign(new Error("nom"), { code: "42883" });
  await W.exec("begin");
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await W.query(`select public.${name}(${n.map((x, i) => `${x} => $${i + 1}`).join(", ")}) r`, n.map((x) => args[x]))).rows[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); throw e; }
};

beforeAll(async () => {
  W = await weltAufbauen();
  await W.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [CLE]: "an" })]);
}, 600000);

const ids = async () => (await W.query(`select
  (select id from public.zwilling_katalog where art = 'aktion' and modul <> 'lohn' and domaene <> 'geld' and id not in (select katalog_id from public.zwilling_anker) order by id limit 1) a,
  (select id from public.zwilling_katalog where modul = 'lohn' order by id limit 1) l`)).rows[0];

describe("① régler → lire : la Stufe a changé", () => {
  it("Geschäftsführung : Probe sans écriture, Ja, puis zwilling_autonomie_lesen rend la nouvelle Stufe", async () => {
    const { a } = await ids();
    const P = reglerPorten(rpcAls("chefin"));
    const vor = await P.autonomieLesen();
    expect(vor.darf_autonomie).toBe(true);
    const z0 = vor.zeilen.find((z) => z.id === a);
    expect(z0).toMatchObject({ stufe: 2, grenze: 4 });
    const rechte = { autonomieDarf: vor.darf_autonomie === true };
    // Probe : rien n'est écrit
    const p = autonomie.probe({ id: a, stufe: 1 }, vor);
    expect(p).toMatchObject({ ok: true, geschrieben: false, vorher: 2, nachher: 1 });
    expect((await W.query("select count(*)::int n from public.zwilling_autonomie where katalog_id = $1", [a])).rows[0].n).toBe(0);
    // Ja : le setter réel
    const r = await autonomie.ja({ id: a, stufe: 1 }, { profil: "chefin", rechte, porten: P, lesen: vor });
    expect(r).toMatchObject({ id: a, stufe: 1, vorher: 2 });
    const nach = await P.autonomieLesen();
    expect(nach.zeilen.find((z) => z.id === a)).toMatchObject({ stufe: 1, gesetzt: true });
    const v = (await W.query("select art, vorher, nachher from public.zwilling_regler_verlauf where art = 'autonomie' and ziel = $1", [a])).rows;
    expect(v).toEqual([{ art: "autonomie", vorher: { stufe: 2 }, nachher: { stufe: 1 } }]);
    // « Diese Stufe gilt schon. » avec la nouvelle lecture
    expect(autonomie.probe({ id: a, stufe: 1 }, nach).nein).toBe("Diese Stufe gilt schon.");
  }, 120000);
});

describe("② les refus du serveur", () => {
  it("Administrator : 42501 du serveur (droit prêté localement) ; paie au-dessus de la Grenze : 23514", async () => {
    const { a, l } = await ids();
    const M = reglerPorten(rpcAls("master"));
    const lm = await M.autonomieLesen();
    expect(lm.darf_autonomie).toBe(false);
    // même en contournant le contrôle local (profil chefin prêté), le serveur dit non au compte Administrator
    const r1 = await autonomie.ja({ id: a, stufe: 2 }, { profil: "chefin", rechte: { autonomieDarf: true }, porten: M, lesen: null });
    expect(r1).toMatchObject({ fehler: true, code: "42501" });
    expect(autonomie.neinText(r1)).toBe(REFUS["42501"]);
    const C = reglerPorten(rpcAls("chefin"));
    const r2 = await autonomie.ja({ id: l, stufe: 2 }, { profil: "chefin", rechte: { autonomieDarf: true }, porten: C, lesen: null });
    expect(r2).toMatchObject({ fehler: true, code: "23514" });
    expect(autonomie.neinText(r2)).toBe(REFUS["23514"]);
    expect((await C.autonomieLesen()).zeilen.find((z) => z.id === l)).toMatchObject({ stufe: 1, grenze: 1 });
  }, 120000);
});
