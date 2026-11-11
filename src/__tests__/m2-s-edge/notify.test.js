// ============================================================
//  M2.s-edge · 11.11.2026 — notify, joué en entier (code LIVRÉ, v11).
//   S-EDGE-05 : les destinataires s'écrivent par vagues de 10 (N appels, mais
//               ⌈N/10⌉ attentes au lieu de N).
//   S-EDGE-06 : un refus de la base se dit (journal, compteur) ; aucune ligne
//               écrite = 500, sans le texte brut de la base ni l'avis au journal.
//   Et ce qui doit rester vrai : sans jeton 401, compte désactivé 403, un
//   Mitarbeiter n'écrit ni à toute la maison ni à un inconnu ; deux appels du
//   même avis portent la MÊME clé (quelle_id) : la base n'en garde qu'un.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { ladeFunktion, anfrage, ENV, zaehle } from "./_welt.js";

const uid = (n) => "bbbbbbbb-bbbb-4bbb-8bbb-" + String(n).padStart(12, "0");
const DISPO = uid(1), MA = uid(2), AUS = uid(3), FREMD = uid(99);

function welt({ empfaenger = 25, upsert } = {}) {
  const profile = {
    [DISPO]: { id: DISPO, aktiv: true, role: "disposition", mitarbeiter_id: null },
    [MA]: { id: MA, aktiv: true, role: "mitarbeiter", mitarbeiter_id: "m02" },
    [AUS]: { id: AUS, aktiv: false, role: "disposition", mitarbeiter_id: null },
  };
  const w = { env: ENV, jwts: { "J-DISPO": DISPO, "J-MA": MA, "J-AUS": AUS } };
  w.tabellen = {
    profiles: async (a) => {
      const perId = a.filter.find((f) => f.startsWith("eq id "));
      if (a.einzel && perId) return { data: [profile[perId.slice(6)]].filter(Boolean) };
      return { data: Array.from({ length: empfaenger }, (_, i) => ({ id: uid(1000 + i) })) };
    },
    notifications: async () => ({ data: null, count: 0 }),
    chat_kv_nachrichten: async () => ({ data: [] }),
  };
  w.rpc = {
    notification_upsert: upsert || (async () => ({ data: "id" })),
    notify_ma_teilnehmer: async () => ({ data: [] }),
  };
  return w;
}
const avis = (o = {}) => ({ an: "dispo", titel: "Banc-Titel-XYZ", text: "Banc-Text-XYZ", typ: "nachricht", id: "banc-1", ...o });
const upserts = (w) => w.log.filter((l) => l.art === "rpc" && l.name === "notification_upsert");

describe("S-EDGE-05 · les destinataires par vagues", () => {
  it("25 destinataires : 25 appels, 10 en même temps (avant : 1)", async () => {
    const w = welt({ empfaenger: 25 }); w.pauseMs = 5;
    const r = await (await ladeFunktion("notify"))(w)(anfrage(avis(), { jwt: "J-DISPO" }));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, empfaenger: 25 });
    expect(upserts(w)).toHaveLength(25);
    expect(w.gleichzeitig["rpc:notification_upsert"]).toBe(10);
    expect(new Set(upserts(w).map((l) => l.args.p_empfaenger)).size).toBe(25);   // chacun une fois
  });
});

describe("S-EDGE-06 · un refus de la base ne se tait plus", () => {
  it("toutes les écritures échouent → 500, message neutre, motif au journal sans l'avis", async () => {
    const w = welt({ empfaenger: 3, upsert: async () => ({ error: { message: "permission denied for geheim_tabelle" } }) });
    const r = await (await ladeFunktion("notify"))(w)(anfrage(avis(), { jwt: "J-DISPO" }));
    expect(r.status).toBe(500);
    const t = await r.text();
    expect(t).not.toMatch(/geheim_tabelle/);
    expect(JSON.parse(t).fehlgeschlagen).toBe(3);
    const j = w.journal.map((x) => x[1]).join("\n");
    expect(j).toMatch(/geheim_tabelle/);
    expect(j).not.toMatch(/Banc-Titel-XYZ|Banc-Text-XYZ|BANC-DIENST/);
  });
  it("une écriture sur trois échoue → 200, et la réponse le compte", async () => {
    let i = 0;
    const w = welt({ empfaenger: 3, upsert: async () => (++i === 2 ? { error: { message: "x" } } : { data: "id" }) });
    const r = await (await ladeFunktion("notify"))(w)(anfrage(avis(), { jwt: "J-DISPO" }));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, empfaenger: 2, fehlgeschlagen: 1 });
  });
  it("personne à l'adresse → 200, 0 destinataire (ce n'est pas une panne)", async () => {
    const w = welt({ empfaenger: 0 });
    const r = await (await ladeFunktion("notify"))(w)(anfrage(avis(), { jwt: "J-DISPO" }));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, empfaenger: 0 });
  });
});

describe("ce qui reste vrai · porte, adresses, idempotence", () => {
  it("sans jeton / jeton inconnu : 401, la base n'est pas touchée", async () => {
    const w = welt();
    const f = (await ladeFunktion("notify"))(w);
    expect((await f(anfrage(avis()))).status).toBe(401);
    expect((await f(anfrage(avis(), { jwt: "J-FAUX" }))).status).toBe(401);
    expect(zaehle(w, (l) => l.art === "from" || l.art === "rpc")).toBe(0);
  });
  it("compte désactivé : 403, rien n'est écrit", async () => {
    const w = welt();
    const r = await (await ladeFunktion("notify"))(w)(anfrage(avis(), { jwt: "J-AUS" }));
    expect(r.status).toBe(403);
    expect(upserts(w)).toHaveLength(0);
  });
  it("un Mitarbeiter : toute la maison (ma:*) 403, un compte inconnu de lui 403, la Disposition oui", async () => {
    const w = welt({ empfaenger: 2 });
    const f = (await ladeFunktion("notify"))(w);
    expect((await f(anfrage(avis({ an: "ma:*" }), { jwt: "J-MA" }))).status).toBe(403);
    expect((await f(anfrage(avis({ an: "konto:" + FREMD }), { jwt: "J-MA" }))).status).toBe(403);
    expect((await f(anfrage(avis({ an: "ma:m77" }), { jwt: "J-MA" }))).status).toBe(403);
    expect(upserts(w)).toHaveLength(0);
    expect((await f(anfrage(avis({ an: "dispo" }), { jwt: "J-MA" }))).status).toBe(200);
    expect(upserts(w)).toHaveLength(2);
  });
  it("le même avis rejoué (délai dépassé, relance) porte la même clé et le même auteur", async () => {
    const w = welt({ empfaenger: 1 });
    const f = (await ladeFunktion("notify"))(w);
    await f(anfrage(avis(), { jwt: "J-DISPO" }));
    await f(anfrage(avis(), { jwt: "J-DISPO" }));
    const [a, b] = upserts(w).map((l) => l.args);
    expect(a.p_quelle_id).toBe("banc-1");
    expect(b).toEqual(a);
    expect(a.p_absender).toBe(DISPO);
  });
  it("entrées bornées : titre 200, texte 600, clé 160, ziel trop gros écarté, type inconnu → nachricht", async () => {
    const w = welt({ empfaenger: 1 });
    await (await ladeFunktion("notify"))(w)(anfrage(avis({ titel: "T".repeat(999), text: "X".repeat(9999), id: "i".repeat(999),
      ziel: { gross: "z".repeat(5000) }, typ: "recht_erfunden", prioritaet: "ganz_oben" }), { jwt: "J-DISPO" }));
    const a = upserts(w)[0].args;
    expect([a.p_titel.length, a.p_text.length, a.p_quelle_id.length]).toEqual([200, 600, 160]);
    expect(a.p_ziel).toBeNull();
    expect(a.p_typ).toBe("nachricht");
    expect(a.p_prioritaet).toBe("info");
  });
});
