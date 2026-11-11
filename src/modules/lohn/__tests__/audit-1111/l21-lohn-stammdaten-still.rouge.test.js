// AUDIT-1111 Lohn · L21 (BLOQUANTE, porteur chef-serveur-2) — la Lohnbuchhaltung pose un réglage de paie à la racine
// d'app:stammdaten (azkModus, azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst) : le serveur
// répond « ok », la version monte, rien n'est écrit (projection : groupe lohn 20261028020400:91-125 ; moteur cas
// still_ergaenzt 20261028020000:489). L'écran dit succès (AzkModusJeMa.jsx:25-27). ATTENDU : valeur relue ou refus 42501.
// Harnais local PGlite (_basis.js), sans réseau.
// AUDIT-1111 · F1 — le Lohn pose un réglage de paie rangé dans app:stammdaten : le serveur dit « ok » et n'écrit rien.
// DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
import { basisAufbauen, als } from "../../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const lesen = async () => { const r = (await q("select public.app_state_eigen_lesen('app:stammdaten') r"))[0].r; return { v: typeof r.value === "string" ? JSON.parse(r.value) : r.value, ver: r.version }; };
beforeAll(async () => {
  db = await basisAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-t1", name: "Testperson Eins", vertrag: "vollzeit" }], vertragStunden: { vollzeit: 40 } })]);
  await db.exec("set session_replication_role = origin");
});
afterAll(async () => { if (db) await db.close(); });

const FAELLE = {
  azkModus: (sd) => ({ ...sd, azkModus: { "ma-t1": "vortragen" } }),          // AzkModusJeMa.jsx:25
  azkAuszahlung: (sd) => ({ ...sd, azkAuszahlung: { aufbauAusgezahlt: false } }), // azkAuszahlungRegel.js:203
  urlaubsentgelt: (sd) => ({ ...sd, urlaubsentgelt: "13wochen" }),              // LohnBereich.jsx:2056
  upRegelAb: (sd) => ({ ...sd, upRegelAb: "2026-12-01" }),                      // LohnBereich.jsx:2602
  vmaAussendienstEur: (sd) => ({ ...sd, vmaAussendienstEur: 9 }),               // lnOptimierung.js:217
  aussendienst: (sd) => ({ ...sd, aussendienst: { "ma-t1": ["2026-10-14"] } }), // lnOptimierung.js:289
};

describe.skipIf(!AN)(".rouge · AUDIT-1111 F1 · la Lohnbuchhaltung écrit ses réglages de paie (app:stammdaten)", () => {
  for (const [feld, f] of Object.entries(FAELLE)) {
    it(`lohn pose ${feld} : ce qui est relu est ce qui a été écrit (sinon un refus 42501, jamais un « ok » muet)`, async () => {
      const r = await als(db, "lohn", async () => {
        await db.exec("begin");
        try {
          const a = await lesen(); const neu = f(a.v);
          try { await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, $2)", [JSON.stringify(neu), a.ver]); }
          catch (e) { return { refus: e.code }; }
          return { relu: (await lesen()).v[feld], voulu: neu[feld] };
        } finally { await db.exec("rollback"); }
      });
      if (r.refus) return;            // un refus dit est acceptable (le client le montre)
      expect(r.relu, `${feld} : « ok » rendu, valeur perdue`).toEqual(r.voulu);
    });
  }
});
