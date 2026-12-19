// HOTFIX iOS < 16.4 (18.12) — les trois autres lookbehind de la pose m réécrits sans lookbehind, MÊME résultat :
// InnenAnsicht.jsx ZUSTAND_TON « gefahr » (« teilweise gestoppt » n'est pas « gestoppt ») ; kriseFinition.js festSatz et
// inWorten. Les anciennes expressions sont construites ici (Node) ; les nouvelles sont lues dans les fichiers.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { festSatz, bild1640Finition, WORT } from "../../modules/v2/ansicht/zwilling/kriseFinition.js";
import { V2_KRISE_FINITION } from "../../modules/v2/ansicht/zwilling/kriseFinition.js";

const LB = "(?<" + "!";
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
afterEach(() => schalterLeserSetzen(null));

describe("InnenAnsicht · ton « gefahr »", () => {
  const ALT = new RegExp(`${LB}teilweise )gestoppt|nicht möglich|nicht verfügbar|abgelaufen|verloren|ueberfaellig|überfällig|fehlt|abgelehnt|unfall|storniert|defekt|schaden|gesperrt|fehler`, "i");
  const zeile = lies("src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx").split("\n").find((z) => z.includes('"gefahr"]'));
  const NEU = new Function(`return ${zeile.slice(zeile.indexOf("{ test:"), zeile.indexOf(', "gefahr"]'))};`)();
  it("aucun lookbehind ; même verdict", () => {
    expect(zeile).not.toMatch(/\(\?<[!=]/);
    const S = ["gestoppt", "Gestoppt", "teilweise gestoppt", "Teilweise Gestoppt", "TEILWEISE GESTOPPT", "teilweise  gestoppt", "teilweisegestoppt", "nicht teilweise gestoppt",
      "teilweise gestoppt, dann gestoppt", "gestoppt (teilweise gestoppt)", "Ablauf gestoppt", "teilweise gestoppt · fehlt", "teilweise gestoppt nicht möglich",
      "nicht möglich", "Nicht verfügbar", "abgelaufen", "fehlt", "Fehler", "storniert", "überfällig", "ueberfaellig", "", "ok", "läuft", "teilweise", "gestopptx",
      "xteilweise gestoppt", "teilweise gestoppter", "teilweise gestoppt\ngestoppt", "Unfall", "defekt", "Schaden", "gesperrt", "abgelehnt", "verloren"];
    for (const s of S) expect([s, NEU.test(s)]).toEqual([s, ALT.test(s)]);
    expect(NEU.test(undefined)).toBe(ALT.test(undefined));
  });
});

describe("kriseFinition · festSatz et inWorten", () => {
  const datei = lies("src/modules/v2/ansicht/zwilling/kriseFinition.js");
  it("aucun lookbehind", () => { expect(datei).not.toMatch(/\(\?<[!=]/); });
  const altFest = (text, fest = ["A", "B"]) => {
    const oder = fest.join(" oder ");
    const ids = fest.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    return String(text).replace(new RegExp(`${LB}[\\p{L}\\p{N}-])(${ids}) bleibt als fester Einsatz offen`, "u"), `${oder} bleibt als fester Einsatz offen`)
      .replace(new RegExp(`Bei (${ids}) fehlt`, "gu"), `Bei ${oder} fehlt`);
  };
  const altWorte = (t) => String(t).replace(new RegExp(`${LB}[\\p{L}\\p{N}-])(Bett-C|V-L|E-A|E-B)(?![\\p{L}\\p{N}-])`, "gu"), (m) => WORT[m] || m);
  const T = ["A bleibt als fester Einsatz offen", "B bleibt als fester Einsatz offen.", "Einsatz A bleibt als fester Einsatz offen", "XA bleibt als fester Einsatz offen",
    "1A bleibt als fester Einsatz offen", "-A bleibt als fester Einsatz offen", "(A bleibt als fester Einsatz offen)", "ÄA bleibt als fester Einsatz offen und B bleibt als fester Einsatz offen",
    "XA bleibt als fester Einsatz offen, B bleibt als fester Einsatz offen", "Bei A fehlt etwas", "", "nichts", "A-B bleibt als fester Einsatz offen", "\nB bleibt als fester Einsatz offen"];
  const W = ["Bett-C", "V-L", "E-A", "E-B", "E-A E-B", "E-A/E-B", "E-AE-B", "xE-A", "E-Ax", "1E-A", "-E-A", "E-A-", "(V-L)", "ÄE-B", "Bett-C, V-L und E-B", "Bett-CC", "E-A.", "", "E-B\nE-A", "éV-L"];
  it("festSatz : même texte (clé AN)", () => {
    schalterLeserSetzen(() => ({ [V2_KRISE_FINITION]: "an" }));
    for (const t of T) for (const f of [["A", "B"], ["B", "A"], ["A", "B", "C"]]) expect([t, f, festSatz(t, f)]).toEqual([t, f, altFest(t, f)]);
  });
  it("inWorten (via bild1640Finition) : même titre (clé AN)", () => {
    schalterLeserSetzen(() => ({ [V2_KRISE_FINITION]: "an" }));
    for (const w of W) expect([w, bild1640Finition({ bild: { titel: w } }).bild.titel]).toEqual([w, altWorte(w)]);
  });
});

describe("garde : plus aucun lookbehind dans src (hors bancs)", () => {
  it("les quatre lignes de la pose m sont réécrites", () => {
    for (const p of ["src/modules/v2/anschluss/sicht.js", "src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx", "src/modules/v2/ansicht/zwilling/kriseFinition.js"]) expect(lies(p)).not.toMatch(/\(\?<[!=]/);
  });
});
