// ============================================================
//  R3.4 · PERF P2 (27.10.2026) — 20261029160400 glocke_unveraendert_lesen.
//  Le trockenlauf de glocke_senden : il doit dire EXACTEMENT ce que
//  glocke_senden ferait, sans rien écrire. Chaque cas : on demande d'abord à
//  la lecture, puis on envoie pour de vrai, et les deux doivent concorder :
//    « unveraendert » ⇔ glocke_senden rend geschrieben 0, unveraendert 1 ;
//    « ohne_empfaenger » ⇔ glocke_senden le nomme dans ohne_empfaenger.
//   ① neuf → non ; réémis tel quel → oui ; « hoch » lu comme « wichtig » ;
//   ② texte, daten ou ziel changés → non ;
//   ③ un NOUVEAU destinataire sans sa ligne → non (la règle est par
//     destinataire, pas par avis) ;
//   ④ retiré → non ; dévié « ma:<ref> sans compte » : non, puis oui ;
//   ⑤ sans clef, « ma:* » hors Disposition : dans aucune liste ; adresse sans
//     personne → ohne_empfaenger ;
//   ⑥ la lecture n'écrit rien ; STABLE, SECURITY DEFINER, anon n'exécute pas.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const U = (n) => `00000000-0000-4000-8000-00000034c4${String(n).padStart(2, "0")}`;
async function als(uid, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const senden = (liste, uid = U(1)) => als(uid, async () => (await q("select public.glocke_senden($1::jsonb) r", [JSON.stringify(liste)]))[0].r);
const lesen = (liste, uid = U(1)) => als(uid, async () => (await q("select public.glocke_unveraendert_lesen($1::jsonb) r", [JSON.stringify(liste)]))[0].r);
const anzahl = async () => Number((await q("select count(*) n from public.notifications"))[0].n);

/** Lecture puis envoi d'UN avis : les deux disent la même chose. Rend le verdict de la lecture. */
async function stimmt(n, uid = U(1)) {
  const vor = await anzahl();
  const l = await lesen([n], uid);
  expect(await anzahl(), "la lecture n'écrit rien").toBe(vor);
  const s = await senden([n], uid);
  const unver = l.unveraendert.includes(n.id);
  expect(unver, JSON.stringify({ l, s })).toBe(s.geschrieben === 0 && s.unveraendert === 1);
  expect(l.ohne_empfaenger.includes(n.id)).toBe((s.ohne_empfaenger || []).includes(n.id));
  return unver ? "unveraendert" : l.ohne_empfaenger.includes(n.id) ? "ohne" : "neu";
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const [n, role, drole, ref] of [[1, "disposition", "verwaltung", null], [2, "mitarbeiter", null, "r34-mitkonto"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [U(n), `r34g${n}@test`]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)",
      [U(n), `r34g${n}@test`, role, drole, ref]);
  }
  await q("insert into public.mitarbeiter (name, source_key) values ('Probe R34 Ohnekonto', 'r34-ohnekonto'), ('Probe R34 Mitkonto', 'r34-mitkonto')");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const A = { id: "r34-g1", an: "dispo:verwaltung", typ: "fuhrpark_tuev", titel: "TÜV fällig", text: "MZ-AB 12", ziel: { view: "fuhrpark" }, deadline: "2026-11-30", fahrzeug: "f-1", prioritaet: "hoch" };

describe("20261029160400 · glocke_unveraendert_lesen = glocke_senden à blanc", () => {
  it("① neuf, puis réémis tel quel ; « hoch » est « wichtig »", async () => {
    expect(await stimmt(A)).toBe("neu");
    expect(await stimmt(A)).toBe("unveraendert");
    expect(await stimmt({ ...A, prioritaet: "wichtig" })).toBe("unveraendert");
    expect(await stimmt({ ...A, created_at: "2026-10-27T10:00:00Z", gelesen_am: "x" })).toBe("unveraendert");
  });

  it("② texte, daten, ziel changés → non", async () => {
    expect(await stimmt({ ...A, text: "MZ-AB 13" })).toBe("neu");
    expect(await stimmt({ ...A, text: "MZ-AB 13" })).toBe("unveraendert");
    expect(await stimmt({ ...A, text: "MZ-AB 13", fahrzeug: "f-2" })).toBe("neu");
    expect(await stimmt({ ...A, text: "MZ-AB 13", fahrzeug: "f-2", ziel: { view: "flotte" } })).toBe("neu");
    expect(await stimmt({ ...A, text: "MZ-AB 13", fahrzeug: "f-2", ziel: { view: "flotte" }, deadline: "2026-12-01" })).toBe("neu");
  });

  it("③ un nouveau destinataire sans sa ligne → non", async () => {
    const B = { ...A, id: "r34-g2" };
    expect(await stimmt(B)).toBe("neu");
    await q("insert into auth.users (id, email) values ($1, 'r34g3@test')", [U(3)]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, 'r34g3@test', 'disposition', 'verwaltung')", [U(3)]);
    expect(await stimmt(B)).toBe("neu");
    expect(await stimmt(B)).toBe("unveraendert");
  });

  it("④ retiré → non ; dévié sans compte : non, puis oui", async () => {
    const C = { ...A, id: "r34-g3" };
    expect(await stimmt(C)).toBe("neu");
    await als(U(1), () => q("select public.glocke_zurueckziehen(array['r34-g3'])"));
    expect(await stimmt(C)).toBe("neu");
    const D = { id: "r34-g4", an: "ma:r34-ohnekonto", typ: "schicht_zuweisung", titel: "Neue Schicht", text: "Mo 07:00", ziel: { tab: "plan" } };
    expect(await stimmt(D)).toBe("neu");
    expect(await stimmt(D)).toBe("unveraendert");
    const E = { id: "r34-g5", an: "ma:r34-mitkonto", typ: "schicht_zuweisung", titel: "Neue Schicht", text: "Di" };
    expect(await stimmt(E)).toBe("neu");
    expect(await stimmt(E)).toBe("unveraendert");
  });

  it("⑤ sans clef et « ma:* » hors Disposition : aucune liste ; personne → ohne_empfaenger", async () => {
    const ohneId = { an: "dispo:verwaltung", typ: "nachricht", titel: "Ohne Schlüssel" };
    expect(await lesen([ohneId])).toEqual({ unveraendert: [], ohne_empfaenger: [] });
    expect(await lesen([{ id: "r34-g6", an: "ma:*", titel: "Alle" }], U(2))).toEqual({ unveraendert: [], ohne_empfaenger: [] });
    expect(await stimmt({ id: "r34-g7", an: "konto:00000000-0000-4000-8000-0000000000ff", typ: "nachricht", titel: "t" })).toBe("ohne");
    expect(await stimmt({ id: "r34-g8", an: "ma:r34-ohnekonto", typ: "dokument_ablauf", titel: "Dein Dokument läuft ab" })).toBe("ohne");
    // un lot : chaque avis à sa place, dans l'ordre
    const r = await lesen([A, { ...A, id: "r34-neu" }, { id: "r34-g7", an: "konto:00000000-0000-4000-8000-0000000000ff", typ: "nachricht", titel: "t" }]);
    expect(r).toEqual({ unveraendert: [], ohne_empfaenger: ["r34-g7"] });   // A a changé depuis ① (texte de ②)
  });

  it("⑥ lecture : STABLE, SECURITY DEFINER, anon n'exécute pas, refus hors session", async () => {
    const [f] = await q("select provolatile, prosecdef from pg_proc where proname = 'glocke_unveraendert_lesen'");
    expect(f).toEqual({ provolatile: "s", prosecdef: true });
    expect((await q("select has_function_privilege('anon', 'public.glocke_unveraendert_lesen(jsonb)', 'execute') a"))[0].a).toBe(false);
    await expect(q("select public.glocke_unveraendert_lesen('[]'::jsonb)")).rejects.toThrow(/Nicht angemeldet/);
  });
});
