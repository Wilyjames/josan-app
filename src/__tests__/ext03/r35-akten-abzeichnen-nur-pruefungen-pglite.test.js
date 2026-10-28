// ============================================================
//  EXT-03 · 28.10.2026 — R35 : le QM abzeichnet `pruefungen`, rien d'autre
//  (migration 20261030030000_ext03_akten_abzeichnen_nur_pruefungen.sql).
//
//  Banc d'égalité sur state:akten, geste par geste, profil par profil :
//    · retirer un dossier, changer sa Baustelle, en ajouter un : le registre
//      entier, donc `projekte` seul (master, chefin, statistiker,
//      projektmanager) ; qm / einsatzleiter / material refusés (42501) ;
//    · abzeichnen un point (eintraege[nummer].pruefungen) : projekte ∪
//      checkliste_abzeichnen.
//  Puis la projection (la part tenue passe, le reste garde la base) et le banc
//  ROUGE sans la migration : le QM y retirait le dossier d'un autre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { setzen, lesen, aendern, upsert } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, nein, abgewiesen } from "../w4/_r32.js";

const MIGRATION = "20261030030000_ext03_akten_abzeichnen_nur_pruefungen.sql";
const A = () => ({ eintraege: [
  { nummer: "AKTE-2026-0001", baustelle: "Köln Hbf", kunde: "DB", schluessel: ["koeln"], pruefungen: {} },
  { nummer: "AKTE-2026-0002", baustelle: "Bonn", kunde: "DB", schluessel: ["bonn"] },
] });
const PUNKT = { geprueft: true, geprueftVon: "Q. M.", geprueftAm: "2026-10-28T08:00:00.000Z", rolle: "qm" };
const G = {
  loeschen: (v) => ({ eintraege: v.eintraege.filter((e) => e.nummer !== "AKTE-2026-0002") }),
  aendern: (v) => ({ eintraege: v.eintraege.map((e) => (e.nummer === "AKTE-2026-0002" ? { ...e, baustelle: "Siegburg" } : e)) }),
  anlegen: (v) => ({ eintraege: [...v.eintraege, { nummer: "AKTE-2026-0003", baustelle: "Neu", schluessel: ["neu"] }] }),
  abzeichnen: (v) => ({ eintraege: v.eintraege.map((e) => (e.nummer === "AKTE-2026-0001" ? { ...e, pruefungen: { "A.1": PUNKT } } : e)) }),
  abzeichnen2: (v) => ({ eintraege: v.eintraege.map((e) => (e.nummer === "AKTE-2026-0002" ? { ...e, pruefungen: { "B.2": PUNKT } } : e)) }),
};
const PROJEKTE = ["master", "chefin", "statistiker", "projektmanager"];
const ABZEICHNEN = [...PROJEKTE, "qm", "einsatzleiter", "material"];
const HALTEN = { loeschen: PROJEKTE, aendern: PROJEKTE, anlegen: PROJEKTE, abzeichnen: ABZEICHNEN, abzeichnen2: ABZEICHNEN };

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R35 · state:akten — chaque geste, chaque profil", () => {
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of PROFILE) {
      const soll = halten.includes(p);
      it(`${p} · ${geste} → ${soll ? "passe" : "refusé"}`, async () => {
        await setzen(db, "state:akten", A());
        const r = await aendern(db, p, "state:akten", G[geste]);
        if (!soll) {
          // abzeichnen-Träger : 42501 par le contenu ; les autres : la clé (matrice)
          if (ABZEICHNEN.includes(p)) nein(r, p); else abgewiesen(r, p);
          expect((await lesen(db, "state:akten")).value).toEqual(A());
          return;
        }
        ok(r, p);
        expect((await lesen(db, "state:akten")).value).toEqual(G[geste](A()));
      });
    }
  }
});

describe("R35 · la projection : la part tenue passe, le reste garde la base", () => {
  it("le QM abzeichnet ET retire le dossier voisin dans la même écriture : le point passe, le dossier reste", async () => {
    await setzen(db, "state:akten", A());
    ok(await aendern(db, "qm", "state:akten", (v) => G.loeschen(G.abzeichnen(v))), "qm");
    expect((await lesen(db, "state:akten")).value).toEqual(G.abzeichnen(A()));
  });
  it("le QM abzeichnet et renomme la Baustelle du même dossier : seule la coche passe", async () => {
    await setzen(db, "state:akten", A());
    ok(await aendern(db, "qm", "state:akten", (v) => {
      const n = G.abzeichnen(v); n.eintraege[0].baustelle = "Ailleurs"; return n; }), "qm");
    expect((await lesen(db, "state:akten")).value).toEqual(G.abzeichnen(A()));
  });
  it("Ganz-Ersetzen par le QM (upsert d'un registre vide) : refusé, rien ne bouge", async () => {
    await setzen(db, "state:akten", A());
    nein(await upsert(db, "qm", "state:akten", { eintraege: [] }), "qm");
    expect((await lesen(db, "state:akten")).value).toEqual(A());
  });
  it("la reprise d'une coche (décocher) reste au QM", async () => {
    await setzen(db, "state:akten", G.abzeichnen(A()));
    const zurueck = (v) => { v.eintraege[0].pruefungen["A.1"] = { ...PUNKT, geprueft: false, zurueckVon: "Q. M.", zurueckAm: "2026-10-28T09:00:00.000Z" }; return v; };
    ok(await aendern(db, "qm", "state:akten", zurueck), "qm");
    expect((await lesen(db, "state:akten")).value.eintraege[0].pruefungen["A.1"].geprueft).toBe(false);
  });
  it("rejouable : la migration une seconde fois ne change rien", async () => {
    const vorher = await db.query("select * from public.app_state_feldgruppe where grundschluessel = 'state:akten' order by gruppe");
    await db.exec(fs.readFileSync(`supabase/migrations/${MIGRATION}`, "utf8"));
    const nachher = await db.query("select * from public.app_state_feldgruppe where grundschluessel = 'state:akten' order by gruppe");
    expect(nachher.rows).toEqual(vorher.rows);
    expect((await db.query("select count(*)::int n from public.app_state_feldprojektion where grundschluessel = 'state:akten'")).rows[0].n).toBe(1);
  });
});

describe("ROUGE sans la migration", () => {
  it("sans 20261030030000, le QM retire le dossier d'un autre et réécrit sa Baustelle", async () => {
    const roh = await r32Base({ ohne: [MIGRATION] });
    try {
      await setzen(roh, "state:akten", A());
      ok(await aendern(roh, "qm", "state:akten", G.loeschen), "qm");
      expect((await lesen(roh, "state:akten")).value).toEqual(G.loeschen(A()));
      await setzen(roh, "state:akten", A());
      ok(await aendern(roh, "qm", "state:akten", G.aendern), "qm");
    } finally { await roh.close(); }
  }, 300000);
});
