// ============================================================
//  M2.s-edge · 11.11.2026 — push-dispatch, joué en entier (code LIVRÉ).
//   S-EDGE-01 : un abonnement mort (404 / 410) est ARCHIVÉ par la base
//               (push_abos_archivieren), jamais effacé ; RPC absente → marqué.
//   S-EDGE-02 : chaque envoi a un délai (10 s) ; le tour a un budget (100 s) :
//               au-delà, ni envoi ni compte rendu (la réservation expire).
//   S-EDGE-03 : les comptes rendus d'un résumé partent ensemble (N appels,
//               1 vague au lieu de N).
//   S-EDGE-04 : une panne de base ne rend pas son texte brut à l'appelant.
//   Et ce qui doit rester vrai : un avis ne part que vers les appareils de SON
//   destinataire ; sans signature valable, rien ne se passe.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { ladeFunktion, anfrage, ENV, zaehle } from "./_welt.js";

const U1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1", U2 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2", U3 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3";
const ep = (n) => "https://fcm.googleapis.com/fcm/send/" + String(n).padEnd(40, "x");
const zeile = (id, empf, o = {}) => ({ id, empfaenger_id: empf, typ: "nachricht", prioritaet: "info", titel: "Titel " + id,
  inhalt: "Inhalt " + id, quelle_id: "q-" + id, stand: "2026-11-11T08:00:0" + (id.length % 10) + "Z", rest: null, nur_abo: null, ...o });
const KOPF = { "x-push-zeit": "1762850000", "x-push-sig": "a".repeat(64) };

function welt({ faellig, abos, sende, rpc = {} }) {
  const w = { env: { ...ENV, VAPID_PUBLIC_KEY: "BANC-PUB", VAPID_PRIVATE_KEY: "BANC-PRIV" }, gesendet: [] };
  w.webpush = { setVapidDetails() {}, sendNotification: async (sub, payload, opt) => { w.gesendet.push({ endpoint: sub.endpoint, payload: JSON.parse(payload), opt }); return sende ? sende(sub, payload, opt) : {}; } };
  w.rpc = {
    push_dispatch_tor: async () => ({ data: true }),
    push_uhr_melden: async () => ({ data: null }),
    push_faellige_beanspruchen: async () => ({ data: faellig }),
    push_nicht_stoeren_lage: async () => ({ data: [] }),
    push_ergebnis_melden: async () => ({ data: null }),
    push_abos_archivieren: async (a) => ({ data: a.p_ids.length }),
    ...rpc,
  };
  w.tabellen = { push_subscriptions: async (a) => (a.op === "select" ? { data: abos } : { data: null }) };
  return w;
}
const tot = () => { throw Object.assign(new Error("gone"), { statusCode: 410 }); };
afterEach(() => vi.restoreAllMocks());

describe("S-EDGE-01 · un abonnement mort est archivé, jamais effacé", () => {
  it("410 → rpc push_abos_archivieren(ids), aucun DELETE sur push_subscriptions", async () => {
    const w = welt({ faellig: [zeile("n1", U1)], abos: [{ id: "s1", profile_id: U1, endpoint: ep(1), keys: {} }, { id: "s2", profile_id: U1, endpoint: ep(2), keys: {} }],
      sende: (sub) => (sub.endpoint === ep(1) ? tot() : {}) });
    const r = await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    expect(r.status).toBe(200);
    expect(zaehle(w, (l) => l.art === "from" && l.op === "delete")).toBe(0);
    const arch = w.log.filter((l) => l.art === "rpc" && l.name === "push_abos_archivieren");
    expect(arch).toHaveLength(1);
    expect(arch[0].args).toEqual({ p_ids: ["s1"], p_grund: "tot" });
    expect((await r.json()).geloescht).toBe(1);
  });
  it("migration absente (RPC inconnue) → l'abonnement est MARQUÉ (abgelehnt_am), toujours aucun DELETE", async () => {
    const w = welt({ faellig: [zeile("n1", U1)], abos: [{ id: "s1", profile_id: U1, endpoint: ep(1), keys: {} }], sende: tot,
      rpc: { push_abos_archivieren: undefined } });
    const r = await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    expect(r.status).toBe(200);
    expect(zaehle(w, (l) => l.art === "from" && l.op === "delete")).toBe(0);
    const marke = w.log.filter((l) => l.art === "from" && l.op === "update" && l.daten.abgelehnt_am);
    expect(marke).toHaveLength(1);
    expect(marke[0].filter.join(" ")).toContain("s1");
    expect((await r.json()).geloescht).toBe(0);
  });
});

describe("S-EDGE-02 · l'envoi et le tour ont une montre", () => {
  it("chaque envoi porte un délai d'attente de 10 s", async () => {
    const w = welt({ faellig: [zeile("n1", U1)], abos: [{ id: "s1", profile_id: U1, endpoint: ep(1), keys: {} }] });
    await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    expect(w.gesendet).toHaveLength(1);
    expect(w.gesendet[0].opt.timeout).toBe(10000);
  });
  it("budget du tour épuisé : la 3e ligne n'est ni envoyée ni rapportée (elle reste réservée, donc reprise)", async () => {
    let uhr = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => uhr);
    const w = welt({ faellig: [zeile("n1", U1), zeile("n2", U2), zeile("n3", U3)],
      abos: [U1, U2, U3].map((u, i) => ({ id: "s" + i, profile_id: u, endpoint: ep(i), keys: {} })),
      sende: () => { uhr += 60_000; return {}; } });
    const r = await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    const k = await r.json();
    expect(w.gesendet).toHaveLength(2);
    expect(zaehle(w, (l) => l.art === "rpc" && l.name === "push_ergebnis_melden")).toBe(2);
    expect(k.aufgeschoben).toBe(1);
    expect(k.gesendet).toBe(2);
  });
});

describe("S-EDGE-03 · les comptes rendus d'un résumé partent ensemble", () => {
  it("5 lignes d'un même homme : 5 appels (un par ligne), en 1 vague au lieu de 5", async () => {
    const w = welt({ faellig: ["a", "b", "c", "d", "e"].map((i) => zeile("n" + i, U1)), abos: [{ id: "s1", profile_id: U1, endpoint: ep(1), keys: {} }] });
    w.pauseMs = 5;
    await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    expect(w.gesendet).toHaveLength(1);                       // un seul message résumé
    expect(zaehle(w, (l) => l.art === "rpc" && l.name === "push_ergebnis_melden")).toBe(5);
    expect(w.gleichzeitig["rpc:push_ergebnis_melden"]).toBe(5);
  });
});

describe("S-EDGE-04 · pas de texte brut de la base dans la réponse", () => {
  it("la prise échoue → 500, message neutre ; le détail est au journal", async () => {
    const w = welt({ faellig: [], abos: [], rpc: { push_faellige_beanspruchen: async () => ({ error: { message: 'relation "geheim_tabelle" does not exist' } }) } });
    const r = await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    expect(r.status).toBe(500);
    expect(await r.text()).not.toMatch(/geheim_tabelle/);
    expect(w.journal.map((j) => j[1]).join("\n")).toMatch(/geheim_tabelle/);
  });
  it("une exception inattendue → 500 neutre", async () => {
    const w = welt({ faellig: [zeile("n1", U1)], abos: [], rpc: { push_nicht_stoeren_lage: async () => { throw new Error("intern: geheim_detail"); } } });
    const r = await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    expect(r.status).toBe(500);
    expect(await r.text()).not.toMatch(/geheim_detail/);
  });
});

describe("ce qui reste vrai · porte et destinataires", () => {
  it("sans signature / signature refusée par la base : 401, aucune prise", async () => {
    const w = welt({ faellig: [zeile("n1", U1)], abos: [] });
    const f = (await ladeFunktion("push-dispatch"))(w);
    expect((await f(anfrage({}))).status).toBe(401);
    w.rpc.push_dispatch_tor = async () => ({ data: false });
    expect((await f(anfrage({}, { kopf: KOPF }))).status).toBe(401);
    expect(zaehle(w, (l) => l.art === "rpc" && l.name === "push_faellige_beanspruchen")).toBe(0);
  });
  it("l'avis de U1 ne part jamais vers l'appareil de U2, même si la base rend ses abonnements", async () => {
    const w = welt({ faellig: [zeile("n1", U1)], abos: [{ id: "s1", profile_id: U1, endpoint: ep(1), keys: {} }, { id: "s2", profile_id: U2, endpoint: ep(2), keys: {} }] });
    await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    expect(w.gesendet.map((g) => g.endpoint)).toEqual([ep(1)]);
  });
  it("le journal ne porte ni l'adresse de l'appareil ni une clé", async () => {
    const w = welt({ faellig: [zeile("n1", U1)], abos: [{ id: "s1", profile_id: U1, endpoint: ep(1), keys: { p256dh: "BANC-P256", auth: "BANC-AUTH" } }],
      sende: () => { throw Object.assign(new Error("x"), { statusCode: 500 }); } });
    await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF }));
    const j = w.journal.map((x) => x[1]).join("\n");
    expect(j).toMatch(/fcm\.googleapis\.com/);
    expect(j).not.toMatch(/xxxx|BANC-P256|BANC-AUTH|BANC-PRIV|BANC-DIENST/);
  });
});
