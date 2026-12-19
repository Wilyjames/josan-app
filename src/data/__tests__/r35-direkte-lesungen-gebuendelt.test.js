// ============================================================
//  R3.5 · 28.10.2026 (perf login, Staging) — les lectures directes du
//  démarrage (erinner, warueck, projekte, ketten, conf2, fuelreq,
//  personalakte, dokumentregister_zeiger, dossiers) passent par la porte
//  kv_tabellen_lesen, groupées (kvTabellenLesen.js, IMMER_UEBER_TUER).
//   ① elles vont à la porte même sans drapeau read_from ; les autres non ;
//     dans un lot qui part de toute façon sur app_state, elles y restent
//     (sinon un aller-retour de plus, en série : banc, menu 2,5 → 3,3 s) ;
//   ② lues dans le même tour : UN appel, chacune reçoit SA valeur ;
//   ③ porte absente : null (supabase.js relit app_state), une fois pour la session ;
//   ④ chaque clé de la liste est réellement lue par l'app.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { IMMER_UEBER_TUER, tabellenSchluessel, ueberTabellenLesen, _fuerBankZuruecksetzen } from "../kvTabellenLesen.js";

const KEYS = ["state:erinner", "state:warueck", "state:projekte", "state:ketten", "state:conf2",
  "state:fuelreq", "state:personalakte", "state:dokumentregister_zeiger", "state:dossiers"];

function sb(antwort) {
  const aufrufe = [];
  return { aufrufe, rpc: (name, args) => { aufrufe.push({ name, args }); return Promise.resolve(typeof antwort === "function" ? antwort(name, args) : antwort); } };
}

beforeEach(() => _fuerBankZuruecksetzen());

describe("R3.5 · lectures directes groupées par la porte", () => {
  it("① les neuf clés vont à la porte sans drapeau ; les autres restent au KV", () => {
    expect([...IMMER_UEBER_TUER].sort()).toEqual([...KEYS].sort());
    expect(tabellenSchluessel(KEYS, null)).toEqual(KEYS);
    for (const k of KEYS) expect(tabellenSchluessel([k], null)).toEqual([k]);
    expect(tabellenSchluessel(["state:wa"], () => "kv")).toEqual([]);
    expect(tabellenSchluessel(["state:antraege", "state:conf2", "state:wa"], null)).toEqual([]);
    const m = (d) => (d === "kvs:qualis" ? "dual" : "kv");
    expect(tabellenSchluessel(["state:qualis", "state:conf2"], m)).toEqual(["state:qualis", "state:conf2"]);
    expect(tabellenSchluessel(["state:qualis", "state:conf2", "state:wa"], m)).toEqual(["state:qualis"]);
  });

  it("② même tour : un seul appel, chacune sa valeur", async () => {
    const s = sb((name, { p_keys }) => ({ data: p_keys.map((k, i) => ({ key: k, value: JSON.stringify({ k }), version: i + 1, da: true, quelle: "kv", abweichung: null })), error: null }));
    const r = await Promise.all(KEYS.map((k) => ueberTabellenLesen(s, [k])));
    expect(s.aufrufe.length).toBe(1);
    expect(s.aufrufe[0].name).toBe("kv_tabellen_lesen");
    expect(s.aufrufe[0].args.p_keys.sort()).toEqual([...KEYS].sort());
    r.forEach((teil, i) => {
      expect(Object.keys(teil)).toEqual([KEYS[i]]);
      expect(JSON.parse(teil[KEYS[i]].value)).toEqual({ k: KEYS[i] });
      expect(teil[KEYS[i]].da).toBe(true);
    });
  });

  it("③ porte absente : null, puis plus d'appel pour la session", async () => {
    const s = sb({ data: null, error: { code: "PGRST202", message: "fehlt" }, status: 404 });
    expect(await ueberTabellenLesen(s, ["state:erinner"])).toBeNull();
    expect(await ueberTabellenLesen(s, ["state:conf2"])).toBeNull();
    expect(s.aufrufe.length).toBe(1);
  });

  it("④ chaque clé est lue par l'app", () => {
    const quellen = [];
    const geh = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (f.name !== "__tests__") geh(p); }
      else if (/\.(js|jsx)$/.test(f.name)) quellen.push(fs.readFileSync(p, "utf8"));
    } };
    geh(path.join(process.cwd(), "src"));
    const alles = quellen.join("\n");
    for (const k of KEYS) expect(alles.includes(`"${k}"`), k).toBe(true);
  });
});
