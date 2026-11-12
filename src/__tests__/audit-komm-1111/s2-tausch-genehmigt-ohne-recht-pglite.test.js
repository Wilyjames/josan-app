// AUDIT-1111 komm — point « NON COUVERT » de S2 : un Tausch passé à « genehmigt »
// par un compte SANS sonder.antrag_tausch est-il refusé par une garde serveur ?
// MESURE (droits de PRODUCTION, 16 comptes de _basis.js) : pour chaque compte,
// un Tausch « beantragt » d'anna-a est passé à « genehmigt » par l'écriture REST
// du client (CAS) ; on relit le statut. Banc de CONSTAT (vert) : il fige la liste
// mesurée sur la prod 32i @c15b37dde7 + 20261111429100 (qui ne touche pas au Tausch).
// Correctif PROPOSÉ (hors de ce wagon) : voir le RENDU du zéro S2.
// DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const K = "state:sonstige_antraege";
const tausch = () => ({ id: "t-anna", mitarbeiterId: "anna-a", name: "Erfunden anna-a", typ: "tausch", status: "beantragt",
  schichtRef: "2026-11-20|frueh|obj-erf", zielMitarbeiterId: null, grund: "erfunden", createdAt: "2026-11-10T08:00:00Z" });
let db;
const ergebnis = {};

async function messen(wer) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [K, JSON.stringify({ antraege: [tausch()], checkins: [] })]);
  const claims = JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  let code = "ok"; let weg = "rest";
  try {
    // la porte du client (src/supabase.js set) : la ligne si elle est visible, sinon la PART
    // (app_state_eigen_lesen / app_state_eigen_schreiben), comme w4/_ma-schreiben.js
    const sicht = (await db.query("select value, version from public.app_state where key = $1", [K])).rows[0];
    if (sicht) {
      const neu = JSON.parse(sicht.value);
      neu.antraege = neu.antraege.map((a) => (a.id === "t-anna" ? { ...a, status: "genehmigt", bearbeitetVon: wer } : a));
      const r = await db.query("update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4",
        [K, JSON.stringify(neu), Number(sicht.version) + 1, Number(sicht.version)]);
      if (!r.affectedRows) code = "0-ligne";
    } else {
      weg = "part";
      const t = (await db.query("select public.app_state_eigen_lesen($1) r", [K])).rows[0].r;
      const teil = t ? JSON.parse(t.value) : null;
      if (!teil || !Array.isArray(teil.antraege) || !teil.antraege.some((a) => a && a.id === "t-anna")) code = "unsichtbar";
      else {
        teil.antraege = teil.antraege.map((a) => (a.id === "t-anna" ? { ...a, status: "genehmigt", bearbeitetVon: wer } : a));
        await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [K, JSON.stringify(teil), Number(t.version)]);
      }
    }
  } catch (e) { code = e.code || "err"; } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
  const st = JSON.parse((await db.query("select value from public.app_state where key = $1", [K])).rows[0].value).antraege[0].status;
  return { weg, code, st };
}

beforeAll(async () => {
  db = await basisAufbauen();
  for (const wer of Object.keys(KONTEN)) ergebnis[wer] = await messen(wer);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Tausch « genehmigt » écrit par un compte sans sonder.antrag_tausch", () => {
  // Droit de prod sonder.antrag_tausch : administrator (master), geschaeftsfuehrung (chefin),
  // teamleiter, einsatzleiter.
  const ENTSCHEIDER = ["master", "chefin", "teamleiter", "einsatzleiter"];
  it("les décideurs accordent (témoin)", () => {
    for (const w of ENTSCHEIDER) expect(ergebnis[w].st, `${w} ${JSON.stringify(ergebnis[w])}`).toBe("genehmigt");
  });
  it("le Mitarbeiter et 9 rôles sans droit sont refusés (trg_15 / part)", () => {
    for (const w of ["ma", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "material", "lnb", "qm"])
      expect(ergebnis[w].st, `${w} ${JSON.stringify(ergebnis[w])}`).toBe("beantragt");
  });
  it("CONSTAT (faute non corrigée ici) : Lohn (ligne REST) et Verwaltung (part) accordent un Tausch SANS le droit", () => {
    const ohneRecht = Object.keys(ergebnis).filter((w) => !ENTSCHEIDER.includes(w) && ergebnis[w].st === "genehmigt");
    expect(ohneRecht.sort()).toEqual(["lohn", "verwaltung"]);
    expect(ergebnis.lohn.weg).toBe("rest");
    expect(ergebnis.verwaltung.weg).toBe("part");
  });
});
