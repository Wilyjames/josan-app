// ============================================================
//  18.12.2026 · R7-FIX — fix:wochenplan_gleichzeitig_1218 (AUS par défaut). Banc sans DOM.
//   ① (C) le dernier souffle du champ spaetMs : AN → l'envoi en attente part (dans flushSync) ; AUS, rien en attente,
//      pas de minuteur → rien ; le crochet écoute pagehide et visibilitychange EN CAPTURE (avant le souffle d'App),
//      seulement pour un champ spaetMs, et se débranche ;
//   ② les faits de la fusion ({code, pfad}) ne sont plus un « demi-enregistrement » sous AN ; AUS : la liste telle quelle ;
//   ③ le conflit du nom de la Baustelle se nomme « Baustellen-Name » sous AN ; AUS : null (le chemin d'avant) ;
//   ④ câblage : StabilesFeld appelle le crochet ; App.jsx filtre avant planHinweiseMelden ; PlanKonflikte nomme ;
//      App.jsx garde 22520 lignes ; fiche avec « Profil ».
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const S = vi.hoisted(() => ({ an: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => S.an[k] === true }));
const R = vi.hoisted(() => ({ effekte: [] }));
vi.mock("react", async (orig) => ({ ...(await orig()), useEffect: (fn) => { R.effekte.push(fn); } }));
import { spaeter } from "../../lib/sucheSpaet.js";
import { letzterAtemSpuelen, useLetzterAtem } from "../stabilesFeldAtem.js";
import { WOCHENPLAN_GLEICHZEITIG_SCHALTER as K, planHinweiseFuerMeldung, konfliktFeldName, titelKonflikt } from "../../lib/wochenplanGleichzeitig.js";
import { konfliktOrt } from "../../lib/planMerge.js";

const uhr = () => { const t = new Map(); let n = 0; return { setTimeout: (f) => { t.set(++n, f); return n; }, clearTimeout: (i) => t.delete(i), offen: () => t.size }; };
beforeEach(() => { S.an = {}; R.effekte = []; });

describe("① (C) le dernier souffle du champ", () => {
  it("AN : l'envoi en attente part, dans sync ; une seule fois", () => {
    S.an[K] = true; const gesendet = []; const u = uhr();
    const ref = { current: spaeter((v) => gesendet.push(v), 400, u) };
    ref.current("R7 zu");
    let imSync = false; const sync = (f) => { imSync = true; f(); imSync = false; };
    expect(letzterAtemSpuelen(ref, { sync })).toBe(true);
    expect(gesendet).toEqual(["R7 zu"]); expect(u.offen()).toBe(0);
    expect(letzterAtemSpuelen(ref, { sync })).toBe(false);
    expect(gesendet).toEqual(["R7 zu"]); expect(imSync).toBe(false);
  });
  it("AUS (absente, « ein », « aus ») : rien ne part, le minuteur reste", () => {
    for (const w of [undefined, "ein", "aus"]) {
      S.an = w === undefined ? {} : { [K]: w === "an" };
      const gesendet = []; const u = uhr(); const ref = { current: spaeter((v) => gesendet.push(v), 400, u) };
      ref.current("x");
      expect(letzterAtemSpuelen(ref, { sync: (f) => f() })).toBe(false);
      expect(gesendet).toEqual([]); expect(u.offen()).toBe(1);
    }
  });
  it("rien en attente, pas de minuteur : rien", () => {
    S.an[K] = true;
    expect(letzterAtemSpuelen({ current: null })).toBe(false);
    expect(letzterAtemSpuelen({ current: spaeter(() => {}, 400, uhr()) })).toBe(false);
  });
  it("le crochet : capture sur pagehide et visibilitychange, champ spaetMs seulement, débranché au démontage", () => {
    const ev = [];
    const fake = (wo) => ({ addEventListener: (t, f, c) => ev.push(["+", wo, t, c, f]), removeEventListener: (t, f, c) => ev.push(["-", wo, t, c, f]), hidden: true });
    const altW = globalThis.window, altD = globalThis.document;
    globalThis.window = fake("window"); globalThis.document = fake("document");
    try {
      useLetzterAtem({ current: null }, 0); expect(R.effekte[0]()).toBeUndefined(); expect(ev).toEqual([]);
      useLetzterAtem({ current: null }, 400); const weg = R.effekte[1]();
      expect(ev.map((e) => e.slice(0, 4))).toEqual([["+", "window", "pagehide", true], ["+", "document", "visibilitychange", true]]);
      S.an[K] = true; const gesendet = []; const ref = { current: spaeter((v) => gesendet.push(v), 400, uhr()) };
      useLetzterAtem(ref, 400); R.effekte[2](); ref.current("im Flug"); ev.at(-1)[4]();   // visibilitychange, document.hidden
      expect(gesendet).toEqual(["im Flug"]);
      weg(); expect(ev.filter((e) => e[0] === "-").map((e) => e.slice(1, 4))).toEqual([["window", "pagehide", true], ["document", "visibilitychange", true]]);
    } finally { globalThis.window = altW; globalThis.document = altD; }
  });
});

describe("② les faits de la fusion ne sont pas un demi-enregistrement", () => {
  const H = ["kv_kopie_misslungen", { code: "kasten_ohne_kennung", pfad: "blocks.0" }];
  it("AN : seuls les codes du magasin restent", () => { S.an[K] = true; expect(planHinweiseFuerMeldung(H)).toEqual(["kv_kopie_misslungen"]); expect(planHinweiseFuerMeldung([{ code: "x" }])).toEqual([]); });
  it("AUS : la liste telle quelle (même objet)", () => { expect(planHinweiseFuerMeldung(H)).toBe(H); expect(planHinweiseFuerMeldung(undefined)).toBe(undefined); });
});

describe("③ le conflit du nom de la Baustelle se nomme", () => {
  it("AN : « Baustellen-Name » pour blocks.N.titles.D ; rien pour un autre chemin", () => {
    S.an[K] = true;
    expect(konfliktFeldName(konfliktOrt("blocks.0.titles.0"))).toBe("Baustellen-Name");
    expect(konfliktFeldName(konfliktOrt("blocks.2.titles.4"))).toBe("Baustellen-Name");
    expect(konfliktFeldName(konfliktOrt("blocks.0.addr"))).toBe(null);
  });
  it("AUS : null (le panneau garde le chemin d'avant)", () => { expect(konfliktFeldName(konfliktOrt("blocks.0.titles.0"))).toBe(null); });
});

describe("③b le champ dit le conflit de son nom", () => {
  const PK = { tag: "06.01-12.01.31", liste: [{ pfad: "blocks.0.titles.0", meins: "R7 B", server: "R7 A" }, { pfad: "blocks.1.addr", meins: "x", server: "y" }] };
  it("AN : le conflit du nom de CE Kasten, de CETTE semaine", () => {
    S.an[K] = true;
    expect(titelKonflikt(PK, "06.01-12.01.31", 0)).toEqual({ mein: "R7 B", jetzt: "R7 A" });
    expect(titelKonflikt(PK, "06.01-12.01.31", 1)).toBe(null);
    expect(titelKonflikt(PK, "13.01-19.01.31", 0)).toBe(null);
    expect(titelKonflikt(null, "06.01-12.01.31", 0)).toBe(null);
  });
  it("AUS : null", () => { expect(titelKonflikt(PK, "06.01-12.01.31", 0)).toBe(null); });
});

describe("④ câblage", () => {
  const lies = (p) => fs.readFileSync(p, "utf8");
  it("StabilesFeld, App.jsx, PlanKonflikte ; App.jsx sans ligne ajoutée ; fiche", () => {
    expect(lies("src/components/StabilesFeld.jsx")).toMatch(/useLetzterAtem\(spaet, spaetMs\)/);
    const app = lies("src/legacy/App.jsx");
    expect(app).toContain('(Array.isArray(hinweise)?(typeof planHinweiseFuerMeldung==="function"?planHinweiseFuerMeldung(hinweise):hinweise):[])');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(lies("src/modules/einsatzsteuerung/components/PlanKonflikte.jsx")).toMatch(/konfliktFeldName\(ort\) \? tt\(konfliktFeldName\(ort\)\)/);
    expect(app).toContain('spaetMs={400} gleichzeitig={titelKonflikt(planKonflikte,week&&week.tag,bi)}');
    const feld = lies("src/components/StabilesFeld.jsx");
    expect(feld).toMatch(/gleichzeitig = null, \.\.\.rest/);
    expect(feld).toMatch(/if \(!kollision && gleichzeitig && gleichzeitig\.mein\)/);
    const pl = lies("src/data/repositories/planung.js");
    expect(pl).toMatch(/aufRejeu\(\(key\) => \{[^\n]*wochenplanGleichzeitigAn\(\)\) _r7Rejeu\.add/);
    expect(pl).toMatch(/planGeschriebenAbonnieren\(\(tag\) => \{ if \(!_r7Rejeu\.delete\(tag\)\) return;[^\n]*zustandNeuLesen/);
    const fiche = lies("docs/schalter/fix-wochenplan-gleichzeitig-1218.md");
    expect(fiche).toMatch(/^\*\*Profil\*\* : /m); expect(fiche).toContain(K);
  });
});
afterEach(() => { S.an = {}; });
