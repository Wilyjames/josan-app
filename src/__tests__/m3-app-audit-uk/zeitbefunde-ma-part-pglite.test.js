// ============================================================
//  M3 · audit app 28.11.2026 — demande du coordinateur : la part MA de state:zeitbefunde fuit-elle ?
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations), interrupteurs Zeitbefunde COMME EN PROD
//  (lohn:sakra_zeitbefunde_server_1118 = an, lohn:zb_ma_id_1118 = an, lohn:zb_team_nur_sakra_1119 absent).
//  Vraie session JWT du compte MA. Lecture par app_state_eigen_lesen (la porte du MA) ET par kv_zeilen_lesen.
//  Aucune donnée réelle : personnes et contenus INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../m2-s-droits/_welt.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";

const TAG = "23.11-29.11.26";
const ICH = KONTEN.ma.name, ICH_ID = KONTEN.ma.maId;
const TEAM = "Bert Baum", FREMD = "Dora Dorn", WEG = "Anna  arndt";   // WEG : homonyme SORTI (aucune fiche)
const k = (sid, n) => `s:${sid}|p:${n}`;
const G = "GEHEIM-";
const eintrag = (sid, person, bi, extra = {}) => ({ sid, tag: "2026-11-23", person, ort: { weekTag: TAG, bi, d: 0, pi: 0 },
  quellen: { praesenz: { kanal: "einsatzleiter", wer: G + "wer" } }, grund: G + "grund", cents: 12345,
  korrekturen: [{ id: `k-${sid}`, art: "abrechnung", text: G + "text", von: G + "von", minuten: 465 }], ...extra });
const WERT = {
  [k("e1", ICH)]: eintrag("e1", { name: ICH, maId: ICH_ID }, 0),
  [k("e2", ICH)]: eintrag("e2", { name: ICH }, 0),                       // ancien : sans maId, mon nom
  [k("t1", TEAM)]: eintrag("t1", { name: TEAM, maId: "bernd-b" }, 0),    // même bloc, même jour
  [k("f1", FREMD)]: eintrag("f1", { name: FREMD }, 1),                    // autre bloc
  [k("f2", ICH)]: eintrag("f2", { name: ICH, maId: "jemand-anders" }, 1), // mon nom, AUTRE maId
  [k("f3", FREMD)]: eintrag("f3", { name: "" }, 1),                       // sans nom, clé d'un autre
  [k("f4", ICH)]: eintrag("f4", { name: FREMD }, 1),                      // la clé dit mon nom, l'entrée un autre
};
function woche(sakra) {
  const b0 = emptyBlock(), b1 = emptyBlock();
  b0.titles[0] = "BS-TEAM"; b1.titles[0] = "BS-ANDERE";
  const z = (n, maId = "", funktion = "100 SI") => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion, gemeldet: n, abgerechnet: "", auto: "", maId } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  b0.pers = [z(ICH, ICH_ID, sakra ? "150 SA" : "100 SI"), z(TEAM, "bernd-b")];
  b1.pers = [z(FREMD)];
  return { tag: TAG, monday: new Date(2026, 10, 23).toISOString(), blocks: [b0, b1] };
}
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const setze = (k_, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k_, JSON.stringify(v)]);
const lesen = () => als(db, "ma", async () => {
  const r = (await q("select public.app_state_eigen_lesen('state:zeitbefunde') v"))[0].v;
  return r && r.value != null ? JSON.parse(r.value) : null;
});
const zeile = () => als(db, "ma", async () => (await q("select key, value, grund from public.kv_zeilen_lesen(array['state:zeitbefunde'])"))[0]);
const geheim = (o) => JSON.stringify(o || {}).includes(G) || JSON.stringify(o || {}).includes("12345");

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', '{"lohn:sakra_zeitbefunde_server_1118":"an","lohn:zb_ma_id_1118":"an","lies_zeile.zeitbefunde":"ein","schreib_zeile.zeitbefunde":"ein"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await setze("app:stammdaten", { mitarbeiter: [{ id: ICH_ID, name: ICH }, { id: "bernd-b", name: TEAM }, { id: "dora-d", name: FREMD }] });
  await setze("state:zeitbefunde", WERT);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("state:zeitbefunde · la part du Mitarbeiter (code de prod, données inventées)", () => {
  it("MA ordinaire (pas Sakra) : SES entrées seulement — rien de l'équipe, rien des autres", async () => {
    await setze("plan:week:" + TAG, packWeek(woche(false)));
    const v = await lesen();
    expect(Object.keys(v).sort()).toEqual([k("e1", ICH), k("e2", ICH)].sort());
    expect(JSON.stringify(v)).not.toContain(TEAM);
    expect(JSON.stringify(v)).not.toContain(FREMD);
  });
  it("Sakra (150 SA) : l'équipe de SA cellule, RÉDUITE (nom + minutes) ; jamais un autre bloc", async () => {
    await setze("plan:week:" + TAG, packWeek(woche(true)));
    const v = await lesen();
    expect(Object.keys(v).sort()).toEqual([k("e1", ICH), k("e2", ICH), k("t1", TEAM)].sort());
    expect(geheim(v[k("t1", TEAM)]), "aucun texte, motif, auteur, montant du collègue").toBe(false);
    expect(v[k("t1", TEAM)].korrekturen[0].minuten).toBe(465);
    expect(JSON.stringify(v)).not.toContain(FREMD);
  });
  it("kv_zeilen_lesen ne sert pas la clé entière au MA (« verweigert » → la part)", async () => {
    const r = await zeile();
    expect(r.value).toBeNull();
    expect(["verweigert", "aus", "nicht_angemeldet", "fehlt", "form"]).toContain(r.grund);
  });
  it("RISQUE RÉSIDUEL (identité par le nom, voulu par 150000/150300) : l'entrée SANS maId d'un homonyme SORTI se lit entière", async () => {
    await db.exec("begin");
    try {
      await setze("plan:week:" + TAG, packWeek(woche(false)));
      await setze("state:zeitbefunde", { ...WERT, [k("w1", WEG)]: eintrag("w1", { name: WEG }, 1) });
      const v = await lesen();
      expect(v[k("w1", WEG)], "un sorti sans fiche ne rend pas mon nom ambigu").toBeTruthy();
      expect(geheim(v[k("w1", WEG)])).toBe(true);
    } finally { await db.exec("rollback"); }
  });
});
