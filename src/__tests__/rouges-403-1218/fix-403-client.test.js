// ============================================================
//  ROUGES 403 (18.12.2026) — les gardes CLIENT (src/lib/fix403.js), clé fix:403_rest_1218 (AUS par défaut).
//   · AUS : aucune garde ne lève, quel que soit le profil ;
//   · AN : profil sans le droit → la MÊME erreur qu'aujourd'hui (texte, code), avant tout appel ; profil avec le droit
//     (union des profils du compte) → rien ; profil inconnu → rien (le serveur juge) ; session Mitarbeiter → refus ;
//   · câblage : chaque garde est sur la ligne de l'appel, dans la fonction qui appelle ; import en bas du fichier ;
//   · la liste déclarée (fix403-gardes.json) est celle que lit scripts/c2-403/scan.mjs, lieu d'appel compris.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { fix403Tor, fix403Verweigert, fix403Profile, FIX403_SCHALTER, FIX403_GARDEN } from "../../lib/fix403.js";
import { clientGarden, istClientGarde } from "../../../scripts/c2-403/scan.mjs";

const BUERO = (drole, droles = []) => ({ name: "Probe Person", drole, droles });
const MA = { name: "Probe Mann", rolle: "Mitarbeiter", drole: "", droles: [], maId: "pm-a" };
const lies = (p) => fs.readFileSync(p, "utf8");
const fang = (fn) => { try { fn(); return null; } catch (e) { return e; } };

beforeEach(() => { schalter.an = { [FIX403_SCHALTER]: true }; });

describe("fix:403_rest_1218 · AUS", () => {
  it("aucune garde ne lève, même pour un profil sans droit ou une session Mitarbeiter", () => {
    schalter.an = {};
    for (const ich of [MA, BUERO("fuhrpark"), BUERO("einsatzleiter"), null]) {
      expect(fang(() => fix403Tor.stammdatenFichen(ich))).toBe(null);
      expect(fang(() => fix403Tor.wiederherstellungPruefen(ich))).toBe(null);
      expect(fang(() => fix403Tor.fuhrparkEinstellungen({ verbrauchAuto: 7 }, ich))).toBe(null);
    }
  });
});

describe("fix:403_rest_1218 · AN", () => {
  it("stammdaten_fichen_lesen : mitarbeiter.write — l'erreur d'aujourd'hui (code kein_recht) pour EL, Fuhrpark, MA ; rien pour GF, VW, TL", () => {
    for (const ich of [BUERO("einsatzleiter"), BUERO("fuhrpark"), MA]) {
      const e = fang(() => fix403Tor.stammdatenFichen(ich));
      expect(e && e.message).toBe("stammdaten_fichen_lesen: Keine Berechtigung — Mitarbeiter-Stammdaten");
      expect(e.code).toBe("kein_recht");
    }
    for (const ich of [BUERO("chefin"), BUERO("verwaltung"), BUERO("teamleiter"), BUERO("master")]) expect(fang(() => fix403Tor.stammdatenFichen(ich))).toBe(null);
  });
  it("wiederherstellung_pruefen : config.write — « Prüfung nicht möglich (…) » avec la cause 42501 ; rien pour Administrator, GF", () => {
    for (const ich of [BUERO("teamleiter"), BUERO("verwaltung"), MA]) {
      const e = fang(() => fix403Tor.wiederherstellungPruefen(ich));
      expect(e && e.message).toBe("Wiederherstellung angehalten: Prüfung nicht möglich (Diese Rolle darf keine Tabellen wiederherstellen)");
      expect(e.cause).toEqual({ code: "42501", message: "Diese Rolle darf keine Tabellen wiederherstellen" });
    }
    for (const ich of [BUERO("master"), BUERO("chefin")]) expect(fang(() => fix403Tor.wiederherstellungPruefen(ich))).toBe(null);
  });
  it("Fuhrpark, réglages Verbrauch : config.write — l'erreur d'upsert d'aujourd'hui ; rien sans valeur à écrire ; rien pour GF", () => {
    const e = fang(() => fix403Tor.fuhrparkEinstellungen({ verbrauchAuto: 7.5, verbrauchBus: null }, BUERO("fuhrpark")));
    expect(e && e.message).toBe('app_config upsert: new row violates row-level security policy for table "app_config"');
    expect(fang(() => fix403Tor.fuhrparkEinstellungen({ verbrauchAuto: null, verbrauchBus: null }, BUERO("fuhrpark")))).toBe(null);
    expect(fang(() => fix403Tor.fuhrparkEinstellungen({ verbrauchBus: 11 }, BUERO("chefin")))).toBe(null);
  });
  it("l'union des profils du compte compte (comme authorize) ; profil inconnu → on ne garde pas", () => {
    expect(fix403Verweigert("config.write", ["master", "chefin"], BUERO("fuhrpark", ["fuhrpark", "chefin"]))).toBe(false);
    expect(fix403Profile(null)).toBe(null);
    expect(fix403Profile({ name: "Probe", rolle: "Verwaltung" })).toBe(null);
    expect(fix403Profile(MA)).toEqual([]);
    expect(fix403Verweigert("config.write", ["master", "chefin"], { name: "Probe", rolle: "Verwaltung" })).toBe(false);
  });
});

describe("fix:403_rest_1218 · câblage et liste déclarée", () => {
  const STELLEN = [
    ["src/data/repositories/stammdatenTabellen.js", "fix403Tor.stammdatenFichen();", 'supabase.rpc("stammdaten_fichen_lesen"', 'import { fix403Tor } from "../../lib/fix403.js";'],
    ["src/lib/backup.js", "fix403Tor.wiederherstellungPruefen();", 'supabase.rpc("wiederherstellung_pruefen"', 'import { fix403Tor } from "./fix403.js";'],
    ["src/modules/fuhrpark/repository.js", "fix403Tor.fuhrparkEinstellungen(e);", 'supabase.from("app_config").upsert(', 'import { fix403Tor } from "../../lib/fix403.js";'],
  ];
  for (const [datei, garde, ruf, imp] of STELLEN) {
    it(`${datei} : la garde, une fois, à 8 lignes au plus avant l'appel (même fonction) ; l'import en dernière ligne`, () => {
      const z = lies(datei).split("\n");
      const g = z.findIndex((l) => l.includes(garde)), r = z.findIndex((l) => l.includes(ruf));
      expect(z.filter((l) => l.includes(garde)).length).toBe(1);
      expect(g).toBeGreaterThanOrEqual(0);
      expect(r - g).toBeGreaterThanOrEqual(0);
      expect(r - g).toBeLessThanOrEqual(8);
      expect(z.filter(Boolean).at(-1).startsWith(imp)).toBe(true);
    });
  }
  it("la liste déclarée = celle du scan, avec le fichier de chaque garde", () => {
    expect(JSON.parse(fs.readFileSync("src/lib/fix403-gardes.json", "utf8")).gardes).toEqual(FIX403_GARDEN);   // la copie du scan = la liste du client, champ pour champ
    expect(clientGarden().map((g) => g.name)).toEqual(FIX403_GARDEN.map((g) => g.name));
    expect(FIX403_GARDEN.map((g) => g.ort)).toEqual(STELLEN.map((s) => s[0]));
    const ziel = { art: "rpc", name: "wiederherstellung_pruefen", ops: [], orte: ["src/lib/backup.js:2296"] };
    expect(istClientGarde(ziel, clientGarden())).toBe(true);
    expect(istClientGarde({ ...ziel, orte: [...ziel.orte, "src/lib/anderswo.js:12"] }, clientGarden())).toBe(false);
    expect(istClientGarde({ art: "tabelle", name: "app_config", ops: ["select"], orte: ["src/modules/fuhrpark/repository.js:1"] }, clientGarden())).toBe(false);
  });
});
