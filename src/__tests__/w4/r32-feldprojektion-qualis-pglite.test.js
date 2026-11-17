// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — migration 20261028020000 : state:qualis.
//  BANC D'ÉGALITÉ : chaque geste réel (ZertPflege, nachweiseArchivieren,
//  SaatPanel, réécriture de la valeur lue), profil par profil — passe pour
//  qui le tient (E4 : nachweise.write ∪ domaines plan/verwaltung ; archiver :
//  domaine verwaltung ; saat-* et valeur entière : config.write), refusé
//  (42501) pour les autres. La projection : la part tenue passe, le reste
//  garde la valeur de la base. Le Mitarbeiter reste jugé par trg_15.
//  Puis le banc ROUGE sans la migration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, upsert, aendern, R32_MIGRATIONEN } from "./_ma-schreiben.js";
import { r32Base, PROFILE, ok, nein } from "./_r32.js";

const MIGRATION = "20261028020000_r32_feldprojektion_qualis.sql";
const Q = () => [
  { id: "q-anna", maId: "anna-a", name: "Ersthelfer", ablauf: "2027-01-01", fileId: "f-1", fname: "eh.pdf" },
  { id: "q-bert", maId: "bert-b", name: "SiPo", ablauf: "2026-12-01", deletedAt: "2026-10-01", archiviertGrund: "mitarbeiter_entfernt" },
  { id: "saat-1", maId: "saat-ma", name: "Saat" },
];
const G = {
  zertAdd: (l) => [...l, { id: "q-neu", maId: "bert-b", name: "Gabelstapler", ablauf: "2028-01-01", fileId: "f-2", fname: "g.pdf", von: "Disposition" }],
  zertDel: (l) => l.filter((q) => q.id !== "q-anna"),
  archivieren: (l) => l.map((q) => (q.maId === "anna-a" ? { ...q, deletedAt: "2026-10-28", archiviertGrund: "mitarbeiter_entfernt" } : q)),
  saatWeg: (l) => l.filter((q) => !q.id.startsWith("saat-")),
  zurueck: (l) => l,
};
const HALTEN = {
  zertAdd: ["master", "chefin", "einsatzleiter", "verwaltung"],
  zertDel: ["master", "chefin", "einsatzleiter", "verwaltung"],
  archivieren: ["master", "chefin", "verwaltung"],
  saatWeg: ["master", "chefin"],
  zurueck: PROFILE,
};

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("state:qualis — chaque geste, chaque profil", () => {
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of PROFILE) {
      const soll = halten.includes(p);
      it(`${p} · ${geste} → ${soll ? "passe" : "refusé"}`, async () => {
        await setzen(db, "state:qualis", Q());
        const r = await aendern(db, p, "state:qualis", G[geste]);
        if (!soll) { nein(r, p); expect((await lesen(db, "state:qualis")).value).toEqual(Q()); return; }
        ok(r, p);
        expect((await lesen(db, "state:qualis")).value).toEqual(G[geste](Q()));
      });
    }
  }
});

describe("la projection : la part tenue passe, le reste garde la base", () => {
  it("l'Einsatzleiter pose un titre depuis un instantané qui désarchive Bert : le titre passe, l'archive reste", async () => {
    await setzen(db, "state:qualis", Q());
    const r = await aendern(db, "einsatzleiter", "state:qualis", (l) => G.zertAdd(l.map((q) => {
      if (q.id !== "q-bert") return q;
      const rest = { ...q }; delete rest.deletedAt; delete rest.archiviertGrund; return rest; })));
    ok(r, "einsatzleiter");
    expect((await lesen(db, "state:qualis")).value).toEqual(G.zertAdd(Q()));
  });
  it("la Verwaltung pose un titre saat-* : refusé tout entier ; avec un vrai titre, seul le vrai passe", async () => {
    await setzen(db, "state:qualis", Q());
    nein(await aendern(db, "verwaltung", "state:qualis", (l) => [...l, { id: "saat-2", maId: "x" }]), "verwaltung");
    ok(await aendern(db, "verwaltung", "state:qualis", (l) => [...G.zertAdd(l), { id: "saat-2", maId: "x" }]), "verwaltung");
    expect((await lesen(db, "state:qualis")).value).toEqual(G.zertAdd(Q()));
  });
  it("un retrait refusé reprend SA place dans la liste", async () => {
    await setzen(db, "state:qualis", Q());
    ok(await aendern(db, "einsatzleiter", "state:qualis", (l) => [l[0], { ...l[2], name: "x" }]), "einsatzleiter");
    // saat-1 : ni retirable ni modifiable par l'Einsatzleiter → la base ; q-bert retiré (nachweise)
    expect((await lesen(db, "state:qualis")).value.map((q) => q.id)).toEqual(["q-anna", "saat-1"]);
    expect((await lesen(db, "state:qualis")).value[1].name).toBe("x");   // le champ d'un saat-* suit « nachweise »
  });
  it("Ganz-Ersetzen : l'Einsatzleiter ne vide que SES titres (saat-* reste), le Statistiker rien, la Geschäftsführung (config.write) restaure", async () => {
    await setzen(db, "state:qualis", Q());
    ok(await upsert(db, "einsatzleiter", "state:qualis", []), "einsatzleiter");
    expect((await lesen(db, "state:qualis")).value).toEqual([Q()[2]]);
    nein(await upsert(db, "statistiker", "state:qualis", [{ id: "x" }]), "statistiker");
    ok(await upsert(db, "chefin", "state:qualis", [{ id: "r" }]), "chefin");
    expect((await lesen(db, "state:qualis")).value).toEqual([{ id: "r" }]);
  });
  it("upsert de l'Einsatzleiter (forme REST) : projeté comme l'update", async () => {
    await setzen(db, "state:qualis", Q());
    const neu = G.zertAdd(Q()).filter((q) => q.id !== "saat-1");
    ok(await upsert(db, "einsatzleiter", "state:qualis", neu), "einsatzleiter");
    expect((await lesen(db, "state:qualis")).value).toEqual(G.zertAdd(Q()));
  });
  it("la clé absente : le premier titre de l'Einsatzleiter s'insère", async () => {
    await db.query("delete from public.app_state where key = 'state:qualis'");
    ok(await aendern(db, "einsatzleiter", "state:qualis", (l) => G.zertAdd(l || []), []), "einsatzleiter");
    nein(await aendern(db, "lohn", "state:qualis", (l) => G.zertAdd(l || []).map((q) => ({ ...q, id: q.id + "2" }))), "lohn");
  });
  it("le Mitarbeiter dépose SON titre (trg_15), pas celui d'un autre", async () => {
    await setzen(db, "state:qualis", Q());
    ok(await aendern(db, "anna", "state:qualis", (l) => [...l, { id: "q-a2", maId: "anna-a", name: "Neu" }]), "anna");
    nein(await aendern(db, "anna", "state:qualis", (l) => [...l, { id: "q-b2", maId: "bert-b", name: "Neu" }]), "anna");
  });
  it("le levier : feld_scharf = false rend la clé à la matrice", async () => {
    await setzen(db, "state:qualis", Q());
    await db.query("update public.app_state_ma_schalter set feld_scharf = false");
    try { ok(await aendern(db, "statistiker", "state:qualis", G.zertDel), "statistiker"); }
    finally { await db.query("update public.app_state_ma_schalter set feld_scharf = true"); }
  });
});

describe("ROUGE sans la migration", () => {
  it("sans 20261028020000, le Statistiker remplace les titres", async () => {
    // le moteur parti, les clés qui s'y appuient partent avec lui
    const roh = await r32Base({ ohne: [MIGRATION, ...R32_MIGRATIONEN] });
    try {
      await setzen(roh, "state:qualis", Q());
      ok(await aendern(roh, "statistiker", "state:qualis", G.zertDel), "statistiker");
      ok(await upsert(roh, "teamleiter", "state:qualis", []), "teamleiter");
    } finally { await roh.close(); }
  }, 300000);
});
