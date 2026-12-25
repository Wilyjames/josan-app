// ============================================================
//  A15 ③ (QUELLEN, 19.12.2026) — « Version der Bestätigung » dans SignalMarken (Wochenplan V2 du bureau), à côté du signal.
//  ① clé AUS : rendu identique, même avec un dépôt ; ② clé AN : la ligne, sans nom ni valeur ; ③ Schicht absente du dépôt
//  ou sans signal : rien de plus ; ④ hooks.js et SignalMarken : lignes COMPLÉTÉES (aucune ajoutée), v2 sans bestaetigung/.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_SIGNAL_ZUSTAENDE } from "../../anschluss/schalter.js";
import { _markenLeeren } from "../../anschluss/marken.js";
import { SignalMarken } from "../../anschluss/SignalMarken.jsx";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { readdirSync, statSync } from "node:fs";
import { bestaetigungVersionDeponieren, _bestaetigungVersionDepotLeeren, _bestaetigungVersionTorLeeren, BESTAETIGUNG_VERSION_SCHLUESSEL } from "../bestaetigungVersion.js";

const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const OST = "KW51-2026|2|2";
const G = { st: "geaendert", v: "a", snap: {}, aenderungen: [{ feld: "Baustelle", alt: "Kaiserslautern", neu: "Worms" }], grund: "krank" };
const deponieren = () => bestaetigungVersionDeponieren(new Map([["KW51-2026_2_2_0", G], ["KW51-2026_2_2_1", { st: "bestaetigt", v: "a", snap: {} }]]), true);
const bild = () => r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));

afterEach(() => { schalterLeserSetzen(null); _markenLeeren(); _bestaetigungVersionDepotLeeren(); _bestaetigungVersionTorLeeren(); });

describe("A15 ③ · Version der Bestätigung im Signal", () => {
  it("① clé AUS : rendu identique à l'octet, même avec un dépôt", () => {
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an" }));
    const vorher = bild();
    expect(vorher).toContain("data-v2-signal=");
    deponieren();
    expect(bild()).toBe(vorher);
  });
  it("② clé AN : « Version der Bestätigung: 1 Antwort auf eine frühere Fassung · geändert: Baustelle » — ni nom, ni motif, ni lieu", () => {
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", [BESTAETIGUNG_VERSION_SCHLUESSEL]: "an" }));
    const ohne = bild();
    expect(ohne).not.toContain("data-v2-bestaetigung-version");   // rien déposé : rien affirmé
    deponieren();
    const x = bild();
    expect(x).toContain('data-v2-bestaetigung-version="aelter"');
    expect(x).toContain("Version der Bestätigung: 1 Antwort auf eine frühere Fassung · geändert: Baustelle · die aktuelle Anfrage bleibt offen");
    expect(x).not.toMatch(/Kaiserslautern|Worms|krank/);
    expect(x.replace(/<span data-v2-bestaetigung-version="aelter"> · [^<]*<\/span>/, "")).toBe(ohne);
  });
  it("③ Schicht absente du dépôt ou sans signal : rien de plus", () => {
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", [BESTAETIGUNG_VERSION_SCHLUESSEL]: "an" }));
    bestaetigungVersionDeponieren(new Map([["KW51-2026_0_0_0", G]]), true);
    expect(bild()).not.toContain("data-v2-bestaetigung-version");
    expect(r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: "KW51-2026|0|0", profil: "chefin" }))).toBe("");
  });
  it("④ dépôt : clé AUS → rien gardé, et la Map de l'hôte revient telle quelle", () => {
    const m = new Map([["KW51-2026_2_2_0", G]]);
    expect(bestaetigungVersionDeponieren(m, false)).toBe(m);
    expect(bestaetigungVersionDeponieren(m, true)).toBe(m);
    expect(bestaetigungVersionDeponieren("x", true)).toBe("x");
  });
  it("⑤ hôtes : lignes complétées, aucune ajoutée ; aucun import de bestaetigung/ sous v2 (hors bancs)", () => {
    const base = (p) => { try { return execSync(`git show 712e099b4b:${p}`, { encoding: "utf8" }); } catch { return null; } };
    for (const p of ["src/modules/bestaetigung/hooks.js", "src/modules/v2/anschluss/SignalMarken.jsx"]) {
      const b = base(p);
      if (b == null) continue;   // clone superficiel : la base n'est pas lisible ici
      // 84ef18cd192 (25.12) : la pièce commune des boutons du Zwilling ajoute deux lignes à hooks.js, nommées mot pour mot ; rien d'autre
      const DAZU = p.endsWith("hooks.js") ? ['  useEffect(() => { zusagenMelden(tag, stand.laedt || !q.isSuccess ? null : stand); }, [tag, stand, q.isSuccess]);', "  return stand;"] : [];
      const jetzt = readFileSync(join(process.cwd(), p), "utf8").split("\n"); for (const z of DAZU) expect(jetzt.filter((x) => x.startsWith(z)), z).toHaveLength(1);
      expect(jetzt.length - DAZU.length, p).toBe(b.split("\n").length);
    }
    const q = readFileSync(join(process.cwd(), "src/modules/v2/quellen/bestaetigungVersion.js"), "utf8");
    expect(q).not.toMatch(/^\s*import\s/m);
    const sm = readFileSync(join(process.cwd(), "src/modules/v2/anschluss/SignalMarken.jsx"), "utf8");
    expect(sm).not.toMatch(/bestaetigung\/(logic|hooks)\.js/);
  });
  it("⑥ garde COORD : aucun fichier (hors bancs) sous src/modules/v2 n'importe bestaetigung/logic.js ni hooks.js ; les imports ajoutés à SignalMarken, transitivement, ni paie ni bestaetigung/", () => {
    const BEKANNT = ["src/modules/v2/ansicht/terrain/V2TerrainMa.jsx"];   // A59 (TERRAIN) le retire ; la liste ne peut que rétrécir
    const treffer = [];
    const gehen = (d) => { for (const n of readdirSync(d)) { const f = join(d, n); if (statSync(f).isDirectory()) { if (n !== "__tests__") gehen(f); } else if (/\.(js|jsx|mjs)$/.test(n) && /bestaetigung\/(logic|hooks)\.js["']/.test(readFileSync(f, "utf8"))) treffer.push(f.slice(process.cwd().length + 1)); } };
    gehen(join(process.cwd(), "src/modules/v2"));
    expect(treffer.filter((f) => !BEKANNT.includes(f))).toEqual([]);
    // Les DEUX imports ajoutés à SignalMarken (bestaetigungVersion.js, lib/schalterKarte.js) : transitivement, rien. NB : SignalMarken
    // atteignait déjà 72 fichiers lohn* À LA BASE (712e099b4b, par ses imports d'avant) — préexistant, hors de ce lot, signalé.
    for (const f of ["src/modules/v2/quellen/bestaetigungVersion.js", "src/lib/schalterKarte.js"]) {
      const x = reinheit(join(process.cwd(), f));
      expect(x.dateien.filter((d) => /lohn|woche\.js$|vertretungQuelle|AbwesenheitenView|lohnPruefung|modules\/bestaetigung\//.test(d)), f).toEqual([]);
    }
  });
});
