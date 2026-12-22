// ============================================================
//  C2-CSS-RESSOURCEN P8 (mission 3, 22.12.2026, compte 2) — banc de css:v2_titel_normal_ma_1222 : titres en MAJUSCULES de l'app MA
//  (Profil) et « DATENCENTER » en casse normale ; insigne « EINGEREICHT » (.st-chip) écrit tel quel dans l'app MA.
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : tt, ttSatz, normalTitel rendent chaque texte tel quel ;
//    titelMaCss() === "" ; la clé de P5 seule ne touche pas cette table, et réciproquement (deux tables disjointes) ;
//  ② AN : chaque titre en casse normale ; la table ne change QUE la casse ; chaque clé est un texte réel du code (pas d'entrée
//    morte) ; la feuille : .maapp seulement, aucun px ;
//  ③ les hôtes : ProfilMaquette.jsx et MaKopfTor.jsx, 2 lignes complétées chacun contre h90 ; legacy/App.jsx et
//    DatencenterView.jsx intouchés.
// ============================================================
import { ohneReiterEmoji } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // les compléments nommés d'App.jsx (onglets sans emoji, « Übernehmen »)
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { tt, ttSatz } from "../../i18n.js";
import { TITEL_V2, TITEL_NORMAL, TITEL_V2_MA, TITEL_NORMAL_MA, normalTitel, titelMaCss, _titelNormalZuruecksetzen, _titelNormalMaZuruecksetzen } from "../titelV2_1222.js";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
const BASIS = "5f2a75edf24";   // prod h90
let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _titelNormalZuruecksetzen(); _titelNormalMaZuruecksetzen(); };
afterEach(() => setzen({}));
const git = (...a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
const hatBasis = () => { try { git("cat-file", "-e", `${BASIS}^{commit}`); return true; } catch { return false; } };

describe("① AUS : tout tel quel", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)}`, () => {
      setzen(wert === undefined ? {} : { [TITEL_NORMAL_MA]: wert });
      for (const t of [...TITEL_V2_MA.keys(), "Menü schließen", "LÖSCHEN"]) { expect(tt(t)).toBe(t); expect(ttSatz(t)).toBe(t); expect(normalTitel(t)).toBe(t); }
      expect(titelMaCss()).toBe("");
    });
  }
  it("lecteur qui lève → tel quel", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _titelNormalMaZuruecksetzen();
    expect(normalTitel("PROFILFOTO")).toBe("PROFILFOTO"); expect(titelMaCss()).toBe("");
  });
  it("deux clés, deux tables disjointes : chacune ne commande que la sienne", () => {
    for (const k of TITEL_V2_MA.keys()) expect(TITEL_V2.has(k), k).toBe(false);
    setzen({ [TITEL_NORMAL]: "an" });
    for (const k of TITEL_V2_MA.keys()) expect(normalTitel(k)).toBe(k);
    expect(titelMaCss()).toBe("");
    setzen({ [TITEL_NORMAL_MA]: "an" });
    for (const k of TITEL_V2.keys()) expect(normalTitel(k)).toBe(k);
  });
});

describe("② AN", () => {
  it("chaque titre en casse normale (tt, ttSatz, normalTitel) ; tout autre texte tel quel", () => {
    setzen({ [TITEL_NORMAL_MA]: "an" });
    for (const [k, v] of TITEL_V2_MA) { expect(normalTitel(k)).toBe(v); expect(tt(k)).toBe(v); expect(ttSatz(k)).toBe(v); }
    expect(normalTitel("PROFILFOTO")).toBe("Profilfoto");
    expect(normalTitel("DATENCENTER")).toBe("Datencenter");
    for (const t of ["LÖSCHEN", "Menü schließen", "KW", ""]) expect(normalTitel(t)).toBe(t);
  });
  it("la table ne change QUE la casse", () => {
    for (const [k, v] of TITEL_V2_MA) { expect(v.toUpperCase(), k).toBe(k); expect(v).not.toBe(k); }
  });
  it("pas d'entrée morte : chaque clé est écrite telle quelle dans le code", () => {
    const quelle = git("grep", "-hIF", "-e", "\"", "--", "src", ":(exclude)**/__tests__/**", ":(exclude)src/lib/titelV2_1222.js");
    for (const k of TITEL_V2_MA.keys()) expect(quelle.includes(`"${k}"`), k).toBe(true);
  });
  it("la feuille (insigne ; carte « Meine Unterschriften ») : sous .maapp, casse et interlettrage seulement, aucun px", () => {
    setzen({ [TITEL_NORMAL_MA]: "an" });
    const c = titelMaCss();
    expect(c).toBe('.maapp.maapp .st-chip{text-transform:none}.maapp.maapp [data-anker="ma-profil.meine-unterschriften"] .sec-t{text-transform:none;letter-spacing:.06em}');
    expect(c).not.toMatch(/px|!important/);
  });
});

describe("③ les hôtes contre h90", () => {
  const zwei = (p, muster) => {
    if (!hatBasis()) return;
    const [plus, moins] = git("diff", "--numstat", BASIS, "--", p).trim().split(/\s+/).map(Number);
    expect([plus, moins], p).toEqual([2, 2]);
    const neu = git("diff", "-U0", BASIS, "--", p).split("\n").filter((z) => z.startsWith("+") && !z.startsWith("+++"));
    expect(neu.every((z) => muster.test(z)), p).toBe(true);
  };
  it("ProfilMaquette.jsx : l'import et <h3>{normalTitel(t)}</h3>", () => {
    expect(readFileSync(join(WURZEL, "src/modules/ma-profil/ProfilMaquette.jsx"), "utf8")).toContain("<h3>{normalTitel(t)}</h3>");
    zwei("src/modules/ma-profil/ProfilMaquette.jsx", /normalTitel/);
  });
  it("MaKopfTor.jsx : l'import et la feuille après KopfSlotPlatz", () => {
    zwei("src/modules/ma-design/MaKopfTor.jsx", /titelMaCss/);
  });
  it("legacy/App.jsx et DatencenterView.jsx : intouchés", () => {
    if (!hatBasis()) return;
    const A = "src/legacy/App.jsx"; expect(ohneReiterEmoji(readFileSync(join(WURZEL, A), "utf8"), A) === ohneReiterEmoji(git("show", `${BASIS}:${A}`), A)).toBe(true);
    expect(git("diff", "--name-only", BASIS, "--", "src/modules/datencenter/components/DatencenterView.jsx").trim()).toBe("");
  });
});
