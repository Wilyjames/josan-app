// ============================================================
//  K1-RECHTE-27c · 30.10.2026 — main() : LE CÂBLAGE DE LA LIGNE DE COMMANDE
//  Auflagen 1 et 3 du GRÜN K1-PRÜFER-Q (#43 6532098963) sur 825a31b4f :
//  les bancs voisins appellent lauf() directement ; ici main(argv) tel que le
//  Deploy le lance (--vorschau, --ja, --nachher, --erwartung, --json, --stichtag,
//  --behalten-ab), seule la connexion est remplacée par PGlite (aucune base
//  touchée, aucun réseau).
//   ① sans --erwartung : ABWEICHUNG → Exit 2, aucune ligne « ÜBERSCHRIEBEN » ;
//     sa Prüfsumme ne vaut pas pour un --ja AVEC --erwartung (la surcharge fait
//     partie de la Prüfsumme) → Exit 2, rien d'écrit, aucune Sicherung ;
//   ② --erwartung journalSchirm=0 : ligne propre
//     « ERWARTUNG ÜBERSCHRIEBEN: journalSchirm 14 → 0 » ; --ja avec la même
//     --erwartung et la Prüfsumme de cette Vorschau écrit, NACH DEM LAUF passe ;
//   ③ --nachher : main pose l'attente 0 partout ; sans --nachher Exit 2 ;
//     --nachher avec --erwartung : la surcharge part de 0 ;
//   ④ --json : le Bericht porte les surcharges ;
//   ⑤ appel : nom hérité ou inconnu dans --erwartung → Exit 1 avant toute
//     connexion ; deux modes ou sans jeton → Exit 1.
//  Rouge sur 825a31b4f : main n'est pas exportée (import rouge) ; la Prüfsumme
//  ne contient pas l'attente (① écrirait) ; aucune ligne ÜBERSCHRIEBEN (②).
//  Fichier à part : une seconde base PGlite dans le même processus dépasse la mémoire du banc.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { main, NACHHER } from "../../../scripts/rechte/zurueck-auf-27-10.mjs";
import { LISTE, NIE, welt } from "./_zurueck-welt.js";

const W = welt();
const REF = "pglitenurlokalzzzzzz";
const ENV = { SUPABASE_ACCESS_TOKEN: "nur-pglite" };
let verbindungen = [];
/** main(argv) wie beim Deploy ; nur die Verbindung ist PGlite. Gibt Bericht, Zeilen und Fehler zurück. */
const aufruf = async (args, { env = ENV, mitWelt = true } = {}) => {
  const raus = [];
  verbindungen = [];
  const deps = { env, dbVon: (ref, token) => { verbindungen.push([ref, token]); return W.exec; }, aus: (s) => raus.push(String(s)), fehler: (s) => raus.push("FEHLER " + s) };
  const argv = mitWelt ? ["--ref", REF, "--stichtag", W.stichtag, "--behalten-ab", NIE, ...args] : args;
  const zeilen = () => raus.flatMap((s) => s.split("\n"));
  try { const b = await main(argv, deps); return { b, zeilen: zeilen(), e: null }; } catch (e) { return { b: e.bericht, zeilen: zeilen(), e }; }
};
const ueber = (z) => z.filter((x) => x.includes("ÜBERSCHRIEBEN"));
const sicherungen = async () => Number((await W.q("select count(*) as n from public.sicherungen"))[0].n);

describe("K1-RECHTE-27c · main() : --erwartung sichtbar und in der Prüfsumme, --nachher verdrahtet", () => {
  let heute;
  beforeAll(async () => {
    W.db = await W.bauen(LISTE, { amStichtag: "insert into public.role_permissions (rolle, permission) values ('teamleiter', 'schreiben.plan') on conflict do nothing;" });
    heute = { rp: await W.rp(), psr: await W.psr(), schalter: await W.schalter() };
  }, 600000);
  afterAll(async () => { if (W.db) await W.db.close(); });

  it("① ohne --erwartung : Exit 2, keine Überschreibung ; deren Prüfsumme gilt nicht für --ja mit --erwartung", async () => {
    const v = await aufruf(["--vorschau"]);
    expect(v.e && v.e.exit).toBe(2);
    expect(verbindungen).toEqual([[REF, "nur-pglite"]]);
    expect(v.b.erwartung.abweichungen).toEqual(["Journal, Zeilen ohne Code (Schirm) 0 < 14 (zu wenige)"]);
    expect(ueber(v.zeilen)).toEqual([]);
    expect(v.zeilen).toContain(`PRÜFSUMME ${v.b.pruefsumme}   (für --ja bzw. --rollback : --pruefsumme ${v.b.pruefsumme})`);
    // die Zahl erst beim --ja überschreiben, mit der Prüfsumme einer Vorschau ohne Überschreibung : Exit 2, nichts geschrieben
    const j = await aufruf(["--ja", "--pruefsumme", v.b.pruefsumme, "--erwartung", "journalSchirm=0"]);
    expect(j.e && j.e.exit).toBe(2);
    expect(j.e.message).toMatch(/Prüfsumme .* ≠ .*--erwartung/);
    expect(j.b.geschrieben).toBe(false);
    expect(await sicherungen()).toBe(0);
    expect([await W.rp(), await W.psr(), await W.schalter()]).toEqual([heute.rp, heute.psr, heute.schalter]);
  });

  it("② --erwartung : eigene Zeile ERWARTUNG ÜBERSCHRIEBEN ; --ja mit derselben --erwartung schreibt", async () => {
    const v = await aufruf(["--vorschau", "--erwartung", "journalSchirm=0"]);
    expect(v.e).toBe(null);
    expect(ueber(v.zeilen)).toEqual(["ERWARTUNG ÜBERSCHRIEBEN: journalSchirm 14 → 0"]);
    expect(v.zeilen.find((x) => x.startsWith("ERWARTUNG (")), "die ERWARTUNG-Zeile zeigt den gesetzten Wert").toMatch(/ohne Code \(= 0\).* — passt$/);
    expect(v.b.erwartung.abweichungen).toEqual([]);
    expect(v.b.erwartung.ueberschrieben).toEqual([{ name: "journalSchirm", standard: 14, wert: 0 }]);
    // dieselbe Prüfsumme, aber --ja OHNE die Überschreibung : hält an (Abweichung), nichts geschrieben
    const ohne = await aufruf(["--ja", "--pruefsumme", v.b.pruefsumme]);
    expect(ohne.e && ohne.e.exit).toBe(2);
    expect(await sicherungen()).toBe(0);
    const j = await aufruf(["--ja", "--pruefsumme", v.b.pruefsumme, "--erwartung", "journalSchirm=0"]);
    expect(j.e).toBe(null);
    expect(j.b.geschrieben).toBe(true);
    expect(j.b.nachDemLauf).toEqual([]);
    expect(ueber(j.zeilen)).toEqual(["ERWARTUNG ÜBERSCHRIEBEN: journalSchirm 14 → 0"]);
    expect(j.zeilen).toContain("NACH DEM LAUF : Ziel erreicht, Zahlen wie in der Vorschau — passt");
    expect(await sicherungen()).toBe(1);
  });

  it("③ --nachher : main setzt die Erwartung 0 ; ohne --nachher Exit 2 ; --erwartung geht dann von 0 aus", async () => {
    const n = await aufruf(["--vorschau", "--nachher"]);
    expect(n.e).toBe(null);
    expect(n.b.diff.anzahl).toBe(0);
    expect(n.b.erwartung.soll).toEqual(NACHHER);
    expect(ueber(n.zeilen)).toEqual([]);
    const o = await aufruf(["--vorschau"]);
    expect(o.e && o.e.exit).toBe(2);
    expect(o.b.erwartung.abweichungen).toContain("Journal, Code-Zeilen 0 < 25 (zu wenige)");
    const x = await aufruf(["--vorschau", "--nachher", "--erwartung", "journalCode=29"]);
    expect(x.e && x.e.exit).toBe(2);
    expect(ueber(x.zeilen)).toEqual(["ERWARTUNG ÜBERSCHRIEBEN: journalCode 0 → 29"]);
    expect(x.b.erwartung.abweichungen).toEqual(["Journal, Code-Zeilen 0 < 29 (zu wenige)"]);
  });

  it("④ --json : der Bericht maschinenlesbar, mit den Überschreibungen", async () => {
    const r = await aufruf(["--vorschau", "--nachher", "--json", "--erwartung", "entscheide=0"]);
    expect(r.e).toBe(null);
    expect(r.zeilen.some((x) => x.startsWith("PRÜFSUMME"))).toBe(false);
    const b = JSON.parse(r.zeilen.join("\n"));
    expect(b.erwartung.ueberschrieben).toEqual([{ name: "entscheide", standard: 0, wert: 0 }]);
    expect(b.pruefsumme).toBe(r.b.pruefsumme);
  });

  it("⑤ Aufruf : geerbter oder unbekannter Name → Exit 1 vor jeder Verbindung ; zwei Modi, ohne Jeton → Exit 1", async () => {
    for (const t of ["constructor=5", "toString=1", "hasOwnProperty=2", "C1.x=1"]) {
      const r = await aufruf(["--vorschau", "--erwartung", t]);
      expect([t, r.e && r.e.exit]).toEqual([t, 1]);
      expect(verbindungen).toEqual([]);
    }
    const vor = process.exitCode;
    try {
      for (const [args, env] of [[["--vorschau", "--ja"], ENV], [["--vorschau"], {}]]) {
        process.exitCode = 0;
        const r = await aufruf(args, { env });
        expect([args, env, r.e, process.exitCode, verbindungen]).toEqual([args, env, null, 1, []]);
      }
    } finally { process.exitCode = vor; }
    expect(await sicherungen()).toBe(1);
  });
});
