// ============================================================
//  APRÈS-A · 09.11.2026 (ordre de A) — LES PLANTAGES RATTRAPÉS PAR UNE BARRIÈRE D'ERREUR REMONTENT.
//  le propriétaire : « rien ne fonctionne sur Team Mitarbeiter », et les comptes de prod ne voyaient AUCUNE
//  erreur client. Cause : Grenze (faul(), FaulerBildschirm.jsx) et Rueckfall (maB3) rattrapaient le
//  plantage sans appeler pushFehler, et React ne relance pas une erreur rattrapée vers window « error ».
//  Elles appellent désormais grenzeMelden → pushFehler → anServer (client_fehler), avec :
//   (a) catégorie « render », source = le nom FIXE de la barrière, message sans aucun texte entre
//       guillemets, nettoyé (uuid, e-mail, nombres), JAMAIS de pile ;
//   (b) Rueckfall le fait au componentDidCatch (instance réelle) ;
//   (c) le plafond tient (10 par session) ; (d) rien en démo ;
//   (e) Grenze l'appelle APRÈS la décision de rechargement (un chunk périmé qui se recharge ne se dit pas),
//       par un import PARESSEUX (FaulerBildschirm est chargé avant la connexion ; errorLog tire lib/storage.js).
//  Mutants : Rueckfall sans componentDidCatch, Grenze sans l'appel, message non réduit → ROUGES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const aufrufe = [];
vi.mock("../../lib/verlauf.js", () => ({ logEreignis: vi.fn(async (e) => { aufrufe.push(e); return e; }) }));

import { setDemo } from "../../lib/storage.js";
import * as diag from "../../modules/diagnose/errorLog.js";
import { grenzeMelden, grenzeNachricht } from "../../modules/diagnose/errorLog.js";
import Rueckfall from "../../modules/maB3/Rueckfall.jsx";

const fertig = async () => { await diag.serverVersandFertig(); await new Promise((r) => setTimeout(r, 0)); };
const gesendet = () => aufrufe.filter((e) => e && e.aktion === "client_fehler");
const UUID = "3f2b8c1e-9a4d-4e2f-b7c6-1d0e5a9f8b21";
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

beforeEach(() => { aufrufe.length = 0; setDemo(false); diag._serverVersandZuruecksetzen(); });
afterEach(() => { setDemo(false); });

// Ce que doit faire une barrière : un plantage → exactement un client_fehler « render », de source fixe.
async function meldet(Klasse, props) {
  aufrufe.length = 0; diag._serverVersandZuruecksetzen();
  const b = new Klasse(props);
  if (typeof b.componentDidCatch === "function") b.componentDidCatch(new TypeError("Cannot read properties of undefined (reading 'nachrichten')"), { componentStack: "\n    at TeamMaB1 (x.js:1:2)" });
  await fertig();
  return gesendet();
}

describe("S3 · une barrière d'erreur qui rattrape un plantage le dit au journal", () => {
  it("(a) grenzeMelden : render, source fixe, sans texte entre guillemets, sans pile, nettoyé", async () => {
    const e = new Error(`Kein Profil für "Anna Meier" (${UUID}) bei anna.meier@example.org, Nr. 123456`);
    e.stack = "Error: geheim\n    at Kasten (https://josan.app/assets/index-ABC.js:1:99999)";
    grenzeMelden(e, "Grenze");
    await fertig();
    const g = gesendet();
    expect(g).toHaveLength(1);
    const d = g[0].details;
    expect(g[0].domaene).toBe("system");
    expect(d.kategorie).toBe("render");
    expect(d.quelle).toBe("Grenze");
    expect(Object.keys(d).sort()).toEqual(["kategorie", "message", "quelle"]);
    expect(JSON.stringify(g[0])).not.toMatch(/Anna|Meier|example\.org|3f2b8c1e|123456|Kasten|index-ABC/);
  });

  it("(a′) grenzeNachricht vide TOUTES les paires de guillemets (mutant : message brut → ROUGE)", () => {
    const e = new Error("Wert «Müller», ‘x’, “y”, „Anna“, 'z', \"w\", `v`");
    const n = grenzeNachricht(e);
    expect(n).not.toMatch(/Müller|Anna|[xyzwv]\b/);
    const mutant = (f) => `${f.name}: ${f.message}`;
    expect(mutant(e)).toMatch(/Müller/);
  });

  it("(b) Rueckfall : componentDidCatch → un client_fehler « Rueckfall:kraftstoff » (mutant sans componentDidCatch → ROUGE)", async () => {
    const g = await meldet(Rueckfall, { wo: "kraftstoff", fallback: null });
    expect(g).toHaveLength(1);
    expect(g[0].details.quelle).toBe("Rueckfall:kraftstoff");
    expect(g[0].details.message).toBe("TypeError: Cannot read properties of undefined (reading …)");
    expect(JSON.stringify(g[0])).not.toMatch(/TeamMaB1|componentStack/);
    class OhneMeldung extends Rueckfall {}
    OhneMeldung.prototype.componentDidCatch = undefined;
    expect(await meldet(OhneMeldung, { wo: "kraftstoff" })).toHaveLength(0);
  });

  it("(b′) Rueckfall : une valeur de wo hors liste ne devient jamais la source", async () => {
    const g = await meldet(Rueckfall, { wo: "Anna Meier" });
    expect(g[0].details.quelle).toBe("Rueckfall:maB3");
  });

  it("(b″) les montages Tank et Material nomment leur lieu par rueckfallFuer, la forme épinglée <Rueckfall fallback={alter}> reste (mutant : lieu ignoré → ROUGE)", async () => {
    const { rueckfallFuer } = await import("../../modules/maB3/rueckfallFuer.js");
    const g = await meldet(rueckfallFuer("kraftstoff"), { fallback: null });
    expect(g[0].details.quelle).toBe("Rueckfall:kraftstoff");
    const ohneOrt = () => class extends Rueckfall {};
    expect((await meldet(ohneOrt("kraftstoff"), { fallback: null }))[0].details.quelle).toBe("Rueckfall:maB3");
    const { readFileSync } = await import("node:fs");
    for (const [f, w] of [["KraftstoffEinstieg", "kraftstoff"], ["MaterialMaEinstieg", "material"]]) {
      const q = readFileSync(new URL(`../../modules/maB3/${f}.jsx`, import.meta.url), "utf8");
      expect(q).toContain(`const Rueckfall = rueckfallFuer("${w}");`);
      expect(q).toContain("<Rueckfall fallback={alter}>");
    }
  });

  it("(c) le plafond tient : 12 plantages différents → 10 envois", async () => {
    for (let i = 0; i < 12; i++) grenzeMelden(new Error(`Fehler Art ${String.fromCharCode(65 + i)}`), "Grenze");
    await fertig();
    expect(gesendet()).toHaveLength(diag.SERVER_MAX_PRO_SITZUNG);
  });

  it("(d) rien en démo", async () => {
    setDemo(true);
    grenzeMelden(new Error("x"), "Grenze");
    await fertig();
    expect(gesendet()).toHaveLength(0);
  });

  it("(e) Grenze appelle grenzeMelden APRÈS la décision de rechargement (mutant sans l'appel → ROUGE)", () => {
    const src = lies("src/components/FaulerBildschirm.jsx");
    // Import paresseux (main.jsx charge ce fichier avant la connexion) : aucun import statique d'errorLog.
    const ok = (s) => /componentDidCatch\(fehler\) \{[\s\S]*?if \(versucheNeuLaden\(fehler\)\) return;[\s\S]*?import\("\.\.\/modules\/diagnose\/errorLog\.js"\)\.then\(\(m\) => m\.grenzeMelden\(fehler, "Grenze"\)\)[\s\S]*?\n {2}\}/.test(s)
      && !/^import [^\n]*diagnose\/errorLog/m.test(s);
    expect(ok(src)).toBe(true);
    expect(ok(src.replace('m.grenzeMelden(fehler, "Grenze")', "void m"))).toBe(false);
    expect(ok('import { grenzeMelden } from "../modules/diagnose/errorLog.js";\n' + src)).toBe(false);
  });
});
