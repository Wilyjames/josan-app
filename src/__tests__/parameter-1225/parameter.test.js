// REGLER-100 n° 1 (25.12.2026), l'essai garde : un paramètre sans lecteur, ou écrit à deux endroits, est rouge.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs"; import path from "node:path";
import { FRISTEN_KATALOG, F2B_FRISTEN, Q1_FRISTEN, LN_FRISTEN, BEDINGUNG_FRISTEN } from "../../modules/zwillingRegler/leitstand/fristenWirken.js";
import { BETRIEBSWERT_KEYS } from "../../lib/betriebswerte1225.js"; import { STANDARDWERTE } from "../../modules/standardwerte/katalog.js";
import { fristLeserSetzen, warnBasisLeser, warnTage, baldTage, nachweisTage, warnText } from "../../lib/warnFristen1225.js";
import { tuevInfo, tuevWartungInfo, tuevMeldungStufen, fuehrerscheinStatus, fuhrparkWarnStufe } from "../../modules/fuhrpark/logic.js";
import { fuehrerscheinStufe } from "../../modules/fuhrpark/fuehrerscheinWaechter.js"; import { fristWirkt } from "../../modules/zwillingRegler/leitstand/fristenWirken.js";
import { APP_CONFIG, OHNE_WIRKUNG, NUR_SPIEGEL, ZWEIMAL } from "./bestand.js";

const WURZEL = path.resolve(__dirname, "../../..");
function alle(dir, wahl, l = []) { for (const e of fs.readdirSync(path.join(WURZEL, dir), { withFileTypes: true })) { const p = `${dir}/${e.name}`; if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") alle(p, wahl, l); } else if (wahl.test(e.name)) l.push(p); } return l; }
const lies = (l) => l.map((f) => [f, fs.readFileSync(path.join(WURZEL, f), "utf8")]);
const APP = lies(alle("src", /^(?!.*(\.gen\.|\.test\.)).*\.jsx?$/)), SQL = lies(alle("supabase/migrations", /\.sql$/));
const APP_TEXT = APP.map((x) => x[1]).join("\n"), SQL_TEXT = SQL.map((x) => x[1]).join("\n");

describe("chaque Frist réglable a un lecteur", () => {
  const eigene = /leitstand\/fristenWirken\.js$|regler\/namen\.js$|voll1224\/regler1225\.js$|zeitVorschlag1225\.js$|assistent\/wissen\//;
  const rest = APP.filter(([f]) => !eigene.test(f)).map((x) => x[1]).join("\n");
  for (const f of [...FRISTEN_KATALOG, ...F2B_FRISTEN, ...Q1_FRISTEN, ...LN_FRISTEN, ...BEDINGUNG_FRISTEN]) if (!f.element.includes("<")) it(`${f.art} · ${f.element}`, () => {
    const kern = f.element.replace(/[#:]\d$/, ""), greffe = kern.replace(/^netz:.*/, "zwilling_frist_netz_palier"), da = rest.includes(kern) || SQL_TEXT.includes(`'${greffe}`) || SQL_TEXT.includes(greffe);
    expect(da, `${f.element} se règle, mais personne ne le lit`).toBe(true);
  });
});

describe("les valeurs d'app_config", () => {
  const gelesen = new Set([...SQL_TEXT.matchAll(/value\s*(?:#>>|->>|::)[\s\S]{0,160}?app_config[\s\S]{0,80}?key\s*=\s*'([a-z0-9_]+)'/g)].map((m) => m[1]));
  it("chaque valeur connue a un lecteur (serveur ou app)", () => {
    const ohne = [...Object.keys(APP_CONFIG), ...OHNE_WIRKUNG].filter((k) => !SQL_TEXT.includes(k) && !APP_TEXT.includes(`"${k}"`)); expect(ohne).toEqual([]);
  });
  it("chaque Betriebswert réglable est inscrit", () => { expect(BETRIEBSWERT_KEYS.filter((k) => !APP_CONFIG[k])).toEqual([]); });
  it("aucune valeur lue par le serveur n'est oubliée dans la liste", () => {
    const schalter = /^(read_from|kv_spiegel|kollision_spur|rechte_nur_aktives_profil|v2_lesejournal|.*_an|.*_aus)$/;
    expect([...gelesen].filter((k) => !APP_CONFIG[k] && !OHNE_WIRKUNG.includes(k) && !schalter.test(k) && !(k.endsWith("_") && Object.keys(APP_CONFIG).some((x) => x.startsWith(k))))).toEqual([]); expect(gelesen.size).toBeGreaterThan(5);
  });
});

describe("les Standardwerte", () => { for (const s of STANDARDWERTE) it(s.name, () => { const n = (APP_TEXT.match(new RegExp(`\\.${s.key}\\b`, "g")) || []).length; expect(n, `${s.key} n'est lu nulle part`).toBeGreaterThan(0); }); });

// ---- les nombres du code ----
const FORM = /(?:^|[;\n ])(export )?const ((?:[A-Z][A-Z0-9_]* *= *-?[0-9][0-9_.]*(?: *\* *[0-9_.]+)*(?: *, *)?)+)/g;
const WORT = /TAG|STUND|_H$|FRIST|SCHWELLE|ZIEL|MARGE|QUOTE|TOLERANZ|VORLAUF|HORIZONT|PROZENT|LIMIT|WARN|GRENZE|EUR|KM|MINDEST|BALD|RADAR|SATZ|PREIS|MIN$|WOCHEN/, NICHT = /_MS$|HOEHE|ZEICHEN|^TAG$|^STUNDE$|^MIN$/;
function konstanten() {
  const l = []; for (const [datei, t] of APP) for (const m of t.matchAll(FORM)) for (const p of m[2].split(",")) { const q = /([A-Z][A-Z0-9_]*) *= *(.+)/.exec(p.trim()); if (!q || !WORT.test(q[1]) || NICHT.test(q[1])) continue;
    const wert = q[2].replace(/_/g, "").split("*").reduce((a, x) => a * Number(x), 1); if (Number.isFinite(wert)) l.push({ name: q[1], wert, datei, export: !!m[1] }); }
  return l;
}
describe("les nombres du code", () => {
  const K = konstanten();
  it("la lecture trouve vraiment quelque chose", () => { expect(K.length).toBeGreaterThan(200); });
  it("le même délai n'est pas écrit dans deux fichiers", () => {
    const je = new Map(); for (const k of K) { const s = `${k.name}=${k.wert}`; je.set(s, [...(je.get(s) || []), k.datei]); }
    const doppelt = [...je].filter(([s, d]) => new Set(d).size > 1 && !ZWEIMAL[s.split("=")[0]]).map(([s, d]) => `${s} : ${d.join(", ")}`);
    expect(doppelt, "Une valeur, un endroit : importer celle qui existe, ou inscrire la raison dans bestand.js").toEqual([]);
  });
  it("aucun délai exporté que personne ne lit", () => {
    const worte = new Map(); for (const w of APP_TEXT.match(/\b[A-Z][A-Z0-9_]{3,}\b/g) || []) worte.set(w, (worte.get(w) || 0) + 1);
    expect(K.filter((k) => k.export && worte.get(k.name) <= 1 && !NUR_SPIEGEL[k.name]).map((k) => `${k.name} : ${k.datei}`)).toEqual([]);
  });
});

describe("TÜV, Führerschein, Nachweis : la cloche, les écrans et la ville suivent la même Frist", () => {
  const jetzt = new Date("2026-06-01T10:00:00Z"), in_ = (n) => new Date(Date.parse("2026-06-01T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const setzen = (o) => fristLeserSetzen((art, el, hier) => (art === "vorwarnung" && el in o ? o[el] : hier));
  let basis; beforeEach(() => { fristLeserSetzen(null); basis = warnBasisLeser(null); }); afterEach(() => { fristLeserSetzen(fristWirkt); warnBasisLeser(basis); });
  it("rien de réglé : 60, 30 et 7, comme avant", () => {
    expect(warnTage("tuev")).toEqual([60, 30, 7]); expect(nachweisTage()).toBe(30); expect(warnText("orange ≤ 30 · rot ≤ 7")).toBe("orange ≤ 30 · rot ≤ 7");
    expect([tuevInfo(in_(31), jetzt).stufe, tuevInfo(in_(30), jetzt).stufe, tuevInfo(in_(7), jetzt).stufe]).toEqual(["ok", "bald", "dringend"]);
    expect([tuevWartungInfo(in_(61), jetzt).stufe, tuevWartungInfo(in_(60), jetzt).stufe, tuevWartungInfo(in_(30), jetzt).stufe]).toEqual(["ok", "bald", "dringend"]);
  });
  it("deuxième palier à 45 : chaque lecteur passe à 45, l'identité de la cloche reste 30", () => {
    setzen({ "fahrzeug_tuev_laeuft_ab#2": 45, "fuehrerschein_laeuft_ab#2": 45, nachweis: 20 });
    expect(baldTage()).toBe(45); expect(tuevInfo(in_(40), jetzt).stufe).toBe("bald"); expect(tuevWartungInfo(in_(40), jetzt).stufe).toBe("dringend");
    expect(tuevMeldungStufen({ tuevBis: in_(40) }, jetzt).at(-1).stufe).toBe(30); expect(fuehrerscheinStufe({ gueltigBis: in_(40) }, jetzt).stufe).toBe(30); expect(fuhrparkWarnStufe(40).stufe).toBe(30);
    expect(nachweisTage()).toBe(20); expect(warnText("orange ≤ 30 · rot ≤ 7")).toBe("orange ≤ 45 · rot ≤ 7");
  });
  it("premier palier du permis à 90", () => { setzen({ "fuehrerschein_laeuft_ab#1": 90 }); expect(fuehrerscheinStatus({ gueltigBis: in_(80), klasse: "B", gesehenAm: in_(-1) }, jetzt).status).not.toBe("gueltig"); });
  it("un ordre cassé rend la base, comme au serveur ; la base du signal passe avant 60, 30, 7", () => {
    setzen({ "fahrzeug_tuev_laeuft_ab#2": 80 }); expect(warnTage("tuev")).toEqual([60, 30, 7]);
    fristLeserSetzen(null); warnBasisLeser(() => [50, 20, 5]); expect(warnTage("tuev")).toEqual([50, 20, 5]);
  });
});
