// ============================================================
//  EXT-03 · R35 : le QM abzeichnet `pruefungen`, rien d'autre — sur state:akten.
//
//  28.10.2026 · ZUSICHERUNG ANGEPASST (Koordinator → EXT-03, PR #18, 01:38Z) :
//  ma Feldprojektion 20261030030000 et la Teilrecht-Wache de Vorlagen
//  (20261029170100_r35_akte_server_bindung, branche fix/r35-meter) fermaient le
//  même trou par deux mécanismes ; ensemble, l'Akte-Anlegen du domaine `akte`
//  recevait 42501. Entscheid : le mécanisme du Meter (refus 42501 + domaine).
//  030000 est retirée ; ce banc juge désormais la RÈGLE DE 170100, avec les
//  trois cas que le Koordinator nomme :
//    · une écriture MÊLÉE (abzeichnen + retirer un dossier, ou renommer la
//      Baustelle) est REFUSÉE (42501) et rien ne bouge — là où la projection
//      laissait passer la coche et jetait le reste ;
//    · une écriture qui ne touche QUE `pruefungen` passe ;
//    · retirer le dossier d'un autre ne passe pas.
//  Même exigence qu'avant sur le fond (le QM n'écrit que `pruefungen`) ; le
//  « rouge sans la migration » devient « rouge sans 170100 ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern, upsert } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, nein, abgewiesen } from "../w4/_r32.js";
import { schreibRollen } from "../../lib/roles.js";

const METER = "20261029170100_r35_akte_server_bindung.sql";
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
const nur = (...b) => [...new Set(b.flatMap((x) => schreibRollen(x, null)))].filter((p) => PROFILE.includes(p));
const PROJEKTE = nur("projekte");
const ABZEICHNEN = nur("projekte", "checkliste_abzeichnen");
const HALTEN = { loeschen: PROJEKTE, aendern: PROJEKTE, anlegen: nur("projekte", "akte"), abzeichnen: ABZEICHNEN, abzeichnen2: ABZEICHNEN };

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R35 · state:akten — chaque geste, chaque profil (règle 170100)", () => {
  it("prémisse : le QM abzeichnet, n'a ni projekte ni akte", () => {
    expect(ABZEICHNEN).toContain("qm");
    expect(HALTEN.anlegen).not.toContain("qm");
    expect(PROJEKTE).not.toContain("qm");
  });
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of PROFILE) {
      const soll = halten.includes(p);
      it(`${p} · ${geste} → ${soll ? "passe" : "refusé"}`, async () => {
        await setzen(db, "state:akten", A());
        const r = await aendern(db, p, "state:akten", G[geste]);
        if (!soll) {
          abgewiesen(r, p);
          expect((await lesen(db, "state:akten")).value).toEqual(A());
          return;
        }
        ok(r, p);
        expect((await lesen(db, "state:akten")).value).toEqual(G[geste](A()));
      });
    }
  }
});

describe("R35 · l'écriture mêlée est refusée tout entière (plus de projection)", () => {
  it("le QM abzeichnet ET retire le dossier voisin : 42501, rien ne bouge", async () => {
    await setzen(db, "state:akten", A());
    nein(await aendern(db, "qm", "state:akten", (v) => G.loeschen(G.abzeichnen(v))), "qm");
    expect((await lesen(db, "state:akten")).value).toEqual(A());
  });
  it("le QM abzeichnet et renomme la Baustelle du même dossier : 42501, rien ne bouge", async () => {
    await setzen(db, "state:akten", A());
    nein(await aendern(db, "qm", "state:akten", (v) => {
      const n = G.abzeichnen(v); n.eintraege[0].baustelle = "Ailleurs"; return n; }), "qm");
    expect((await lesen(db, "state:akten")).value).toEqual(A());
  });
  it("Ganz-Ersetzen par le QM (upsert d'un registre vide) : refusé", async () => {
    await setzen(db, "state:akten", A());
    nein(await upsert(db, "qm", "state:akten", { eintraege: [] }), "qm");
    expect((await lesen(db, "state:akten")).value).toEqual(A());
  });
  it("la reprise d'une coche (décocher) reste au QM", async () => {
    await setzen(db, "state:akten", G.abzeichnen(A()));
    ok(await aendern(db, "qm", "state:akten", (v) => {
      v.eintraege[0].pruefungen["A.1"] = { ...PUNKT, geprueft: false, zurueckVon: "Q. M.", zurueckAm: "2026-10-28T09:00:00.000Z" }; return v; }), "qm");
    expect((await lesen(db, "state:akten")).value.eintraege[0].pruefungen["A.1"].geprueft).toBe(false);
  });
});

describe("ROUGE sans 170100", () => {
  it("sans 20261029170100, le QM retire le dossier d'un autre et réécrit sa Baustelle", async () => {
    const roh = await r32Base({ ohne: [METER, "20261029170200_r35_akte_gruppe_waechst.sql"] });
    try {
      await setzen(roh, "state:akten", A());
      ok(await aendern(roh, "qm", "state:akten", G.loeschen), "qm");
      expect((await lesen(roh, "state:akten")).value).toEqual(G.loeschen(A()));
      await setzen(roh, "state:akten", A());
      ok(await aendern(roh, "qm", "state:akten", G.aendern), "qm");
    } finally { await roh.close(); }
  }, 300000);
});
