// ============================================================
//  T25 v3 (12.11.2026, M2.chef-lib-a ; décision du propriétaire 13:55Z) — côté client.
//  Une restauration qui rouvrirait des mois / retirerait des Freigaben s'arrête AVANT d'écrire,
//  montre la liste, et ne repart qu'après un OUI explicite. Faux serveur avare (thenable nu, n°447).
//   ① liste non vide : backupWiederherstellen lève (WIEDERHERSTELLUNG_MONATE_FRAGE, la liste portée),
//     seule la porte de vérification est partie : rien n'est écrit ;
//   ② `monateBestaetigt: true` : la restauration part, avec p_bestaetigt = true ;
//   ③ l'écran (wiederherstellenMitRueckfrage) : non → null, rien ne part ; OUI → la même restauration
//     repart confirmée, puis la confirmation est oubliée (le geste suivant redemande) ;
//   ④ liste vide : comme avant, un seul argument (p_sicherung_id) ;
//   ⑤ porte absente (base d'avant 431310) : comme avant ;
//   ⑥ toute autre erreur de la vérification : on s'arrête, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../storage.js";
import { sammleBackup, backupWiederherstellen, WIEDERHERSTELLUNG_MONATE_FRAGE } from "../backup.js";
import { wiederherstellenMitRueckfrage, MONATE_FRAGE } from "../../modules/diagnose/wiederherstellungRueckfrage.js";

const LISTE = { sicherung_id: "sich-t25", bestaetigung_noetig: true,
  monate_geoeffnet: [{ monat: "2026-09", heute: "geschlossen", foto: null }],
  freigaben_entfernt: [{ monat: "2026-10", mitarbeiter_ref: "ma-1", name: null, heute: "freigegeben", foto: null }] };
globalThis.__t25 = { appels: [], pruefen: null };
const konstrukteur = (wert) => ({ then: (ok) => { ok(wert); return Promise.resolve(wert); } });
const antwort = (nom) => {
  if (nom === "wiederherstellung_pruefen") return globalThis.__t25.pruefen;
  if (nom === "sicherung_ablegen") return { data: "sich-x", error: null };
  if (nom === "sicherung_tabellen_schreiben") return { data: { tabellen: 3, zeilen: 12 }, error: null };
  if (nom === "wiederherstellung_tabellen") return { data: { tabellen: 3, zeilen: 12 }, error: null };
  return { data: null, error: null };
};
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom, args) => { globalThis.__t25.appels.push({ nom, args: args || {} }); return konstrukteur(antwort(nom)); },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));
const noms = () => globalThis.__t25.appels.map((a) => a.nom);
const tabellen = () => globalThis.__t25.appels.find((a) => a.nom === "wiederherstellung_tabellen") || null;
const foto = async () => { const f = await sammleBackup(); f.tabellenSicherungId = "sich-t25"; return f; };
const lauf = (f, o = {}) => backupWiederherstellen(f, { rolle: "master", schnappschuss: false, wer: "Banc t25", ...o });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  globalThis.__t25 = { appels: [], pruefen: { data: LISTE, error: null } };
});

describe("T25 v3 · client — la restauration demande confirmation", () => {
  it("① liste non vide : arrêt AVANT d'écrire, la liste est portée par l'erreur", async () => {
    const f = await foto(); globalThis.__t25.appels = [];
    let e; try { await lauf(f); } catch (x) { e = x; }
    expect(String(e?.message)).toMatch(new RegExp("^" + WIEDERHERSTELLUNG_MONATE_FRAGE));
    expect(String(e?.message)).toMatch(/2026-09/);
    expect(e?.monateWiederOffen?.freigaben_entfernt?.[0]?.monat).toBe("2026-10");
    expect(noms()).toEqual(["wiederherstellung_pruefen"]);
  });
  it("② monateBestaetigt : la restauration part avec p_bestaetigt = true", async () => {
    const f = await foto();
    await lauf(f, { monateBestaetigt: true });
    expect(tabellen()?.args).toEqual({ p_sicherung_id: "sich-t25", p_bestaetigt: true });
  });
  it("③ l'écran : non → null, rien ne part ; OUI → repart confirmée, puis la confirmation est oubliée", async () => {
    const f = await foto();
    const nein = vi.fn(async () => false);
    globalThis.__t25.appels = [];
    expect(await wiederherstellenMitRueckfrage(() => lauf(f), { ohne: () => lauf(f, { ohneRueckweg: true }), fragen: nein })).toBeNull();
    expect(nein.mock.calls[0][0].titel).toBe(MONATE_FRAGE);
    expect(nein.mock.calls[0][0].text).toMatch(/2026-09/);
    expect(noms()).not.toContain("wiederherstellung_tabellen");
    const ja = vi.fn(async () => true);
    await wiederherstellenMitRueckfrage(() => lauf(f), { ohne: () => lauf(f, { ohneRueckweg: true }), fragen: ja });
    expect(tabellen()?.args).toEqual({ p_sicherung_id: "sich-t25", p_bestaetigt: true });
    let e; try { await lauf(f); } catch (x) { e = x; }
    expect(String(e?.message)).toMatch(new RegExp("^" + WIEDERHERSTELLUNG_MONATE_FRAGE));   // oubliée : on redemande
  });
  it("④ liste vide : comme avant, un seul argument", async () => {
    globalThis.__t25.pruefen = { data: { bestaetigung_noetig: false, monate_geoeffnet: [], freigaben_entfernt: [] }, error: null };
    await lauf(await foto());
    expect(tabellen()?.args).toEqual({ p_sicherung_id: "sich-t25" });
  });
  it("⑤ porte absente (PGRST202) : comme avant", async () => {
    globalThis.__t25.pruefen = { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
    await lauf(await foto());
    expect(tabellen()?.args).toEqual({ p_sicherung_id: "sich-t25" });
  });
  it("⑥ autre erreur de la vérification : arrêt, rien n'est écrit", async () => {
    globalThis.__t25.pruefen = { data: null, error: { code: "42501", message: "Diese Rolle darf keine Tabellen wiederherstellen" } };
    const f = await foto(); globalThis.__t25.appels = [];
    await expect(lauf(f)).rejects.toThrow(/Prüfung nicht möglich/);
    expect(noms()).toEqual(["wiederherstellung_pruefen"]);
  });
});
