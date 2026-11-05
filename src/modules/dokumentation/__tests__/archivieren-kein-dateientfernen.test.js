// ============================================================
//  05.11.2026 — AUCUN RETRAIT DE FICHIER SUR LE CHEMIN ARCHIVIEREN.
//
//  Décision de coordination (règle du propriétaire « aucune suppression de
//  données sans décision ») : 4121a8004 retirait (dateiEntfernen) le dépôt
//  que le registre ne nommait pas — second appel d'un autre onglet, vraie
//  collision — et trois gardes (1891b4146, f69aac0cf, 173cb5866) bornaient
//  ce retrait. Le retrait part, et ses gardes avec lui : la prod garde sa
//  conduite, l'orphelin reste au magasin et au fileindex,
//  fileindexZeilenPruefen le signale.
//
//  CE QUI RESTE de 4121a8004 : les appels de même lignée passent l'un après
//  l'autre dans l'onglet ; dans la file, un carnet relu qui porte déjà
//  l'empreinte rend cette pièce (neu:false).
//
//  Remplace archivieren-ausstand-kein-entfernen.test.js et
//  archivieren-eigene-datei-nie-entfernen.test.js, devenus sans objet.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { KOLLISION_MELDUNG } from "../../../lib/storage.js";
import { normArchiv, archivEintragBauen } from "../archiv.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
await import("../repository.js");
await import("../../../lib/files.js");
vi.resetModules();

const CARNET = "state:dokumentationen";
const JETZT = new Date("2026-12-06T08:00:00.000Z");
const SPANNE = { art: "monat", schluessel: "2026-11", label: "November 2026" };
const stueck = (titel) => ({
  dok: { titel, meta: [["Nummer", "vorläufig"]], dateiname: titel + ".pdf",
    bloecke: [{ typ: "abschnitt", ebene: 1, titel: "Inhalt" }, { typ: "tabelle", zeilen: [["Anna", "40"]] }] },
  datei: { name: titel + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
});
const args = (abteilungId, titel, extra = {}) =>
  ({ abteilungId, spanne: SPANNE, ...stueck(titel), akteur: "Chefin", drole: "chefin", jetzt: JETZT, ...extra });

function welt() {
  const tisch = new Map(); const lager = new Map();
  const zustand = { vorSchreiben: null };
  const geloescht = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        if (zustand.vorSchreiben) zustand.vorSchreiben(key);
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da && (!r || r.version !== erwartung.v)) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: (r ? r.version : 0) + 1 });
        return { version: (r ? r.version : 0) + 1 };
      },
      async delete(key) { geloescht.push(key); tisch.delete(key); },
      subscribe() { return () => {}; },
    },
  });
  const lies = (key) => { const r = tisch.get(key); return r && r.value != null ? JSON.parse(r.value) : null; };
  return {
    tisch, zustand, lies, geloescht,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    andererSchreibt: (key, wert) => { const r = tisch.get(key); tisch.set(key, { value: JSON.stringify(wert), version: (r ? r.version : 0) + 1 }); },
    dateien: () => [...tisch.keys()].filter((k) => k.startsWith("file:") && lies(k) != null),
  };
}
const fremd = (abteilungId, titel, fokus = "") =>
  archivEintragBauen(normArchiv(null), { abteilungId, art: SPANNE.art, schluessel: SPANNE.schluessel, fokus, dok: stueck(titel).dok, jetzt: JETZT });

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("archivieren : aucun retrait de fichier, même en collision", () => {
  it("① l'autre onglet a rangé la même pièce pendant mon dépôt : je reçois la sienne, le carnet n'a qu'une pièce, mon fichier reste", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    const ihre = fremd("verwaltung", "Personalbuch November 2026");
    let fois = 0;
    U.zustand.vorSchreiben = (key) => { if (key.startsWith("file:") && !fois++) U.andererSchreibt(CARNET, ihre.archiv); };
    const r = await doku.archivieren(args("verwaltung", "Personalbuch November 2026"));
    expect(r.neu, "le second appel rend la pièce du premier").toBe(false);
    expect(r.eintrag.id).toBe(ihre.eintrag.id);
    expect(U.lies(CARNET), "le carnet n'a qu'une pièce, la sienne").toEqual(ihre.archiv);
    expect(U.dateien(), "mon dépôt reste au magasin (orphelin signalé, pas retiré)").toHaveLength(1);
    expect(U.lies("state:fileindex") || [], "ma ligne de fileindex reste").toHaveLength(1);
    expect(U.geloescht.filter((k) => k.startsWith("file:")), "aucun fichier retiré").toEqual([]);
  });

  it("② vraie collision (numéro tiré ailleurs) : refus dit, et mon fichier reste", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    let fois = 0;
    U.zustand.vorSchreiben = (key) => { if (key.startsWith("file:") && !fois++) U.andererSchreibt(CARNET, fremd("verwaltung", "Personalbuch Anna", "Anna").archiv); };
    await expect(doku.archivieren(args("verwaltung", "Personalbuch November 2026")))
      .rejects.toMatchObject({ kollision: true, message: KOLLISION_MELDUNG, grund: "zaehler:2026|VW" });
    expect(U.dateien(), "mon dépôt reste au magasin").toHaveLength(1);
    expect(U.lies("state:fileindex") || []).toHaveLength(1);
    expect(U.geloescht.filter((k) => k.startsWith("file:")), "aucun fichier retiré").toEqual([]);
  });

  it("③ deux clics en vol dans l'onglet : sérialisés, une pièce, un fichier, le second rend la pièce du premier", async () => {
    const U = welt();
    U.saeen(CARNET, { eintraege: [], zaehler: {} });
    const { dokumentationRepository: doku } = await import("../repository.js");
    const [a, b] = await Promise.all([doku.archivieren(args("verwaltung", "Personalbuch November 2026")),
      doku.archivieren(args("verwaltung", "Personalbuch November 2026"))]);
    expect([a.neu, b.neu].sort()).toEqual([false, true]);
    expect(a.eintrag.id).toBe(b.eintrag.id);
    expect(U.lies(CARNET).eintraege).toHaveLength(1);
    const datei = U.lies(CARNET).eintraege[0].dateiId;
    expect(U.dateien()).toEqual(["file:" + datei]);
    expect(U.geloescht.filter((k) => k.startsWith("file:"))).toEqual([]);
  });

  it("④ épingle : le corps d'archivieren n'appelle pas dateiEntfernen", () => {
    const src = readFileSync(fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");
    const debut = src.indexOf("  async archivieren(");
    const fin = src.indexOf("\n  async ", debut + 10);
    expect(debut).toBeGreaterThan(0);
    const corps = src.slice(debut, fin).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(corps).not.toMatch(/dateiEntfernen/);
  });
});
