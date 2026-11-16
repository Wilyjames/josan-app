// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D3 — L'ÉCRAN DU MITARBEITER FILTRAIT SES
//  SCHICHTEN PAR LE NOM SEUL.
//
//  `MaPlan` (App.jsx) : `all.filter(e=>gleicherName(e.name,name))`. Une cellule
//  dont le nom diffère de la fiche (« Jon » contre « John ») rendait la Schicht
//  invisible, même quand la cellule portait le bon `maId`. Règle : par `maId`
//  quand la cellule ET la fiche en portent un ; par le nom sinon.
//  Et la Schicht rendue visible doit pouvoir être confirmée : la garde
//  « Nur die eigene Schicht » du magasin reconnaît aussi le `maId` de la session.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, afterEach } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (MaPlan)
import { istMeineSchicht } from "../../modules/einsatzsteuerung/meineSchicht.js";
import { antwortRechtFehler } from "../../modules/bestaetigung/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const APP = readFileSync(resolve(__dirname, "../../legacy/App.jsx"), "utf8");

describe("D3 ① istMeineSchicht — maId d'abord, nom sinon", () => {
  const me = { id: "ma-7", name: "John Doe" };
  it("même maId, nom de cellule différent → la Schicht est à lui", () => {
    expect(istMeineSchicht({ name: "Jon Doe", maId: "ma-7" }, me, "John Doe")).toBe(true);
  });
  it("même nom, autre maId (homonyme) → pas à lui", () => {
    expect(istMeineSchicht({ name: "John Doe", maId: "ma-8" }, me, "John Doe")).toBe(false);
  });
  it("cellule sans maId → le nom décide, comme avant", () => {
    expect(istMeineSchicht({ name: "john  doe" }, me, "John Doe")).toBe(true);
    expect(istMeineSchicht({ name: "Jane Roe" }, me, "John Doe")).toBe(false);
  });
  it("fiche sans id → le nom décide", () => {
    expect(istMeineSchicht({ name: "John Doe", maId: "ma-7" }, null, "John Doe")).toBe(true);
    expect(istMeineSchicht({ name: "Jon Doe", maId: "ma-7" }, null, "John Doe")).toBe(false);
  });
});

describe("D3 ② MaPlan filtre par istMeineSchicht, remplacement sur place", () => {
  it("la ligne `eins` de MaPlan appelle istMeineSchicht(e,me,name)", () => {
    const ligne = quelle().split("\n").find((l) => /^\s*const eins=useMemo\(\(\)=>all\.filter\(/.test(l));   // T36 : MaPlan est sorti d'App.jsx (src/modules/ma/MaPlan.jsx)
    expect(ligne, "la ligne `const eins=useMemo(()=>all.filter(` existe").toBeTruthy();
    expect(ligne).toMatch(/maeClientAn\(\)\?istMeineSchicht\(e,me,name\)/);   // D5 (39) : recalé sur la forme sous la clé mae:client
    expect(ligne).not.toMatch(/all\.filter\(e=>gleicherName\(e\.name,name\)\)/);
  });
  it("App.jsx garde exactement 22520 lignes", () => {
    expect(APP.split("\n").length - (APP.endsWith("\n") ? 1 : 0)).toBe(22520);
  });
});

describe("D3 ③ la garde du magasin reconnaît le maId de la session", () => {
  afterEach(() => setVerlaufAkteur(null));
  it("MA « John Doe » (ma-7) répond pour la cellule « Jon Doe » portant ma-7", () => {
    setVerlaufAkteur({ name: "John Doe", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-7" });
    expect(antwortRechtFehler("Jon Doe", "ma-7")).toBeNull();
  });
  it("et reste refusé pour une autre personne", () => {
    setVerlaufAkteur({ name: "John Doe", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-7" });
    expect(antwortRechtFehler("Jane Roe", "ma-9")).toMatch(/Nur die eigene Schicht/);
    expect(antwortRechtFehler("Jane Roe", null)).toMatch(/Nur die eigene Schicht/);
  });
});
