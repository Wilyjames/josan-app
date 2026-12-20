// ============================================================
//  27.10.2026 — Proprietaire : « rien ne doit être redondant… corrige tous les
//  bugs ». L'Ist-Zeit se pose sur TROIS écrans — la Zeiterfassung, la
//  Präsenz-Kontrolle (Durchführung, Lohn) et le Cockpit (bestätigen /
//  ablehnen) — et ils passent tous par UNE porte, `istSetzen`. Mesuré : la
//  porte n'appliquait pas la règle des écrans.
//   · Mois clos : la Präsenz-Kontrolle exigeait le motif (§5.2), puis le
//     PERDAIT en route — `setIst` ne le portait pas, la porte jugeait avec
//     « » et refusait « Grund ist Pflicht » : la correction tardive était
//     impossible, après avoir été demandée.
//   · L'heure : seule la Präsenz-Kontrolle refusait « abc » ; la porte
//     l'écrivait, pour tout autre appelant.
//   · Le Cockpit : « bestätigen » sur un mois clos ne faisait RIEN, sans un
//     mot ; « ablehnen » demandait le motif du refus puis échouait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { eKey } from "../adapter.js";
import { istAuftrag } from "../einbindung.js";
import { zeitbefundRepository } from "../repository.js";

const TAG = "21.09-27.09.26";
const MONTAG_ISO = "2026-09-21";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const K = eKey(TAG, 0, 0, 0);
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});

const setzen = (extra = {}) => zeitbefundRepository.istSetzen({ sid: "sid-ist-erfunden",
  tag: MONTAG_ISO, person: { name: "Muster, Max" }, ort: ORT, von: "06:00", bis: "14:00",
  abgleich: "ok", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter", ...extra });

const schliessen = () => sSet("state:monatsabschluss", { "2026-09": { status: "geschlossen",
  ts: "2026-10-01T08:00:00.000Z", akteur: "Lohn (erfunden)" } });

describe("l'Ist-Zeit : une porte, la règle des écrans", () => {
  it("mois clos : le motif exigé par l'écran arrive à la porte, et la correction passe", async () => {
    await schliessen();
    await setzen({ grund: "Stundenzettel nachgereicht" });
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "06:00", bis: "14:00", st: "ok" });
  });

  it("mois clos sans motif : toujours refusé", async () => {
    await schliessen();
    await expect(setzen()).rejects.toThrow(/Grund ist Pflicht/);
    expect((await sGet("state:ist", {}))[K]).toBeUndefined();
  });

  it("l'heure se juge à la porte : « abc » est refusé, « 6.00 » s'écrit « 06:00 »", async () => {
    await expect(setzen({ von: "abc" })).rejects.toThrow(/HH:MM/);
    expect((await sGet("state:ist", {}))[K]).toBeUndefined();
    await setzen({ von: "6.00" });
    expect((await sGet("state:ist", {}))[K].von).toBe("06:00");
  });

  it("l'ordre de l'écran porte le motif jusqu'à la porte", () => {
    const wochen = [{ tag: TAG, monday: "2026-09-21", sites: [{ name: "B", days: [{ shifts: [] }] }] }];
    const a = istAuftrag({ wochen, id: K, wert: { von: "06:00", bis: "14:00", st: "ok" }, grund: "nachgereicht" });
    if (!a.fehlt) expect(a.args.grund).toBe("nachgereicht");
    expect(lies("src/modules/zeitbefund/einbindung.js")).toMatch(/grund: clean\(grund\)/);
  });

  it("App : setIst passe le motif de l'écran à la porte", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/const p=istDurchZeitbefund\(einzeln\.id,einzeln\.wert,opt&&opt\.grund\);/);
    expect(app).toMatch(/const istDurchZeitbefund=\(id,wert,grund\)=>\{/);
  });

  it("Präsenz-Kontrolle : la phrase du mois clos part avec l'heure", () => {
    const pk = lies("src/modules/durchfuehrung/components/PraesenzKontrolle.jsx");
    expect(pk).toMatch(/!\(frei = await korrekturFreigabe\(g, \{ feld: "ist_" \+ feld/);
    expect(pk).toMatch(/setIst && setIst\(neu, typeof frei === "string" \? \{ grund: frei \} : undefined\);/);
  });

  it("Cockpit : sur un mois clos, bestätigen et ablehnen disent pourquoi au lieu de se taire", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/if\(mkB&&await abschlussRepository\.istGeschlossen\(mkB\)\)\{await frage\(\{titel:tt\("Monat abgeschlossen: keine Änderung mehr möglich\."\)/);
    //  audit planung 08.12 #9 (fb5a30d51f, AUS planung:audit_fix_1208) : « ablehnen » reçoit d'abord les gardes de
    //  « bestätigen » (disabled + return sous auditFix1208An) ; la question du mois clos suit, inchangée.
    expect(app).toMatch(/<button className="linkbtn gefahr" \{\.\.\.\(auditFix1208An\(\)\?\{disabled:!\(r\.von&&r\.bis\)\|\|\(!e&&\(kastenKarte\(\)\|\|\{\}\)\.ist_ohne_schicht_zu==="ein"\)\}:\{\}\)\} onClick=\{async\(\)=>\{if\(auditFix1208An\(\)&&\(!\(r\.von&&r\.bis\)\|\|\(!e&&\(kastenKarte\(\)\|\|\{\}\)\.ist_ohne_schicht_zu==="ein"\)\)\)return;\/\*[^*]*\*\/const dA=e\?dayDate\(e\.monday,e\.tag\):null;const mkA=dA\?monthKey\(dA\):null;if\(mkA&&await abschlussRepository\.istGeschlossen\(mkA\)\)\{await frage\(/);
  });
});
