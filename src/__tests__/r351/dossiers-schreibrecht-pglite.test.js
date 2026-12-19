// ============================================================
//  R3.5.1 · 28.10.2026 — LE SERVEUR REFUSE state:dossiers AU QM
//  (20261030280000_r351_dossiers_in_der_schreibmatrix.sql).
//  Koordinator (PR #20, 12:44Z) : « prüfen, ob der Server das für qm ablehnen
//  würde (wenn nicht: zweiter Befund) ». MESURÉ sur 7b6f59890 : non — aucune
//  ligne de matrice pour state:dossiers, les quinze profils l'écrivaient.
//  Ici : chaque profil × écrire un dossier ; la matrice suit roles.js
//  (`dossier`, sans qm) ; le Mitarbeiter ne touche pas la clé. ROUGE sans la
//  migration. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../w4/_r32.js";
import { schreibRollen } from "../../lib/roles.js";

const KEY = "state:dossiers";
const MIGRATION = "20261030280000_r351_dossiers_in_der_schreibmatrix.sql";
const A = () => [{ id: "dos-1", faktId: "f-1", stand: "offen", version: 1, profil: "einsatzleiter" }];
const G = (v) => v.map((d) => ({ ...d, version: d.version + 1, stand: "aufgeschoben" }));
const HALTEN = schreibRollen("dossier", null);

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.5.1 · state:dossiers — chaque profil", () => {
  it("prémisse : le domaine du client exclut qm et tient les quatorze autres", () => {
    expect(HALTEN).not.toContain("qm");
    expect(PROFILE.filter((p) => !HALTEN.includes(p))).toEqual(["qm"]);
  });
  for (const p of PROFILE) {
    const soll = HALTEN.includes(p);
    it(`${p} → ${soll ? "écrit" : "refusé (RLS ou 42501), rien ne bouge"}`, async () => {
      await setzen(db, KEY, A());
      const r = await aendern(db, p, KEY, G);
      if (!soll) {
        abgewiesen(r, p);   // la matrice refuse par la RLS (0 ligne) ou par 42501, comme pour les autres clés de la matrice
        expect((await lesen(db, KEY)).value).toEqual(A());
        return;
      }
      ok(r, p);
      expect((await lesen(db, KEY)).value).toEqual(G(A()));
    });
  }
});

describe("ROUGE sans 20261030280000", () => {
  it("sans la migration, le QM écrit state:dossiers", async () => {
    // S1 (03.11.2026) : sous 20261103180290 (EIN), une clé sans ligne de matrice ni Ergänzung
    // est refusée à la Dispo — la 2e barrière. Le contre-factuel « sans 280000 » se mesure donc
    // aussi sans l'interrupteur EIN (le monde d'avant S1).
    const roh = await r32Base({ ohne: [MIGRATION, "20261103180290_s1_schalter_ein.sql"] });
    try {
      await setzen(roh, KEY, A());
      ok(await aendern(roh, "qm", KEY, G), "qm");
      expect((await lesen(roh, KEY)).value).toEqual(G(A()));
    } finally { await roh.close(); }
  }, 300000);
  it("rejouable : la migration deux fois ne change rien", async () => {
    const fs = await import("node:fs");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + MIGRATION, "utf8")));
    const n = (await db.query("select count(*)::int n from public.app_state_bereich_standard where bereich = 'dossier'")).rows[0].n;
    expect(n).toBe(14);
  });
});
