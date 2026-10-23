// ============================================================
//  28.09.2026 · F3 — LE LEVIER : CE QUE LE DRAPEAU COMMANDE VRAIMENT.
//
//  U14 §3 mesure deux choses que ce banc contrôle l'une après l'autre.
//   ① « `backendFuer` … n'est appelé que par quatre repositories ». Depuis
//      aujourd'hui `verwaltung` et `lohn` en sont, et `kv` reste le défaut :
//      un domaine dont la carte d'équipe ne dit rien ne bascule pas tout seul.
//   ② « `dualSchreiben` rend `false` sauf si `localStorage` porte
//      `v2:write_to = "tables"` ». Le miroir de `app:stammdaten` ne part donc
//      que derrière CE drapeau-là, jamais par défaut.
//
//  CE QUI EST MESURE ICI EST L'EFFET, PAS LE CLIC. On ne vérifie pas qu'une
//  fonction a été appelée : on regarde ce que la lecture REND et ce que le
//  faux serveur PORTE après le geste.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { falscherSupabase } from "./_falscher_supabase.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { istVerdrahtet, VERDRAHTETE_DOMAENEN } from "../../backendFlag.js";
import { stammdatenLesen, stammdatenSchreiben, stammdatenBackend, lohnBackend,
  lohnsaetzeVergessen, STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../../../lib/lohnsaetze.js"; import { rechtGedaechtnisVergessen } from "../../../lib/recht-gedaechtnis.js";

vi.mock("../../../supabase.js", () => ({
  get supabase() { return globalThis.__f3hSupabase; },
}));

// Le levier d'équipe a son propre banc (`src/data/__tests__/backendFlag.test.js`).
// Ici on mesure ce que `lohnsaetze.js` EN FAIT, domaine par domaine.
vi.mock("../../backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (globalThis.__f3hKarte || {})[d] || "kv" };
});

const BLOB = () => ({
  mitarbeiter: [
    { id: "h-01", name: "H Adrian Kessler", personalnr: "P-H-01", tel: "+49 170 0000001",
      funktionen: ["100 SI"] },
  ],
  dokumentRegel: "auch_fehlend",
});
const LS = () => ({ loehne: { "h-01": { std: 44.4 } }, funktionsZusaetze: { 100: 0 } });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  lohnsaetzeVergessen(); rechtGedaechtnisVergessen();   // une page neuve : depuis le 21.10, TOUT refus se retient (recul)
  globalThis.__f3hSupabase = falscherSupabase();
  globalThis.__f3hKarte = {};
  MEM[STAMMDATEN_KEY] = BLOB();
  MEM[LOHNSAETZE_KEY] = LS();
});

afterEach(() => {
  delete globalThis.__f3hSupabase;
  delete globalThis.__f3hKarte;
  delete globalThis.window;
  delete globalThis.localStorage;
  for (const k of Object.keys(MEM)) delete MEM[k];
  lohnsaetzeVergessen();
});

describe("F3 — le levier de lecture", () => {
  it("le registre du câblé nomme les six domaines qui ont vraiment une branche", () => {
    expect(VERDRAHTETE_DOMAENEN).toEqual(
      ["chat", "kraftstoff", "ln", "notifications", "verwaltung", "lohn"]);
    expect(istVerdrahtet("verwaltung")).toBe(true);
    expect(istVerdrahtet("lohn")).toBe(true);
    // Le contre-exemple qui donne son sens au registre : `finanzen` n'a
    // toujours aucune branche, et le registre le dit au lieu de le taire.
    expect(istVerdrahtet("finanzen")).toBe(false);
  });

  it("sans carte d'équipe, les deux domaines restent au KV", () => {
    expect(stammdatenBackend()).toBe("kv");
    expect(lohnBackend()).toBe("kv");
  });

  it("en mode DEMO, aucun des deux ne sort de la mémoire", () => {
    globalThis.__f3hKarte = { verwaltung: "tables", lohn: "tables" };
    setDemo(true);
    expect(stammdatenBackend()).toBe("kv");
    expect(lohnBackend()).toBe("kv");
    setDemo(false);
  });

  it("au KV, aucune table n'est interrogée — le geste d'aujourd'hui ne change pas", async () => {
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter[0].tel).toBe("+49 170 0000001");
    expect(sd.loehne["h-01"].std).toBe(44.4);
    expect(globalThis.__f3hSupabase.protokoll).toEqual([]);
  });

  // 10.10.2026 · Wortlaut 532, domaine 3 : la fiche s'écrit dans sa ligne
  // D'ABORD et le bloc suit dans le même geste. Une ligne qui dit autre chose
  // que le bloc est donc EN RETARD (le bloc a été écrit hors de ce chemin) :
  // le bloc gagne et retourne aux lignes. La surcouche du 29.09 (« la colonne
  // fait foi ») montrait la ligne en retard par-dessus le bloc à jour.
  it("aux tables, une ligne en retard ne passe pas par-dessus le bloc (532), ni pour une fiche ni pour un taux", async () => {
    globalThis.__f3hSupabase = falscherSupabase({
      mitarbeiter: [{ id: "uuid-h-01", source_key: "h-01",
        name: "H Adrian Kessler", tel: "+49 170 9999999", funktionen: ["100 SI"],
        aktiv: true, gesperrte_funktionen: [] }],
      lohn_stundensaetze: [{ id: "uuid-s1", source_key: "state:lohnsaetze|loehne|h-01|grundlohn",
        mitarbeiter_ref: "h-01", art: "grundlohn", funktion: null, satz: 51.5, gueltig_ab: "1970-01-01" }],
      lohn_funktionszusaetze: [{ id: "uuid-z1", source_key: "state:lohnsaetze|funktionsZusaetze|100",
        funktion: "100", zusatz: 0, gueltig_ab: "1970-01-01" }],
    });
    globalThis.__f3hKarte = { verwaltung: "tables", lohn: "tables" };
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter[0].tel, "le bloc fait foi, la ligne en retard est rattrapée").toBe("+49 170 0000001");
    expect(sd.mitarbeiter[0].personalnr, "sans colonne, le blob fait foi").toBe("P-H-01");
    expect(sd.loehne["h-01"].std, "le taux du bloc fait foi, la ligne en retard est rattrapée").toBe(44.4);
    expect(sd.dokumentRegel).toBe("auch_fehlend");
  });

  it("un seul domaine basculé ne bascule pas l'autre", async () => {
    globalThis.__f3hSupabase = falscherSupabase({
      mitarbeiter: [{ id: "uuid-h-01", source_key: "h-01",
        name: "H Adrian Kessler", tel: "+49 170 9999999", funktionen: ["100 SI"],
        aktiv: true, gesperrte_funktionen: [] }],
    });
    globalThis.__f3hKarte = { verwaltung: "tables" };
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter[0].tel).toBe("+49 170 0000001");
    expect(sd.loehne["h-01"].std, "le domaine lohn est resté au KV").toBe(44.4);
  });

  // LE DOUTE NE VIDE JAMAIS L'ECRAN. C'est ce que la purge du 24.07 a coûté :
  // « le code lisait simplement la mauvaise source », sans erreur visible.
  it("si les tables refusent, le blob fait foi et personne ne perd ses Stammdaten", async () => {
    globalThis.__f3hSupabase = {
      from: () => ({ select: () => ({
        eq: () => ({ then: (r) => Promise.resolve().then(() => r({ data: null, error: { message: "42501 permission denied" } })) }),
        then: (r) => Promise.resolve().then(() => r({ data: null, error: { message: "42501 permission denied" } })),
      }) }),
    };
    globalThis.__f3hKarte = { verwaltung: "tables", lohn: "tables" };
    const warnungen = [];
    const alt = console.warn;
    console.warn = (...a) => warnungen.push(a.join(" "));
    try {
      const sd = await stammdatenLesen();
      expect(sd.mitarbeiter[0].tel).toBe("+49 170 0000001");
      expect(sd.loehne["h-01"].std).toBe(44.4);
    } finally { console.warn = alt; }
    expect(warnungen.join(" ")).toMatch(/Tabellen nicht gelesen/);
  });
});

describe("F3 — le miroir d'écriture", () => {
  /** Le drapeau d'écriture, tel que `dualSchreiben` le lit (storage.js l.1442). */
  function drapeauSchreiben(wert) {
    globalThis.window = { storage: {} };
    globalThis.localStorage = {
      getItem: (k) => (k === "v2:write_to" ? wert : null),
      setItem: () => {}, removeItem: () => {},
    };
  }

  it("sans le drapeau, RIEN ne part vers les tables", async () => {
    const geschrieben = [];
    const schreiben = async (k, v) => { geschrieben.push(k); MEM[k] = v; return true; };
    await stammdatenSchreiben({ ...BLOB(), ...LS() }, { schreiben, drole: "master" });
    expect(geschrieben).toEqual([LOHNSAETZE_KEY, STAMMDATEN_KEY]);
    expect(globalThis.__f3hSupabase.protokoll).toEqual([]);
  });

  it("avec le drapeau, une ligne par personne et une ligne par taux — après le KV, jamais avant", async () => {
    drapeauSchreiben("tables");
    const geschrieben = [];
    const schreiben = async (k, v) => {
      // À l'instant du KV, le miroir ne doit avoir rien posé : le garde-fou ②
      // impose l'ordre, et un miroir en avance écrirait une saisie que la
      // collision peut encore refuser.
      expect(globalThis.__f3hSupabase.protokoll).toEqual([]);
      geschrieben.push(k); MEM[k] = v; return true;
    };
    await stammdatenSchreiben({ ...BLOB(), ...LS() }, { schreiben, drole: "master" });
    const w = globalThis.__f3hSupabase.welt;
    expect(w.mitarbeiter.length).toBe(1);
    expect(w.mitarbeiter[0].source_key).toBe("h-01");
    expect(w.mitarbeiter[0].tel).toBe("+49 170 0000001");
    expect(w.lohn_stundensaetze.length).toBe(1);
    expect(Number(w.lohn_stundensaetze[0].satz)).toBe(44.4);
    expect(w.lohn_funktionszusaetze.length).toBe(1);
  });

  it("le KV refusé n'est PAS miroité — on ne pose pas dans les tables ce que le magasin a rejeté", async () => {
    drapeauSchreiben("tables");
    const schreiben = async (k) => (k === STAMMDATEN_KEY ? false : true);
    const ok = await stammdatenSchreiben({ ...BLOB(), ...LS() }, { schreiben, drole: "master" });
    expect(ok).toBe(false);
    expect(globalThis.__f3hSupabase.welt.mitarbeiter).toEqual([]);
  });

  it("un profil sans droit sur les taux ne pose AUCUNE ligne de paie (garde-fou ①)", async () => {
    drapeauSchreiben("tables");
    const schreiben = async (k, v) => { MEM[k] = v; return true; };
    await stammdatenSchreiben({ ...BLOB(), ...LS() }, { schreiben, drole: "verwaltung" });
    const w = globalThis.__f3hSupabase.welt;
    expect(w.mitarbeiter.length, "la fiche, elle, part").toBe(1);
    expect(w.lohn_stundensaetze, "la paie, non").toEqual([]);
  });

  // n°429 : régler UN taux n'écrit plus le blob. Le miroir, lui, doit partir
  // quand même, sinon `lohn_stundensaetze` vieillirait sur le geste le plus
  // fréquent — et personne ne le verrait avant la bascule.
  it("le taux réglé seul (blob inchangé, n°429) part quand même vers sa table", async () => {
    drapeauSchreiben("tables");
    const schreiben = async (k, v) => { MEM[k] = v; return true; };
    const sd = { ...BLOB(), ...LS() };
    await stammdatenSchreiben(sd, { schreiben, drole: "master" });
    globalThis.__f3hSupabase = falscherSupabase();
    await stammdatenSchreiben({ ...sd, loehne: { "h-01": { std: 47.9 } } },
      { schreiben, drole: "master" });
    const w = globalThis.__f3hSupabase.welt;
    expect(Number(w.lohn_stundensaetze[0].satz)).toBe(47.9);
  });

  it("une ligne refusée par la base ne fait PAS échouer la saisie", async () => {
    drapeauSchreiben("tables");
    const schreiben = async (k, v) => { MEM[k] = v; return true; };
    const warnungen = [];
    const alt = console.warn;
    console.warn = (...a) => warnungen.push(a.map(String).join(" "));
    try {
      // Un salarié sans nom : la colonne `name` est `not null` sans défaut.
      const ok = await stammdatenSchreiben(
        { mitarbeiter: [{ id: "h-02" }], ...LS() }, { schreiben, drole: "master" });
      expect(ok).toBe(true);
    } finally { console.warn = alt; }
    expect(warnungen.join(" ")).toMatch(/Spiegel unvollständig/);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[0].id, "le KV, lui, a la saisie").toBe("h-02");
  });
});
