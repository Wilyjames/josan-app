// QUELLEN · 19.12.2026 (COORD, anschluss-lesen-1217 16.7) — LA PORTE DE LA SUPPLÉANCE dans sicht.js.
// sicht.js n'importe plus vertretungSicht1219.js (qui lit la base par kern/appTor) : celui-ci se POSE dans la porte
// (vertretungPorteSetzen), et il est chargé AU DÉMARRAGE par src/supabase.js par un import() DYNAMIQUE sans await (COORD : le
// morceau d'entrée reste à ±0,5 Ko de la base ; la lecture est de toute façon asynchrone).
//  ① statique : src/main.jsx → … → src/supabase.js par des imports STATIQUES seulement (morceau d'entrée), et supabase.js
//     lance import("…/vertretungSicht1219.js") (dynamique, jamais statique) ; le noyau pur d'anschluss n'atteint ni vertretungSicht1219 ni kern/appTor ;
//  ② clé AN, en ne chargeant QUE src/supabase.js et sicht.js : la porte est posée quelques instants après le chargement ;
//     l'aktuellerLeser suivant déclenche la lecture, et dès qu'elle revient le lecteur porte la suppléance (même ordre qu'avant) ; témoin : sans
//     src/supabase.js (porte vide) → jamais de suppléance, aucune lecture ;
//  ③ clé AUS, porte posée : le lecteur d'hier (même valeur, même objet mémo, clé de mémo inchangée), aucune lecture.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it, vi } from "vitest";
import { reinheit } from "../../modules/v2/kern/__tests__/reinheit.js";

const ROOT = process.cwd();
// PAIE_NAME de C (copie exacte, concordance vérifiée par le banc ⑤) : un fichier de paie est écarté par son NOM, avant toute lecture.
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const GELESEN = [];
const lies = (p) => { if (PAIE_NAME.test(p)) throw new Error(`banc : fichier de paie refusé (${p})`); GELESEN.push(p); return fs.readFileSync(path.join(ROOT, p), "utf8"); };
const da = (p) => { try { return fs.statSync(path.join(ROOT, p)).isFile(); } catch { return false; } };
function statischErreichbar(von, nach) {
  const seen = new Set(); const st = [von];
  while (st.length) {
    const m = st.pop(); if (seen.has(m)) continue; seen.add(m);
    if (m === nach) return true;
    if (!/\.(jsx?|mjs)$/.test(m) || PAIE_NAME.test(m)) continue;   // la paie : écartée par son NOM, jamais lue
    for (const x of lies(m).matchAll(/(?:import|export)\s[^'"`;]*?from\s*["']([^"']+)["']|^\s*import\s*["']([^"']+)["']|;\s*import\s*["']([^"']+)["']/gm)) {
      const s = x[1] || x[2] || x[3]; if (!s || !s.startsWith(".")) continue;
      const b = path.posix.normalize(path.posix.join(path.posix.dirname(m), s));
      const t = [b, `${b}.js`, `${b}.jsx`, `${b}/index.js`, `${b}/index.jsx`].find(da); if (t) st.push(t);
    }
  }
  return false;
}

const ZEILE = { profil: "fuhrpark", durch: "einsatzleiter", datum: "2026-12-01", bis: "2099-12-31" };
const client = () => { const c = { n: 0, rpc: async () => { c.n += 1; return { data: [ZEILE], error: null }; } }; return c; };
const warte = () => new Promise((r) => setTimeout(r, 0));

async function welt({ mitHost, an }) {
  vi.resetModules();
  if (mitHost) { vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", { getItem: () => null, setItem() {}, removeItem() {} }); await import("../../supabase.js"); }   // comme les bancs pwa (agenten-axe-r24)   // l'hôte du démarrage (pose aussi le client dans la porte commune)
  const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
  const { akteurLeserSetzen } = await import("../../lib/akteurKarte.js");
  const { setRechteZeilen, rechteStand } = await import("../../lib/rechteSpeicher.js");
  const { appTorSetzen } = await import("../../modules/v2/kern/appTor.js");
  const sicht = await import("../../modules/v2/anschluss/sicht.js");
  const c = client(); appTorSetzen({ supabase: () => c });   // le client du banc à la place du vrai (aucun réseau)
  schalterLeserSetzen(() => (an ? { "fix:vertretung_ende_1219": "an" } : {}));
  setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }, { rolle: "fuhrpark", permission: "ansicht.fzliste" }]);
  akteurLeserSetzen(() => ({ name: "Probe", drole: "einsatzleiter" }));
  return { c, sicht, rechteStand };
}

afterEach(() => { vi.resetModules(); vi.unstubAllGlobals(); });

describe("① le chemin du démarrage", () => {
  it("src/main.jsx atteint src/supabase.js par des imports STATIQUES (morceau d'entrée) ; supabase.js charge vertretungSicht1219.js en DYNAMIQUE", () => {
    expect(statischErreichbar("src/main.jsx", "src/supabase.js")).toBe(true);
    expect(lies("src/supabase.js")).toMatch(/import\("\.\/modules\/v2\/anschluss\/vertretungSicht1219\.js"\)\.catch\(\(\) => null\);/);
    expect(lies("src/supabase.js")).not.toMatch(/import\s+["']\.\/modules\/v2\/anschluss\/vertretungSicht1219\.js["']/);   // jamais statique (morceau d'entrée)
    expect(statischErreichbar("src/main.jsx", "src/modules/v2/anschluss/vertretungSicht1219.js")).toBe(false);
  });
  it("sicht.js ne l'importe plus ; le noyau pur d'anschluss n'atteint ni vertretungSicht1219 ni kern/appTor (16.7)", () => {
    expect(lies("src/modules/v2/anschluss/sicht.js")).not.toMatch(/from "\.\/vertretungSicht1219\.js"/);
    for (const f of ["index.js", "sicht.js"]) {
      const d = reinheit(path.join(ROOT, "src/modules/v2/anschluss", f)).dateien.map((x) => path.relative(ROOT, x));
      expect(d, f).not.toContain("src/modules/v2/anschluss/vertretungSicht1219.js");
      expect(d, f).not.toContain("src/modules/v2/kern/appTor.js");
    }
  });
});

describe("② clé AN : la suppléance est appliquée dès la première lecture, par le seul hôte du démarrage", () => {
  it("avec src/supabase.js : porte posée après le chargement → l'aktuellerLeser suivant lit ; revenue → la suppléance (droits du remplacé)", async () => {
    const { c, sicht } = await welt({ mitHost: true, an: true });
    await vi.waitFor(() => { sicht.aktuellerLeser(); expect(c.n).toBe(1); }, { timeout: 5000, interval: 5 });   // la porte se pose (import dynamique), la lecture part
    await warte(); await warte();
    expect(c.n).toBe(1);   // une seule lecture
    const L1 = sicht.aktuellerLeser();
    expect(L1.darf.fuhrpark).toBe(true);
    expect(L1.vertretung).toEqual([{ profil: "fuhrpark", bis: "2099-12-31" }]);
    expect(L1.profil).toBe("einsatzleiter");
  });
  it("témoin : sans src/supabase.js (porte vide) → aucune lecture, jamais de suppléance", async () => {
    const { c, sicht } = await welt({ mitHost: false, an: true });
    sicht.aktuellerLeser(); await warte(); await warte();
    expect(c.n).toBe(0);
    expect(sicht.aktuellerLeser().darf.fuhrpark).toBe(false);
    expect("vertretung" in sicht.aktuellerLeser()).toBe(false);
  });
});

describe("③ clé AUS, porte posée : le lecteur d'hier", () => {
  it("même valeur que leserAus, même objet mémo, clé de mémo = rechteStand, aucune lecture", async () => {
    const { c, sicht, rechteStand } = await welt({ mitHost: true, an: false });
    const L = sicht.aktuellerLeser();
    expect(L).toEqual(sicht.leserAus({ profil: "einsatzleiter" }));
    expect("vertretung" in L).toBe(false);
    expect(sicht.aktuellerLeser()).toBe(L);
    expect(typeof rechteStand()).toBe("number");
    await warte(); expect(c.n).toBe(0);
  });
});

// ④ DOSSIER/COORD 19.12 : supabase.js l.581 charge vertretungSicht1219.js SANS condition (la carte des clés n'est pas encore lue
//    au démarrage : une pose conditionnelle rendrait la clé AN inopérante). Preuve que, clé AUS, la porte posée est INERTE :
//    pour une suite de profils et de changements de droits, le lecteur est identique (valeur, identité du mémo, clé de mémo)
//    à celui d'un monde où la porte n'est JAMAIS posée (sans src/supabase.js) ; aucune lecture, aucun fetch.
//    Contre-épreuve : une porte NON inerte posée dans le même monde est vue par la même comparaison.
async function spur(sicht, rechteStand) {
  const { akteurLeserSetzen } = await import("../../lib/akteurKarte.js");
  const { setRechteZeilen } = await import("../../lib/rechteSpeicher.js");
  const out = [];
  for (const [drole, zeilen] of [
    ["einsatzleiter", null], ["fuhrpark", null], ["chefin", [{ rolle: "geschaeftsfuehrung", permission: "ansicht.plan" }]],
    ["mitarbeiter", null], ["", null], ["einsatzleiter", [{ rolle: "einsatzleiter", permission: "ansicht.antr" }]]]) {
    if (zeilen) setRechteZeilen(zeilen);
    akteurLeserSetzen(() => ({ name: "Probe", drole }));
    const a = sicht.aktuellerLeser(); const b = sicht.aktuellerLeser();
    out.push({ drole, L: JSON.parse(JSON.stringify(a)), memo: a === b, schluesselTyp: typeof rechteStand(), hatVertretung: "vertretung" in a });
  }
  return out;
}
describe("④ clé AUS : la porte posée au démarrage est inerte (= jamais posée)", () => {
  it("même suite de lecteurs qu'un monde SANS porte ; aucune lecture ; aucun fetch", async () => {
    const fetchSpy = vi.fn(); vi.stubGlobal("fetch", fetchSpy);
    const ohne = await welt({ mitHost: false, an: false });
    const a = await spur(ohne.sicht, ohne.rechteStand);
    vi.unstubAllGlobals(); vi.stubGlobal("fetch", fetchSpy);
    const mit = await welt({ mitHost: true, an: false });
    await import("../../modules/v2/anschluss/vertretungSicht1219.js");   // le module chargé par supabase.js est évalué : la porte EST posée
    await warte(); await warte();
    const b = await spur(mit.sicht, mit.rechteStand);
    await warte(); await warte();
    expect(b).toEqual(a);
    expect(mit.c.n + ohne.c.n).toBe(0);
    expect(fetchSpy).not.toHaveBeenCalled();
    // preuve que la porte était bien posée dans ce monde : la même clé passée AN → la lecture part
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    const { akteurLeserSetzen } = await import("../../lib/akteurKarte.js");
    schalterLeserSetzen(() => ({ "fix:vertretung_ende_1219": "an" })); akteurLeserSetzen(() => ({ name: "Probe", drole: "einsatzleiter" }));
    await vi.waitFor(() => { mit.sicht.aktuellerLeser(); expect(mit.c.n).toBe(1); }, { timeout: 5000, interval: 5 });
  });
  it("contre-épreuve : une porte NON inerte (clé ignorée) dans le même monde → la comparaison la voit", async () => {
    const ohne = await welt({ mitHost: false, an: false });
    const a = await spur(ohne.sicht, ohne.rechteStand);
    const mit = await welt({ mitHost: true, an: false });
    await import("../../modules/v2/anschluss/vertretungSicht1219.js");
    mit.sicht.vertretungPorteSetzen({ mit: (L) => (L && L.profil ? { ...L, vertretung: [{ profil: "fuhrpark", bis: null }] } : L), stand: () => 1 });
    const b = await spur(mit.sicht, mit.rechteStand);
    expect(b).not.toEqual(a);
  });
});

describe("⑤ paie : PAIE_NAME de C, aucun fichier de paie lu par ce banc", () => {
  it("PAIE_NAME est la copie exacte de celle de C (ergebnis-1218, d2-alt-spuren.mjs) et couvre maLohnSicht.js", () => {
    const quelle = fs.readFileSync(path.join(ROOT, "src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx"), "utf8");
    expect(quelle).toContain(`export const PAIE_NAME = ${PAIE_NAME.toString()};`);
    for (const p of ["src/lib/lohnPruefung.js", "src/modules/lohn/x.js", "src/x/maLohnSicht.js", "src/lib/woche.js", "src/AbwesenheitenView.jsx", "src/lib/vertretungQuelle.js"]) expect(PAIE_NAME.test(p), p).toBe(true);
  });
  it("contre-épreuve : après le parcours ① (main.jsx → …), 0 fichier de paie lu ; une lecture de paie est refusée", () => {
    GELESEN.length = 0;
    statischErreichbar("src/main.jsx", "src/modules/v2/anschluss/vertretungSicht1219.js");
    expect(GELESEN.length).toBeGreaterThan(50);   // le parcours a bien lu l'app
    expect(GELESEN.filter((p) => PAIE_NAME.test(p))).toEqual([]);
    expect(() => lies("src/lib/woche.js")).toThrow(/paie refusé/);
  });
});
