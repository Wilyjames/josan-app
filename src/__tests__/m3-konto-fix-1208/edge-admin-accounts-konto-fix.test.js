// ============================================================
//  M3 konto-fix 1208 — admin-accounts : le compte trouve sa fiche CÔTÉ SERVEUR.
//   B1  réinvitation à l'adresse corrigée : le compte neuf est relié (mitarbeiter_uuid),
//       l'ancien compte jamais ouvert est retiré ; 23505 → 409 akte_hat_konto ;
//   B3  kontoUmhaengen accepte un compte Disposition (double casquette) ;
//   G3  pas d'invitation sur une fiche sortie / désactivée ;
//   G4  pas de réactivation d'un compte dont la fiche est sortie ;
//   G6  le 409 konto_besteht nomme Umhängen / Aktivieren ;
//   G10 kontoUmhaengen refuse une fiche cible sortie.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { welt, rufen, NEU } from "./_edge-welt.js";

const ALT = "55555555-5555-4555-8555-555555555555";
const DISPO = "66666666-6666-4666-8666-666666666666";
const F = (n, x = {}) => ({ id: `f0000000-0000-4000-8000-00000000000${n}`, aktiv: true, austritt: null, deleted_at: null, ...x });

describe("B1 · réinvitation à l'adresse corrigée", () => {
  it("le compte neuf porte mitarbeiter_uuid, l'ancien (jamais ouvert) est retiré", async () => {
    const fichen = { "akte-1": F(1) };
    const w = welt({ fichen,
      profiles: [{ id: ALT, email: "falsch@x.invalid", role: "mitarbeiter", mitarbeiter_id: "akte-1", mitarbeiter_uuid: null, aktiv: true }],
      auth: [{ id: ALT, email: "falsch@x.invalid" }] });
    const r = await rufen(w, { action: "invite", email: "richtig@x.invalid", role: "mitarbeiter", mitarbeiter_id: "akte-1" });
    expect(r.status).toBe(200);
    expect(r.body.ersetzt).toBe(1);
    expect(w.profiles.find((p) => p.id === ALT)).toBeUndefined();
    expect(w.profiles.find((p) => p.id === NEU).mitarbeiter_uuid).toBe(fichen["akte-1"].id);
  });
  it("un 23505 à l'écriture du profil → 409 akte_hat_konto, le compte Auth neuf est repris", async () => {
    const w = welt({ fichen: { "akte-1": F(1) }, upsertFehler: { code: "23505", message: "dup", hint: "" } });
    const r = await rufen(w, { action: "invite", email: "neu@x.invalid", role: "mitarbeiter", mitarbeiter_id: "akte-1" });
    expect([r.status, r.body.grund]).toEqual([409, "akte_hat_konto"]);
    expect(w.auth.some((a) => a.id === NEU)).toBe(false);
  });
});

describe("G3 · invitation d'une fiche sortie", () => {
  it("fiche aktiv=false → 409 akte_ausgetreten, aucun compte", async () => {
    const w = welt({ fichen: { "akte-2": F(2, { aktiv: false }) } });
    const r = await rufen(w, { action: "invite", email: "x@x.invalid", role: "mitarbeiter", mitarbeiter_id: "akte-2" });
    expect([r.status, r.body.grund]).toEqual([409, "akte_ausgetreten"]);
    expect(w.auth.some((a) => a.id === NEU)).toBe(false);
  });
  it("austritt passé → 409 ; austritt aujourd'hui ou futur → 200 (le jour de sortie compte encore)", async () => {
    const r1 = await rufen(welt({ fichen: { "akte-3": F(3, { austritt: "2020-01-31" }) } }),
      { action: "invite", email: "x@x.invalid", role: "mitarbeiter", mitarbeiter_id: "akte-3" });
    expect(r1.status).toBe(409);
    const r2 = await rufen(welt({ fichen: { "akte-3": F(3, { austritt: "2999-01-31" }) } }),
      { action: "invite", email: "x@x.invalid", role: "mitarbeiter", mitarbeiter_id: "akte-3" }, "JWT-VERW");
    expect(r2.status).toBe(200);
  });
  it("fiche inconnue de la base → comme avant (200)", async () => {
    const r = await rufen(welt(), { action: "invite", email: "x@x.invalid", role: "mitarbeiter", mitarbeiter_id: "pas-en-base" });
    expect(r.status).toBe(200);
  });
});

describe("G6 · 409 konto_besteht", () => {
  it("le texte nomme Umhängen et Aktivieren", async () => {
    const w = welt();
    w.createClient = ((orig) => () => { const c = orig(); c.auth.admin.inviteUserByEmail = async () => ({ data: null, error: { status: 422, message: "already registered" } }); return c; })(w.createClient);
    const r = await rufen(w, { action: "invite", email: "x@x.invalid", role: "mitarbeiter", mitarbeiter_id: "pas-en-base" });
    expect([r.status, r.body.grund]).toEqual([409, "konto_besteht"]);
    expect(r.body.error).toMatch(/Umhängen/);
    expect(r.body.error).toMatch(/Aktivieren/);
  });
});

describe("G4 · réactivation", () => {
  const mk = (fiche) => welt({ fichen: { "akte-4": fiche },
    profiles: [{ id: ALT, email: "m@x.invalid", role: "mitarbeiter", mitarbeiter_id: "akte-4", mitarbeiter_uuid: fiche.id, aktiv: false }] });
  it("fiche sortie → 409 akte_ausgetreten, le compte reste désactivé", async () => {
    const w = mk(F(4, { austritt: "2020-01-01" }));
    const r = await rufen(w, { action: "setActive", userId: ALT, aktiv: true });
    expect([r.status, r.body.grund]).toEqual([409, "akte_ausgetreten"]);
    expect(w.profiles.find((p) => p.id === ALT).aktiv).toBe(false);
  });
  it("fiche active → 200 ; désactiver reste toujours permis", async () => {
    const w = mk(F(4));
    expect((await rufen(w, { action: "setActive", userId: ALT, aktiv: true })).status).toBe(200);
    const w2 = mk(F(4, { aktiv: false }));
    expect((await rufen(w2, { action: "setActive", userId: ALT, aktiv: false })).status).toBe(200);
  });
});

describe("B3 / G10 · kontoUmhaengen", () => {
  it("un compte Disposition se relie à une fiche libre (mitarbeiter_uuid posé)", async () => {
    const fichen = { "akte-5": F(5) };
    const w = welt({ fichen, profiles: [{ id: DISPO, email: "d@x.invalid", role: "disposition", drole: "plan", aktiv: true, mitarbeiter_id: null }] });
    const r = await rufen(w, { action: "kontoUmhaengen", userId: DISPO, mitarbeiter_id: "akte-5" });
    expect(r.status).toBe(200);
    expect(r.body.verknuepft).toBe(true);
    const p = w.profiles.find((x) => x.id === DISPO);
    expect([p.role, p.drole, p.mitarbeiter_uuid]).toEqual(["disposition", "plan", fichen["akte-5"].id]);
  });
  it("fiche cible sortie → 409 akte_ausgetreten, rien n'est écrit", async () => {
    const w = welt({ fichen: { "akte-6": F(6, { aktiv: false }) },
      profiles: [{ id: ALT, email: "m@x.invalid", role: "mitarbeiter", mitarbeiter_id: "alt", aktiv: true }] });
    const r = await rufen(w, { action: "kontoUmhaengen", userId: ALT, mitarbeiter_id: "akte-6" });
    expect([r.status, r.body.grund]).toEqual([409, "akte_ausgetreten"]);
    expect(w.profiles.find((p) => p.id === ALT).mitarbeiter_id).toBe("alt");
  });
});
