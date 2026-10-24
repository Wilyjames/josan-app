// ============================================================
//  SIM5 · HOTFIX J-LOHN-BLOCK, VOLET 2 — UNE ÉCRITURE PARQUÉE CONDAMNÉE NE
//  BLOQUE PAS L'APP : ELLE SE RÉSOUT DEPUIS LE BANDEAU.
//
//  LE CUL-DE-SAC, tel que la production l'a vécu. Une saisie de taux faite
//  par un profil qui VOIT les Stundenlöhne sans les ÉCRIRE (`qm`) est
//  retenue dans la file — sous `kollision` (le serveur refuse par une policy
//  qui filtre la ligne : zéro ligne touchée, lue comme une collision) ou sous
//  `verweigert` (refus nommé 403/42501). Le bandeau (`OfflineLeiste`) la
//  comptait, disait sa cause, et n'offrait qu'UN geste : « Prüfen & senden ».
//  Ce geste RENVOIE la saisie — refusée de nouveau, à chaque fois — et
//  « prüfen » renvoie à un écran où ce profil ne peut rien corriger. La
//  seule sortie honnête (`ausstandVerwerfen`, S97 : motif obligatoire, trace
//  d'abord, Papierkorb récupérable) vivait au pied du tiroir de menu, que
//  personne n'ouvre quand le bandeau parle.
//
//  LE CORRECTIF ÉTEND LE MÉCANISME, IL N'EN INVENTE PAS UN SECOND : le
//  bandeau appelle LA MÊME porte (`ausstandVerwerfen`), par LA MÊME boîte
//  (mêmes phrases, motif Pflicht), pour chaque entrée RETENUE
//  (`HALTEGRUENDE` : kollision, verweigert). Aucune liste « clef → écran »
//  n'est inventée pour deviner si « prüfen » est accessible : la sortie est
//  offerte à toute entrée retenue, comme au pied du tiroir — c'est donc vrai
//  aussi pour la collision dont l'écran de prüfen est fermé au profil.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import auto from "../../i18n.auto.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
const spuren = [];
vi.mock("../../lib/verlauf.js", () => ({
  logEreignis: async (e) => { spuren.push(e); return e; },
}));

const LEISTE = readFileSync(new URL("../OfflineLeiste.jsx", import.meta.url), "utf8");
const KEY = "state:lohnsaetze";
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

function welt() {
  const lager = new Map();
  const zustand = { fehler: null };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
    key: (i) => [...lager.keys()][i] ?? null,
    get length() { return lager.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get() { return null; },
      async set(key) { if (key === KEY && zustand.fehler) throw zustand.fehler(); return { version: 1 }; },
      subscribe() { return () => {}; },
    },
  });
  return { zustand };
}
const REFUS = () => Object.assign(new Error("new row violates row-level security policy"), { status: 403, code: "42501" });
const KOLLISION = () => Object.assign(new Error("Kollision: " + KEY), { kollision: true });

let U;
beforeEach(() => { vi.resetModules(); U = welt(); spuren.length = 0; });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("J-LOHN-BLOCK ② — la porte que le bandeau appelle sait résoudre les deux impasses", () => {
  it("① une saisie REFUSÉE (verweigert) se verwirft : motif dit, trace d'abord, Papierkorb", async () => {
    const S = await import("../../lib/storage.js");
    U.zustand.fehler = REFUS;
    await expect(S.sSet(KEY, { loehne: { m1: { std: 99 } } })).rejects.toBeTruthy();
    const [e] = S.ausstehendeSchreibungen();
    expect(e.grund).toBe("verweigert");
    //  24.10.2026 — cette ligne attendait `true` et disait « le bandeau se
    //  lève ». Il ne se lève plus : `99af3856b` applique l'ordre que Wilfrid a
    //  donné trois fois (14.10, 16.10, 22.10) — « je ne veux plus voir ces
    //  bandes jaunes. tout doit se faire automatiquement, sans qu'on ne clique
    //  sur ok ». Un refus de droit part à la corbeille de la file, récupérable,
    //  sans attendre personne. TOUT LE RESTE DE CETTE CLAUSE EST INTACT et
    //  continue de mesurer ce qui compte : le motif, la trace au Verlauf
    //  AVANT, le Papierkorb, l'acteur — « rien ne se perd ».
    expect(e.wartetAufBestaetigung, "plus rien n'attend un OK : le bandeau ne se lève plus").toBe(false);
    const r = await S.ausstandVerwerfen(KEY, "kein Lohnrecht — Eingabe zurückgezogen", "QM Test");
    expect(r.ok).toBe(true);
    expect(S.ausstehendeSchreibungen(), "plus rien ne bloque la file").toHaveLength(0);
    const korb = S.verworfeneSchreibungen();
    expect(korb.map((x) => x.key), "rien ne se perd : elle est au Papierkorb").toEqual([KEY]);
    expect(korb[0].grund).toBe("kein Lohnrecht — Eingabe zurückgezogen");
    const spur = spuren.find((x) => x.aktion === "ausstand_verworfen");
    expect(spur, "la trace au Verlauf").toBeTruthy();
    expect(spur.vorher, "elle dit POURQUOI la saisie était retenue").toBe("verweigert");
    expect(spur.grund).toBe("kein Lohnrecht — Eingabe zurückgezogen");
    expect(spur.akteur).toBe("QM Test");
  });

  it("② une COLLISION retenue se verwirft aussi — même quand « prüfen » ne mène nulle part", async () => {
    const S = await import("../../lib/storage.js");
    U.zustand.fehler = KOLLISION;
    await S.sSet(KEY, { loehne: { m1: { std: 18 } } }).catch(() => {});
    // La garde du n°428 : la page n'a pas relu, la saisie suivante est RETENUE.
    await S.sSet(KEY, { loehne: { m1: { std: 19 } } }).catch(() => {});
    const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
    expect(e && e.grund).toBe("kollision");
    const r = await S.ausstandVerwerfen(KEY, "Taux réglé par la Lohnbuchhaltung", "QM Test");
    expect(r.ok).toBe(true);
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
    expect(spuren.find((x) => x.aktion === "ausstand_verworfen").vorher).toBe("kollision");
  });

  it("③ sans motif, rien n'est jeté (S97 ②) — et ce qui attend le réseau ne se jette pas (S97 ①)", async () => {
    const S = await import("../../lib/storage.js");
    U.zustand.fehler = REFUS;
    await S.sSet(KEY, { loehne: {} }).catch(() => {});
    expect((await S.ausstandVerwerfen(KEY, "  ", "QM")).ok).toBe(false);
    expect(S.ausstehendeSchreibungen()).toHaveLength(1);
  });
});

describe("J-LOHN-BLOCK ② — le bandeau offre la sortie, à côté de « Prüfen & senden »", () => {
  it("④ il appelle LA porte de la file, pas une seconde", () => {
    expect(LEISTE).toMatch(/import \{[^}]*\bausstandVerwerfen\b[^}]*\} from "\.\.\/lib\/storage\.js"/);
    expect(LEISTE).toContain("const r = await ausstandVerwerfen(key, a.text, wer());");
    expect(LEISTE, "aucun Papierkorb recopié ici").not.toMatch(/ausstand:papierkorb|localStorage/);
  });

  it("⑤ une sortie PAR entrée retenue, nommée, avec la boîte au motif obligatoire", () => {
    expect(LEISTE).toContain("setHalt(w);");
    expect(LEISTE).toMatch(/\{halt\.map\(\(x\) => \{ const z = haltZeile\(x\);/);
    expect(LEISTE).toContain('eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true }');
    expect(LEISTE).toContain('tt("Diese Eingabe verwerfen?")');
    expect(LEISTE).toContain('✕ {tt("Verwerfen")}');
  });

  it("⑥ en vue empruntée, la sortie est désarmée comme « Prüfen & senden » (a9-r06)", () => {
    const i = LEISTE.indexOf('className="off-btn off-verwerfen"');
    expect(i).toBeGreaterThan(0);
    expect(LEISTE.slice(i, i + 200)).toContain("disabled={busy || nurLesen}");
  });

  it("⑦ le résultat se dit (succès ou refus de la porte) — hors ligne, car en ligne le bandeau ne se lève plus", () => {
    expect(LEISTE).toContain('setMeldung(r && r.ok ? tt("Eingabe verworfen — sie liegt im Papierkorb.") : tt((r && r.fehler) || "Nichts wurde verworfen"));');
    //  24.10.2026 — CETTE LIGNE ÉPINGLAIT UNE GARDE QUI N'EXISTE PLUS, et la
    //  règle qui l'a remplacée est PLUS FORTE, pas plus faible. L'ancienne
    //  laissait le bandeau se lever en ligne dès qu'une saisie attendait
    //  (`!wartend && !nichtGesendet && ... && !meldung`). La nouvelle le ferme
    //  SANS CONDITION : en ligne, il ne se lève JAMAIS. Épingler l'ancienne
    //  chaîne, c'était exiger le retour de la bande jaune que Wilfrid a
    //  interdite trois fois. On mesure donc la règle neuve, et on interdit
    //  explicitement le retour de l'ancienne.
    expect(LEISTE, "en ligne, le bandeau ne se lève JAMAIS — ordre du 16.10 puis du 22.10")
      .toMatch(/\n  if \(online\) return null;/);
    expect(LEISTE, "et la garde conditionnelle d'avant ne doit pas revenir")
      .not.toMatch(/if \(online && !wartend/);
  });

  it("⑧ aucune phrase neuve : chaque mot du geste parle déjà les cinq langues", () => {
    for (const de of ["Diese Eingabe verwerfen?", "Grund (Pflicht)", "Verwerfen", "Diese Eingabe verwerfen",
      "Eingabe verworfen — sie liegt im Papierkorb.", "Nichts wurde verworfen",
      "Sie wird nie gesendet. Sie geht in den Papierkorb der Warteschlange und kann von dort zurückgeholt werden."]) {
      for (const l of LANGUES) expect(auto[l] && auto[l][de], `${de} [${l}]`).toBeTruthy();
    }
  });
});
