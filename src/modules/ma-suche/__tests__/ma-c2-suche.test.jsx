// MA-C2 · feuille Suche sur la palette : même logique que MaSearch, composants mx-, repli intact.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { maSuchTreffer } from "../../../components/MaSearch.jsx";
import { C2SucheBlatt } from "../MaC2Suche.jsx";
import { MQ_SUCHE } from "../mq.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const MODUL = join(ICI, "..");
const lies = (p) => readFileSync(p, "utf8");
const quellen = readdirSync(MODUL).filter((f) => /\.(jsx?|css)$/.test(f)).map((f) => [f, lies(join(MODUL, f))]);
const blatt = (p) => renderToStaticMarkup(<C2SucheBlatt q="" onQ={() => {}} results={[]} aktiv={0} onAktiv={() => {}} onWahl={() => {}} onClose={() => {}} onTaste={() => {}} {...p} />);

describe("MA-C2 · Suche sur la palette", () => {
  it("① une seule logique : la feuille appelle maSuchTreffer de MaSearch, MaSearch aussi", () => {
    const ms = lies(join(ICI, "../../../components/MaSearch.jsx"));
    expect(ms.split("maSuchTreffer(").length - 1).toBe(2);             // définition + appel de MaSearch
    const c2 = lies(join(MODUL, "MaC2Suche.jsx"));
    expect(c2).toMatch(/import \{ maSuchTreffer \} from "\.\.\/\.\.\/components\/MaSearch\.jsx"/);
    expect(c2).not.toMatch(/weekEinsaetze|scanTreffer|meinMaterial/);  // aucun second calcul
  });
  it("② la logique rend ce que MaSearch rendait : ses Anträge seulement, 2 caractères au moins, 40 au plus", () => {
    const antraege = [{ id: "a1", name: "Enno Sandmark", typ: "urlaub", status: "eingereicht", detail: "Sommer" },
      { id: "a2", name: "Jemand Anders", typ: "urlaub", status: "eingereicht", detail: "Sommer" }];
    expect(maSuchTreffer({ q: "s", name: "Enno Sandmark", antraege })).toEqual([]);
    const r = maSuchTreffer({ q: "sommer", name: "Enno Sandmark", antraege });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ tab: "antr", ziel: null, titel: "Urlaubsantrag", sub: "Eingereicht · Sommer" });   /* RÉÉCRIT ET DÉCLARÉ (T27 suite, OUI M2 13:00Z) : LA table statusWort */   // REV-COMPONENTS 10 (H2) + 17 (P010-5) : le mot allemand, plus le code brut « urlaub »
    const viele = Array.from({ length: 60 }, (_, i) => ({ id: "x" + i, name: "Enno Sandmark", typ: "urlaub", status: "eingereicht", detail: "Sommer" }));
    expect(maSuchTreffer({ q: "sommer", name: "Enno Sandmark", antraege: viele })).toHaveLength(40);
  });
  it("③ la feuille porte les composants de la palette (mx-), sans reste ancien ni couleur en dur", () => {
    const leer = blatt({ q: "a" });
    expect(leer).toContain('class="mx-scrim on"');
    expect(leer).toContain("mx-sheet on");
    expect(leer).toContain('class="mx-fld"');
    expect(leer).toContain("Mindestens 2 Zeichen eingeben.");
    expect(blatt({ q: "zz" })).toContain("Nichts gefunden.");
    const voll = blatt({ q: "so", aktiv: 1, results: [
      { art: "Antrag", titel: "urlaub", sub: "eingereicht", tab: "antr", ziel: null },
      { art: "Schicht", titel: "Karlsruhe", sub: "Mo", tab: "plan", ziel: { wi: 0, block: 1, tag: 0 } }] });
    expect((voll.match(/class="mx-row"/g) || []).length).toBe(2);
    expect(voll).toMatch(/id="mas-opt-1" role="option" aria-selected="true"/);
    for (const h of [leer, voll]) expect(h).not.toMatch(/class="(?:[^"]* )?(modal|modal-bg|team-pill|inp|hint|md-|c2-)/);
    for (const [f, s] of quellen) {
      expect(s, f).not.toMatch(/(?<![\w&])#[0-9a-fA-F]{3,8}\b|rgba?\(/);
      expect(s, f).not.toMatch(/auth\.uid|getUser\(|getSession\(|supabase/);
    }
  });
  it("④ les gestes de MaSearch sont repris : choisir navigue puis ferme ; Escape ; ↑/↓ + Enter", () => {
    const c2 = lies(join(MODUL, "MaC2Suche.jsx"));
    expect(c2).toContain("const waehle = (r) => { if (!r) return; onNavigate && onNavigate(r.tab, r.ziel); onClose && onClose(); };");
    expect(c2).toContain('if (e.key === "Escape" && !e.defaultPrevented) onClose && onClose();');   // rev-suche 3 : comme MaSearch (rev-components 4), Échap déjà pris en dessus ne ferme pas
    for (const k of ["ArrowDown", "ArrowUp", "Enter"]) expect(c2).toContain('e.key === "' + k + '"');
  });
  it("⑤ repli : le Tor monte MaSearch quand MQ_SUCHE.blatt est faux ; MaSearch reste entier", () => {
    expect(MQ_SUCHE.blatt).toBe(true);
    const tor = lies(join(MODUL, "MaC2SucheTor.jsx"));
    expect(tor).toContain("return MQ_SUCHE.blatt ? <MaC2Suche {...props} /> : <Ersatz {...props} />;");
    const app = lies(join(ICI, "../../../legacy/App.jsx"));
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toMatch(/\{maSuche&&<MaC2SucheTor ersatz=\{MaSearch\} data=\{data\} name=\{name\} antraege=\{antraege\} onClose=/);
    expect(app).toContain('import MaSearch from "../components/MaSearch.jsx";');
    expect(lies(join(ICI, "../../../components/MaSearch.jsx"))).toMatch(/export default function MaSearch\(\{ data, name, antraege = \[\], onNavigate, onClose \}\)/);
  });
});
