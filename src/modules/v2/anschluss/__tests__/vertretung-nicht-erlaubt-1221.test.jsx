// ============================================================
//  C2-NICHT-GELESEN P3 (22.12.2026, compte 2) — banc de fix:v2_vertretung_nicht_erlaubt_1221.
//  ① la mémoire de la réponse : refus 42501 → verweigert (clé AN seulement) ; plan lu, panne réseau, 22023, null → non.
//  ② quellenZeit : refus + clé AN → Vertretungsplan « nicht erlaubt » (compté « nicht erlaubt ») ; clé AUS ou sans refus :
//     le résultat d'avant à l'identique (même objet JSON) ; les autres sources jamais touchées.
//  ③ la ligne du Büro : « Büro: Vertretungsplan nicht gelesen » → « … nicht erlaubt » seulement sous refus + AN ; tout autre texte tel quel.
//  ④ le compte du bandeau (zaehlen) : AN, une puce « nicht erlaubt » sort de « nicht gelesen » ; AUS : le compte d'avant.
//  ⑤ vertretungRepository.planLesen dépose la réponse : refus → verweigert (la réponse rendue telle quelle) ; plan, réseau → non.
//  ⑥ hôtes épinglés : chaque ligne changée l'est EN PLACE (aucune ligne ajoutée ni retirée) par rapport à la base h81.
//  Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import {
  VERTRETUNG_ERLAUBT_SCHALTER, vertretungAntwortMerken, vertretungVerweigert, quelleVerweigert, bueroTextFuer,
  vertretungHoeren, vertretungStand, _vertretungLeeren, BUERO_NICHT_GELESEN_TEXT, VERTRETUNG_NICHT_ERLAUBT,
} from "../vertretungErlaubt1221.js";
import { quellenZeit } from "../quellenZeit.js";
import { QUELLEN } from "../quellen.js";
import { zaehlen } from "../../ansicht/quellenUnten1221Schalter.js";

const AN = { [VERTRETUNG_ERLAUBT_SCHALTER]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); _vertretungLeeren(); vi.restoreAllMocks(); });

const REFUS = { fehler: "Keine Berechtigung", code: "42501" };
const PLAN = { von: "2026-12-21", bis: "2027-01-01", funktionen: [], tage: [], fenster: [], raenge: [], kann_nicht: [] };

describe("① la mémoire de la dernière réponse", () => {
  it("refus 42501 : verweigert seulement sous la clé AN", () => {
    vertretungAntwortMerken(REFUS);
    karte({}); expect(vertretungVerweigert()).toBe(false);
    for (const v of ["aus", "AN", "true", ""]) { karte({ [VERTRETUNG_ERLAUBT_SCHALTER]: v }); expect(vertretungVerweigert()).toBe(false); }
    karte(AN); expect(vertretungVerweigert()).toBe(true); expect(quelleVerweigert("Vertretungsplan")).toBe(true);
    expect(quelleVerweigert("Wochenplan")).toBe(false); expect(quelleVerweigert("Mitarbeiter-Dokumente")).toBe(false);
  });
  it("plan lu, réseau, 22023, autre code, null : jamais « nicht erlaubt » (et un refus antérieur s'efface)", () => {
    karte(AN);
    for (const r of [PLAN, { fehler: "Ohne Netz", code: null, ohneNetz: true }, { fehler: "Zeitraum", code: "22023" }, { fehler: "x", code: "PGRST202" }, null, undefined, "42501", { code: "42501" }]) {
      vertretungAntwortMerken(REFUS); expect(vertretungVerweigert()).toBe(true);
      vertretungAntwortMerken(r); expect([r, vertretungVerweigert()]).toEqual([r, false]);
    }
  });
  it("code numérique 42501 reconnu ; les auditeurs sont prévenus d'un changement, pas d'une répétition", () => {
    karte(AN);
    const f = vi.fn(); const weg = vertretungHoeren(f);
    vertretungAntwortMerken({ fehler: "x", code: 42501 }); expect(vertretungStand()).toBe(true); expect(f).toHaveBeenCalledTimes(1);
    vertretungAntwortMerken(REFUS); expect(f).toHaveBeenCalledTimes(1);
    vertretungAntwortMerken(PLAN); expect(f).toHaveBeenCalledTimes(2);
    weg(); vertretungAntwortMerken(REFUS); expect(f).toHaveBeenCalledTimes(2);
    expect(typeof vertretungHoeren(null)).toBe("function");
  });
  it("un auditeur qui lève n'arrête pas les autres ; la carte de clés qui lève → AUS", () => {
    karte(AN);
    const g = vi.fn(); vertretungHoeren(() => { throw new Error("x"); }); vertretungHoeren(g);
    vertretungAntwortMerken(REFUS); expect(g).toHaveBeenCalledTimes(1);
    schalterLeserSetzen(() => { throw new Error("y"); }); expect(vertretungVerweigert()).toBe(false);
  });
});

// La lecture `a` : toutes les sources lues sauf le Vertretungsplan (le serveur a refusé, rien déposé).
const lesung = () => ({ stand: QUELLEN.map((q) => ({ quelle: q.name, stand: q.name === "Vertretungsplan" ? "nicht gelesen" : "gelesen" })) });
const ALLE = Object.freeze({ plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true });
const L = (darf = ALLE) => ({ profil: "verwaltung", gelesen: true, darf });
const zeiten = { weeks: 100, sd: 100, qualis: 100, maDokumente: 100, dokumentTypen: 100, antraege: 100, schulungen: 100, verf: 100, fuhrpark: 100, unterkuenfte: 100, material: 100, katalog: 100 };

describe("② quellenZeit : le Vertretungsplan refusé dit « nicht erlaubt »", () => {
  const rechnen = (darf) => quellenZeit(lesung(), { zeiten, L: L(darf), jetzt: 160 });
  it("AUS (ou sans refus) : à l'identique, le Vertretungsplan reste « nicht gelesen »", () => {
    karte({}); const vorher = JSON.stringify(rechnen());
    vertretungAntwortMerken(REFUS);
    for (const k of [{}, { [VERTRETUNG_ERLAUBT_SCHALTER]: "aus" }]) { karte(k); expect(JSON.stringify(rechnen())).toBe(vorher); }
    _vertretungLeeren(); karte(AN); expect(JSON.stringify(rechnen())).toBe(vorher);
    expect(rechnen().zeilen.find((z) => z.quelle === "Vertretungsplan").zustand).toBe("nicht gelesen");
  });
  it("AN + refus : Vertretungsplan « nicht erlaubt », sans heure ; le reste identique", () => {
    karte(AN); const vorher = rechnen();
    vertretungAntwortMerken(REFUS); const nachher = rechnen();
    const v = nachher.zeilen.find((z) => z.quelle === "Vertretungsplan");
    expect(v.zustand).toBe("nicht erlaubt"); expect(v.text).toBe("Vertretungsplan: nicht erlaubt"); expect(v.um).toBe(null);
    expect(nachher.zeilen.filter((z) => z.quelle !== "Vertretungsplan")).toEqual(vorher.zeilen.filter((z) => z.quelle !== "Vertretungsplan"));
    expect(nachher.zaehlung["nicht gelesen"] || 0).toBe((vorher.zaehlung["nicht gelesen"] || 0) - 1);
    expect(nachher.zaehlung["nicht erlaubt"] || 0).toBe((vorher.zaehlung["nicht erlaubt"] || 0) + 1);
  });
  it("un profil déjà sans le droit : « nicht erlaubt » avant comme après (rien d'élargi)", () => {
    karte(AN); const ohne = { ...ALLE, verwaltung: false };
    expect(rechnen(ohne).zeilen.find((z) => z.quelle === "Vertretungsplan").zustand).toBe("nicht erlaubt");
    vertretungAntwortMerken(REFUS);
    expect(rechnen(ohne).zeilen.find((z) => z.quelle === "Vertretungsplan").zustand).toBe("nicht erlaubt");
  });
});

describe("③ la ligne du Büro", () => {
  it("seulement le texte exact, seulement sous refus + AN", () => {
    karte(AN);
    expect(BUERO_NICHT_GELESEN_TEXT).toBe("Büro: Vertretungsplan nicht gelesen");
    expect(bueroTextFuer(BUERO_NICHT_GELESEN_TEXT)).toBe(BUERO_NICHT_GELESEN_TEXT);
    vertretungAntwortMerken(REFUS);
    expect(bueroTextFuer(BUERO_NICHT_GELESEN_TEXT)).toBe(`Büro: ${VERTRETUNG_NICHT_ERLAUBT}`);
    expect(VERTRETUNG_NICHT_ERLAUBT).toMatch(/nicht erlaubt/); expect(VERTRETUNG_NICHT_ERLAUBT).not.toMatch(/nicht gelesen/);
    for (const t of ["Büro: kein Zeitraum", "", null, undefined, "Büro: Vertretungsplan nicht gelesen (alt)"]) expect(bueroTextFuer(t)).toBe(t);
    karte({}); expect(bueroTextFuer(BUERO_NICHT_GELESEN_TEXT)).toBe(BUERO_NICHT_GELESEN_TEXT);
  });
  it("le texte affiché par echt.js#bueroAnzeige est bien celui-là (même motif que gesamtEcht GRUND)", async () => {
    const { bueroAnzeige } = await import("../echt.js");
    const { bueroVerdikte } = await import("../gesamtEcht.js");
    expect(bueroAnzeige({ buero: bueroVerdikte({}, "2026-12-21", "2026-12-27") }).text).toBe(BUERO_NICHT_GELESEN_TEXT);
  });
});

const puce = (gelesen, zustand) => ({ getAttribute: (n) => (n === "data-gelesen" ? gelesen : n === "data-zustand" ? zustand ?? null : null) });
const wurzel = (p) => ({ querySelectorAll: () => p });
describe("④ le compte du bandeau", () => {
  const P = [puce("ja", "gelesen"), puce("ja"), puce("nein", "nicht gelesen"), puce("nein"), puce("nein", "nicht erlaubt"), puce("nein", "nicht erlaubt")];
  it("AUS : le compte d'avant (« nicht erlaubt » compté « nicht gelesen »)", () => {
    for (const k of [{}, { [VERTRETUNG_ERLAUBT_SCHALTER]: "aus" }]) { karte(k); expect(zaehlen(wurzel(P))).toEqual({ gelesen: 2, nicht: 4 }); }
    karte({}); expect(zaehlen(null)).toEqual({ gelesen: 0, nicht: 0 });
  });
  it("AN : « nicht erlaubt » à part", () => {
    karte(AN);
    expect(zaehlen(wurzel(P))).toEqual({ gelesen: 2, nicht: 2, erlaubtNicht: 2 });
    expect(zaehlen(wurzel(P.slice(0, 4)))).toEqual({ gelesen: 2, nicht: 2 });
  });
});

describe("⑤ vertretungRepository.planLesen dépose la réponse du serveur (tout appelant : V2, Planspiel, écran)", () => {
  afterEach(async () => { (await import("../../../tagesbericht/repository.js"))._bancClientSetzen(null); });
  const client = (antwort) => ({ rpc: (name) => Promise.resolve(name === "tagesbericht_vertretungsplan" ? antwort : { data: null, error: { code: "PGRST202", message: "x" } }) });
  it("refus 42501 → { fehler } rendu tel quel ET verweigert ; plan → tel quel ET pas verweigert ; réseau → pas verweigert", async () => {
    const rep = await import("../../../tagesbericht/repository.js");
    karte(AN);
    rep._bancClientSetzen(client({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }));
    const a = await rep.vertretungRepository.planLesen({ von: "2026-12-21", bis: "2027-01-01" });
    expect(a.code).toBe("42501"); expect(a.fehler).toBeTruthy(); expect(vertretungVerweigert()).toBe(true);
    rep._bancClientSetzen(client({ data: PLAN, error: null }));
    expect(await rep.vertretungRepository.planLesen({ von: "2026-12-21", bis: "2027-01-01" })).toEqual(PLAN); expect(vertretungVerweigert()).toBe(false);
    rep._bancClientSetzen(client({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }));
    await rep.vertretungRepository.planLesen({ von: "2026-12-21", bis: "2027-01-01" }); expect(vertretungVerweigert()).toBe(true);
    rep._bancClientSetzen({ rpc: () => Promise.reject(new TypeError("Failed to fetch")) });
    const c = await rep.vertretungRepository.planLesen({ von: "2026-12-21", bis: "2027-01-01" });
    expect(c.fehler).toBeTruthy(); expect(vertretungVerweigert()).toBe(false);
  });
});

const WURZEL = path.resolve(__dirname, "../../../../..");
const BASIS = "36289ec2303";
const HOSTS = ["src/modules/tagesbericht/repository.js", "src/modules/v2/anschluss/EchtAnsicht.jsx", "src/modules/v2/anschluss/QuellenBand.jsx",
  "src/modules/v2/anschluss/quellenZeit.js", "src/modules/v2/ansicht/quellenUnten1221.jsx", "src/modules/v2/ansicht/quellenUnten1221Schalter.js"];
// C2-PROFILE13 (4f5b385371a, en production depuis h97a) : la lecture d'équipe ne part plus pour qui le serveur refuse. LISTE FERMÉE, mot pour mot.
const SPAETER = [
  // WILY-1224 (ordre du Chef, 24.12.) : l'assistant s'appelle Wily
  "      <p className=\"v2e-leise\">{tt(\"Für Verstärkung kennt die App keinen Preis: „nicht gemessen“, nie geschätzt. Wily bucht und teilt nie selbst ein.\")}</p>","    return aufruf(GELESEN_NICHT, (supabase) => vorabRpc(\"tagesbericht_team\", REGEL.LEITUNG, () => supabase.rpc(\"tagesbericht_team\", { p_von: von, p_bis: bis })));   // C2-PROFILE13 (23.12.) : tagesbericht_konto = « leitung » ; le QM (tagesbericht_stand) recevait 403"];
const MEHR_1223 = {
  "src/modules/v2/ansicht/quellenUnten1221.jsx": /const zeile = |<summary |setZ\(\(alt\)/,
  "src/modules/v2/ansicht/quellenUnten1221Schalter.js": /Le compte des puces|querySelectorAll|schalterKarte\.js/,
};
// START-APP-TEILE (24.12.) : `fehlerAus` et ses textes vivent dans fehlerAus.js, mot pour mot. On les remet à leur place : le reste du fichier est jugé comme avant.
function mitFehlerAus(roh) {
  const f = fs.readFileSync(path.join(WURZEL, "src/modules/tagesbericht/fehlerAus.js"), "utf8"), a = f.indexOf("export const KONFLIKT_CODE"), b = f.indexOf("/** Un refus du serveur"), texte = f.slice(a, b), fn = f.slice(b, f.indexOf("export { GELESEN_NICHT"));
  const gn = 'const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";\n', von = roh.indexOf('import { fehlerAus, GELESEN_NICHT'), bis = roh.indexOf(gn) + gn.length + 1; expect(a > 0 && b > a && von > 0 && bis > von).toBe(true);
  return (roh.slice(0, von) + texte.replace("const KONFLIKT_TEXT", () => gn + "const KONFLIKT_TEXT") + roh.slice(bis)).replace("/** Un appel au serveur. Chaque méthode", (m) => fn + m)
    .replace("import { rpcPanne } from", "import { istNetzAusfall, rpcPanne } from").replace('import { vorabGesperrt, refusMerken', (m) => "import { schalterAn } from \"../../lib/schalterKarte.js\";   // M9 (02.12) netz-cockpit-1202 r3 : les deux 55000 du réseau seulement sous netz:cockpit_1202 (hier : sans)\n" + m);
}
describe("⑥ hôtes : lignes changées en place, aucune ajoutée ni retirée", () => {
  it.each(HOSTS)("%s", (p) => {
    let alt;
    try { alt = execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8").split("\n"); } catch { return; }   // clone sans la base : rien à comparer
    // C2-PROFILE13 (23.12.) : tagesbericht_team n'est plus demandée par qui n'est pas « leitung » — complément NOMMÉ, à l'octet, une fois au plus.
    const P13_NEU = 'vorabRpc("tagesbericht_team", REGEL.LEITUNG, () => supabase.rpc("tagesbericht_team", { p_von: von, p_bis: bis })));   // C2-PROFILE13 (23.12.) : tagesbericht_konto = « leitung » ; le QM (tagesbericht_stand) recevait 403';
    const P13_ALT = 'supabase.rpc("tagesbericht_team", { p_von: von, p_bis: bis }));';
    const roh = fs.readFileSync(path.join(WURZEL, p), "utf8"), heute = p.endsWith("tagesbericht/repository.js") ? mitFehlerAus(roh) : roh;
    expect(heute.split(P13_NEU).length - 1).toBe(p.endsWith("tagesbericht/repository.js") ? 1 : 0);
    // MA-3 (24.12., 1a034909105) : serveur en panne = rien n'est jugé. Deux lignes NOMMÉES, à l'octet, une fois chacune.
    const PANNE = p.endsWith("tagesbericht/repository.js") ? [['import { istNetzAusfall, rpcPanne } from', 'import { istNetzAusfall } from'],
      ["  if (rpcPanne(res)) return { fehler: OHNE_NETZ_TEXT, code: error.code || null, ohneNetz: true, serverPanne: true };   // MA-3 24.12 : rien n'est jugé, l'éditeur garde le jour et réessaie\n", ""]] : [];
    for (const [z] of PANNE) expect(heute.split(z).length - 1, z).toBe(1);
    const neu = PANNE.reduce((s, [z, v]) => s.replace(z, () => v), heute.replace(P13_NEU, () => P13_ALT)).split("\n");
    // 23.12. (C2-BAUSTELLE-GANZ) : la petite ligne des sources a reçu un bouton et « Bitte prüfen » ; ces deux fichiers
    // ont donc des lignes de plus. Ce qui reste jugé : seules les lignes nommées ici ont quitté l'ancien texte.
    if (MEHR_1223[p]) {
      const da = new Set(neu), weg = alt.filter((l) => !da.has(l));
      for (const l of weg) expect(l).toMatch(MEHR_1223[p]);
      expect(weg.length).toBeLessThanOrEqual(5);
      expect(neu.some((l) => /erlaubtNicht/.test(l))).toBe(true);
      return;
    }
    expect(neu.length).toBe(alt.length);
    const anders = neu.map((l, i) => (l === alt[i] ? null : i)).filter((i) => i != null);
    expect(anders.length).toBeGreaterThan(0); expect(anders.length).toBeLessThanOrEqual(4);
    for (const i of anders) if (!SPAETER.includes(neu[i])) expect(neu[i]).toMatch(/vertretung|Vertretung|Verweigert|bueroTextFuer|NICHT_ERLAUBT|erlaubtNicht|p3Abo/);
  });
});
