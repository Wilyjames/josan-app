// ============================================================
//  K4-NOTATION-BAU · 30.10.2026 — DAS LESERECHT KOMMT AUS DER LESEMATRIX,
//  UND EINE EINGESCHRÄNKTE SICHT IST KEIN LESEFEHLER.
//
//  Urteil ROT von K1-PRÜFER-R (6531963988) zu `fix/quelle-fehlt-notation`
//  @ d082e332d, Weg beschlossen durch Leitstand K4 (6532009660).
//
//  B1. Der Kopf setzte das Ganz-Lesen von `state:<name>` mit GENAU EINEM
//  Recht `<name>.daten_lesen` gleich. Der Server liest ganz mit EINEM VON
//  DREI : `app_state_lesematrix` für `state:notation` =
//  'notation.daten_lesen|schreiben.durchfuehrung|schreiben.abschluss'
//  (20261029180500_r35_dispo_projektion.sql:221, fuhrpark :224, verwaltung
//  :227 — die Ausnahmen sind dort benannt :41-50 : die Durchführung bucht
//  Bewertungen, der Monatsabschluss archiviert alle Bücher ; :51 : heute
//  betrifft das lohn). Für lohn ergab der Kopf ein « gewusstes Nein »,
//  obwohl der Server ganz liefert — `useNotation` fragte nicht mehr, und die
//  Dokumentation bekam `{}` statt der Stellungnahmen. `monatArchivieren`
//  legt sie als `stand: "endgueltig"` ab : sie wären still verschwunden.
//
//  B2. Ohne Recht ist die Projektion NICHT leer (20261029180500:338-341 :
//  sie nimmt nur notenVorschlaege, regelnVerlauf, stellungnahmen.*.antworten
//  und bewertungEreignisse.*.notiz). Material, lnb, fuhrpark … lesen genau
//  die übrigen Felder (Bank r35-a4-dispo-projektion-pglite, BEDARF). Der
//  Kopf unterdrückte die Anfrage — die stille Sperre, die die Migration
//  ausschliesst (:8-10).
//
//  DAS SOLL. Die Anfragen werden NICHT unterdrückt : `useNotation`, das
//  Baustellen-Postfach und die Dokumentation lesen, denn der Server liefert
//  ganz ODER die Projektion. Gefiltert wird nur das BAND : ohne Ganz-Recht
//  ist eine leere Projektion eine eingeschränkte Sicht, kein Lesefehler.
//  Die Rechte kommen aus EINER Quelle im Code (Spiegel der Lesematrix),
//  nicht aus einem Namensschema — Auflage K3-PRÜFER-V (6531599077).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";

const ANFRAGEN = [];
const SGET = [];
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
// useQuery : was TanStack täte — eine Abfrage mit `enabled !== false` läuft (queryFn wird gerufen).
vi.mock("@tanstack/react-query", async (orig) => {
  const echt = await orig();
  return { ...echt, useQuery: (o) => { if (o && o.enabled !== false && typeof o.queryFn === "function") { ANFRAGEN.push(o.queryKey); try { Promise.resolve(o.queryFn()).catch(() => {}); } catch { /* egal */ } } return { data: undefined, isLoading: false }; } };
});
// Der Speicher : `sGet` wird gezählt und beantwortet ; alles andere bleibt echt
// (die OfflineLeiste liest aus demselben Modul ihre Warteschlange).
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (key, fb) => { SGET.push(String(key)); return SPEICHER[String(key)] !== undefined ? SPEICHER[String(key)] : fb; } };
});

const { setRechteZeilen, setRechteKatalog } = await import("../../lib/rechteSpeicher.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { eigenLesen, quelleWiederDa } = await import("../../lib/kvEigen.js");
const { kvLesenErlaubt, kvGanzLesbar, kvGanzRechte, STATE_GANZ_RECHTE } = await import("../../lib/kvLeseRecht.js");
const { notationRepository, NOTATION_KEY } = await import("../../modules/notation/repository.js");
const { useNotation } = await import("../../modules/notation/hooks.js");
const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;
const { LESER_FUER_TEST } = await import("../../modules/dokumentation/repository.js");

// Eine Rechtetabelle wie role_permissions nach 20261029180500 : *.daten_lesen
// bei den Menü-Inhabern, die benannten Ausnahmen bei ihren Trägern
// (schreiben.abschluss : 20261028030000:251 ; schreiben.durchfuehrung bei lohn :
// Bank rollen-16-pglite:507). Fixture des Banks — der Code liest nur die Tabelle.
const ZEILEN = [
  ...["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter"].map((rolle) => ({ rolle, permission: "notation.daten_lesen" })),
  ...["administrator", "geschaeftsfuehrung", "fuhrpark"].map((rolle) => ({ rolle, permission: "fuhrpark.daten_lesen" })),
  ...["administrator", "geschaeftsfuehrung", "verwaltung"].map((rolle) => ({ rolle, permission: "verwaltung.daten_lesen" })),
  ...["administrator", "geschaeftsfuehrung", "lohn"].map((rolle) => ({ rolle, permission: "schreiben.abschluss" })),
  ...["administrator", "geschaeftsfuehrung", "lohn", "teamleiter"].map((rolle) => ({ rolle, permission: "schreiben.durchfuehrung" })),
  { rolle: "materialwirtschaft", permission: "ansicht.material" },
];
const KATALOG = ["notation.daten_lesen", "fuhrpark.daten_lesen", "verwaltung.daten_lesen",
  "schreiben.durchfuehrung", "schreiben.abschluss", "ansicht.material"];

// Die Dispo-Projektion von `state:notation` ist NICHT leer : sie trägt
// Stellungnahmen, Bewertungsereignisse und `regeln` weiter (20261029180500:338-341).
const PROJEKTION = {
  stellungnahmen: [{ id: "s1", baustelle: "B1", betreff: "Absicherung", status: "offen", verursacher: ["ma-2"] }],
  bewertungEreignisse: [{ id: "e1", mitarbeiterId: "ma-2", delta: -3, quelle: "durchfuehrung" }],
  regeln: { start: 100 },
};
let SPEICHER = {};

// Der Server : eine leere Projektion bei einem Schlüssel, der Daten trägt → quelle_fehlt.
const serverLeer = { rpc: async () => ({ data: { value: "{}", version: 3, quelle_fehlt: true }, error: null, status: 200 }) };
// Der Server : die nicht leere Dispo-Projektion, ohne quelle_fehlt.
const serverProjektion = { rpc: async () => ({ data: { value: JSON.stringify(PROJEKTION), version: 3, quelle_fehlt: false }, error: null, status: 200 }) };

let spion;
beforeEach(() => {
  ANFRAGEN.length = 0; SGET.length = 0;
  setRechteKatalog(KATALOG); setRechteZeilen(ZEILEN);
  for (const k of ["state:notation", "state:fuhrpark", "state:verwaltung"]) quelleWiederDa(k);
  SPEICHER = { [NOTATION_KEY]: PROJEKTION };
  spion && spion.mockRestore();
  spion = vi.spyOn(notationRepository, "uebersicht").mockResolvedValue(PROJEKTION);
  globalThis.window = globalThis.window || {};
  globalThis.window.storage = globalThis.window.storage || { get: async () => null };
});
afterAll(() => { spion && spion.mockRestore(); setRechteZeilen([]); setRechteKatalog([]); setVerlaufAkteur(null); });

const als = (drole) => setVerlaufAkteur({ name: "Bank " + drole, rolle: drole, drole });
function PlanLeser() { useNotation(); return null; }
const planRendern = () => renderToStaticMarkup(createElement(PlanLeser));
const band = () => renderToStaticMarkup(createElement(OfflineLeiste));
const notationAnfragen = () => ANFRAGEN.filter((k) => Array.isArray(k) && k[0] === "notation").length + spion.mock.calls.length;

// ------------------------------------------------------------
//  ① B1 — lohn liest GANZ (benannte Ausnahme der Lesematrix)
// ------------------------------------------------------------
describe("① lohn : die Lesematrix erlaubt das Ganz-Lesen ohne notation.daten_lesen", () => {
  it("kvLesenErlaubt(state:notation) ist true", () => {
    als("lohn");
    expect(kvLesenErlaubt(NOTATION_KEY)).toBe(true);
  });
  it("kvGanzLesbar ist true — nicht false und nicht unbekannt", () => {
    als("lohn");
    expect(kvGanzLesbar(NOTATION_KEY)).toBe(true);
  });
  it("useNotation (PlanEdit) fragt", () => {
    als("lohn");
    planRendern();
    expect(notationAnfragen()).toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
//  ② B2 — material liest die Projektion, und sie ist nicht leer
// ------------------------------------------------------------
describe("② material : die Anfrage wird nicht unterdrückt — die Projektion trägt Daten", () => {
  it("useNotation fragt (der bisherige Fall ① umgedreht)", () => {
    als("material");
    planRendern();
    expect(notationAnfragen()).toBeGreaterThan(0);
  });
  it("die Dispo-Projektion trägt Stellungnahmen, Bewertungen und regeln", async () => {
    als("material");
    const teil = await eigenLesen(serverProjektion, NOTATION_KEY);
    const wert = JSON.parse(teil.value);
    expect(wert.stellungnahmen).toHaveLength(1);
    expect(wert.bewertungEreignisse).toHaveLength(1);
    expect(wert.regeln).toEqual({ start: 100 });
    expect(band()).not.toContain("Quelle fehlt");
  });
  it("das Baustellen-Postfach fragt ohne Riegel", () => {
    const s = readFileSync(fileURLToPath(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url)), "utf8");
    expect(s).toMatch(/queryKey: \["notation", "raw"\]/);
    expect(s).not.toMatch(/queryKey: \["notation", "raw"\][^\n]*enabled:/);
    expect(s).not.toMatch(/useKvLesenErlaubt/);
  });
});

// ------------------------------------------------------------
//  ③ B1 — die Dokumentation bekommt die Stellungnahmen, nicht `{}`
// ------------------------------------------------------------
describe("③ die Dokumentation liest state:notation für lohn", () => {
  it("Koordination : notation trägt die Stellungnahmen (nicht {})", async () => {
    als("lohn");
    const welt = await LESER_FUER_TEST.koordination();
    expect(SGET).toContain(NOTATION_KEY);
    expect(welt.notation.stellungnahmen).toHaveLength(1);
  });
  it("Koordination : auch material liest (die Projektion)", async () => {
    als("material");
    const welt = await LESER_FUER_TEST.koordination();
    expect(welt.notation.stellungnahmen).toHaveLength(1);
  });
  it("kein Riegel mehr vor sGet(NOTATION_KEY) im Buch-Leser", () => {
    const s = readFileSync(fileURLToPath(new URL("../../modules/dokumentation/repository.js", import.meta.url)), "utf8");
    expect((s.match(/sGet\(NOTATION_KEY, \{\}\)/g) || []).length).toBe(2);
    expect(s).not.toMatch(/kvLesenErlaubt\(NOTATION_KEY\)/);
  });
});

// ------------------------------------------------------------
//  ④ Das Band : « eingeschränkte Sicht » statt « Lesefehler »
// ------------------------------------------------------------
describe("④ ohne Ganz-Recht heisst der Hinweis « eingeschränkte Sicht »", () => {
  it("material : kein « Quelle fehlt », sondern der Hinweis auf die eingeschränkte Sicht", async () => {
    als("material");
    await eigenLesen(serverLeer, NOTATION_KEY);
    const html = band();
    expect(html).not.toContain("Quelle fehlt");
    expect(html).toContain("Eingeschränkte Sicht");
    // l-revue-b (11.11.2026) — voir `quelle-fehlt-recht.test.jsx` : la source
    // se nomme « Bewertungen » depuis la correction n°15 de a/l-revue-b-1111
    // (`lib/kollisionsText.js`), et la clé technique ne se montre plus.
    expect(html).toContain("Bewertungen");
    expect(html).not.toContain("state:notation");
  });
  it("teamleiter (notation.daten_lesen) : der echte Lesefehler bleibt « Quelle fehlt »", async () => {
    als("teamleiter");
    await eigenLesen(serverLeer, NOTATION_KEY);
    const html = band();
    expect(html).toContain("Quelle fehlt");
    expect(html).not.toContain("Eingeschränkte Sicht");
  });
  it("lohn (benannte Ausnahme) : auch er sieht den echten Lesefehler", async () => {
    als("lohn");
    await eigenLesen(serverLeer, NOTATION_KEY);
    const html = band();
    expect(html).toContain("Quelle fehlt");
    expect(html).not.toContain("Eingeschränkte Sicht");
  });
  it("material · state:fuhrpark : ebenso eingeschränkte Sicht, kein Lesefehler", async () => {
    als("material");
    await eigenLesen(serverLeer, "state:fuhrpark");
    const html = band();
    expect(html).not.toContain("Quelle fehlt");
    expect(html).toContain("Eingeschränkte Sicht");
  });
});

// ------------------------------------------------------------
//  ⑤ EINE Quelle im Code : der Spiegel der Lesematrix
// ------------------------------------------------------------
describe("⑤ die Rechte kommen aus der Lesematrix, nicht aus einem Namensschema", () => {
  // A2-droits-02 (13.11.2026, OUI écrit M1 …6sm4) : l'épingle compare à la DERNIÈRE ligne de la lesematrix,
  // toutes migrations confondues (dans l'ordre de la chaîne, commentaires SQL ôtés) — plus à 20261029180500
  // seule : 20261106120500 (B2) a reposé state:verwaltung sur dokumente.medizinisch.select. Le fait vérifié
  // ne change pas (« le miroir = la lesematrix du serveur, ligne pour ligne ») ; seule la source suit la chaîne.
  const MIG = fileURLToPath(new URL("../../../supabase/migrations/", import.meta.url));
  /** Les lignes de la lesematrix, la dernière gagne : Schlüssel → alle Rechte aus « a|b|c ». */
  const ausMigration = () => {
    const out = {};
    const re = /update public\.app_state_lesematrix\s+set permission = '([^']+)'(?:(?!\bupdate\b)[\s\S])*?where grundschluessel = '([^']+)'/g;
    for (const f of readdirSync(MIG).filter((n) => n.endsWith(".sql")).sort()) {
      const SQL = readFileSync(MIG + f, "utf8").replace(/--[^\n]*/g, "").replace(/\bas\s+(\$\w*\$)[\s\S]*?\1/gi, "as $1$1");   // t39 : le CORPS d'une fonction (as $$ … $$) n'est pas une ligne posée (432600 : fuhrpark_fs_anwenden, sous interrupteur) ; les blocs do $do$ restent lus
      for (let m = re.exec(SQL); m; m = re.exec(SQL)) out[m[2]] = m[1].split("|");
    }
    return out;
  };
  it("die drei Schlüssel der Projektion stehen mit ALLEN ihren Rechten im Code", () => {
    const matrix = ausMigration();
    for (const key of ["state:notation", "state:fuhrpark", "state:verwaltung"]) {
      expect(matrix[key], "Lesezeile der Migration: " + key).toBeTruthy();
      expect([...(kvGanzRechte(key) || [])].sort()).toEqual([...matrix[key]].sort());
    }
  });
  it("state:notation trägt die zwei benannten Ausnahmen — ein Namensschema fände sie nicht", () => {
    expect(kvGanzRechte("state:notation")).toContain("schreiben.durchfuehrung");
    expect(kvGanzRechte("state:notation")).toContain("schreiben.abschluss");
  });
  it("ein Schlüssel ohne Lesezeile hat kein Ganz-Recht : unbekannt, nie ein Nein", () => {
    als("material");
    expect(kvGanzRechte("state:gibtesnicht")).toBe(null);
    expect(kvGanzLesbar("state:gibtesnicht")).toBe(null);
    expect(kvLesenErlaubt("state:gibtesnicht")).toBe(true);
  });
  it("die Quelle liegt in EINER Tabelle, und keine Rolle steht im Code", () => {
    const s = readFileSync(fileURLToPath(new URL("../../lib/kvLeseRecht.js", import.meta.url)), "utf8");
    expect(Object.keys(STATE_GANZ_RECHTE).sort()).toEqual(["state:fuhrpark", "state:notation", "state:verwaltung"]);
    expect(s).not.toMatch(/administrator|geschaeftsfuehrung|teamleiter|materialwirtschaft|"lohn"/);
    expect(s).not.toMatch(/\.daten_lesen"\s*\)|\+ "\.daten_lesen"/);   // keine Ableitung nach Namensschema
  });
  it("ohne gelesene Rechtetabelle sperrt nichts (fail-open, der Server urteilt)", () => {
    setRechteZeilen([]);
    als("material");
    expect(kvGanzLesbar(NOTATION_KEY)).toBe(null);
    expect(kvLesenErlaubt(NOTATION_KEY)).toBe(true);
  });
});
