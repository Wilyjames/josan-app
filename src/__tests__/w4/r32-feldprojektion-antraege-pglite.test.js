// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — migration 20261028020100 : state:antraege.
//  BANC D'ÉGALITÉ : chaque geste réel (abwesenheitTor erfassen/entscheiden,
//  AuFehlt, Zeitbefund eintragen/zurücknehmen, antraegeArchivieren,
//  mitarbeiterUmbenennen, cascade de Baustelle, Speicher), profil par profil —
//  passe pour qui tient sa part (E4), refusé (42501) pour les autres ; la
//  projection garde la base pour ce que la session ne tient pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen } from "./_ma-schreiben.js";
import { r32Base, PROFILE, ok, nein, upsert, aendern } from "./_r32.js";

const MIGRATION = "20261028020100_r32_feldprojektion_antraege.sql";
const A = () => [
  { id: "a-1", name: "Anna  Arndt", maId: "anna-a", typ: "urlaub", von: "2026-11-02", bis: "2026-11-04", status: "eingereicht", erstellt: "2026-10-20" },
  { id: "a-2", name: "Bert Brandt", maId: "bert-b", typ: "krank", von: "2026-10-20", bis: "2026-10-21", status: "genehmigt", quelle: "buero", akteur: "x", fileId: "f-alt", fname: "au.pdf" },
  { id: "a-3", name: "Bert Brandt", typ: "urlaub", von: "2026-12-01", bis: "2026-12-02", status: "genehmigt", baustelleKey: "KW49|2" },
  { id: "a-4", name: "Anna  Arndt", maId: "anna-a", typ: "krank", von: "2026-10-26", bis: "2026-10-27", status: "eingereicht" },
];
const mit = (l, id, f) => l.map((a) => (a.id === id ? f(a) : a));
const G = {
  erfassen: (l) => [...l, { id: "a-n", typ: "urlaub", name: "Bert Brandt", status: "eingereicht", erstellt: "t", von: "2027-01-04", bis: "2027-01-05", detail: "", quelle: "buero" }],
  zbEintragen: (l) => [...l, { id: "a-z", name: "Bert Brandt", maId: "bert-b", typ: "krank", von: "2027-02-01", bis: "2027-02-01", status: "genehmigt", quelle: "buero", akteur: "zb", ts: "t", clientRequestId: null, grund: null }],
  entscheiden: (l) => mit(l, "a-1", (a) => ({ ...a, status: "genehmigt", entschieden: "2026-10-28T08:00:00Z" })),
  ablehnen: (l) => mit(l, "a-4", (a) => ({ ...a, status: "abgelehnt", grund: "zu spät", entschieden: "t" })),
  auNachreichen: (l) => mit(l, "a-4", (a) => ({ ...a, fileId: "f-au", fname: "AU-Bescheinigung", auNachgereicht: { am: "t", von: "x" } })),
  zbZuruecknehmen: (l) => l.filter((a) => a.id !== "a-2"),
  archivieren: (l) => l.map((a) => (a.maId === "anna-a" ? { ...a, deletedAt: "t", archiviertGrund: "mitarbeiter_entfernt" } : a)),
  umbenennen: (l) => l.map((a) => (a.name === "Bert Brandt" ? { ...a, name: "Bert Braun" } : a)),
  kaskade: (l) => l.filter((a) => a.id !== "a-3"),
  speicher: (l) => mit(l, "a-2", (a) => ({ ...a, fileId: null, freigegeben: true })),
  // hors de toute part
  fremdAnlegen: (l) => [...l, { id: "a-x", name: "Anna  Arndt", typ: "urlaub", status: "genehmigt", von: "2027-03-01", bis: "2027-03-02" }],
  fremdLoeschen: (l) => l.filter((a) => a.id !== "a-1"),
  zurueck: (l) => l,
};
const ABW = ["master", "chefin", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "lohn"];
const ZB = ["master", "chefin", "einsatzleiter", "teamleiter", "lohn", "lnb"];
const HALTEN = {
  erfassen: [...new Set([...ABW, ...ZB])],
  zbEintragen: [...new Set([...ABW, ...ZB])],
  entscheiden: ABW,
  ablehnen: ABW,
  auNachreichen: ABW,
  zbZuruecknehmen: ZB,
  archivieren: ["master", "chefin", "verwaltung"],
  umbenennen: ["master", "chefin", "einsatzleiter", "verwaltung", "teamleiter"],
  kaskade: ["master", "chefin", "einsatzleiter"],
  speicher: ["master", "chefin"],
  fremdAnlegen: ["master", "chefin"],
  fremdLoeschen: ["master", "chefin"],
  zurueck: PROFILE,
};

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("state:antraege — chaque geste, chaque profil", () => {
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of PROFILE) {
      const soll = halten.includes(p);
      it(`${p} · ${geste} → ${soll ? "passe" : "refusé"}`, async () => {
        await setzen(db, "state:antraege", A());
        const r = await aendern(db, p, "state:antraege", G[geste]);
        if (!soll) { if (!(r.ok && ohneWirkung(p, G[geste]))) nein(r, p); expect((await lesen(db, "state:antraege")).value).toEqual(A()); return; }
        ok(r, p);
        expect((await lesen(db, "state:antraege")).value).toEqual(gesehen(p, G[geste](A()), A()));   // R3.1 : voir gesehen()
      });
    }
  }
});

describe("la projection : la part tenue passe, le reste garde la base", () => {
  it("l'Einsatzleiter décide depuis un instantané qui ne connaît pas l'archive : la décision passe, l'archive reste", async () => {
    await setzen(db, "state:antraege", G.archivieren(A()));
    ok(await aendern(db, "einsatzleiter", "state:antraege", (l) => G.entscheiden(A())), "einsatzleiter");
    expect((await lesen(db, "state:antraege")).value).toEqual(G.entscheiden(G.archivieren(A())));
  });
  it("la Lohnbuchhaltung décide sur un instantané d'avant le renommage : le nom de la base reste", async () => {
    await setzen(db, "state:antraege", G.umbenennen(A()));
    ok(await aendern(db, "lohn", "state:antraege", () => G.ablehnen(A())), "lohn");
    expect((await lesen(db, "state:antraege")).value).toEqual(gesehen("lohn", G.ablehnen(G.umbenennen(A())), G.umbenennen(A())));
  });
  it("le Teamleiter (zeitbefund) pose une absence et tranche au passage : l'absence passe, la décision non", async () => {
    await setzen(db, "state:antraege", A());
    ok(await aendern(db, "teamleiter", "state:antraege", (l) => G.entscheiden(G.zbEintragen(l))), "teamleiter");
    expect((await lesen(db, "state:antraege")).value).toEqual(G.zbEintragen(A()));
  });
  it("Ganz-Ersetzen : vider la liste — l'Einsatzleiter ne retire que ce que sa part retire, la Geschäftsführung tout", async () => {
    await setzen(db, "state:antraege", A());
    ok(await upsert(db, "einsatzleiter", "state:antraege", []), "einsatzleiter");
    expect((await lesen(db, "state:antraege")).value.map((a) => a.id)).toEqual(["a-1", "a-4"]);
    nein(await upsert(db, "statistiker", "state:antraege", []), "statistiker");
    ok(await upsert(db, "chefin", "state:antraege", []), "chefin");
    expect((await lesen(db, "state:antraege")).value).toEqual([]);
  });
  it("le Mitarbeiter dépose SA demande (trg_15), pas celle d'un autre", async () => {
    await setzen(db, "state:antraege", A());
    ok(await aendern(db, "anna", "state:antraege", (l) => [...l, { id: "a-ma", name: "Anna  Arndt", maId: "anna-a", typ: "urlaub", von: "2027-04-01", bis: "2027-04-02", status: "eingereicht" }]), "anna");
    nein(await aendern(db, "anna", "state:antraege", (l) => [...l, { id: "a-mb", name: "Bert Brandt", maId: "bert-b", typ: "urlaub", status: "eingereicht" }]), "anna");
  });
});

describe("ROUGE sans la migration", () => {
  it("sans 20261028020100, le Statistiker efface les Anträge", async () => {
    const roh = await r32Base({ ohne: [MIGRATION] });
    try {
      await setzen(roh, "state:antraege", A());
      ok(await aendern(roh, "statistiker", "state:antraege", G.fremdLoeschen), "statistiker");
      ok(await upsert(roh, "qm", "state:antraege", []), "qm");
    } finally { await roh.close(); }
  }, 300000);
});

// R3.2 × R3.1 (27.10.2026) — sans personal.gesundheit_lesen (20261027040770), le Krank d'un AUTRE
// se lit sans detail, grund, fileId, fname, auNachgereicht ; l'écriture en part reprend ces champs
// de la base (une demande nouvelle ne les porte pas). Le droit (mesuré sur la base jouée) : master,
// chefin, einsatzleiter, teamleiter, verwaltung. Un geste qui ne touche que ces champs est sans effet.
import { isDeepStrictEqual } from "node:util";
function gesehen(p, neu, alt) {
  if (["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung"].includes(p)) return neu;
  return neu.map((a) => {
    if (a.typ !== "krank") return a;
    const b = alt.find((x) => x.id === a.id) || {};
    const c = { ...a };
    for (const f of ["detail", "grund", "fileId", "fname", "auNachgereicht"]) { if (f in b) c[f] = b[f]; else delete c[f]; }
    return c;
  });
}
function ohneWirkung(p, geste) { return isDeepStrictEqual(gesehen(p, geste(A()), A()), A()); }
