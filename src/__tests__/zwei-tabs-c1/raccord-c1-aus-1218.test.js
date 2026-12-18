// ============================================================
//  19.12.2026 · RACCORD ZWEI-TABS C1 — la garde PURE des deux clés (sans navigateur, sans serveur).
//   ① fix:selbst_rueckgaengig_1218 AUS : selbstPorten n'a aucune porte de plus (l'objet d'hier) ; AN : `zuruecknehmen`
//      envoie p_version_erwartet à zwilling_selbststaendigkeit_zuruecknehmen.
//   ② fix:vernetzung_rueckgaengig_1218 AUS : rueckgaengigMachen fait exactement comme hier (geste PUIS rueckgaengig) ;
//      AN : réserver d'abord ; refus → { grund: "vergeben" } et le geste ne tourne pas ; geste en échec → l'ordre est
//      rendu (p_ok false) ; succès → abschliessen(p_ok true).
//   ④ Material (c) : le refus « inzwischen geändert » est DÉJÀ montré — la garde de fiche du dépôt lève ARTIKEL_VERALTET et
//      « Speichern » (App.jsx invSpeichern, lu, aucune ligne ajoutée) le rend en toast d'erreur ; preuve écran : AUDIT-16
//      material-gleicher-artikel / material-gleicher-standort VERTS (B : « Der Artikel wurde inzwischen geändert — bitte neu öffnen »).
//   ③ les migrations : fonctions NEUVES seulement (aucune porte existante redéfinie), inverses présentes, dans la liste
//      NACH du banc vertretung ; aucun fichier de paie importé ; aucun lookbehind dans le code neuf.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { selbstPorten } from "../../modules/zwillingRegler/selbst/selbst.js";
import { rueckgaengigMachen } from "../../lib/vernetzung/ausfuehren.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../../lib/vernetzung/gesten.js";

const karte = (o) => schalterLeserSetzen(() => o);
afterEach(() => { schalterLeserSetzen(null); _bancGestenLeeren(); });
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

describe("① Selbst · Rückgängig versionné", () => {
  it("AUS : les portes d'hier, aucune de plus", () => {
    karte({});
    expect(Object.keys(selbstPorten(async () => ({}))).sort()).toEqual(["lesen", "setzen"]);
  });
  it("AN : zuruecknehmen envoie la version attendue ; le refus 40001 remonte tel quel", async () => {
    karte({ "fix:selbst_rueckgaengig_1218": "an" });
    const rufe = [];
    const P = selbstPorten(async (n, a) => { rufe.push([n, a]); if (a.p_version_erwartet === 7) throw Object.assign(new Error("x"), { code: "40001" }); return { bereich: "planung", stufe: 3, version: 9 }; });
    expect(await P.zuruecknehmen({ stufe: 3, bereich: "planung", version: 8 })).toMatchObject({ stufe: 3 });
    expect(rufe[0]).toEqual(["zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: 3, p_domaene: "planung", p_version_erwartet: 8 }]);
    expect(await P.zuruecknehmen({ stufe: 3, bereich: "planung", version: 7 })).toEqual({ fehler: true, code: "40001" });
  });
});

describe("② Ausführung · réserver avant de défaire", () => {
  const BASIS = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" };
  const AUFTRAG = { id: "a-1", geste: "banc.c1", status: "ausgefuehrt", entwurf: {}, ergebnis: {} };
  const aufbau = ({ geste = async () => {}, reservieren = { status: "rueckgaengig_laeuft" } } = {}) => {
    const spur = [];
    gesteRegistrieren({ id: "banc.c1", text: "Banc C1", entwurf: () => ({}), ausfuehren: async () => ({}), rueckgaengig: async () => { spur.push("geste"); await geste(); } });
    const porten = {
      rueckgaengig: async (a) => { spur.push(["rueckgaengig", a]); return { status: "rueckgaengig" }; },
      rueckReservieren: async (a) => { spur.push(["reservieren", a]); return reservieren; },
      rueckAbschliessen: async (a) => { spur.push(["abschliessen", a]); return { status: a.p_ok ? "rueckgaengig" : "ausgefuehrt" }; },
    };
    return { spur, porten };
  };
  it("AUS : comme hier — le geste, puis zwilling_auftrag_rueckgaengig ; aucune réservation", async () => {
    karte(BASIS);
    const { spur, porten } = aufbau();
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: true, status: "rueckgaengig" });
    expect(spur).toEqual(["geste", ["rueckgaengig", { p_id: "a-1", p_grund: null }]]);
  });
  it("AN : réserver, défaire, conclure", async () => {
    karte({ ...BASIS, "fix:vernetzung_rueckgaengig_1218": "an" });
    const { spur, porten } = aufbau();
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: true, status: "rueckgaengig" });
    expect(spur).toEqual([["reservieren", { p_id: "a-1" }], "geste", ["abschliessen", { p_id: "a-1", p_ok: true, p_grund: null }]]);
  });
  it("AN : la réservation refusée (l'autre onglet) → « vergeben », le geste ne tourne pas", async () => {
    karte({ ...BASIS, "fix:vernetzung_rueckgaengig_1218": "an" });
    const { spur, porten } = aufbau({ reservieren: { fehler: true, code: "22023" } });
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: false, grund: "vergeben", code: "22023" });
    expect(spur).toEqual([["reservieren", { p_id: "a-1" }]]);
  });
  it("AN : le geste échoue → l'ordre est rendu (p_ok false), défaisable à nouveau", async () => {
    karte({ ...BASIS, "fix:vernetzung_rueckgaengig_1218": "an" });
    const { spur, porten } = aufbau({ geste: async () => { throw new Error("réseau"); } });
    expect(await rueckgaengigMachen(AUFTRAG, {}, porten)).toEqual({ lief: false, grund: "fehler" });
    expect(spur.at(-1)).toEqual(["abschliessen", { p_id: "a-1", p_ok: false, p_grund: null }]);
  });
});

describe("③ migrations, inverses, paie, lookbehind", () => {
  const M = ["20261218580000_selbst_rueckgaengig_version", "20261218581000_vernetzung_rueckgaengig_reservieren"];
  it("fonctions NEUVES seulement ; inverses présentes ; liste NACH ; droits : jamais anon", () => {
    const nach = lies("src/modules/tagesbericht/__tests__/vertretung-pglite.test.js");
    for (const m of M) {
      const t = lies(`supabase/migrations/${m}.sql`);
      expect(fs.existsSync(path.join(process.cwd(), `supabase/rollback/${m}_inverse.sql`)), m).toBe(true);
      expect(nach).toContain(`"${m}.sql"`);
      const neu = [...t.matchAll(/create or replace function public\.([a-z_]+)\(/g)].map((x) => x[1]);
      expect(neu.every((f) => /_zuruecknehmen$|_reservieren$|_abschliessen$/.test(f)), neu.join()).toBe(true);
      expect(t).not.toMatch(/grant [^;]*\banon\b/i);
    }
  });
  it("aucun fichier de paie importé, aucun lookbehind dans le code neuf ou touché", () => {
    for (const f of ["src/lib/zweiTabs1218/schalter.js", "src/lib/vernetzung/ausfuehren.js", "src/modules/zwillingRegler/selbst/selbst.js",
      "src/modules/v2/ansicht/selbst/SelbstFaelle.jsx", "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx"]) {
      const t = lies(f);
      expect(t, f).not.toMatch(/from\s+["'][^"']*(lohn|AbwesenheitenView|woche\.js|vertretungQuelle|lohnPruefung)/i);
      expect(t, f).not.toMatch(/\(\?<[=!]/);
    }
  });
});

describe("④ Material : le refus « inzwischen geändert » se voit (aucun code neuf)", () => {
  it("le dépôt refuse une fiche périmée par un texte nommé ; « Speichern » le montre en toast d'erreur", () => {
    const repo = lies("src/modules/material/repository.js");
    expect(repo).toContain('const ARTIKEL_VERALTET = "Der Artikel wurde inzwischen geändert — bitte neu öffnen";');
    expect(repo).toMatch(/if \(jetzt !== fp\) throw new Error\(ARTIKEL_VERALTET\)/);
    const app = lies("src/legacy/App.jsx");
    const z = app.split("\n").find((l) => l.includes("const invSpeichern=async()=>"));
    expect(z).toBeTruthy();
    expect(z).toContain('catch(e){toast(tt(e.message),"err");}');
  });
});
